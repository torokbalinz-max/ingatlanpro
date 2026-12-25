// ============================================================
//  Él-e még a hirdetés a forrásoldalon? (2026-12-25)
//
//  Miért kellett: az imobiliare.ro a levett hirdetést nem törli, hanem a
//  saját keresőjére / térképére irányítja át. A szerver ezt nem vette
//  észre, mert az imobiliare.ro-s hirdetéseket nem nézte meg egyenként –
//  csak az Imoradar24 listájából következtetett, és ha az nem volt
//  egyértelmű, a halott hirdetés örökre fent maradt.
//
//  Mit csinál: hirdetésenként EGYETLEN kérés a hirdetés saját címére.
//  Adatot nem olvas ki, csak azt nézi, mi történik:
//    - átirányít egy nem hirdetés oldalra (kereső, térkép)  -> levették
//    - 404 / 410                                            -> levették
//    - a lap a keresőre mutat (canonical / refresh)         -> levették
//    - megnyílik                                            -> fent van
//    - 403 / 429, robotvédelem, hálózati hiba               -> nem tudjuk
//  Ha nem tudjuk, az Imoradar24 adatlapja segít (ugyanaz a cég); ha az sem,
//  a forrásoldal teljes listája (services/importer.js) és a látogatók jelzése.
//  Ha egy oldal letiltja a szervert, 12 órára békén hagyjuk – nem próbáljuk
//  megkerülni.
//
//  Óvatosság: egy átirányításnak csak akkor hiszünk, ha ugyanaz az oldal
//  más hirdetésnél nem azt teszi ("kontroll"). Ha MINDENT átirányít (pl. a
//  szervert küldi el), semmit nem veszünk le, és amit addig ezért vettünk le,
//  visszatesszük.
//
//  Mikor fut:
//    - kattintáskor (a látogató az eredeti hirdetésre megy)
//    - a háttérben, 10 percenként egy kis adag, amíg a szerver ébren van
//    - a napi időzítésnél és a városi ellenőrzésnél (Admin → Karbantartás)
// ============================================================

const db = require("../db/database");
const { urlRendben } = require("../lib/biztonsagosFetch");
const { latogatoKulcs } = require("../lib/napiSo");
const forrasSorrend = require("./forrasSorrend");
const forrasHely = require("./forrasHely");

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const KESLELTETES = +(process.env.ELERHETOSEG_DELAY || process.env.IMPORT_DELAY || 1500);   // ms két kérés között (oldalanként)

const ORA = 3600 * 1000;
const TILTAS_HATAR = 3;            // ennyi egymás utáni letiltás után szünet
const SZUNET_ORA = 12;             // ennyi óráig nem próbáljuk újra
const KONTROLL_ORA = 24;           // ennyi ideig hiszünk az utolsó "nem irányít át mindent" válasznak
const HALOTT_SOR = 4;              // ennyi egymás utáni halott után új kontroll
const KATTINTAS_ORA = 6;           // kattintáskor legfeljebb ennyi óránként nézzük meg ugyanazt
const HATTER_ORA = 24;             // a háttérben egy hirdetést legfeljebb naponta egyszer
const HATTER_ADAG = 15;            // egy adag a háttérben
const HATTER_PERC = 10;
const JELZES_KELL = 2;             // ennyi különböző látogató jelzése után magától lekerül
const REGI_NAP = 30;               // ennyi napja nem látott hirdetés: az admin egyben leveheti

// Erős okok: a hirdetés saját oldala (vagy az admin) mondta – egy közvetítő listája ezt nem
// írja felül (különben naponta ide-oda váltana az állapota)
const EROS_OK = ["atiranyit", "masik_hirdetes", "404", "410", "keresore_mutat", "oldal_szerint", "admin"];

const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- a link felismerése ----------

const oldal = link => forrasSorrend.oldal(link);

// Egy hirdetés linkje-e (nem kereső, nem térkép)
function hirdetesLink(url) {
    const l = String(url || "");
    return /imoradar24\.ro\/oferta\/[a-z0-9-]+-\d{5,}/i.test(l) || forrasHely.kozvetlenHirdetes(l);
}

// A hirdetés azonosítója a linkben (ugyanaz a hirdetés más címmel is ugyanaz marad)
function azonosito(url) {
    let ut;
    try { ut = decodeURIComponent(new URL(String(url)).pathname).replace(/\/+$/, ""); } catch (e) { return null; }
    const o = oldal(url);
    const m = o === "imobiliare" || o === "imoradar24" ? ut.match(/-(\d{5,})$/)
        : o === "olx" || o === "storia" ? ut.match(/-(ID[a-z0-9]+)(?:\.html)?$/i)
        : o === "homezz" ? ut.match(/-(\d+)\.html$/)
        : o === "lajumate" ? ut.match(/id(\d+)/i)
        : ut.match(/([^/]+?)(?:\.html)?$/);
    return m ? `${o}:${m[1]}` : null;
}

// Az Imoradar24 adatlapja egy hirdetéshez (a link maga, vagy a mentett azonosítók közül)
function imoradarAdatlap(i) {
    if (/imoradar24\.ro\/oferta\//i.test(i.link || "")) return i.link;
    const k = Array.isArray(i.kulso_azon) ? i.kulso_azon.map(String) : [];
    const uj = k.find(x => /^im24:oferta\//i.test(x));
    if (uj) return "https://www.imoradar24.ro/" + uj.slice(5);
    const regi = k.find(x => /^imoradar24\.ro\/oferta\//i.test(x));
    return regi ? "https://www." + regi : null;
}

// Robotvédelem, belépés, hozzájárulás, más cég oldala: nem a hirdetésről szól
const FAL_RE = /captcha|challenge|cdn-cgi|datadome|perimeterx|px-cloud|verificare|consent|login|autentificare|sign-?in|blocked|forbidden|interzis/i;

function fal(hova, honnan) {
    try {
        const h = new URL(hova), b = new URL(honnan);
        // az OLX néha a Storiára (ugyanaz a cég) visz tovább – az nem fal
        const ceg = x => { const d = x.hostname.toLowerCase().split(".").slice(-2).join("."); return d === "storia.ro" ? "olx.ro" : d; };
        return ceg(h) !== ceg(b) || FAL_RE.test(h.pathname + h.search);
    } catch (e) { return true; }
}

// Kereső / térkép / kategória oldalnak látszik-e
function keresoOldal(url) {
    try {
        const u = new URL(url);
        return /vanzar|inchiri|apartament|garsonier|\/case|\bvile\b|teren|spatii|birouri|harta|\bmap\b|cautar|search|rezultate|anunturi|imobiliare|oferte/i.test(u.pathname + u.search);
    } catch (e) { return false; }
}

// ---------- oldalanként: letilt-e, hihetünk-e neki ----------

const KULCS = "elerhetoseg_oldalak";
const MENTETT = ["szunetIg", "tiltasIdo", "valasz", "nyilt", "eloLink", "gyanus"];
const oldalak = new Map();
let betoltve = null;
let mentIdo = null;

//  tiltas:     egymás utáni letiltások száma        szunetIg:  eddig nem kérdezzük
//  valasz:     mikor adott utoljára nem "levették" választ egy hirdetésre (megnyílt vagy 403)
//  nyilt:      mikor nyílt meg utoljára egy hirdetés  eloLink:  melyik
//  halottSor:  egymás utáni "levették" válaszok       levett:   az ezek miatt levett hirdetések
//  gyanus:     mikor derült ki, hogy mindent átirányít
function adat(o) {
    if (!oldalak.has(o)) oldalak.set(o, { tiltas: 0, szunetIg: 0, tiltasIdo: 0, valasz: 0, nyilt: 0, eloLink: null, halottSor: 0, levett: [], gyanus: 0, kovetkezo: 0, kontroll: null });
    return oldalak.get(o);
}

function betolt() {
    if (!betoltve) {
        betoltve = db.query("SELECT ertek FROM beallitasok WHERE kulcs = $1", [KULCS]).then(r => {
            const v = r.rows[0] && r.rows[0].ertek ? JSON.parse(r.rows[0].ertek) : {};
            Object.entries(v).forEach(([o, x]) => { const a = adat(o); MENTETT.forEach(k => { if (x[k]) a[k] = x[k]; }); });
        }).catch(() => { betoltve = null; });
    }
    return betoltve;
}

function mentes() {
    if (mentIdo) return;
    mentIdo = setTimeout(() => {
        mentIdo = null;
        const v = {};
        oldalak.forEach((a, o) => { v[o] = {}; MENTETT.forEach(k => { if (a[k]) v[o][k] = a[k]; }); });
        db.query(`INSERT INTO beallitasok (kulcs, ertek, updated_at) VALUES ($1, $2, NOW())
                  ON CONFLICT (kulcs) DO UPDATE SET ertek = EXCLUDED.ertek, updated_at = NOW()`, [KULCS, JSON.stringify(v)]).catch(() => { });
    }, 3000);
    if (mentIdo.unref) mentIdo.unref();
}

const szunetel = o => !!o && adat(o).szunetIg > Date.now();

function jegyez(o, e, link) {
    if (!o) return;
    const a = adat(o), most = Date.now();
    if (e.el === true) {
        Object.assign(a, { tiltas: 0, szunetIg: 0, valasz: most, nyilt: most, eloLink: link, halottSor: 0, levett: [], gyanus: 0 });
    } else if (e.ok === "letiltva" || e.ok === "fal") {
        a.tiltas++;
        a.tiltasIdo = most;
        // a 403 is azt mutatja, hogy nem irányít át mindent (a halott hirdetés átirányítása tehát jel)
        if (e.status === 403 || e.status === 401) { a.valasz = most; a.halottSor = 0; a.levett = []; }
        if (a.tiltas >= TILTAS_HATAR) { a.szunetIg = most + SZUNET_ORA * ORA; a.tiltas = 0; }
    } else if (e.el === false) {
        a.tiltas = 0;
        a.halottSor++;
    } else return;
    mentes();
}

// ---------- egy link megnézése ----------

// A lap eleje (legfeljebb max karakter, vagy a "vege" jelig)
async function eleje(res, max, vege) {
    if (!res.body) return "";
    const olvaso = res.body.getReader();
    const dek = new TextDecoder("utf-8");
    let s = "";
    try {
        while (s.length < max) {
            const { done, value } = await olvaso.read();
            if (done) break;
            const volt = Math.max(0, s.length - 20);
            s += dek.decode(value, { stream: true });
            if (vege && s.toLowerCase().indexOf(vege, volt) >= 0) break;
        }
    } catch (e) { /* megszakadt: ami megvan, azzal dolgozunk */ }
    olvaso.cancel().catch(() => { });
    return s;
}

const elenged = res => { if (res.body) res.body.cancel().catch(() => { }); };

const attr = (cimke, nev) => {
    const m = String(cimke || "").match(new RegExp(`\\s${nev}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
    return m ? (m[1] !== undefined ? m[1] : m[2]).replace(/&amp;/g, "&") : null;
};

// A fejlécből: a lap valójában a kereső / a térkép-e (a cím nem változott, de a tartalom igen)
function fejbol(html, url) {
    const vege = html.toLowerCase().indexOf("</head>");
    const fej = vege > 0 ? html.slice(0, vege) : html;
    const teljes = u => { if (!u) return null; try { return new URL(u, url).toString(); } catch (e) { return null; } };
    const frissit = (fej.match(/<meta[^>]+http-equiv\s*=\s*["']?refresh["']?[^>]*>/i) || [])[0];
    const cel = teljes((String(attr(frissit, "content") || "").match(/url\s*=\s*['"]?([^'"]+)/i) || [])[1]);
    const canonical = teljes(attr((fej.match(/<link[^>]+rel\s*=\s*["']?canonical["']?[^>]*>/i) || [])[0], "href"));
    const szam = String(azonosito(url) || "").split(":")[1];
    for (const c of [cel, canonical]) {
        if (c && !hirdetesLink(c) && !(szam && c.includes(szam)) && !fal(c, url) && keresoOldal(c)) return { el: false, ok: "keresore_mutat", hova: c };
    }
    // Az Imoradar24 a lejárt hirdetés oldalát meghagyja, de "noindex" jelölést kap
    if (oldal(url) === "imoradar24") {
        const robots = (fej.match(/<meta[^>]+name\s*=\s*["']?robots["']?[^>]*>/i) || [])[0];
        if (/noindex/i.test(attr(robots, "content") || "")) return { el: false, ok: "oldal_szerint" };
    }
    return null;
}

// Az OLX / Storia oldala a levett hirdetésnél is megnyílhat: az állapota az adatcsomagban van;
// a többi oldalnál a "nem elérhető" szöveg árulja el
const INAKTIV_RE = /anun[tț]ul (?:nu mai este|a fost) (?:disponibil|activ|valabil|dezactivat|[șs]ters|eliminat|arhivat)|acest anun[tț] (?:nu mai este (?:disponibil|activ|valabil)|a expirat)|oferta (?:a expirat|nu mai este (?:disponibil|valabil|activ))/i;

function tartalombol(html, o) {
    if (o === "olx" || o === "storia") {
        const s = o === "olx" ? forrasHely.olxOldalbol(html) : forrasHely.storiaOldalbol(html);
        return s && s.aktiv === false ? { el: false, ok: "oldal_szerint" } : null;
    }
    const szoveg = html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    return INAKTIV_RE.test(szoveg) ? { el: false, ok: "oldal_szerint" } : null;
}

// Oldalanként egyszerre egy kérés, köztük szünettel (a kattintás nem áll sorba, de számít)
async function sorbaAll(o, surgos) {
    const a = adat(o), most = Date.now();
    const mikor = surgos ? most : Math.max(most, a.kovetkezo);
    a.kovetkezo = Math.max(a.kovetkezo, mikor) + KESLELTETES;
    if (mikor > most) await sleep(mikor - most);
}

//  -> { el: true | false | null, ok, status?, hova?, biztos? }
async function linkNezes(url, opts = {}) {

    const o = oldal(url);
    const enyem = azonosito(url);
    let cel = String(url);

    for (let lepes = 0; lepes < 4; lepes++) {

        let res;
        try {
            // Csak nyilvános cím (belső hálózat nem). Az átirányítást nem követjük vakon: megnézzük, hova visz
            if (!(await urlRendben(cel))) return { el: null, ok: "tiltott_cim" };
            if (!lepes) await sorbaAll(o, opts.surgos);
            res = await fetch(cel, {
                redirect: "manual",
                headers: { "User-Agent": UA, "Accept": "text/html,application/xhtml+xml", "Accept-Language": "ro-RO,ro;q=0.9,hu;q=0.8,en;q=0.7" },
                signal: AbortSignal.timeout(opts.timeout || 20000)
            });
        } catch (e) {
            return { el: null, ok: "halozat", uzenet: e.message };
        }

        const s = res.status;
        const hovaFej = s >= 300 && s < 400 ? res.headers.get("location") : null;

        if (hovaFej) {
            elenged(res);
            let hova;
            try { hova = new URL(hovaFej, cel).toString(); } catch (e) { return { el: null, ok: "hiba", status: s }; }
            if (hova === cel || fal(hova, cel)) return { el: null, ok: "fal", status: s, hova };
            if (!hirdetesLink(hova)) return { el: false, ok: "atiranyit", status: s, hova, biztos: keresoOldal(hova) };
            const masik = azonosito(hova);
            if (enyem && masik && masik !== enyem && masik.split(":")[0] === enyem.split(":")[0]) return { el: false, ok: "masik_hirdetes", status: s, hova, biztos: true };
            cel = hova;       // ugyanaz a hirdetés, kicsit más címen (www, https, a cím szavai)
            continue;
        }

        if (s === 404 || s === 410) { elenged(res); return { el: false, ok: String(s), status: s, biztos: true }; }
        if (s === 401 || s === 403 || s === 429) { elenged(res); return { el: null, ok: "letiltva", status: s }; }
        if (s < 200 || s >= 300) { elenged(res); return { el: null, ok: "hiba", status: s }; }

        // Megnyílt. Az imobiliare.ro-nál, az Imoradar24-nél és a Publi24-nél elég a fejléc
        const eleg = o === "imobiliare" || o === "imoradar24" || o === "publi24";
        const html = await eleje(res, eleg ? 400 * 1024 : 6 * 1024 * 1024, eleg ? "</head>" : null);
        const nem = fejbol(html, cel) || (eleg ? null : tartalombol(html, o));
        return nem ? { ...nem, status: s, biztos: true } : { el: true, ok: "el", status: s };

    }

    return { el: null, ok: "sok_atiranyitas" };

}

// Egy hirdetés-link nyers állapota. Szünet alatt csak a látogató kattintására kérdezünk (opts.surgos)
async function linkAllapot(url, opts = {}) {
    if (!hirdetesLink(url)) return { el: null, ok: "nem_hirdetes" };
    await betolt();
    const o = oldal(url);
    if (szunetel(o) && !opts.surgos) return { el: null, ok: "szunet" };
    const e = await linkNezes(url, opts);
    jegyez(o, e, url);
    return e;
}

// ---------- kontroll: hihetünk-e a "levették" válasznak ----------

//  -> "el": más hirdetésnél mást válaszol | "keves": nincs mivel összevetni | "gyanus": mindent átirányít | "nemtudni"
async function kontrollKeres(o, kihagy, opts) {

    const a = adat(o);
    const r = await db.query(`
        SELECT link FROM ingatlanok
        WHERE statusz = 'aktiv' AND id <> $2 AND lower(link) LIKE '%' || $1 || '.ro/%'
        ORDER BY utoljara_lattuk DESC NULLS LAST, created_at DESC LIMIT 6`, [o, kihagy]);
    const linkek = [...new Set([a.eloLink, ...r.rows.map(x => x.link)])].filter(l => l && hirdetesLink(l)).slice(0, 6);

    let halott = 0;
    for (const l of linkek) {
        const e = await linkNezes(l, opts);
        if (e.el === true || (e.ok === "letiltva" && e.status !== 429)) { jegyez(o, e, l); return "el"; }
        if (e.el === false) halott++;
        else return "nemtudni";
    }

    if (halott < 3) return "keves";

    // Mindent átirányít: a szervernek szól, nem a hirdetéseknek. Amit emiatt vettünk le, visszatesszük
    a.gyanus = Date.now();
    a.szunetIg = Date.now() + SZUNET_ORA * ORA;
    mentes();
    if (a.levett.length) {
        const v = await db.query("UPDATE ingatlanok SET statusz = 'aktiv', levetel_ok = NULL, updated_at = NOW() WHERE id = ANY($1::int[]) AND statusz = 'nem_elerheto' AND levetel_ok = ANY($2::text[])", [a.levett, EROS_OK]);
        console.warn(`Elérhetőség: a(z) ${o} minden hirdetést átirányít – ${v.rowCount} levételt visszavontam.`);
        a.levett = [];
    }
    return "gyanus";

}

async function hihetunk(o, e, id, opts = {}) {
    const a = adat(o);
    if (a.gyanus && Date.now() - a.gyanus < SZUNET_ORA * ORA) return false;
    if (a.valasz && Date.now() - a.valasz < KONTROLL_ORA * ORA && a.halottSor < HALOTT_SOR) return true;
    if (!a.kontroll) a.kontroll = kontrollKeres(o, id, { timeout: opts.timeout, surgos: opts.surgos }).catch(() => "nemtudni").finally(() => { a.kontroll = null; });
    const k = await a.kontroll;
    if (k === "el") { a.halottSor = 0; return true; }
    return k === "keves" && !!e.biztos;
}

// ---------- egy hirdetés ellenőrzése és az eredmény mentése ----------

function naplo(job, b) {
    if (!job || !job.naplo) return;
    job.naplo.push(b);
    if (job.naplo.length > 600) job.naplo.shift();
}

const TILTAS = ["letiltva", "fal", "szunet"];

//  i:    a hirdetés sora (id, link, statusz, levetel_ok, kulso_azon, lista_hianyzik)
//  opts: { job, surgos, timeout, hianyzik } – hianyzik: a forrásoldal teljes listájából most hiányzik
//  -> { el, ok, … }: false = levették (nálunk is lekerült, vagy egy másik oldalon lévő linkre váltott: e.masik)
async function ellenoriz(i, opts = {}) {

    await betolt();
    const o = oldal(i.link);
    const mod = { surgos: opts.surgos, timeout: opts.timeout };

    let e = await linkAllapot(i.link, mod);
    if (e.el === false && !(await hihetunk(o, e, i.id, mod))) e = { el: null, ok: "gyanus", hova: e.hova };

    // Az OLX oldala gyakran letiltja a szervert: az OLX nyilvános API-ja a hirdetés számával
    if (e.el === null && o === "olx") {
        const szam = (Array.isArray(i.kulso_azon) ? i.kulso_azon : []).map(k => (/^olxid:(\d+)$/.exec(String(k)) || [])[1]).find(forrasHely.olxIdJo);
        const a = szam ? await forrasHely.olxAllapot(szam) : null;
        if (a) e = a.aktiv ? { el: true, ok: "api" } : { el: false, ok: "oldal_szerint" };
    }

    // A saját oldala nem árulta el: az Imoradar24 adatlapja. Az imobiliare.ro-s hirdetésnél ez dönt (ugyanaz a
    // cég); más oldal hirdetésénél az adatlap hiánya csak akkor, ha a listából is hiányzik
    const lap = e.el === null && o !== "imoradar24" ? imoradarAdatlap(i) : null;
    if (lap) {
        const k = await linkAllapot(lap, mod);
        if (k.el === true) e = { el: true, ok: "adatlap" };
        else if (k.el === false && (o === "imobiliare" || opts.hianyzik || i.lista_hianyzik) && await hihetunk("imoradar24", k, i.id, mod)) e = { el: false, ok: "adatlap_lejart" };
    }

    if (e.el === true) {

        // Az admin döntését ("már nincs fent") nem írjuk felül
        const vissza = i.statusz === "nem_elerheto" && i.levetel_ok !== "admin";
        await db.query(`
            UPDATE ingatlanok SET utoljara_lattuk = NOW(), oldal_ellenorzes = NOW(), utolso_ellenorzes = NOW(), lista_hianyzik = NULL
                   ${vissza ? ", statusz = 'aktiv', levetel_ok = NULL, updated_at = NOW()" : ""}
            WHERE id = $1`, [i.id]);
        await db.query("DELETE FROM elerhetoseg_jelzesek WHERE ingatlan_id = $1", [i.id]);
        if (opts.job) {
            if (vissza) opts.job.frissitett++; else opts.job.kihagyott++;
            naplo(opts.job, { url: i.link, eredmeny: vissza ? "ujra_elerheto" : "rendben", id: i.id });
        }
        return e;

    }

    if (e.el === false) {

        if (i.statusz === "nem_elerheto") {
            await db.query("UPDATE ingatlanok SET levetel_ok = CASE WHEN levetel_ok = 'admin' THEN levetel_ok ELSE $2 END, oldal_ellenorzes = NOW(), utolso_ellenorzes = NOW() WHERE id = $1", [i.id, e.ok]);
            return e;
        }
        const job = opts.job || { naplo: [], nemElerheto: 0, frissitett: 0 };
        const v = await require("./importer").nemElerhetoJelol(i.id, job, i.link, e.ok);
        if (v === "levett" && EROS_OK.includes(e.ok)) adat(o).levett.push(i.id);
        return { ...e, masik: v === "masik" };

    }

    // Nem derült ki. Az ellenőrzés idejét csak akkor írjuk, ha nem letiltás volt (különben a szünet után ő jön)
    const tiltva = TILTAS.includes(e.ok);
    if (!tiltva) await db.query("UPDATE ingatlanok SET oldal_ellenorzes = NOW(), utolso_ellenorzes = NOW() WHERE id = $1", [i.id]);
    if (opts.job && !opts.csendes) {
        if (tiltva) opts.job.letiltva++;
        naplo(opts.job, {
            url: i.link, id: i.id, eredmeny: tiltva ? "letiltva" : e.ok === "gyanus" ? "gyanus" : "hiba",
            uzenet: e.ok === "gyanus" ? "Az oldal most minden hirdetést átirányít (a szervert küldi el) – ezért nem vettem le."
                : e.ok === "szunet" ? "Az oldal letiltotta a szervert – pár óráig nem próbálom."
                : e.uzenet || (e.status ? `HTTP ${e.status}` : e.ok)
        });
    }
    return e;

}

// ---------- több hirdetés: háttér, napi futás, városi ellenőrzés ----------

// Más oldalról átvett hirdetés (nem egy felhasználó / iroda sajátja)
const ATVETT = `(i.forras_tipus = 'import' OR (i.iroda_id IS NULL AND i.megbizas_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = i.owner_id AND COALESCE(u.szerep, 'user') <> 'admin')))`;
const OLDAL_SQL = "substring(lower(i.link) from '([a-z0-9]+)\\.ro/')";

// Azok a városok (a „<város> és környéke” párjukkal), ahol az automatikus ellenőrzés ki van kapcsolva
const KI_VAROSOK = `SELECT v.nev FROM varosok v LEFT JOIN varosok a ON a.nev = v.anyavaros WHERE v.ellenorzes_ki OR a.ellenorzes_ki`;

let fut = null;      // a háttérben egyszerre csak egy adag

//  opts: { limit, ora } – legfeljebb ennyi hirdetés, amelyiket ennyi órája nem néztük meg
//        { varosok, oldalak, job, megall } – városi ellenőrzés: folyamatjelzővel, leállítható
//  -> { nezett, fent, levett, nemtudni }
async function sorba(opts) {

    const v = { nezett: 0, fent: 0, levett: 0, nemtudni: 0 };
    await betolt();

    const limit = Math.min(Number(opts.limit) || HATTER_ADAG, 5000);
    const p = [String(opts.ora === undefined ? HATTER_ORA : opts.ora)];
    const felt = ["i.statusz = 'aktiv'", "i.link ~* '\\.ro/'", ATVETT, "(i.oldal_ellenorzes IS NULL OR i.oldal_ellenorzes < NOW() - ($1 || ' hours')::interval)"];
    if (opts.varosok && opts.varosok.length) { p.push(opts.varosok); felt.push(`(i.varos = ANY($${p.length}::text[]) OR i.varos_eredeti = ANY($${p.length}::text[]))`); }
    else felt.push(`COALESCE(i.varos, '') NOT IN (${KI_VAROSOK})`);
    if (opts.oldalak && opts.oldalak.length) { p.push(opts.oldalak); felt.push(`${OLDAL_SQL} = ANY($${p.length}::text[])`); }
    p.push(limit * 3);

    // Elöl, amelyik gyanús (hiányzik a listából vagy jelezték), utána a legrégebben megnézett –
    // oldalanként külön sorban, hogy egy letiltott vagy nagy oldal ne szorítsa ki a többit
    const r = await db.query(`
        SELECT * FROM (
            SELECT x.*, ROW_NUMBER() OVER (PARTITION BY oldal, gyanus ORDER BY oldal_ellenorzes NULLS FIRST, id) AS sor FROM (
                SELECT i.id, i.link, i.statusz, i.levetel_ok, i.kulso_azon, i.lista_hianyzik, i.oldal_ellenorzes, ${OLDAL_SQL} AS oldal,
                       (i.lista_hianyzik IS NOT NULL OR EXISTS (SELECT 1 FROM elerhetoseg_jelzesek e WHERE e.ingatlan_id = i.id)) AS gyanus
                FROM ingatlanok i WHERE ${felt.join(" AND ")}
            ) x
        ) y ORDER BY gyanus DESC, sor, id LIMIT $${p.length}`, p);

    const lista = r.rows.filter(i => hirdetesLink(i.link));
    if (opts.job) opts.job.osszes += Math.min(lista.length, limit);

    for (const i of lista) {
        if (v.nezett >= limit) break;
        if (opts.megall) opts.megall();
        // szünetelő oldal, és nincs más, amiből kiderülne: kihagyjuk
        if (szunetel(oldal(i.link)) && (!imoradarAdatlap(i) || szunetel("imoradar24"))) {
            if (opts.job) { opts.job.letiltva++; opts.job.kesz++; }
            continue;
        }
        const e = await ellenoriz(i, { job: opts.job }).catch(x => ({ el: null, ok: x.message }));
        v.nezett++;
        if (opts.job) opts.job.kesz++;
        if (e.el === true) v.fent++; else if (e.el === false) v.levett++; else v.nemtudni++;
    }

    // A 30 napnál régebbi jelzések (lásd Adatvédelmi tájékoztató)
    await db.query("DELETE FROM elerhetoseg_jelzesek WHERE created_at < NOW() - INTERVAL '30 days'").catch(() => { });

    if (v.nezett) {
        if (v.levett) console.log(`Elérhetőség: ${v.nezett} hirdetés megnézve, ${v.levett} levéve, ${v.nemtudni} nem derült ki.`);
        await require("./autofix").beallitas("elerhetoseg_utolso", JSON.stringify({ ido: new Date().toISOString(), ...v })).catch(() => { });
    }
    return v;

}

function futtat(opts = {}) {
    if (opts.job) return sorba(opts);
    if (fut && !(opts.limit > HATTER_ADAG)) return fut;
    // a napi, nagyobb adag megvárja a háttérben futó kicsit
    const ez = (fut || Promise.resolve()).catch(() => { }).then(() => sorba(opts)).finally(() => { if (fut === ez) fut = null; });
    fut = ez;
    return ez;
}

// ---------- a háttérben (be / ki: Admin → Hirdetések → Nem elérhető) ----------

async function autoBe() {
    return (await require("./autofix").beallitas("elerhetoseg_auto").catch(() => null)) !== "0";
}

let idozito = null;
function indit() {
    if (idozito || process.env.ELERHETOSEG_KI === "1") return;
    const adag = async () => {
        try { if (await autoBe()) await futtat({ limit: HATTER_ADAG }); }
        catch (e) { console.error("Elérhetőség:", e.message); }
    };
    setTimeout(adag, 3 * 60 * 1000).unref();
    idozito = setInterval(adag, HATTER_PERC * 60 * 1000);
    idozito.unref();
}

// ---------- kattintás: a látogató az eredeti hirdetésre megy ----------

const kattintasok = new Map();     // id -> { ido, ig } – az azonos kattintások egy kérésen osztoznak

async function kattintasNezes(id) {

    const r = await db.query(`
        SELECT i.id, i.link, i.statusz, i.levetel_ok, i.kulso_azon, i.lista_hianyzik, ${ATVETT} AS atvett,
               (i.oldal_ellenorzes > NOW() - INTERVAL '${KATTINTAS_ORA} hours' AND i.utoljara_lattuk >= i.oldal_ellenorzes) AS friss,
               (i.utoljara_lattuk > NOW() - INTERVAL '48 hours' AND i.lista_hianyzik IS NULL) AS mostanaban
        FROM ingatlanok i WHERE i.id = $1 AND i.statusz NOT IN ('tiltott', 'elonezet')`, [id]);
    const i = r.rows[0];
    if (!i || !/^https?:\/\//i.test(i.link || "")) return { el: null, ok: "nincs", link: null };
    if (i.statusz === "nem_elerheto" && i.atvett) return { el: false, ok: i.levetel_ok || "nem_elerheto", link: null };
    if (!i.atvett || i.statusz !== "aktiv") return { el: null, ok: "sajat", link: i.link };
    if (i.friss) return { el: true, ok: "friss", link: i.link };

    const e = await ellenoriz(i, { surgos: true, timeout: 6000 });
    if (e.el === false && e.masik) {
        // más oldalon még fent van: a fő link arra váltott, a hirdetés maradt
        const m = (await db.query("SELECT link FROM ingatlanok WHERE id = $1", [i.id])).rows[0];
        return { el: true, ok: "masik_oldal", link: m.link };
    }
    // Ha nem derült ki, és mostanában a listában sem láttuk: a visszatérő látogatót megkérdezzük
    return { el: e.el, ok: e.ok, link: e.el === false ? null : i.link, kerdezzuk: e.el === null && !i.mostanaban };

}

//  -> { el: true | false | null, link, kerdezzuk? } ; varj: ennyi ms után nem várunk tovább (a munka a háttérben folytatódik)
async function kattintas(id, varj = 0) {

    id = Number(id) || 0;
    const van = kattintasok.get(id);
    let k = van && Date.now() - van.ido < 60 * 1000 ? van : null;
    if (!k) {
        if (kattintasok.size > 500) [...kattintasok].forEach(([x, y]) => { if (Date.now() - y.ido > 60 * 1000) kattintasok.delete(x); });
        k = { ido: Date.now(), ig: kattintasNezes(id) };
        k.ig.catch(() => kattintasok.delete(id));
        kattintasok.set(id, k);
    }
    if (!varj) return k.ig;
    return Promise.race([k.ig, sleep(varj).then(async () => {
        const r = await db.query("SELECT link FROM ingatlanok WHERE id = $1 AND statusz = 'aktiv'", [id]);
        return { el: null, ok: "lassu", link: r.rows[0] ? r.rows[0].link : null };
    })]);

}

// ---------- a látogató jelzése: „már nincs fent” ----------

//  dontheto: admin / a hirdetések ellenőrzésével megbízott munkatárs – az ő szava elég
//  -> { levett, ok, jelzes? }
async function jelzes(req, id, dontheto) {

    const r = await db.query(`
        SELECT i.id, i.link, i.statusz, i.levetel_ok, i.kulso_azon, i.lista_hianyzik, ${ATVETT} AS atvett
        FROM ingatlanok i WHERE i.id = $1`, [Number(id) || 0]);
    const i = r.rows[0];
    if (!i || !i.atvett) return { levett: false, ok: "sajat" };
    if (i.statusz !== "aktiv") return { levett: true, ok: "mar_levett" };

    if (dontheto) { await leveszi([i.id], "admin"); return { levett: true, ok: "admin" }; }

    const kulcs = req.user ? "u:" + req.user.id : "v:" + await latogatoKulcs(req, "jelzes");
    await db.query("INSERT INTO elerhetoseg_jelzesek (ingatlan_id, kulcs, user_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [i.id, kulcs, req.user ? req.user.id : null]);

    // Magunk is megnézzük: ha kiderül, azonnal lekerül – ha fent van, a jelzés tévedés volt
    const e = await ellenoriz(i, { surgos: true, timeout: 6000 }).catch(() => ({ el: null }));
    if (e.el === false) return { levett: !e.masik, ok: e.masik ? "masik_oldal" : e.ok };
    if (e.el === true) return { levett: false, ok: "fent_van" };

    const n = (await db.query("SELECT COUNT(*)::int AS n FROM elerhetoseg_jelzesek WHERE ingatlan_id = $1 AND created_at > NOW() - INTERVAL '30 days'", [i.id])).rows[0].n;
    if (n >= JELZES_KELL) { await leveszi([i.id], "jelzes"); return { levett: true, ok: "jelzes", jelzes: n }; }
    return { levett: false, ok: "feljegyezve", jelzes: n };

}

// Közvetlenül lekerül (az admin / a jelzések szava) – az adminban visszaállítható
async function leveszi(ids, ok) {
    const r = await db.query(`
        UPDATE ingatlanok SET statusz = 'nem_elerheto', levetel_ok = $2, lista_hianyzik = NULL, utolso_ellenorzes = NOW(), updated_at = NOW()
        WHERE id = ANY($1::int[]) AND statusz = 'aktiv' RETURNING id`, [ids.map(Number).filter(Boolean), ok]);
    if (r.rowCount) await db.query("DELETE FROM elerhetoseg_jelzesek WHERE ingatlan_id = ANY($1::int[])", [r.rows.map(x => x.id)]);
    return r.rowCount;
}

// ---------- az admin oldalához ----------

const REGI_SQL = `COALESCE(i.utoljara_lattuk, i.created_at) < NOW() - INTERVAL '${REGI_NAP} days'`;

//  hol: SQL-feltétel a hatókörre (csapat.reszSql, "i." előtaggal), params: a paraméterei
async function osszegzes(hol = "TRUE", params = []) {
    await betolt();
    const [r, j, utolso, auto, vr] = await Promise.all([
        db.query(`
            SELECT ${OLDAL_SQL} AS oldal, COUNT(*)::int AS db,
                   COUNT(*) FILTER (WHERE i.utoljara_lattuk > NOW() - INTERVAL '3 days')::int AS friss,
                   COUNT(*) FILTER (WHERE ${REGI_SQL})::int AS regi, MAX(i.oldal_ellenorzes) AS utolso
            FROM ingatlanok i WHERE i.statusz = 'aktiv' AND i.link ~* '\\.ro/' AND ${ATVETT} AND ${hol}
            GROUP BY 1 ORDER BY 2 DESC`, params),
        db.query(`
            SELECT i.id, i.link, i.cim, i.tipus, i.ugylet, i.varos, i.ar, i.nm, i.kulso_kepek, i.utoljara_lattuk, COUNT(e.*)::int AS jelzes, MAX(e.created_at) AS jelezve
            FROM elerhetoseg_jelzesek e JOIN ingatlanok i ON i.id = e.ingatlan_id
            WHERE i.statusz = 'aktiv' AND ${hol} GROUP BY i.id ORDER BY MAX(e.created_at) DESC LIMIT 100`, params),
        require("./autofix").beallitas("elerhetoseg_utolso").catch(() => null),
        autoBe(),
        // városonként (a környék-város az anyavárossal együtt)
        db.query(`
            SELECT COALESCE(v.anyavaros, i.varos) AS varos, COUNT(*)::int AS db,
                   COUNT(*) FILTER (WHERE GREATEST(i.utolso_ellenorzes, i.oldal_ellenorzes) > NOW() - INTERVAL '24 hours')::int AS ma,
                   MAX(GREATEST(i.utolso_ellenorzes, i.oldal_ellenorzes)) AS utolso, BOOL_OR(i.varos IN (${KI_VAROSOK})) AS ki
            FROM ingatlanok i LEFT JOIN varosok v ON v.nev = i.varos
            WHERE i.statusz = 'aktiv' AND i.link ~* '\\.ro/' AND i.varos <> '' AND ${ATVETT} AND ${hol}
            GROUP BY 1 ORDER BY 2 DESC, 1`, params)
    ]);
    const ido = t => t ? new Date(t).toISOString() : null;
    return {
        auto, fut: !!fut, regiNap: REGI_NAP, jelzesKell: JELZES_KELL,
        utolso: utolso ? JSON.parse(utolso) : null,
        oldalak: r.rows.filter(x => forrasSorrend.OLDALAK.includes(x.oldal)).map(x => {
            const a = adat(x.oldal);
            const gyanus = a.gyanus && a.szunetIg > Date.now();
            return {
                ...x, allapot: gyanus ? "gyanus" : a.szunetIg > Date.now() ? "letiltva" : a.nyilt ? "ok" : "nincs_adat",
                szunetIg: a.szunetIg > Date.now() ? ido(a.szunetIg) : null, nyilt: ido(a.nyilt)
            };
        }),
        jelzesek: j.rows, varosok: vr.rows
    };
}

// A régóta (30 napja) sehol nem látott hirdetések levétele – az admin gombja, a hatókörében
async function regiekLe(oldalNev, hol = "TRUE", params = []) {
    const r = await db.query(`
        SELECT i.id FROM ingatlanok i
        WHERE i.statusz = 'aktiv' AND i.link ~* '\\.ro/' AND ${ATVETT} AND ${hol} AND ${OLDAL_SQL} = $${params.length + 1} AND ${REGI_SQL}`, [...params, String(oldalNev || "")]);
    return r.rowCount ? leveszi(r.rows.map(x => x.id), "regi") : 0;
}

// Egy város (és a környéke) automatikus ellenőrzése be / ki
async function varosKapcsol(varos, be) {
    const r = await db.query("UPDATE varosok SET ellenorzes_ki = $2 WHERE nev = $1 OR anyavaros = $1", [String(varos || ""), !be]);
    return r.rowCount > 0;
}

module.exports = {
    varosKapcsol, KI_VAROSOK, linkAllapot, ellenoriz, futtat, indit, kattintas, jelzes, leveszi, osszegzes, regiekLe, imoradarAdatlap, hirdetesLink, autoBe, EROS_OK, ATVETT,
    _teszt: { azonosito, keresoOldal, fal, fejbol, tartalombol, oldalak, linkNezes, nullaz: () => { oldalak.clear(); betoltve = null; kattintasok.clear(); } }
};
