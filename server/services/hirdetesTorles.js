// ============================================================
//  Egy hirdetés törlése előtt: akik kapcsolatban vannak vele, ne maradjanak értesítés nélkül (2026-12-25)
//
//  Eddig a hirdetéssel együtt a megtekintés-kérések is nyom nélkül eltűntek: a vevő a már
//  elfogadott időpontra hiába ment volna el. Most:
//   - megtekintés: a nyitott kérés és a még hátralévő időpont lezárul, a vevő értesítést kap;
//     a kérés a hirdetés címével, árával együtt megmarad a Fiókom → Megtekintések oldalon
//   - ajánlat: a nyitott ajánlat lezárul (a vevő értesítést kap), a címe és az ára megmarad
//   - kedvencek: „Már nem elérhető” értesítés – a felhasználó beállítása szerint
//
//  Minden törlési út ezt hívja a DELETE előtt (routes/listings, admin, irodak, auth).
//  Az összevonásnál nem kell: ott a megtartott hirdetés viszi tovább (duplicates.athelyezEsTorol).
// ============================================================

const db = require("../db/database");

const szamok = ids => [...new Set((Array.isArray(ids) ? ids : [ids]).map(Number).filter(n => Number.isInteger(n) && n > 0 && n < 2147483648))];

// client: ha egy tranzakció része (az UPDATE-ek abban futnak)
async function elott(ids, client = db) {

    const l = szamok(ids);
    if (!l.length) return;

    const ertesit = (userId, tipus, adat, link) => userId ? db.query(
        "INSERT INTO ertesitesek (user_id, tipus, adat, link, oldalon, email_kell) VALUES ($1, $2, $3::jsonb, $4, true, false)",
        [userId, tipus, JSON.stringify(adat), link]).catch(e => console.error("Törlés előtti értesítés:", e.message)) : null;

    // ---------- megtekintések ----------
    const m = await client.query(`
        WITH k AS (
            SELECT k.id, k.user_id, k.crm_megt_id, i.cim, i.ar, i.tipus, i.varos, to_char(k.valasztott, 'YYYY-MM-DD"T"HH24:MI') AS ido,
                   (k.statusz IN ('uj', 'javasolt') OR (k.statusz = 'elfogadva' AND k.valasztott > (NOW() AT TIME ZONE 'Europe/Bucharest'))) AS nyitott
            FROM megtekintes_keresek k JOIN ingatlanok i ON i.id = k.ingatlan_id
            WHERE k.ingatlan_id = ANY($1::int[])
        ), u AS (
            UPDATE megtekintes_keresek x SET ingatlan_id = NULL,
                   kulso_adat = COALESCE(x.kulso_adat, '{}'::jsonb) || jsonb_build_object('cim', k.cim, 'ar', k.ar, 'tipus', k.tipus, 'varos', k.varos, 'torolt', true),
                   statusz = CASE WHEN k.nyitott THEN 'elutasitva' ELSE x.statusz END, updated_at = NOW()
            FROM k WHERE x.id = k.id RETURNING x.id
        )
        SELECT k.* FROM k`, [l]);
    for (const k of m.rows.filter(x => x.nyitott)) {
        await ertesit(k.user_id, "megtekintes", { esemeny: k.ido ? "torolve_ido" : "torolve", cim: k.cim, keres_id: k.id, ido: k.ido }, "#fiok/megtekintesek");
    }
    const crm = m.rows.filter(x => x.nyitott && x.crm_megt_id).map(x => x.crm_megt_id);
    if (crm.length) await client.query("UPDATE crm_megtekintesek SET statusz = 'lemondva', visszajelzes = COALESCE(visszajelzes, 'A hirdetést törölték (app)') WHERE id = ANY($1::int[]) AND statusz = 'tervezett'", [crm]);

    // ---------- ajánlatok ----------
    const a = await client.query(`
        WITH a AS (
            SELECT a.id, a.user_id, a.osszeg, a.penznem, i.cim, i.ar, i.tipus, a.statusz IN ('uj', 'megnezve', 'ellenajanlat') AS nyitott
            FROM ajanlatok a JOIN ingatlanok i ON i.id = a.ingatlan_id WHERE a.ingatlan_id = ANY($1::int[])
        ), u AS (
            UPDATE ajanlatok x SET kulso_adat = COALESCE(x.kulso_adat, '{}'::jsonb) || jsonb_build_object('cim', a.cim, 'ar', a.ar, 'tipus', a.tipus, 'torolt', true),
                   statusz = CASE WHEN a.nyitott THEN 'elutasitva' ELSE x.statusz END, updated_at = NOW()
            FROM a WHERE x.id = a.id RETURNING x.id
        )
        SELECT a.* FROM a`, [l]);
    for (const x of a.rows.filter(y => y.nyitott)) {
        await ertesit(x.user_id, "ajanlat", { esemeny: "torolve", cim: x.cim, osszeg: x.osszeg, penznem: x.penznem, ajanlat_id: x.id }, "#fiok/ajanlatok");
    }

    // ---------- kedvencek (csak ami eddig elérhető volt – a többiről már szóltunk) ----------
    const e = require("./ertesitesek");
    const f = await db.query(`
        SELECT f.property_id, u.id, u.email, u.ertesites_beall, u.ertesites_email,
               i.cim, i.varos, i.kerulet, i.tipus, i.ugylet, i.ar, i.nm, i.szobak, i.kulso_kepek, i.forras_tipus
        FROM favorites f JOIN users u ON u.id = f.user_id JOIN ingatlanok i ON i.id = f.property_id
        WHERE f.property_id = ANY($1::int[]) AND i.statusz = 'aktiv' AND NOT COALESCE(u.tiltva, false) AND i.owner_id IS DISTINCT FROM u.id
        LIMIT 2000`, [l]);
    for (const x of f.rows) {
        await e.letrehoz({ id: x.id, email: x.email, ertesites_beall: x.ertesites_beall, ertesites_email: x.ertesites_email },
            "kedvenc_statusz", { hirdetes: e.minta({ ...x, id: x.property_id }), allapot: "nem_elerheto" }, null)
            .catch(err => console.error("Törlés előtti értesítés:", err.message));
    }

}

module.exports = { elott };
