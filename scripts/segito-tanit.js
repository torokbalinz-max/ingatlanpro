// ============================================================
//  A segítő tanítása:  npm run segito-tanit     (néhány tíz másodperc)
//
//  A témák mintáiból és példáiból (server/services/segito/temak/*.js), a tanító
//  mondatokból (mondatok.js) és az ellenőrző kérdésekből (segito-kerdesek.js) kiszámolja
//  a tanul.js súlyait, és elmenti: server/services/segito/modell.json.
//  Nem kell hozzá internet, kulcs vagy külső csomag.
//
//    --meres   öt részre osztja az ellenőrző kérdéseket, és mindig azt az ötödöt kérdezi,
//              amelyiket nem tanulta: mennyire érti a sosem látott kérdéseket
//              (kb. 8 perc, a modellt nem menti)
// ============================================================

const fs = require("fs");
const crypto = require("crypto");
const T = require("../server/services/segito/temak");
const ny = require("../server/services/segito/nyelv");
const tanul = require("../server/services/segito/tanul");
const MONDATOK = require("../server/services/segito/mondatok");
const KERDESEK = require("./segito-kerdesek");

const NYELVEK = ny.NYELVEK;

// kör: hányszor megy végig a mintákon; kihagy: a jellemzők ennyi részét véletlenül
// eldobja (így nem egy-egy szón múlik); futas: ennyi tanítás átlaga; ritka: ennél
// kevesebb mondatban előforduló szót nem tanul meg; vag: ennél kisebb súlyt nem tárol
const BEALL = { kor: 25, tempo: 0.5, L2: 1e-3, kihagy: 0.3, futas: 3, minta: 0.5, ritka: 2, vag: 0.5 };

// Ezeket nem tanulja: az admin menüpontjai és a köszönések külön szabállyal mennek
const tanulhato = t => t && !t.admin && (!t.egesz || t.id === "kezdes");

function mintak() {
    T.kesz();
    const ki = [];
    const mondat = (s, n, id) => ki.push({ l: tanul.jellemzok(ny.elemez(s, n), n), y: [id], w: 1 });
    T.TEMAK.filter(tanulhato).forEach(t => {
        NYELVEK.forEach(n => T.lista(t.pelda && t.pelda[n]).forEach(p => mondat(p, n, t.id)));
        T.lista(t.minta).forEach(m => ki.push({ l: tanul.mintaJellemzok(ny.mintabol(m)), y: [t.id], w: BEALL.minta }));
    });
    Object.entries(MONDATOK).forEach(([id, v]) => NYELVEK.forEach(n => T.lista(v[n]).forEach(p => mondat(p, n, id))));
    return ki;
}

// Az ellenőrző kérdésekből azok, amelyekre egy téma a jó válasz; a keresés, az árak és a
// becslés külön szabállyal megy (kereso.js), de a hozzájuk tartozó témát abból is tanulja
const MEGFELEL = { "*nemtudom": "*mas", "mas-tema": "*mas", "*kereses": "kereses", "*piac": "statisztika", "*becsles": "ertekbecslo", "*varos": "nincs-varos", "*nincsvaros": "nincs-varos" };

function kerdesMintak(K) {
    T.kesz();
    const ki = [];
    NYELVEK.forEach(n => (K[n] || []).forEach(([q, v]) => {
        if (Array.isArray(q)) return;
        const y = [...new Set(v.split("|").map(x => MEGFELEL[x] || x))].filter(x => x === "*mas" || tanulhato(T.tema(x)));
        if (y.length) ki.push({ l: tanul.jellemzok(ny.elemez(q, n), n), y, w: 1, q, n });
    }));
    return ki;
}

// ---------- tanítás (softmax-regresszió, Adagrad) ----------

function esely(v, W, b, p) {
    const K = p.length;
    for (let k = 0; k < K; k++) p[k] = b[k];
    for (const [i, x] of v) for (let k = 0, o = i * K; k < K; k++) p[k] += W[o + k] * x;
    let m = -Infinity, s = 0;
    for (let k = 0; k < K; k++) if (p[k] > m) m = p[k];
    for (let k = 0; k < K; k++) { p[k] = Math.exp(p[k] - m); s += p[k]; }
    for (let k = 0; k < K; k++) p[k] /= s;
}

function egyFutas(V, D, K, mag, B) {
    const W = new Float32Array(D * K), G = new Float32Array(D * K).fill(1e-6), b = new Float32Array(K), p = new Float32Array(K);
    let r = mag;
    const vel = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };
    const idx = V.map((_, i) => i);
    for (let kor = 0; kor < B.kor; kor++) {
        for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(vel() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
        for (const q of idx) {
            const { y, w } = V[q];
            const v = B.kihagy ? V[q].v.filter(() => vel() > B.kihagy) : V[q].v;
            esely(v, W, b, p);
            const cel = 1 / y.length;
            for (const [i, x] of v) {
                for (let k = 0, o = i * K; k < K; k++) {
                    const g = w * (p[k] - (y.includes(k) ? cel : 0)) * x + B.L2 * W[o + k];
                    if (g < 1e-5 && g > -1e-5) continue;
                    G[o + k] += g * g;
                    W[o + k] -= B.tempo * g / Math.sqrt(G[o + k]);
                }
            }
        }
    }
    return { W, b };
}

function tanit(X, be = {}) {
    const B = { ...BEALL, ...be };
    const temak = [...new Set(X.flatMap(x => x.y))], ti = new Map(temak.map((t, i) => [t, i])), K = temak.length;
    if (K > 255) throw new Error("Legfeljebb 255 téma fér a modellbe");
    const hany = new Map();
    X.forEach(x => x.l.forEach(([k]) => hany.set(k, (hany.get(k) || 0) + 1)));
    X = X.map(x => ({ ...x, l: x.l.filter(([k]) => /^[FN]:/.test(k) || hany.get(k) >= B.ritka) }));
    const ji = new Map();
    const V = X.map(x => ({ y: x.y.map(t => ti.get(t)), w: x.w, v: x.l.map(([k, v]) => { if (!ji.has(k)) ji.set(k, ji.size); return [ji.get(k), v]; }) }));
    const D = ji.size, W = new Float32Array(D * K), eltolas = new Float32Array(K);
    for (let f = 0; f < B.futas; f++) {
        const e = egyFutas(V, D, K, 1 + f * 7919, B);
        for (let i = 0; i < W.length; i++) W[i] += e.W[i] / B.futas;
        for (let k = 0; k < K; k++) eltolas[k] += e.b[k] / B.futas;
    }
    // A minden témára egyforma rész nem dönt semmiről: a középső értéket levonjuk, és
    // ami utána elhanyagolható, azt el sem tároljuk
    const nevek = [...ji.keys()], suly = [];
    let max = 0;
    for (let i = 0; i < D; i++) {
        const s = Array.from(W.subarray(i * K, (i + 1) * K)), koz = [...s].sort((a, b) => a - b)[K >> 1];
        const l = s.map((v, k) => [k, v - koz]).filter(x => Math.abs(x[1]) >= B.vag);
        l.forEach(x => { max = Math.max(max, Math.abs(x[1])); });
        suly.push(l);
    }
    return { temak, nevek, suly, eltolas, leptek: Math.min(max, 12) };
}

// Miből készült: a teszt ebből tudja, hogy újra kell-e tanítani
function ujjlenyomat() {
    const h = crypto.createHash("sha1");
    [...mintak(), ...kerdesMintak(KERDESEK)].forEach(x => h.update(x.y.join() + x.l.map(([k, v]) => k + v.toFixed(3)).join()));
    return h.digest("hex").slice(0, 16);
}

module.exports = { mintak, kerdesMintak, tanit, ujjlenyomat, tanulhato };

// Kihagyásos mérés: milyen eséllyel jó az első, és ott van-e az első négyben
function meres() {
    const kerdesek = kerdesMintak(KERDESEK), alap = mintak(), savok = [0, 0.3, 0.5, 0.7, 0.9, 1.01], ki = savok.map(() => [0, 0, 0]);
    for (let r = 0; r < 5; r++) {
        const M = tanul.kibont(tanul.csomagol({ ...tanit([...alap, ...kerdesek.filter((_, i) => i % 5 !== r)], { futas: 1 }), ujjlenyomat: "" }));
        kerdesek.filter((_, i) => i % 5 === r).forEach(x => {
            const l = [...tanul.szamol(M, x.l)].sort((a, b) => b[1] - a[1]), s = ki[savok.findIndex(v => l[0][1] < v)];
            s[0]++;
            if (x.y.includes(l[0][0])) s[1]++;
            if (l.slice(0, 4).some(y => x.y.includes(y[0]))) s[2]++;
        });
        console.log(`${r + 1}/5`);
    }
    savok.slice(1).forEach((v, i) => console.log(`${savok[i].toFixed(1)}-${Math.min(1, v).toFixed(1)} esély: ${ki[i + 1][0]} kérdés, elsőre jó ${Math.round(100 * ki[i + 1][1] / (ki[i + 1][0] || 1))}%, az első négyben ${Math.round(100 * ki[i + 1][2] / (ki[i + 1][0] || 1))}%`));
}

if (require.main === module && process.argv.includes("--meres")) {
    meres();
    process.exit(0);
}

if (require.main === module) {
    const t0 = Date.now();
    const M = tanul.csomagol({ ...tanit([...mintak(), ...kerdesMintak(KERDESEK)]), ujjlenyomat: ujjlenyomat() });
    fs.writeFileSync(tanul.FAJL, JSON.stringify(M));
    console.log(`Kész: ${M.temak.length} téma, ${M.nevek.split("\n").length} jellemző, ${Math.round(fs.statSync(tanul.FAJL).size / 1024)} KB, ${Math.round((Date.now() - t0) / 1000)} mp`);
    process.exit(0);
}
