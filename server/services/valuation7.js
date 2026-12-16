// ============================================================
//  Értékbecslő – 7. változat (2026. december)
//
//  A 6. változat (árarány-modell + átszámolt hasonlók) mellé:
//
//  1) Gépi tanulás: gradient boosting döntési fákkal (lib/gbm.js) a log(€/m²)-re.
//     Megtalálja azokat az összefüggéseket is, amiket a modell nem ír elő
//     (pl. a kerület és a méret együttese, a pontos hely a városon belül).
//
//  2) Keverés a mért hibák alapján: minden hirdetést a többiből becsülünk
//     (5-szörös keresztvalidáció, az ikrek is kimaradnak), és a két módszer
//     keverési arányát + a rendszeres eltérést (torzítást) úgy választjuk,
//     hogy ezen a hiba a legkisebb legyen. Ha a keverék nem legalább 1 %-kal
//     jobb a 6. változatnál, a becslés marad a 6. változaté (nincs romlás).
//
//  3) Kalibrált ársáv (konformális előrejelzés): a sáv nem "érzésre" készül,
//     hanem a keresztvalidáció valós hibáiból – úgy, hogy az esetek ~80 %-ában
//     a valódi hirdetési ár a sávon belül legyen. Ahol a két módszer eltér
//     egymástól (bizonytalanabb eset), a sáv arányosan szélesebb.
//
//  4) A megbízhatóság a sáv szélességéből jön: szűk sáv = megbízható.
//
//  A kalibráció városonként / típusonként / ügyletenként egyszer készül, és
//  amíg a hirdetések nem változnak, a memóriában marad.
// ============================================================

const v6 = require("./valuation");
const gbm = require("../lib/gbm");
const allapotok = require("./allapotok");

const B = v6._belso;

const SZINT = 0.80;          // a széles ársáv lefedettsége
const SZINT_SZUK = 0.50;     // a "valószínű" (szűk) ársáv lefedettsége
const MIN_HIRDETES = 30;     // ennél kevesebb hirdetésnél a 6. változat marad
const JAVULAS = 0.01;        // ennyivel kell jobbnak lennie a keveréknek

const median = l => { if (!l.length) return NaN; const s = [...l].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const atlag = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN;
const kvantilis = (l, p) => { const s = [...l].sort((a, b) => a - b); if (!s.length) return NaN; const k = Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1)); return s[k]; };

function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

const km = (ax, ay, bx, by) => {
    const dx = (ax - bx) * 111.32 * Math.cos(((ay + by) / 2) * Math.PI / 180), dy = (ay - by) * 110.57;
    return Math.sqrt(dx * dx + dy * dy);
};

// ---------- jellemzők a döntési fákhoz ----------

//  A hely (kerület / település) "árszintje": a tanító hirdetések log(€/m²)-ének
//  átlaga, a városi átlag felé húzva (kevés hirdetésnél jobban). A tanító soroknál
//  saját maguk nélkül (különben a fa a saját árát "látná").
function helyKodolas(tanito) {
    const ERO = 5;
    const glob = atlag(tanito.map(i => Math.log(i.arNm)));
    const ossz = new Map();
    tanito.forEach(i => {
        if (!i._hely) return;
        const o = ossz.get(i._hely) || { s: 0, n: 0 };
        o.s += Math.log(i.arNm); o.n++;
        ossz.set(i._hely, o);
    });
    return {
        glob,
        ertek(i, sajatNelkul) {
            if (!i._hely || !ossz.has(i._hely)) return NaN;
            const o = ossz.get(i._hely);
            const s = o.s - (sajatNelkul ? Math.log(i.arNm) : 0), n = o.n - (sajatNelkul ? 1 : 0);
            return (s + ERO * glob) / (n + ERO) - glob;
        }
    };
}

function kozepPont(pool) {
    const p = pool.filter(i => i._pontos);
    if (p.length < 5) return null;
    return { x: median(p.map(i => i.x)), y: median(p.map(i => i.y)) };
}

function jellemzo(i, kod, kozep, sajatNelkul) {
    const nm = Number(i.nm);
    const sz = Number(i.szobak) || NaN;
    const pont = i._pontos && Number.isFinite(i.x) && Number.isFinite(i.y);
    return [
        Math.log(nm),
        sz,
        Number.isFinite(sz) ? nm / sz : NaN,
        i._emelet ?? NaN,
        i._ossz ?? NaN,
        i._emelet === null || i._emelet === undefined ? NaN : (i._emelet === 0 ? 1 : 0),
        i._emelet === null || i._emelet === undefined || i._ossz === null || i._ossz === undefined ? NaN : (i._legfelso ? 1 : 0),
        i._szint ?? NaN,
        i._ev ?? NaN,
        i._uj ? 1 : 0,
        kod.ertek(i, sajatNelkul),
        pont && kozep ? km(i.x, i.y, kozep.x, kozep.y) : NaN,
        pont ? i.x : NaN,
        pont ? i.y : NaN,
        Number(i.telek_nm) > 0 ? Math.log(Number(i.telek_nm)) : NaN
    ];
}

function fakTanitasa(tanito, opts = {}) {
    const kod = helyKodolas(tanito);
    const kozep = kozepPont(tanito);
    const X = tanito.map(i => jellemzo(i, kod, kozep, true));
    const y = tanito.map(i => Math.log(i.arNm));
    const minLevel = Math.max(5, Math.min(12, Math.round(tanito.length / 40)));
    const modell = gbm.tanit(X, y, { minLevel, mag: 7, ...opts });
    return { modell, kod, kozep };
}

// A fák becslése (log €/m²) – a méret kis eltolásaival átlagolva, hogy 1 m²
// eltérés ne okozzon ugrást (a döntési fa lépcsős)
function fakJosol(f, i, fakSzama) {
    const egy = cel => gbm.josol(f.modell, jellemzo(cel, f.kod, f.kozep, false), fakSzama);
    const nm = Number(i.nm);
    return atlag([0.97, 0.985, 1, 1.015, 1.03].map(k => egy({ ...i, nm: nm * k })));
}

// ---------- a 6. változat becslése egy hirdetésre (ahogy a becsles() csinálja) ----------

function params6(i, ctx) {
    return {
        tipus: ctx.tipus, ugylet: ctx.ugylet, nm: i.nm, szobak: i.szobak, kerulet: i.kerulet, allapot: i.allapot,
        emelet: B.emeletSzam(i.emelet), emeletOssz: B.emeletOssz(i.emelet), telepules: i.telepules || "",
        telek_nm: i.telek_nm, jelleg: i.telek_jelleg, evszam: i.evszam, uj: i._uj ? "1" : "0",
        x: i._pontos ? i.x : null, y: i._pontos ? i.y : null, hely_pontossag: i._pontos ? i.hely_pontossag : null
    };
}

function becslo6(tanito, ctx) {
    const o = { csakSzam: true, pontokKeszek: true };
    const m = B.modellIllesztes(tanito, ctx);
    const elo = B.modellTenyezok(tanito, m);
    let uj = null;
    const ujFn = () => {
        if (!uj) {
            const ctx4 = { ...ctx, regiMeret: true };
            const m4 = B.modellIllesztes(tanito, ctx4);
            uj = { ctx4, m4, elo4: B.modellTenyezok(tanito, m4) };
        }
        return uj;
    };
    return i => {
        const p = params6(i, ctx);
        let ar;
        if (B.otodik(ctx) && i._uj) {
            const u = ujFn();
            ar = B.szamol4(tanito, p, u.ctx4, { ...o, modell: u.m4, elo: u.elo4 });
        } else if (B.otodik(ctx)) {
            ar = B.szamol(tanito, p, ctx, { ...o, modell: m, elo });
        } else {
            ar = B.szamol4(tanito, p, ctx, { ...o, modell: m, elo });
        }
        return Number(ar) > 0 ? Math.log(Number(ar) / Number(i.nm)) : NaN;
    };
}

// ---------- kalibráció (keresztvalidáció) ----------

async function kalibral(varos, tipus, ugylet) {

    await allapotok.kesz();
    const ctx = await B.kornyezet(varos, tipus, ugylet);
    const rows = await B.adatok(varos, ctx.tipus, ctx.ugylet);
    const { pool } = B.tisztitPool(rows, null, ctx);
    B.pontosHelyek(pool);

    const n = pool.length;
    const alap = { varos, tipus: ctx.tipus, ugylet: ctx.ugylet, n, ctx, ujjlenyomat: ujjlenyomat(pool) };
    if (n < MIN_HIRDETES) return { ...alap, hasznalhato: false, ok: "kevés hirdetés" };

    const K = n >= 60 ? 5 : 10;
    const hajtas = new Map(pool.map(i => [i.id, hash(i.id) % K]));

    const a = new Array(n).fill(NaN);          // 6. változat (log €/m²)
    const gorbek = new Array(n);               // a fák becslése 25 fánként
    const y = pool.map(i => Math.log(i.arNm));
    const index = new Map(pool.map((i, k) => [i.id, k]));

    for (let f = 0; f < K; f++) {
        const teszt = pool.filter(i => hajtas.get(i.id) === f);
        if (!teszt.length) continue;
        const tanito = pool.filter(i => hajtas.get(i.id) !== f && !teszt.some(t => B.ikrek(i, t) || (B.tisztaLink(i.link) && B.tisztaLink(i.link) === B.tisztaLink(t.link))));
        if (tanito.length < 10) continue;

        const e6 = becslo6(tanito, ctx);
        teszt.forEach(t => { a[index.get(t.id)] = e6(t); });

        // A fák: a teszt-hajtáson 25 fánként mérve (ebből választjuk a fák számát)
        const kod = helyKodolas(tanito);
        const kozep = kozepPont(tanito);
        const X = tanito.map(i => jellemzo(i, kod, kozep, true));
        const yt = tanito.map(i => Math.log(i.arNm));
        const tX = teszt.map(i => jellemzo(i, kod, kozep, false));
        const minLevel = Math.max(5, Math.min(12, Math.round(tanito.length / 40)));
        const mdl = gbm.tanit(X, yt, { minLevel, mag: 7, ellenorzes: { X: tX, y: teszt.map(i => Math.log(i.arNm)) } });
        teszt.forEach((t, k) => { gorbek[index.get(t.id)] = mdl.gorbe.map(g => g.josolt[k]); });

        // ne foglalja le sokáig a szervert
        await new Promise(r => setImmediate(r));
    }

    const jo = pool.map((_, k) => k).filter(k => Number.isFinite(a[k]) && gorbek[k] && gorbek[k].length);
    if (jo.length < MIN_HIRDETES) return { ...alap, hasznalhato: false, ok: "kevés becsülhető hirdetés" };

    // A fák száma: ahol a keresztvalidált hiba a legkisebb
    const pontok = gorbek[jo[0]].length;
    let legjobbT = pontok - 1, legjobbHiba = Infinity;
    for (let t = 0; t < pontok; t++) {
        const h = atlag(jo.map(k => Math.abs(y[k] - gorbek[k][t])));
        if (h < legjobbHiba) { legjobbHiba = h; legjobbT = t; }
    }
    const fakSzama = (legjobbT + 1) * 25;
    const b = new Array(n).fill(NaN);
    jo.forEach(k => { b[k] = gorbek[k][legjobbT]; });

    // A keverés: arány (w) és torzítás (c), a legkisebb átlagos abszolút hibára
    const hiba = (w, c) => atlag(jo.map(k => Math.abs(y[k] - (w * a[k] + (1 - w) * b[k]) - c)));
    const hiba6 = hiba(1, 0);
    let w = 1, c = 0, h7 = hiba6;
    for (let s = 0; s <= 20; s++) {
        const ww = s / 20;
        const cc = median(jo.map(k => y[k] - (ww * a[k] + (1 - ww) * b[k])));
        const hh = hiba(ww, cc);
        if (hh < h7) { h7 = hh; w = ww; c = cc; }
    }
    const kevert = h7 <= hiba6 * (1 - JAVULAS);
    if (!kevert) { w = 1; c = 0; h7 = hiba6; }

    // Kalibrált sáv: a hibák a "nehézség" arányában (a két módszer eltérése)
    const becs = k => w * a[k] + (1 - w) * b[k] + c;
    const s0 = median(jo.map(k => Math.abs(y[k] - becs(k)))) || 0.05;
    const nehez = k => Math.sqrt(s0 * s0 + (a[k] - b[k]) ** 2);
    const z = jo.map(k => (y[k] - becs(k)) / nehez(k));
    // véges mintás korrekció (konformális): egy kicsit szélesebb, mint a nyers kvantilis
    const corr = (jo.length + 1) / jo.length;
    const hatarok = szint => { const alfa = (1 - szint) / 2; return [kvantilis(z, Math.max(0, alfa / corr)), kvantilis(z, Math.min(1, 1 - alfa / corr))]; };
    const [zAlso, zFelso] = hatarok(SZINT);
    const [zAlso50, zFelso50] = hatarok(SZINT_SZUK);

    // Mérőszámok (a keresztvalidációból)
    const szazalek = (k, becsles) => Math.abs(Math.exp(becsles - y[k]) - 1) * 100;
    const m6 = jo.map(k => szazalek(k, a[k]));
    const m7 = jo.map(k => szazalek(k, becs(k)));
    const mGbm = jo.map(k => szazalek(k, b[k]));
    const benne = jo.filter(k => { const bb = becs(k), nn = nehez(k); return y[k] >= bb + zAlso * nn && y[k] <= bb + zFelso * nn; }).length;
    const benne50 = jo.filter(k => { const bb = becs(k), nn = nehez(k); return y[k] >= bb + zAlso50 * nn && y[k] <= bb + zFelso50 * nn; }).length;
    const szelesseg = jo.map(k => (Math.exp(zFelso * nehez(k)) - Math.exp(zAlso * nehez(k))) * 100);
    const osszeg = l => ({ medianHiba: Math.round(median(l) * 10) / 10, atlagHiba: Math.round(atlag(l) * 10) / 10, tizSzazalekonBelul: Math.round(l.filter(x => x <= 10).length / l.length * 100) });

    // A végső fák az összes hirdetésen
    const fak = fakTanitasa(pool, { fak: fakSzama });

    return {
        ...alap, hasznalhato: true, kesz: new Date().toISOString(),
        w, c, kevert, fakSzama, s0, zAlso, zFelso, zAlso50, zFelso50, fak, pool,
        meres: {
            n: jo.length, hajtasok: K,
            v6: osszeg(m6), v7: osszeg(m7), fak: osszeg(mGbm),
            savLefedettseg: Math.round(benne / jo.length * 100),
            szukSavLefedettseg: Math.round(benne50 / jo.length * 100),
            savAtlagSzelesseg: Math.round(atlag(szelesseg) * 10) / 10,
            keveresArany6: Math.round(w * 100), torzitasSzazalek: Math.round((Math.exp(c) - 1) * 1000) / 10
        }
    };

}

function ujjlenyomat(pool) {
    let s = 0;
    pool.forEach(i => { s = (s + hash(`${i.id}|${i.ar}|${i.nm}|${i.allapot}|${i.kerulet}|${i.x}`)) >>> 0; });
    return `${pool.length}:${s}`;
}

// ---------- gyorsítótár ----------

const tar = new Map();          // kulcs -> { ujjlenyomat, igeret, ido }
const ELAVUL = 6 * 3600 * 1000; // legalább ennyi időnként újra (a hirdetések változhattak)

async function kalibracio(varos, tipus, ugylet) {
    const kulcs = `${varos}|${tipus || "lakas"}|${ugylet || "elado"}`;
    const most = Date.now();
    const van = tar.get(kulcs);
    if (van && most - van.ido < ELAVUL) return van.igeret;
    const igeret = kalibral(varos, tipus, ugylet).catch(e => { tar.delete(kulcs); throw e; });
    tar.set(kulcs, { igeret, ido: most });
    return igeret;
}

function urit() { tar.clear(); }

// ---------- a becslés ----------

async function becsles(params) {

    const e = await v6.becsles(params);
    if (e.error || !(e.estimate > 0)) return e;

    let k;
    try { k = await kalibracio(String(params.varos || "").trim(), params.tipus || "lakas", params.ugylet || "elado"); }
    catch (err) { console.error("Értékbecslő 7:", err.message); return e; }
    if (!k || !k.hasznalhato) return e;

    const ctx = k.ctx;
    const cel = B.celAdat({ ...params, nm: e.nm }, ctx);
    if (e.segment) cel._uj = e.segment === "uj";

    // Egy konkrét hirdetés becslése: a fák nélküle (és az ikrei nélkül) tanulnak
    let fak = k.fak;
    const kihagy = Number(params.exclude) || null;
    if (kihagy) {
        const sajat = k.pool.find(i => i.id === kihagy);
        const tanito = k.pool.filter(i => i.id !== kihagy && !(sajat && (B.ikrek(i, sajat) || (B.tisztaLink(i.link) && B.tisztaLink(i.link) === B.tisztaLink(sajat.link)))));
        fak = fakTanitasa(tanito, { fak: k.fakSzama });
    }

    const a = Math.log(e.estimate / e.nm);
    const b = fakJosol(fak, cel, k.fakSzama);
    if (!Number.isFinite(b)) return e;

    const log7 = k.w * a + (1 - k.w) * b + k.c;
    const nehez = Math.sqrt(k.s0 * k.s0 + (a - b) ** 2);
    const also = log7 + k.zAlso50 * nehez, felso = log7 + k.zFelso50 * nehez;       // valószínű (50 %)
    const also80 = log7 + k.zAlso * nehez, felso80 = log7 + k.zFelso * nehez;      // széles (80 %)

    const lepes = x => x < 2000 ? 5 : (x < 20000 ? 50 : 100);
    const kerekit = x => Math.round(x / lepes(x)) * lepes(x);
    const arNmKerek = x => x < 50 ? Math.round(x * 10) / 10 : Math.round(x);

    const becsult = kerekit(Math.exp(log7) * e.nm);
    // A megbízhatóság a széles (80 %-os) sáv feléből: ±10 %-on belül megbízható
    const fel = Math.sqrt(Math.exp(felso80 - also80)) - 1;
    const confidence = fel <= 0.10 ? "high" : (fel <= 0.18 ? "medium" : "low");

    return {
        ...e,
        version: 7,
        estimate: becsult,
        arNm: arNmKerek(becsult / e.nm),
        low: kerekit(Math.exp(also) * e.nm),
        high: kerekit(Math.exp(felso) * e.nm),
        lowArNm: arNmKerek(Math.exp(also)),
        highArNm: arNmKerek(Math.exp(felso)),
        low80: kerekit(Math.exp(also80) * e.nm),
        high80: kerekit(Math.exp(felso80) * e.nm),
        confidence,
        method: {
            ...e.method,
            v7: {
                v6Estimate: e.estimate,
                treesEstimate: kerekit(Math.exp(b + (k.kevert ? k.c : 0)) * e.nm),
                v6Weight: Math.round(k.w * 100),
                treesWeight: Math.round((1 - k.w) * 100),
                bandLevel: Math.round(SZINT_SZUK * 100),
                wideBandLevel: Math.round(SZINT * 100),
                blended: k.kevert,
                measuredMedianError: k.meres.v7.medianHiba,
                measuredCoverage: k.meres.szukSavLefedettseg,
                measuredWideCoverage: k.meres.savLefedettseg,
                tested: k.meres.n
            }
        }
    };

}

// Admin: a 7. változat mérése (a kalibráció eredménye) – a 6.-hoz képest
async function teszt(varos, tipus = "lakas", ugylet = "elado") {
    tar.delete(`${varos}|${tipus}|${ugylet}`);
    const k = await kalibracio(varos, tipus, ugylet);
    if (!k.hasznalhato) return { varos, tipus: k.tipus, ugylet: k.ugylet, hirdetesek: k.n, hasznalhato: false, ok: k.ok };
    return { varos, tipus: k.tipus, ugylet: k.ugylet, hirdetesek: k.n, hasznalhato: true, kevert: k.kevert, fakSzama: k.fakSzama, ...k.meres };
}

module.exports = { becsles, teszt, urit, _belso: { kalibral, fakTanitasa, fakJosol, jellemzo } };
