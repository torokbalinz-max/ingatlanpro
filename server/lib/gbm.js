// ============================================================
//  Gradient boosting (döntési fák) – külső csomag nélkül
//
//  Robusztus (Huber) veszteség, sekély fák, hisztogramos vágáskeresés.
//  Hiányzó érték (NaN): minden vágásnál megtanulja, melyik oldalra menjen.
//  Kicsi adathalmazra (néhány száz – pár ezer sor) készült.
// ============================================================

const ALAP = {
    fak: 300,           // fák száma
    tanulas: 0.05,      // tanulási ráta
    melyseg: 3,         // a fák mélysége
    minLevel: 8,        // legalább ennyi sor egy levélben
    mintavetel: 0.8,    // soronkénti véletlen részminta fánként
    huber: 0.15,        // a Huber-veszteség határa (log-árban ~15 %)
    binek: 32,          // ennyi küszöb-jelölt jellemzőnként
    lambda: 1           // a levélértékek zsugorítása
};

// Determinisztikus véletlen (ugyanaz az adat -> ugyanaz a modell)
function rng(mag) {
    let s = mag >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// Jellemzőnként a küszöb-jelöltek (kvantilisek)
function kuszobok(X, binek) {
    const p = X[0] ? X[0].length : 0;
    const k = [];
    for (let j = 0; j < p; j++) {
        const v = X.map(r => r[j]).filter(Number.isFinite).sort((a, b) => a - b);
        const egyedi = [...new Set(v)];
        if (egyedi.length <= 1) { k.push([]); continue; }
        if (egyedi.length <= binek) { k.push(egyedi.slice(0, -1).map((x, n) => (x + egyedi[n + 1]) / 2)); continue; }
        const l = [];
        for (let b = 1; b < binek; b++) l.push(v[Math.floor(b * v.length / binek)]);
        k.push([...new Set(l)]);
    }
    return k;
}

// A sor bin-indexe jellemzőnként (-1 = hiányzik)
function binel(X, K) {
    return X.map(r => r.map((x, j) => {
        if (!Number.isFinite(x)) return -1;
        const t = K[j];
        let lo = 0, hi = t.length;
        while (lo < hi) { const m = (lo + hi) >> 1; if (x <= t[m]) hi = m; else lo = m + 1; }
        return lo;     // 0..t.length
    }));
}

function levelErtek(idx, g, lambda) {
    let s = 0;
    for (const i of idx) s += g[i];
    return s / (idx.length + lambda);
}

// Egy fa építése a gradiensekre (g = negatív gradiens), a kiválasztott sorokon
function faEpit(B, K, g, idx, mely, o) {

    if (mely >= o.melyseg || idx.length < 2 * o.minLevel) return { v: levelErtek(idx, g, o.lambda) };

    let legjobb = null;
    const p = K.length;
    let osszG = 0; for (const i of idx) osszG += g[i];
    const n = idx.length;
    const alapNyereseg = osszG * osszG / (n + o.lambda);

    for (let j = 0; j < p; j++) {
        const nb = K[j].length + 1;
        if (nb < 2) continue;
        const sg = new Float64Array(nb), sn = new Int32Array(nb);
        let mg = 0, mn = 0;
        for (const i of idx) {
            const b = B[i][j];
            if (b < 0) { mg += g[i]; mn++; } else { sg[b] += g[i]; sn[b]++; }
        }
        let bg = 0, bn = 0;
        for (let b = 0; b < nb - 1; b++) {
            bg += sg[b]; bn += sn[b];
            const jg = osszG - mg - bg, jn = n - mn - bn;
            // a hiányzók balra vagy jobbra
            for (const hianyBalra of [true, false]) {
                const lg = bg + (hianyBalra ? mg : 0), ln = bn + (hianyBalra ? mn : 0);
                const rg = jg + (hianyBalra ? 0 : mg), rn = jn + (hianyBalra ? 0 : mn);
                if (ln < o.minLevel || rn < o.minLevel) continue;
                const ny = lg * lg / (ln + o.lambda) + rg * rg / (rn + o.lambda) - alapNyereseg;
                if (ny > 1e-12 && (!legjobb || ny > legjobb.ny)) legjobb = { ny, j, b, hianyBalra };
                if (!mn) break;
            }
        }
    }

    if (!legjobb) return { v: levelErtek(idx, g, o.lambda) };

    const bal = [], jobb = [];
    for (const i of idx) {
        const b = B[i][legjobb.j];
        if (b < 0 ? legjobb.hianyBalra : b <= legjobb.b) bal.push(i); else jobb.push(i);
    }
    return {
        j: legjobb.j, t: K[legjobb.j][legjobb.b], m: legjobb.hianyBalra,
        l: faEpit(B, K, g, bal, mely + 1, o),
        r: faEpit(B, K, g, jobb, mely + 1, o)
    };
}

function faJosol(fa, x) {
    let f = fa;
    while (f.v === undefined) {
        const v = x[f.j];
        f = (!Number.isFinite(v) ? f.m : v <= f.t) ? f.l : f.r;
    }
    return f.v;
}

//  Tanítás: X (sorok × jellemzők, NaN = hiányzik), y (cél), w (súly, opcionális)
//  opts.ellenorzes: { X, y } – minden 25. fánál méri a hibát (a fák számának választásához)
//  -> { alap, fak, tanulas, gorbe? }
function tanit(X, y, opts = {}) {

    const o = { ...ALAP, ...opts };
    const n = y.length;
    if (!n) return null;

    const K = kuszobok(X, o.binek);
    const B = binel(X, K);
    const vel = rng(o.mag || 12345);

    // Kezdőérték: medián (robusztus)
    const rend = [...y].sort((a, b) => a - b);
    const alap = rend[Math.floor(n / 2)];
    const F = new Float64Array(n).fill(alap);
    const g = new Float64Array(n);
    const fak = [];

    const ell = opts.ellenorzes;
    const ellF = ell ? new Float64Array(ell.y.length).fill(alap) : null;
    const gorbe = [];

    for (let t = 0; t < o.fak; t++) {

        // Huber: a negatív gradiens a levágott maradék
        for (let i = 0; i < n; i++) {
            const r = y[i] - F[i];
            g[i] = Math.max(-o.huber, Math.min(o.huber, r)) * (o.w ? o.w[i] : 1);
        }

        const idx = [];
        for (let i = 0; i < n; i++) if (vel() < o.mintavetel) idx.push(i);
        if (idx.length < 2 * o.minLevel) continue;

        const fa = faEpit(B, K, g, idx, 0, o);
        fak.push(fa);
        for (let i = 0; i < n; i++) F[i] += o.tanulas * faJosol(fa, X[i]);

        if (ell) {
            for (let i = 0; i < ell.y.length; i++) ellF[i] += o.tanulas * faJosol(fa, ell.X[i]);
            if ((t + 1) % 25 === 0) gorbe.push({ fak: t + 1, josolt: Array.from(ellF) });
        }
    }

    return { alap, fak, tanulas: o.tanulas, gorbe: ell ? gorbe : undefined };
}

function josol(modell, x, fakSzama) {
    if (!modell) return NaN;
    let v = modell.alap;
    const n = fakSzama ? Math.min(fakSzama, modell.fak.length) : modell.fak.length;
    for (let t = 0; t < n; t++) v += modell.tanulas * faJosol(modell.fak[t], x);
    return v;
}

module.exports = { tanit, josol, ALAP };
