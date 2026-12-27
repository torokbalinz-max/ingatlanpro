// ============================================================
//  Ékezetfüggetlen keresés (magyar, román)
//
//  „szocs” megtalálja Szőcs Anitát, „balan” a Grigore Bălan utcát. Az
//  adatbázisban a TRANSLATE cseréli az ékezetes betűket (külön bővítmény,
//  pl. unaccent nem kell hozzá), a keresett szöveget itt alakítjuk ugyanígy.
// ============================================================

const BETUK = "ÁÀÂÄĂÃÉÈÊËÍÌÎÏÓÒÔÖŐÕÚÙÛÜŰȘŞȚŢÇáàâäăãéèêëíìîïóòôöőõúùûüűșşțţç";
const ALAP = [...BETUK].map(c => c.normalize("NFD")[0]).join("");

// Egy oszlop (SQL-kifejezés) ékezet nélkül, kisbetűvel
const sqlNorm = kif => `LOWER(TRANSLATE(COALESCE(${kif}, ''), '${BETUK}', '${ALAP}'))`;

// A keresett szöveg ugyanígy
const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

// LIKE-minta: a % és _ a keresett szövegben sima betű
const minta = s => `%${norm(s).replace(/[\\%_]/g, m => "\\" + m)}%`;

// Telefonszám: csak a számjegyek; az előhívó (0 / +40 / 0040 / +36) nélkül is egyezzen
const szamjegy = s => String(s || "").replace(/\D/g, "");
const telVege = s => szamjegy(s).slice(-9);
const sqlSzamjegy = kif => `REGEXP_REPLACE(COALESCE(${kif}, ''), '[^0-9]', '', 'g')`;

module.exports = { sqlNorm, norm, minta, szamjegy, telVege, sqlSzamjegy };
