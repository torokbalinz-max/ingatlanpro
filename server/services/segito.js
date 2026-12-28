// ============================================================
//  IngatlanPro segítő – a „Kérdezz” ablak saját, szabályalapú válaszolója
//
//  Nincs mögötte külső szolgáltatás, kulcs vagy előfizetés: minden itt fut.
//  Egy kérdésre sorban ezt próbálja:
//    1. hirdetés kódja (IP-123)           -> odavisz
//    2. ismert kérdés (segitoTudas.js)    -> a Súgó megfelelő része + gomb
//    3. értékbecslés / árak / keresés     -> a saját adatbázisból
//    4. keresés a Súgó teljes szövegében  -> a legjobban illő rész
//    5. ha egyik sem: 2-3 legközelebbi téma + kapcsolat; a kérdést név nélkül
//       felírjuk, hogy az admin lássa, mi hiányzik a Súgóból
//
//  A Súgó szövege egy helyen van (public/js/help/helpContent*.js), itt csak
//  beolvassuk: ha ott változik valami, a segítő válasza is változik.
// ============================================================

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const db = require("../db/database");
const megyek = require("../lib/megye");
const { _belso: adatok } = require("./chatbot");
const { TX, GOMB, SZANDEKOK, SZINONIMAK, STOP } = require("./segitoTudas");

const NYELVEK = ["hu", "ro", "en"];

const sima = s => String(s || "").replace(/²/g, "2").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const szavakra = s => sima(s).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
const tolt = (s, p = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m));

// ---------- a Súgó beolvasása, szakaszokra bontva ----------

let sugoCache = null;

function sugo() {
    if (sugoCache) return sugoCache;
    const mappa = path.join(__dirname, "..", "..", "public", "js", "help");
    const c = vm.createContext({});
    ["helpContent.js", "helpContent-v8.js", "helpContent-v9.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(mappa, f), "utf8"), c, { timeout: 2000 }));
    const H = vm.runInContext("HELP_CONTENT", c);

    sugoCache = {};
    NYELVEK.forEach(ny => {
        const temak = H[ny].filter(t => !t.admin);
        const reszek = [];
        temak.forEach(t => (t.sections || []).forEach((s, n) => {
            if (s.qa) s.qa.forEach((q, k) => reszek.push({ tema: t.id, n, k, cim: q[0], temaCim: t.title, torzs: q[1], s: { p: q[1] } }));
            else reszek.push({ tema: t.id, n, k: null, cim: s.h || t.title, temaCim: t.title, torzs: [s.p, ...(s.ul || []), ...(s.steps || []), s.tip].filter(Boolean).join(" "), s });
        }));
        // szavak súlya: a ritka szó többet mond
        const df = new Map();
        reszek.forEach(r => {
            r.cimSz = szavakra(`${r.cim} ${r.temaCim}`).filter(w => !STOP.has(w));
            r.torzsSz = [...new Set(szavakra(r.torzs.replace(/<[^>]+>/g, " ")).filter(w => w.length > 2 && !STOP.has(w)))];
            new Set([...r.cimSz, ...r.torzsSz]).forEach(w => df.set(w, (df.get(w) || 0) + 1));
        });
        sugoCache[ny] = { temak, reszek, df, szotar: new Set([...df.keys(), ...(SZINONIMAK[ny] || [])]) };
    });
    return sugoCache;
}

const resz = (ny, [tema, n, k = null]) => sugo()[ny].reszek.find(r => r.tema === tema && r.n === n && r.k === k);

// A saját (megbízható) HTML-ünk az ablak egyszerű jelölésére
const md = h => String(h || "")
    .replace(/<a href="(#[^"]+)">(.*?)<\/a>/g, "[$2]($1)")
    .replace(/<b>(.*?)<\/b>/g, "**$1**")
    .replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

function reszSzoveg(r) {
    const s = r.s, ki = [r.k !== null || r.cim === r.temaCim ? `**${md(r.cim)}**` : `**${md(r.temaCim)}: ${md(r.cim)}**`];
    if (s.p) ki.push(md(s.p));
    if (s.tip) ki.push(md(s.tip));
    if (s.steps) ki.push(s.steps.map((x, i) => `${i + 1}. ${md(x)}`).join("\n"));
    if (s.ul) ki.push(s.ul.slice(0, 6).map(x => `- ${md(x)}`).join("\n"));
    return ki.join("\n\n");
}

// ---------- nyelv ----------

const JELEK = {
    hu: /\b(hogy|hogyan|hol|mi|mit|miert|mennyi\w*|melyik|van|egy|az|nem|lakas\w*|haz\w*|elado|kiado|szoba\w*|szobas|szeretne\w*|akar\w*|tudok|lehet|hirdetes\w*|keres\w*|szia|koszon\w*|es|alatt|ezer\w*|en|kell|telek|megye\w*|elfelejt\w*|ingyen\w*)\b/g,
    ro: /\b(cum|unde|ce|cat|care|este|sunt|un|nu|vreau|pot|apartament\w*|casa|case|teren\w*|camer\w*|vanzare|inchiri\w*|chirie|anunt\w*|caut|buna|salut|multumesc|si|sub|mii|la|din|pentru|imi|contul|parola|judet\w*)\b/g,
    en: /\b(how|where|what|why|which|is|are|the|do|does|can|my|flat\w*|house\w*|apartments?|rooms?|rent|sale|listing\w*|hello|hi|thanks?|and|under|for|to|want|password|cheap\w*)\b/g
};

// A felület nyelvétől függetlenül: a szavak, az ékezetek és az ismert kérdések alapján
function nyelv(szoveg, alap) {
    const t = szavakra(szoveg).join(" ");
    const p = {};
    NYELVEK.forEach(n => {
        const { szotar } = sugo()[n];
        p[n] = (t.match(JELEK[n]) || []).length * 1.5 + (n === alap ? 0.4 : 0)
            + t.split(" ").filter(w => w.length > 3 && szotar.has(w)).length * 0.6
            + (szandek(t, n) ? 1 : 0);
    });
    if (/[őűŐŰ]/.test(szoveg)) p.hu += 3;
    else if (/[áéóöüúÁÉÓÖÜÚ]/.test(szoveg)) p.hu += 1.5;
    if (/[ăâîșțşţĂÂÎȘȚŞŢ]/.test(szoveg)) p.ro += 3;
    const legjobb = NYELVEK.reduce((a, b) => (p[b] > p[a] ? b : a), alap);
    if (p[legjobb] >= 1) return legjobb;
    // csupa elgépelt szó: melyik nyelv szavaihoz van közel?
    const k = NYELVEK.map(n => [n, javit(t, n).split(" ").filter((w, i) => w !== t.split(" ")[i]).length + p[n]]).sort((a, b) => b[1] - a[1])[0];
    return k[1] >= 1 ? k[0] : alap;
}

// ---------- elgépelések ----------

function tav(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
}

function javit(szoveg, ny) {
    const szotar = sugo()[ny].szotar;
    return szavakra(szoveg).slice(0, 60).map(w => {
        if (w.length < 5 || /\d/.test(w) || szotar.has(w)) return w;
        const max = w.length >= 8 ? 2 : 1;
        let jo = w, jt = max + 1;
        szotar.forEach(v => {
            if (v.length < 4 || Math.abs(v.length - w.length) > max) return;
            const t = tav(w, v);
            if (t < jt) { jt = t; jo = v; }
        });
        return jo;
    }).join(" ");
}

// ---------- helyek a szövegben ----------

const BECENEV = {
    Sepsiszentgyorgy: ["szentgyorgy", "sepsi", "sfantu gheorghe", "sf gheorghe"], Kezdivasarhely: ["kezdi", "targu secuiesc"],
    Csikszereda: ["csikszereda", "szereda", "miercurea ciuc"], Marosvasarhely: ["vasarhely", "targu mures"],
    Szekelyudvarhely: ["udvarhely", "odorheiu secuiesc", "odorhei"], Gyergyoszentmiklos: ["gyergyo", "gheorgheni"],
    Brasso: ["brasov"], Kolozsvar: ["cluj", "cluj napoca"], Kovaszna: ["covasna"], Barot: ["baraolt"],
    Nagyvarad: ["oradea"], Temesvar: ["timisoara"], Nagyszeben: ["sibiu", "szeben"], Bukarest: ["bucuresti", "bucharest"]
};
const VAROS_HU = {
    Sepsiszentgyorgy: "Sepsiszentgyörgy", Kezdivasarhely: "Kézdivásárhely", Marosvasarhely: "Marosvásárhely", Szekelyudvarhely: "Székelyudvarhely",
    Gyergyoszentmiklos: "Gyergyószentmiklós", Brasso: "Brassó", Kolozsvar: "Kolozsvár", Kovaszna: "Kovászna", Barot: "Barót", Nagyvarad: "Nagyvárad", Temesvar: "Temesvár"
};

// Benne van-e a név a szövegben (a végén rag lehet: „brassoban”, „kozpontba”)
function benne(t, nev, elgepeles) {
    const n = szavakra(nev).join(" ");
    if (n.length < 3) return false;
    if (new RegExp(`(^| )${n}${n.length >= 4 ? "[a-z]{0,5}" : ""}( |$)`).test(t)) return true;
    if (!elgepeles || n.length < 6 || n.includes(" ")) return false;
    return t.split(" ").some(w => w.length >= 6 && Math.min(tav(w, n), tav(w.slice(0, n.length), n)) <= (n.length >= 9 ? 2 : 1));
}

let helyCache = null;
async function helyek() {
    if (helyCache && Date.now() - helyCache.ido < 5 * 60000) return helyCache;
    const v = (await db.query("SELECT nev, nev_ro, megye, anyavaros FROM varosok")).rows;
    const k = (await db.query("SELECT varos, nev, nev_ro, aliasok FROM keruletek")).rows;
    helyCache = { ido: Date.now(), v, k };
    return helyCache;
}

const kulcs = s => szavakra(s).join("");

async function helyKeres(szoveg) {
    const t = szavakra(szoveg).join(" ");
    const { v } = await helyek();
    const ki = { varos: null, megye: null, ismeretlen: null };

    if (/\b(megy|judet|county)/.test(t)) {
        const m = [...new Set(v.map(x => x.megye).filter(Boolean))].find(x => benne(t, x) || benne(t, megyek.magyarNev(x) || x));
        if (m) { ki.megye = m; return ki; }
    }
    const nevek = x => [x.nev, x.nev_ro, ...(Object.entries(BECENEV).find(([k]) => k.toLowerCase() === kulcs(x.nev)) || [0, []])[1]].filter(Boolean);
    const sorban = [...v].sort((a, b) => b.nev.length - a.nev.length);
    const talalt = sorban.find(x => nevek(x).some(n => benne(t, n))) || sorban.find(x => nevek(x).some(n => benne(t, n, true)));
    if (talalt) { ki.varos = talalt.nev; return ki; }
    // ismert város, de nálunk nincs
    const mas = Object.entries(BECENEV).find(([k, l]) => ![...v].some(x => kulcs(x.nev) === k.toLowerCase()) && [k, ...l].some(n => benne(t, n)));
    if (mas) ki.ismeretlen = VAROS_HU[mas[0]] || mas[0];
    return ki;
}

async function keruletKeres(szoveg, varos) {
    const t = szavakra(szoveg).join(" ");
    const { k } = await helyek();
    return k.filter(x => x.varos === varos).map(x => ({ x, n: [x.nev, x.nev_ro, ...String(x.aliasok || "").split(",")].filter(n => n && benne(t, n)).sort((a, b) => b.length - a.length)[0] }))
        .filter(r => r.n).sort((a, b) => b.n.length - a.n.length).map(r => r.x)[0] || null;
}

async function varosCim(nev, ny) {
    if (String(nev).startsWith("megye:")) {
        const m = nev.slice(6);
        return ny === "hu" ? `${megyek.magyarNev(m) || m} megye` : ny === "ro" ? `județul ${m}` : `${m} county`;
    }
    const x = (await helyek()).v.find(a => a.nev === nev);
    if (ny !== "hu" && x && x.nev_ro) return x.nev_ro;
    const h = Object.entries(VAROS_HU).find(([k]) => kulcs(k) === kulcs(nev));
    return h ? h[1] : nev;
}

// ---------- keresési feltételek a mondatból ----------

const SZAMNEV = { egy: 1, ket: 2, ketto: 2, harom: 3, negy: 4, ot: 5, o: 1, doua: 2, trei: 3, patru: 4, cinci: 5, one: 1, two: 2, three: 3, four: 4, five: 5 };

function feltetelek(szoveg) {

    let t = " " + sima(szoveg).replace(/€/g, " euro ").replace(/(\d)[ .](?=\d{3}(?!\d))/g, "$1").replace(/(\d),(\d{3})(?!\d)/g, "$1$2") + " ";
    const f = {};

    if (/\b(kiado|kivenn|kiven\w* egy|berel|berbe|berle|alberlet|inchiri|chirie|rent|lease|to let)/.test(t)) f.ugylet = "kiado";
    else if (/\b(elado|megvenn|vasarol|vennek|venni|vanzare|cumpar|for sale|buy)/.test(t)) f.ugylet = "elado";

    if (/\b(garzon|garsonier|studio)/.test(t)) { f.tipus = "lakas"; f.min_szoba = f.max_szoba = 1; }
    else if (/\b(telek|telk|teren|plot|land)/.test(t)) f.tipus = "telek";
    else if (/\b(uzlet|spatiu comercial|spatii comerciale|shop|commercial)/.test(t)) f.tipus = "kereskedelmi";
    else if (/\b(irodahely|elado iroda|kiado iroda|birou|birouri|office)\w*/.test(t)) f.tipus = "iroda";
    else if (/\b(haz|hazat|hazak|hazakat|hazam\w*|csaladi haz\w*|kertes haz\w*|casa|case|vila|house|houses|home)\b/.test(t)) f.tipus = "haz";
    else if (/\b(lakas|alberlet|apartament|apartment|flat|tombhaz)/.test(t)) f.tipus = "lakas";

    // szobák
    const sz = t.match(/\b(\d|egy|ketto|ket|harom|negy|ot|o|doua|trei|patru|cinci|one|two|three|four|five)\s*-?\s*(?:(?:-|vagy|es|sau|or|to)\s*(\d)\s*)?(?:szob|camer|room|bed)/);
    if (sz) {
        const a = Number(sz[1]) || SZAMNEV[sz[1]], b = Number(sz[2]) || a;
        f.min_szoba = Math.min(a, b); f.max_szoba = Math.max(a, b);
        if (/\b(legalabb|minimum|min|cel putin|at least)\.?\s*$/.test(t.slice(0, sz.index))) delete f.max_szoba;
        t = t.replace(sz[0], " # ");
    }

    // ezres: "60-80 ezer", "80 ezerig", "80k", "80 de mii"
    const EZER = "\\s*(?:de\\s+)?(?:ezer|mii|mie|k\\b|thousand)";
    t = t.replace(new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*(-|–|es|si|and|to|la|until)\\s*(\\d+(?:[.,]\\d+)?)${EZER}`, "g"), (m, a, k, b) => `${1000 * parseFloat(a.replace(",", "."))} ${k} ${1000 * parseFloat(b.replace(",", "."))}`);
    t = t.replace(new RegExp(`(\\d+(?:[.,]\\d+)?)${EZER}`, "g"), (m, a) => String(1000 * parseFloat(a.replace(",", "."))) + " ");

    const MAX = /^\s*(?:euro\w*|eur)?\s*-?\s*(?:ig\b|alatt|alatti|maximum|max\b)|(?:legfeljebb|maximum|maxim|max\.?|sub|pana la|pana in|under|below|up to|less than|kevesebb mint|kisebb mint)\s*$/;
    const MIN = /^\s*(?:euro\w*|eur)?\s*-?\s*(?:tol\b|felett|folott|feletti|folotti|plusz)|(?:legalabb|minimum|min\.?|peste|cel putin|over|above|at least|more than|tobb mint|nagyobb mint)\s*$/;
    const irany = (elott, utan) => {
        const e = elott.slice(-18), u = utan.slice(0, 22);
        return MAX.test(u) || MAX.test(e) ? "max" : MIN.test(u) || MIN.test(e) ? "min" : "";
    };

    // alapterület
    const NM = "\\s*(?:m2|nm\\b|mp\\b|sqm|sq m|negyzetmet\\w*|metri patrati|square met\\w*|m\\b)";
    let m = t.match(new RegExp(`(\\d+)\\s*(?:-|–|es|si|and|to)\\s*(\\d+)${NM}`));
    if (m) { f.min_nm = Math.min(+m[1], +m[2]); f.max_nm = Math.max(+m[1], +m[2]); t = t.replace(m[0], " # "); }
    else if ((m = t.match(new RegExp(`(\\d+)${NM}`)))) {
        const v = +m[1], ir = irany(t.slice(0, m.index), t.slice(m.index + m[0].length));
        f.nm = v;
        if (ir === "max") f.max_nm = v; else if (ir === "min") f.min_nm = v;
        else { f.min_nm = Math.round(v * 0.87); f.max_nm = Math.round(v * 1.13); }
        t = t.replace(m[0], " # ");
    }

    // ár
    const ar = v => (f.ugylet !== "kiado" && v < 1000 && v >= 15 ? v * 1000 : v);
    const elfogad = (v, mellette) => v >= (f.ugylet === "kiado" ? 50 : 1000) || mellette;
    m = t.match(/(\d+)\s*(?:euro\w*|eur)?\s*(?:-|–|es|si|and|to|la)\s*(\d+)/);
    if (m && elfogad(+m[2], /euro|eur\b|kozott|kozti|intre|between/.test(t))) {
        f.min_ar = Math.min(ar(+m[1]), ar(+m[2])); f.max_ar = Math.max(ar(+m[1]), ar(+m[2]));
    } else {
        for (const x of t.matchAll(/\d+/g)) {
            const v = +x[0], utan = t.slice(x.index + x[0].length), ir = irany(t.slice(0, x.index), utan);
            if (!elfogad(v, ir || /^\s*(euro|eur\b)/.test(utan))) continue;
            if (ir === "min") f.min_ar = ar(v); else f.max_ar = ar(v);
        }
    }

    if (/\b(legolcsobb|cele? mai ieftin|cheapest)/.test(t)) f.rendezes = "legolcsobb";
    else if (/\b(legdragabb|cele? mai scump|most expensive)/.test(t)) f.rendezes = "legdragabb";
    else if (/\b(legujabb|legfrissebb|cele? mai noi|newest|latest)/.test(t)) f.rendezes = "legujabb";
    else if (/\b(legnagyobb|cele? mai mare|largest|biggest)/.test(t)) f.rendezes = "legnagyobb";

    return f;
}

const KONKRET = ["min_ar", "max_ar", "min_nm", "max_nm", "min_szoba", "max_szoba"];
const konkret = f => new Set(KONKRET.filter(k => f[k]).map(k => k.slice(4))).size;

const lokalis = { hu: "hu-HU", ro: "ro-RO", en: "en-GB" };
const szam = (n, ny) => Number(n).toLocaleString(lokalis[ny]).replace(/[\u00a0\u202f]/g, " ");

// "lakás, eladó, 2 szoba, 80 000 €-ig"
function leir(f, ny) {
    const x = TX[ny], ki = [x.tipus[f.tipus || "lakas"], x.ugylet[f.ugylet || "elado"]];
    const sav = (a, b, e) => (a && b ? (a === b ? `${szam(a, ny)} ${e}` : `${szam(a, ny)}-${szam(b, ny)} ${e}`) : b ? tolt(x.legfeljebb, { v: `${szam(b, ny)} ${e}` }) : tolt(x.legalabb, { v: `${szam(a, ny)} ${e}` }));
    if (f.min_szoba || f.max_szoba) ki.push(sav(f.min_szoba, f.max_szoba, f.max_szoba === 1 ? x.szoba1 : x.szoba));
    if (f.min_ar || f.max_ar) ki.push(sav(f.min_ar, f.max_ar, "€"));
    if (f.min_nm || f.max_nm) ki.push(sav(f.min_nm, f.max_nm, "m²"));
    return ki.join(", ");
}

const szuro = (f, varos, kerulet) => ({
    varos, tipus: f.tipus || "lakas", ugylet: f.ugylet || "elado", keruletek: kerulet ? [kerulet.nev] : [],
    minAr: f.min_ar, maxAr: f.max_ar, minNm: f.min_nm, maxNm: f.max_nm, minSzoba: f.min_szoba, maxSzoba: f.max_szoba
});

async function keresValasz(f, varos, kerulet, ny) {

    const x = TX[ny];
    const hely = await varosCim(varos, ny) + (kerulet ? `, ${ny === "hu" ? kerulet.nev : kerulet.nev_ro || kerulet.nev}` : "");
    const kerd = (g, k) => adatok.hirdetesKereses({ ...g, varos, kerulet: k ? k.nev : undefined });
    const lista = r => r.hirdetesek.map(h => h.id);

    const r = await kerd(f, kerulet);
    if (r.hiba) return { valasz: tolt(x.nincsVaros, { v: hely }), gombok: [{ cim: x.gombIngatlanok, hova: "properties" }] };

    if (r.talalatok_szama) {
        const legolcsobb = Math.min(...r.hirdetesek.map(h => h.ar_eur));
        return {
            valasz: `${tolt(r.talalatok_szama === 1 ? x.talalat1 : x.talalat, { n: szam(r.talalatok_szama, ny) })} ${leir(f, ny)} (${hely}).${f.rendezes === "legolcsobb" ? ` ${tolt(x.legolcsobb, { v: szam(legolcsobb, ny) })}` : ""}`,
            hirdetesek: lista(r),
            gombok: [{ cim: x.gombMind, szuro: szuro(f, varos, kerulet) }]
        };
    }

    // Nincs ilyen: egy feltételt elengedve mennyi van?
    const nelkul = (...k) => { const g = { ...f }; k.forEach(y => delete g[y]); return g; };
    const probak = [
        kerulet && [f, null, x.engedKerulet],
        f.max_ar && [{ ...f, max_ar: Math.round(f.max_ar * 1.2) }, kerulet, tolt(x.engedAr, { v: szam(f.max_ar * 1.2, ny) })],
        (f.min_nm || f.max_nm) && [nelkul("min_nm", "max_nm"), kerulet, x.engedNm],
        (f.min_szoba || f.max_szoba) && [nelkul("min_szoba", "max_szoba"), kerulet, x.engedSzoba],
        (f.min_ar || f.max_ar) && [nelkul("min_ar", "max_ar"), kerulet, x.engedArMind]
    ].filter(Boolean);
    for (const [g, k, sz] of probak) {
        const r2 = await kerd(g, k);
        if (r2.talalatok_szama) return {
            valasz: `${tolt(x.nincs, { mi: leir(f, ny), hely })} ${tolt(x.deVan, { mit: sz, n: szam(r2.talalatok_szama, ny) })}`,
            hirdetesek: lista(r2), gombok: [{ cim: x.gombMind, szuro: szuro(g, varos, k) }]
        };
    }
    return { valasz: `${tolt(x.nincs, { mi: leir(f, ny), hely })} ${x.nincsTipp}`, gombok: [{ cim: x.gombIgeny, hova: "igenyek" }, { cim: x.gombIngatlanok, szuro: szuro({ tipus: f.tipus, ugylet: f.ugylet }, varos) }] };

}

async function piacValasz(f, varos, ny, legdragabb) {
    const x = TX[ny];
    const r = await adatok.piaciAdatok({ varos, tipus: f.tipus, ugylet: f.ugylet });
    const hely = await varosCim(varos, ny);
    const gombok = [{ cim: x.gombStat, hova: "market" }];
    if (r.hiba || !r.hirdetesek) return { valasz: tolt(x.nincsAdat, { v: hely }), gombok };
    const ki = [tolt(x.piac, { mi: leir({ tipus: f.tipus, ugylet: f.ugylet }, ny), hely, a: szam(r.atlag_eur_nm, ny), m: szam(r.median_eur_nm, ny), n: szam(r.hirdetesek, ny), ar: szam(r.median_ar_eur, ny) })];
    const megye = String(varos).startsWith("megye:");
    const reszek = (r.varosreszek || r.varosok || []).slice().sort((a, b) => (legdragabb ? b.atlag - a.atlag : a.atlag - b.atlag)).slice(0, 4);
    if (reszek.length > 1) {
        const { k } = await helyek();
        const sorok = [];
        for (const p of reszek) {
            const ker = k.find(y => y.nev === p.kerulet);
            const nev = megye ? await varosCim(p.varos, ny) : ny === "hu" ? p.kerulet : (ker && ker.nev_ro) || p.kerulet;
            sorok.push(`- **${nev}**: ${szam(p.atlag, ny)} €/m²`);
        }
        ki.push(legdragabb ? x.legdragabbReszek : x.legolcsobbReszek, sorok.join("\n"));
    }
    ki.push(x.kertAr);
    return { valasz: ki.join("\n\n"), gombok };
}

async function becslesValasz(f, varos, kerulet, belepve, ny) {
    const x = TX[ny];
    const gombok = [{ cim: x.gombErtek, hova: "valuation" }];
    if (!f.nm || String(varos).startsWith("megye:")) return { valasz: x.becsMehet, gombok };
    if (!belepve) return { valasz: x.becsBelep, gombok: [{ cim: x.gombBelep, hova: "belepes" }, ...gombok] };
    const r = await adatok.ertekbecsles({ varos, tipus: f.tipus, ugylet: f.ugylet, nm: f.nm, szobak: f.min_szoba, kerulet: kerulet && kerulet.nev }, true);
    if (r.hiba || !r.becsult_ar_eur) return { valasz: x.becsNincs, gombok };
    return { valasz: tolt(x.becs, { ar: szam(r.becsult_ar_eur, ny), a: szam(r.also_eur, ny), b: szam(r.felso_eur, ny), n: r.osszevetett_hirdetesek }), gombok };
}

// ---------- keresés a Súgó szövegében ----------

function egyezes(q, w) {
    if (q === w) return 1;
    let p = 0;
    while (p < q.length && p < w.length && q[p] === w[p]) p++;
    return p >= 4 && p >= Math.max(q.length, w.length) * 0.65 ? 0.8 : 0;
}

function sugoKeres(szoveg, ny) {
    const { reszek, df } = sugo()[ny];
    const q = [...new Set(szavakra(szoveg).filter(w => w.length > 2 && !STOP.has(w)))];
    if (!q.length) return { lista: [], fedes: 0 };
    const suly = w => Math.log(1 + reszek.length / (df.get(w) || 1));
    const lista = reszek.map(r => {
        let p = 0, db = 0;
        q.forEach(k => {
            let c = 0, t = 0;
            r.cimSz.forEach(w => { const e = egyezes(k, w); if (e) c = Math.max(c, e * suly(w)); });
            r.torzsSz.forEach(w => { const e = egyezes(k, w); if (e) t = Math.max(t, e * suly(w)); });
            if (c || t) db++;
            p += c * 2 + t;
        });
        return { r, p: p * (0.4 + 0.6 * db / q.length), fedes: db / q.length, db };
    }).filter(x => x.p > 0).sort((a, b) => b.p - a.p);
    return { lista, szo: q.length };
}

// ---------- a megválaszolatlan kérdések (név nélkül) ----------

async function felir(kerdes, ny) {
    // elérhetőség, hosszabb számsor ne kerüljön be
    const t = String(kerdes).replace(/\S+@\S+/g, "…").replace(/https?:\/\/\S+/g, "…").replace(/\+?\d[\d\s./-]{5,}\d/g, "…").replace(/\s+/g, " ").trim().slice(0, 200);
    if (t.length < 4) return;
    try {
        await db.query(`INSERT INTO segito_kerdesek (kulcs, kerdes, nyelv) VALUES ($1, $2, $3)
            ON CONFLICT (kulcs) DO UPDATE SET db = segito_kerdesek.db + 1, utolso = NOW()`, [ny + ":" + szavakra(t).join(" ").slice(0, 200), t, ny]);
        if (Math.random() < 0.05) {
            await db.query("DELETE FROM segito_kerdesek WHERE utolso < NOW() - INTERVAL '90 days'");
            await db.query("DELETE FROM segito_kerdesek WHERE id NOT IN (SELECT id FROM segito_kerdesek ORDER BY utolso DESC LIMIT 500)");
        }
    } catch (e) { console.error("Segítő, kérdés felírása:", e.message); }
}

// ---------- a válasz ----------

function szandek(t, ny) {
    return SZANDEKOK.find(s => s[ny] && s[ny].test(t) && !(s.nem && s.nem.test(t)));
}

function szandekValasz(s, ny, ctx) {
    const x = TX[ny];
    const r = s.sugo && resz(ny, s.sugo);
    const gombok = (s.gombok || []).filter(g => !(g[1] === "belepes" && ctx.belepve)).map(([k, hova]) => ({ cim: GOMB[ny][k], hova }));
    if (r) gombok.push({ cim: tolt(x.gombSugo, { v: r.temaCim }), hova: "sugo/" + r.tema });
    return { valasz: s.szoveg ? x[s.szoveg] : reszSzoveg(r), gombok };
}

async function egyKerdes(szoveg, elozo, ctx) {

    const ny = nyelv(szoveg, ctx.lang);
    const x = TX[ny];
    const t = szavakra(szoveg).join(" ");

    const kod = szoveg.match(/\bip\s*-?\s*(\d{1,7})\b/i) || szoveg.trim().match(/^#\s*(\d{1,7})$/);
    if (kod) return { ny, valasz: tolt(x.kod, { n: kod[1] }), gombok: [{ cim: tolt(x.gombKod, { n: kod[1] }), hova: "listing/" + kod[1] }] };

    let f = feltetelek(szoveg);
    const hely = await helyKeres(szoveg);
    const sajatHely = hely.megye ? "megye:" + hely.megye : hely.varos;
    const ertek = /\b(mennyit er|mennyit erhet|ertekbecs|erteke\b|felbecsul|becsuld|cat valoreaza|cat face|evalua|valoarea|worth|valuation|value of)/.test(t);
    const piac = /\b(negyzetmeterar|atlagar|atlagos ar|median\w* ar|m2 ar|arak$|arak (a|az|most|itt)\b|ingatlanarak|lakasarak|hazarak|telekarak|pret\w* mediu|pret\w* pe m|preturi\w*|average price|prices?|price per)/.test(t)
        || /\b(legolcsobb|legdragabb|olcsobb|dragabb|olcso|draga|ieftin\w*|scump\w*|cheap\w*|expensive)\b.*\b(negyed|kerulet|varosresz|kornyek|resze|cartier|zona|neighbou?rhood|district|area)|\b(negyed|kerulet|varosresz|cartier|zona|neighbou?rhood|district|area)\w*\b.*\b(legolcsobb|legdragabb|olcso|draga|ieftin|scump|cheap|expensive)/.test(t)
        || /\b(mennyibe kerul|mennyi egy|cat costa|how much (is|are|does))\b.*\b(lakas|haz\b|telek|garzon|apartament|casa|teren|flat|apartment|house|plot|studio)/.test(t);
    const hogyan = /\b(hogyan|hogy|hol|miert|mi az|mit jelent|mire jo|lehet|cum|unde|de ce|ce inseamna|how|where|why|what does|can i)\b/.test(t);

    // Ismert kérdés (a konkrét keresést nem előzi meg: „2 szobás lakás 80 ezerig”)
    const erosKereses = f.tipus && konkret(f) || konkret(f) >= 2;
    const s = szandek(t, ny);
    if (s && (s.eros || !erosKereses) && !(piac && !s.eros) && !(ertek && !s.eros)) return { ny, ...szandekValasz(s, ny, ctx) };

    if (hely.ismeretlen && (erosKereses || f.tipus || piac || ertek)) {
        return { ny, valasz: tolt(x.nincsVaros, { v: hely.ismeretlen }), gombok: [{ cim: x.gombIngatlanok, hova: "properties" }] };
    }

    // „és 3 szobás?”, „és Brassóban?”: az előző keresés folytatása
    let folytat = false;
    const rovid = t.split(" ").length <= 7;
    if (elozo && rovid && !hogyan && !ertek && !piac && (konkret(f) || sajatHely || f.rendezes || f.ugylet || f.tipus) && !(f.tipus && konkret(f))) {
        const uj = { ...f };
        // eladóról kiadóra váltva az ár mást jelent, azt nem visszük tovább
        const ugyanaz = !f.ugylet || f.ugylet === (elozo.f.ugylet || "elado");
        ["ar", "nm", "szoba"].filter(k => k !== "ar" || ugyanaz).forEach(k => { if (!uj["min_" + k] && !uj["max_" + k]) { uj["min_" + k] = elozo.f["min_" + k]; uj["max_" + k] = elozo.f["max_" + k]; } });
        f = { ...uj, tipus: f.tipus || elozo.f.tipus, ugylet: f.ugylet || elozo.f.ugylet, rendezes: f.rendezes };
        folytat = true;
    }

    const varos = sajatHely || (folytat && elozo.varos) || ctx.varos;
    if (varos) {
        const ker = String(varos).startsWith("megye:") ? null : await keruletKeres(szoveg, varos);
        const kerulet = ker || (folytat && !sajatHely ? elozo.kerulet : null);
        if (ertek) return { ny, ...(await becslesValasz(f, varos, kerulet, ctx.belepve, ny)) };
        if (piac) return { ny, ...(await piacValasz(f, varos, ny, /legdragabb|dragabb|draga|scump|expensive/.test(t))) };
        const keres = /\b(keres\w*|talal\w*|van|vannak|mutas\w*|elado|kiado|szeretnek|caut\w*|gasesc|arata\w*|aveti|exista|looking|find|show|search|any)\b/.test(t);
        if (folytat || erosKereses || konkret(f) || (f.tipus && (sajatHely || ker || f.rendezes || (keres && !hogyan) || rovid && !hogyan))) {
            return { ny, ...(await keresValasz(f, varos, kerulet, ny)), kereses: { f, varos, kerulet } };
        }
    } else if (ertek) return { ny, valasz: x.becsMehet, gombok: [{ cim: x.gombErtek, hova: "valuation" }] };

    // Elgépelve is ismerős?
    const j = javit(szoveg, ny);
    if (j !== t) {
        const s2 = szandek(j, ny);
        if (s2) return { ny, ...szandekValasz(s2, ny, ctx) };
    }

    // A Súgó szövegében
    const { lista, szo } = sugoKeres(j, ny);
    const elso = lista[0];
    if (elso && elso.p >= 5 && elso.fedes >= 0.6 && (elso.db >= 2 || szo === 1)) {
        return { ny, valasz: reszSzoveg(elso.r), gombok: [{ cim: tolt(x.gombSugo, { v: elso.r.temaCim }), hova: "sugo/" + elso.r.tema }] };
    }

    // Nem tudjuk biztosan: nem találgatunk
    const kozel = [...new Map(lista.filter(y => y.p >= 2.5).slice(0, 8).map(y => [y.r.tema, y])).values()].slice(0, 3);
    return {
        ny, nemTudta: true,
        valasz: kozel.length ? x.talan : x.nemTudom,
        gombok: [...kozel.map(y => ({ cim: md(y.r.temaCim), hova: "sugo/" + y.r.tema })), { cim: x.gombKapcsolat, hova: "jogi/impresszum" }]
    };

}

// uzenetek: [{ role, content }] – az utolsó a mostani kérdés
async function valasz({ uzenetek, lang, varos, belepve, naplo = true }) {

    const sajat = (Array.isArray(uzenetek) ? uzenetek : []).filter(m => m && m.role === "user" && typeof m.content === "string" && m.content.trim()).map(m => m.content.trim().slice(0, 300));
    if (!sajat.length) return { hiba: "ures" };
    const ctx = { lang: NYELVEK.includes(lang) ? lang : "hu", varos: varos || null, belepve: !!belepve };

    // Egy rövid folytatás („és 3 szobás?”) nyelve a beszélgetésé
    if (sajat.length > 1) ctx.lang = nyelv(sajat.slice(-4, -1).join(" "), ctx.lang);

    // Az előző kérdésekből csak a keresés feltételei kellenek a folytatáshoz
    let elozo = null;
    for (const k of sajat.slice(-4, -1)) {
        const f = feltetelek(k), h = await helyKeres(k);
        const v = h.megye ? "megye:" + h.megye : h.varos;
        if (!(f.tipus || konkret(f) || v && elozo)) continue;
        const uj = { ...f };
        if (elozo && !(f.tipus && konkret(f))) {
            ["ar", "nm", "szoba"].forEach(x => { if (!uj["min_" + x] && !uj["max_" + x]) { uj["min_" + x] = elozo.f["min_" + x]; uj["max_" + x] = elozo.f["max_" + x]; } });
            uj.tipus = f.tipus || elozo.f.tipus; uj.ugylet = f.ugylet || elozo.f.ugylet;
        }
        const hol = v || (elozo && elozo.varos) || ctx.varos;
        elozo = { f: uj, varos: hol, kerulet: hol && !String(hol).startsWith("megye:") ? await keruletKeres(k, hol) : null };
    }

    const kerdes = sajat[sajat.length - 1];
    const v = await egyKerdes(kerdes, elozo, ctx);
    if (v.nemTudta && naplo) await felir(kerdes, v.ny);
    return { valasz: v.valasz, hirdetesek: v.hirdetesek || [], gombok: (v.gombok || []).slice(0, 4), nemTudta: !!v.nemTudta };

}

module.exports = { valasz, _belso: { feltetelek, nyelv, sugo } };
