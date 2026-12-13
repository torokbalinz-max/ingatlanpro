// ============================================================
//  Egyszeri adatműveletek (induláskor, mindegyik csak egyszer fut)
// ============================================================

const db = require("../db/database");
const varosNev = require("../lib/varosNev");

// 2026-12-13: Brassó és Kolozsvár átvett (beolvasott) hirdetéseinek törlése.
//  - csak az átvettek: forras_tipus = 'import', és nem itt, fiókkal feltöltött
//    (iroda, megbízás vagy nem admin felhasználó – lásd lib/sql.js sajat_feltoltes)
//  - a városok "<város> és környéke" városai is
//  - a két város forrásai (Admin → Források) kikapcsolva, hogy a napi futás ne töltse vissza
const BRASSO_KOLOZSVAR = { kulcs: "torles_brasso_kolozsvar_v1", varosok: ["Brasso", "Kolozsvar"] };

async function atvettTorles({ kulcs, varosok }) {

    const autofix = require("./autofix");
    if (await autofix.beallitas(kulcs).catch(() => null)) return null;

    // A városok pontos neve az adatbázisban (ékezettel is: Kolozsvár) + a környékük
    const v = await db.query("SELECT nev, anyavaros FROM varosok");
    const fo = v.rows.filter(r => varosNev.kulcs(r.anyavaros) === "" && varosok.some(n => varosNev.egyezik(n, r.nev))).map(r => r.nev);
    const nevek = [...new Set([...fo, ...v.rows.filter(r => fo.some(f => varosNev.egyezik(f, r.anyavaros))).map(r => r.nev)])];
    if (!nevek.length) { await autofix.beallitas(kulcs, JSON.stringify({ ido: new Date().toISOString(), torolve: 0, nevek })); return { torolve: 0, nevek }; }

    const client = await db.connect();
    let torolve = 0, kikapcsolt = 0;
    try {
        await client.query("BEGIN");
        const ids = (await client.query(`
            SELECT id FROM ingatlanok
            WHERE (varos = ANY($1::text[]) OR varos_eredeti = ANY($1::text[]))
              AND forras_tipus = 'import'
              AND iroda_id IS NULL AND megbizas_id IS NULL
              AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = ingatlanok.owner_id AND COALESCE(u.szerep, 'user') <> 'admin')`, [nevek])).rows.map(r => r.id);
        if (ids.length) {
            await client.query("DELETE FROM favorites WHERE property_id = ANY($1::int[])", [ids]);
            await client.query("DELETE FROM hirdetes_valtozasok WHERE ingatlan_id = ANY($1::int[])", [ids]);
            torolve = (await client.query("DELETE FROM ingatlanok WHERE id = ANY($1::int[])", [ids])).rowCount;
        }
        kikapcsolt = (await client.query("UPDATE figyelt_oldalak SET aktiv = false WHERE varos = ANY($1::text[]) AND aktiv", [nevek])).rowCount;
        await client.query("COMMIT");
    } catch (e) {
        await client.query("ROLLBACK").catch(() => null);
        throw e;
    } finally {
        client.release();
    }

    const ered = { ido: new Date().toISOString(), torolve, kikapcsolt, nevek };
    await autofix.beallitas(kulcs, JSON.stringify(ered));
    console.log(`Egyszeri törlés (${nevek.join(", ")}): ${torolve} átvett hirdetés törölve, ${kikapcsolt} forrás kikapcsolva.`);
    return ered;

}

async function indulaskor() {
    await atvettTorles(BRASSO_KOLOZSVAR).catch(e => console.error("Egyszeri törlés:", e.message));
}

module.exports = { indulaskor, atvettTorles };
