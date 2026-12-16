// ============================================================
//  Megye: a megyéhez tartozó városok (a "<város> és környéke" városokkal együtt)
//  A megye neve ékezet- és kisbetű-függetlenül egyezik ("Mureș" = "Mures").
// ============================================================

const db = require("../db/database");
const varosNev = require("./varosNev");

async function varosai(megye) {
    const m = String(megye || "").trim();
    if (!m) return [];
    const r = await db.query("SELECT nev, megye, anyavaros FROM varosok");
    const fo = r.rows.filter(v => varosNev.egyezik(v.megye, m)).map(v => v.nev);
    const kornyek = r.rows.filter(v => v.anyavaros && fo.includes(v.anyavaros)).map(v => v.nev);
    return [...new Set([...fo, ...kornyek])];
}

// "megye:Covasna" -> "Covasna", különben null
function megyeKulcs(ertek) {
    const s = String(ertek || "");
    return s.startsWith("megye:") ? s.slice(6).trim() || null : null;
}

module.exports = { varosai, megyeKulcs };
