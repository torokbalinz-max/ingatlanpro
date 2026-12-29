// ============================================================
//  A Súgó szövege a segítőnek
//
//  A Súgó egy helyen van (public/js/help/helpContent*.js), itt csak beolvassuk.
//  Két dologra kell: hogy a segítő ismerje az oldal szavait (ne „javítsa ki”
//  őket), és hogy végső esetben a Súgó megfelelő témájára mutathasson.
// ============================================================

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { szavakra, NYELVEK } = require("./nyelv");

const nyers = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

let cache = null;

function betolt() {
    if (cache) return cache;
    const mappa = path.join(__dirname, "..", "..", "..", "public", "js", "help");
    const c = vm.createContext({});
    ["helpContent.js", "helpContent-v8.js", "helpContent-v9.js"].forEach(f => vm.runInContext(fs.readFileSync(path.join(mappa, f), "utf8"), c, { timeout: 2000 }));
    const H = vm.runInContext("HELP_CONTENT", c);
    cache = {};
    NYELVEK.forEach(n => {
        const reszek = [];
        H[n].filter(t => !t.admin).forEach(t => (t.sections || []).forEach(s => {
            (s.qa || []).forEach(q => reszek.push({ tema: t.id, temaCim: t.title, cim: q[0], torzs: nyers(q[1]) }));
            if (!s.qa) reszek.push({ tema: t.id, temaCim: t.title, cim: s.h || t.title, torzs: nyers([s.p, ...(s.ul || []), ...(s.steps || []), s.tip].filter(Boolean).join(" ")) });
        }));
        const df = new Map();
        reszek.forEach(r => {
            r.cimSz = [...new Set(szavakra(`${r.cim} ${r.temaCim}`))].filter(w => w.length > 3);
            r.torzsSz = [...new Set(szavakra(r.torzs))].filter(w => w.length > 3);
            new Set([...r.cimSz, ...r.torzsSz]).forEach(w => df.set(w, (df.get(w) || 0) + 1));
        });
        cache[n] = { reszek, df };
    });
    return cache;
}

function szavak(tanit) {
    const H = betolt();
    NYELVEK.forEach(n => H[n].reszek.forEach(r => tanit(n, `${r.temaCim} ${r.cim} ${r.torzs}`)));
}

function egyezes(q, w) {
    if (q === w) return 1;
    let p = 0;
    while (p < q.length && p < w.length && q[p] === w[p]) p++;
    return p >= 5 && p >= Math.max(q.length, w.length) * 0.65 ? 0.8 : 0;
}

// A legjobban illő súgórész, ha a kérdés ritka szavainak többsége benne van
function keres(szoveg, n) {
    const { reszek, df } = betolt()[n];
    const q = [...new Set(szavakra(szoveg))].filter(w => w.length > 3 && (df.get(w) || 0) < reszek.length * 0.2);
    if (!q.length) return null;
    const suly = w => Math.log(1 + reszek.length / (df.get(w) || 1));
    let jo = null;
    reszek.forEach(r => {
        let p = 0, db = 0;
        q.forEach(k => {
            let c = 0, t = 0;
            r.cimSz.forEach(w => { const e = egyezes(k, w); if (e) c = Math.max(c, e * suly(w)); });
            r.torzsSz.forEach(w => { const e = egyezes(k, w); if (e) t = Math.max(t, e * suly(w)); });
            if (c || t) db++;
            p += c * 2 + t;
        });
        const x = { r, p: p * (0.4 + 0.6 * db / q.length), fedes: db / q.length, db };
        if (!jo || x.p > jo.p) jo = x;
    });
    return jo && jo.db >= 2 && jo.fedes >= 0.6 && jo.p >= 6 ? jo.r : null;
}

module.exports = { szavak, keres };
