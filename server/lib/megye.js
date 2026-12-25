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

// Magyar megyenevek (a böngészőben ugyanez: cityManager.js – MEGYE_HU)
const MEGYE_HU = {
    covasna: "Kovászna", harghita: "Hargita", mures: "Maros", brasov: "Brassó", cluj: "Kolozs",
    bihor: "Bihar", timis: "Temes", sibiu: "Szeben", alba: "Fehér", arad: "Arad", hunedoara: "Hunyad",
    "satu mare": "Szatmár", maramures: "Máramaros", salaj: "Szilágy", "bistrita nasaud": "Beszterce-Naszód",
    bucuresti: "Bukarest", bacau: "Bákó", iasi: "Jászvásár", suceava: "Szucsáva", constanta: "Konstanca",
    "caras severin": "Krassó-Szörény"
};
const egyszeru = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, " ").trim();
const magyarNev = megye => MEGYE_HU[egyszeru(megye)] || null;

// Szabadon beírt megye ("Kovászna megye", "județul Covasna", "megye:Covasna") -> a megye neve az
// adatbázisban, vagy null. Csak akkor, ha tényleg megyét írtak (a puszta "Brassó" a várost jelenti).
async function felismer(beirt) {
    const s = String(beirt || "").trim();
    const k = megyeKulcs(s);
    if (!k && !/(^|[\s-])(megy[eé]\S*|jude[tțţ]\S*|county)(\s|$)/i.test(s)) return null;
    const b = egyszeru(k || s.replace(/(^|\s)(megy[eé]\S*|jude[tțţ]\S*|county)(?=\s|$)/gi, " "));
    if (!b) return null;
    const r = await db.query("SELECT DISTINCT megye FROM varosok WHERE megye IS NOT NULL");
    const t = r.rows.map(x => x.megye).find(m => egyszeru(m) === b || egyszeru(magyarNev(m)) === b);
    return t || null;
}

module.exports = { varosai, megyeKulcs, magyarNev, felismer };
