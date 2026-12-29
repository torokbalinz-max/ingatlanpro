// ============================================================
//  A segítő tanuló része: melyik témáról szólhat a mondat?
//
//  Saját, kis modell (softmax-regresszió), külső szolgáltatás nélkül. A mondatból
//  jellemzőket készít (fogalmak, fogalompárok, szavak, szótövek, betűkapcsolatok), és
//  a betanult súlyokkal minden témára esélyt mond. Így azt a mondatot is érti, amelyik
//  szó szerint egyetlen leírt példára sem hasonlít.
//
//  A súlyok a modell.json-ban vannak. Újra kell tanítani, ha változott a témák „minta”
//  vagy „pelda” sora, a mondatok.js, a fogalmak.js vagy a nyelv.js:
//      npm run segito-tanit
//  (a scripts/segito-teszt.js szól, ha a modell régebbi, mint a tanító mondatok)
// ============================================================

const path = require("path");
const fs = require("fs");
const ny = require("./nyelv");

const FAJL = path.join(__dirname, "modell.json");

// A jellemzők súlya egymáshoz képest (kimérve, lásd scripts/segito-tanit.js)
const S = { fogalom: 1, kerdoszo: 0.4, par: 0.8, szo: 0.5, to: 0.4, betu: 0.12, toltelek: 0.5, szam: 0.4 };

function normal(m) {
    let q = 0;
    m.forEach(v => { q += v * v; });
    q = Math.sqrt(q) || 1;
    return [...m].map(([k, v]) => [k, v / q]);
}

function fogalmak(e, m) {
    const fo = [];
    e.f.forEach((v, k) => {
        const f = ny.FAJTA[k];
        if (!f) return;
        m.set("F:" + k, S.fogalom * v * (f === "k" ? S.kerdoszo : 1));
        if (f !== "k") fo.push(k);
    });
    fo.sort();
    for (let i = 0; i < fo.length; i++) for (let j = i + 1; j < fo.length; j++) m.set("P:" + fo[i] + "+" + fo[j], S.par);
}

// e: a nyelv.js elemez() eredménye -> [[jellemző, érték]]
function jellemzok(e, nyelv) {
    const m = new Map();
    const tesz = (k, v) => m.set(k, (m.get(k) || 0) + v);
    fogalmak(e, m);
    const toltelek = ny.SZOTAR[nyelv].toltelek;
    e.szavak.forEach(w => {
        // „60-at adnék”, „70 ezer alatt”: csak a nagyságrend számít
        if (/^\d+$/.test(w) && w !== "360") { m.set("N:" + Math.min(w.length, 5), S.szam); return; }
        const s = toltelek.has(w) ? S.toltelek : 1;
        if (s < 1 && w.length < 4) return;
        tesz("W:" + nyelv + w, S.szo * s);
        if (w.length > 5) tesz("W:" + nyelv + w.slice(0, 5), S.to * s);
        const b = "^" + w + "$";
        for (let h = 3; h <= 4; h++) for (let i = 0; i + h <= b.length; i++) tesz("C:" + nyelv + b.slice(i, i + h), S.betu * s);
    });
    return normal(m);
}

// A témák mintáihoz („LEMOND CSOMAG”): csak fogalmak, minden nyelven ugyanaz
function mintaJellemzok(e) {
    const m = new Map();
    fogalmak(e, m);
    return normal(m);
}

// ===================== A MODELL FÁJLJA =====================
//  temak: a témák neve; nevek: a jellemzők neve, soronként; adat: jellemzőnként
//  [darab, (téma, súly)*] bájtok base64-ben; egy súly = bájt / 127 * leptek

function csomagol({ temak, nevek, suly, eltolas, ujjlenyomat, leptek }) {
    const bajt = [];
    const megtart = [];
    nevek.forEach((n, i) => {
        const l = suly[i];
        if (!l.length) return;
        megtart.push(n);
        bajt.push(l.length);
        l.forEach(([t, v]) => bajt.push(t, Math.max(-127, Math.min(127, Math.round(v / leptek * 127))) & 255));
    });
    return { ujjlenyomat, temak, leptek, eltolas: [...eltolas].map(x => Math.round(x * 1000) / 1000), nevek: megtart.join("\n"), adat: Buffer.from(bajt).toString("base64") };
}

function kibont(j) {
    const adat = Buffer.from(j.adat, "base64"), hol = new Map();
    let p = 0;
    j.nevek.split("\n").forEach(n => { hol.set(n, p); p += 1 + adat[p] * 2; });
    return { temak: j.temak, ujjlenyomat: j.ujjlenyomat, eltolas: j.eltolas, adat, hol, lepes: j.leptek / 127 };
}

let MODELL = null;

function betolt() {
    if (MODELL === null) {
        try { MODELL = kibont(JSON.parse(fs.readFileSync(FAJL, "utf8"))); }
        catch (e) { console.error("Segítő, modell:", e.message); MODELL = false; }
    }
    return MODELL;
}

// jellemzők -> Map(téma -> esély 0..1)
function szamol(M, l) {
    const p = Float64Array.from(M.eltolas);
    l.forEach(([k, v]) => {
        const h = M.hol.get(k);
        if (h === undefined) return;
        for (let i = 0, d = M.adat[h]; i < d; i++) {
            const s = M.adat[h + 2 + i * 2];
            p[M.adat[h + 1 + i * 2]] += (s > 127 ? s - 256 : s) * M.lepes * v;
        }
    });
    const max = Math.max(...p);
    let ossz = 0;
    for (let i = 0; i < p.length; i++) { p[i] = Math.exp(p[i] - max); ossz += p[i]; }
    return new Map(M.temak.map((t, i) => [t, p[i] / ossz]));
}

function joslat(e, nyelv) {
    const M = betolt();
    return M ? szamol(M, jellemzok(e, nyelv)) : new Map();
}

// Látta-e már ezt a szót a tanító mondatokban („asdf”: nem)
function ismert(w, nyelv) {
    const M = betolt();
    return !!M && M.hol.has("W:" + nyelv + w);
}

module.exports = { ismert, jellemzok, mintaJellemzok, csomagol, kibont, betolt, szamol, joslat, FAJL };
