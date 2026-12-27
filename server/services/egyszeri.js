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

// 2026-12-26: a munkaterületen az eladás lépése magától halad (services/crmTeendo.js: eladasLep).
// A meglévő eladókat egyszer hozzáigazítjuk ahhoz, ami már megtörtént: élő hirdetés → Meghirdetve,
// van érdeklődő → Érdeklődők, nyitott ajánlat → Ajánlat, elfogadott ajánlat → Adásvétel.
//  - csak előre lép, amit kézzel már továbbvittek, ahhoz nem nyúl
//  - amelyik lépésről nem tudjuk, mikor volt, annak a dátuma üres marad
async function eladasLepesek() {

    const kulcs = "crm_eladas_lepesek_v1";
    const autofix = require("./autofix");
    if (await autofix.beallitas(kulcs).catch(() => null)) return null;

    const { FOLYAMAT_LEPESEK, NYITOTT } = require("./crmTeendo");
    const r = await db.query(`
        SELECT u.id, u.allapot, u.folyamat, to_char(u.created_at, 'YYYY-MM-DD') AS felveve, to_char(MIN(i.created_at), 'YYYY-MM-DD') AS hirdetve,
               BOOL_OR(EXISTS (SELECT 1 FROM crm_ugyfel_ingatlan e WHERE e.ingatlan_id = i.id AND e.szerep <> 'tulajdonos' AND e.allapot <> 'elvetve')) AS erdeklodo,
               BOOL_OR(EXISTS (SELECT 1 FROM ajanlatok a WHERE a.ingatlan_id = i.id AND a.statusz IN ('uj', 'megnezve', 'ellenajanlat'))) AS ajanlat,
               BOOL_OR(EXISTS (SELECT 1 FROM ajanlatok a WHERE a.ingatlan_id = i.id AND a.statusz = 'elfogadva')) AS elfogadva
        FROM crm_ugyfelek u
        JOIN crm_ugyfel_ingatlan k ON k.ugyfel_id = u.id AND k.szerep = 'tulajdonos'
        JOIN ingatlanok i ON i.id = k.ingatlan_id AND i.statusz = 'aktiv' AND COALESCE(i.eladva, false) = false
        WHERE u.szerepek ?| ARRAY['elado', 'berbeado'] AND u.allapot = ANY($1::text[])
        GROUP BY u.id`, [NYITOTT]);

    let n = 0;
    for (const u of r.rows) {
        const f = u.folyamat || {}, mostani = f.lepes || "megkereses";
        const cel = u.elfogadva ? "adasvetel" : u.ajanlat ? "ajanlat" : u.erdeklodo ? "megtekintesek" : "hirdetve";
        if (FOLYAMAT_LEPESEK.indexOf(cel) <= FOLYAMAT_LEPESEK.indexOf(mostani)) continue;
        const datumok = { megkereses: u.felveve, hirdetve: u.hirdetve, ...(f.datumok || {}) };
        await db.query("UPDATE crm_ugyfelek SET folyamat = $2::jsonb, allapot = $3 WHERE id = $1",
            [u.id, JSON.stringify({ ...f, lepes: cel, datumok }), ["uj", "kapcsolat"].includes(u.allapot) ? "aktiv" : u.allapot]);
        await db.query("INSERT INTO crm_tevekenysegek (ugyfel_id, tipus, szoveg) VALUES ($1, 'rendszer', $2)", [u.id, `folyamat_auto:${mostani}>${cel}`]);
        n++;
    }

    await autofix.beallitas(kulcs, JSON.stringify({ ido: new Date().toISOString(), eladok: n }));
    if (n) console.log(`Munkaterület: ${n} eladó lépése a hirdetéséhez igazítva.`);
    return { eladok: n };

}

async function indulaskor() {
    await atvettTorles(BRASSO_KOLOZSVAR).catch(e => console.error("Egyszeri törlés:", e.message));
    await eladasLepesek().catch(e => console.error("Eladások lépései:", e.message));
}

module.exports = { indulaskor, atvettTorles, eladasLepesek };
