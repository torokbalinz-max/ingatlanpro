// ============================================================
//  Megnézett ingatlanok, fiókonként (2026-12-25)
//
//  Ha valaki bejelentkezve megnyit egy ingatlant (az adatlapját, vagy átkattint az
//  eredeti hirdetésre), feljegyezzük: a kártyákon, a térképen és a táblázatban
//  "Megtekintve" jelölést kap. Csak ő látja (sem a hirdető, sem más), a Fiókomban
//  egyenként vagy egyszerre törölheti, és egy év után magától is törlődik.
//
//  Nem keverendő a megbízások "megtekintés" részével (services/megtekintes.js):
//  az a személyes, helyszíni megtekintés időpontja.
// ============================================================

const db = require("../db/database");

const MEGORZES = "12 months";
const LEGFELJEBB = 5000;      // egy fióknak ennyi jelölése lehet (a legrégebbiek esnek ki)

async function felvesz(userId, ingatlanId) {
    // Rövid időn belül ugyanaz (pl. vissza–előre lapozás) egy megnézésnek számít
    const r = await db.query(`
        INSERT INTO megnezett_ingatlanok (user_id, ingatlan_id)
        SELECT $1, i.id FROM ingatlanok i WHERE i.id = $2
        ON CONFLICT (user_id, ingatlan_id) DO UPDATE SET utolso = NOW(),
            db = megnezett_ingatlanok.db + (CASE WHEN megnezett_ingatlanok.utolso < NOW() - INTERVAL '30 minutes' THEN 1 ELSE 0 END)
        RETURNING elso, utolso, db`, [userId, ingatlanId]);
    return r.rows[0] || null;
}

//  -> [[ingatlan_id, "2026-12-25T10:00:00.000Z"], ...] (rövid forma: a weboldal minden betöltéskor kéri)
async function azonositok(userId) {
    const r = await db.query("SELECT ingatlan_id, utolso FROM megnezett_ingatlanok WHERE user_id = $1 ORDER BY utolso DESC LIMIT $2", [userId, LEGFELJEBB]);
    return r.rows.map(x => [x.ingatlan_id, x.utolso]);
}

// Az adatokkal együtt, a legutóbb megnézett elöl (a már nem elérhetők is – jelölve)
async function lista(userId, { limit = 24, tol = 0, teszt = false } = {}) {
    const { LISTA_MEZOK } = require("../lib/sql");
    const r = await db.query(`
        SELECT ${LISTA_MEZOK}, m.utolso AS megnezve, m.db AS megnezve_db, COUNT(*) OVER ()::int AS osszes_
        FROM megnezett_ingatlanok m JOIN ingatlanok i ON i.id = m.ingatlan_id
        WHERE m.user_id = $1 AND i.statusz IN ('aktiv', 'nem_elerheto', 'archiv')${teszt ? "" : " AND NOT COALESCE(i.teszt, false)"}
        ORDER BY m.utolso DESC, i.id DESC LIMIT $2 OFFSET $3`, [userId, Math.min(Math.max(Number(limit) || 24, 1), 100), Math.max(Number(tol) || 0, 0)]);
    return { osszes: r.rows[0] ? r.rows[0].osszes_ : 0, lista: r.rows.map(({ osszes_, ...i }) => i) };
}

async function torol(userId, ingatlanId) {
    const r = ingatlanId
        ? await db.query("DELETE FROM megnezett_ingatlanok WHERE user_id = $1 AND ingatlan_id = $2", [userId, ingatlanId])
        : await db.query("DELETE FROM megnezett_ingatlanok WHERE user_id = $1", [userId]);
    return r.rowCount;
}

// Naponta: a lejárt jelölések, és ami a fiókonkénti korláton túl van
async function takarit() {
    try {
        await db.query(`DELETE FROM megnezett_ingatlanok WHERE utolso < NOW() - INTERVAL '${MEGORZES}'`);
        await db.query(`
            DELETE FROM megnezett_ingatlanok m USING (
                SELECT user_id, ingatlan_id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY utolso DESC) AS n FROM megnezett_ingatlanok
            ) x WHERE x.user_id = m.user_id AND x.ingatlan_id = m.ingatlan_id AND x.n > $1`, [LEGFELJEBB]);
    } catch (e) { console.error("Megnézett ingatlanok takarítása:", e.message); }
}

module.exports = { felvesz, azonositok, lista, torol, takarit };
