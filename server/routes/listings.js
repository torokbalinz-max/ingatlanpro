// ============================================================
//  Hirdetések: lista, adatlap, feladás, módosítás, törlés + link beolvasása
// ============================================================

const express = require("express");
const db = require("../db/database");
const { normalize, hianyzoMezok, parseKepek, parsePanoramak, PANORAMA_MAX, TIPUS_MEZOK } = require("../services/listing");
const { scrape } = require("../services/scraper");
const autofix = require("../services/autofix");
const quality = require("../services/quality");
const allapotok = require("../services/allapotok");
const location = require("../services/location");
const districts = require("../services/districts");
const { hiba, csakAdmin, csakBelepve } = require("../lib/http");
const { LISTA_MEZOK, nyilvanosSorok } = require("../lib/sql");
const csapat = require("../services/csapat");
const acc = require("../services/accounts");
const hirdetesTorles = require("../services/hirdetesTorles");
const kornyek = require("../services/kornyek");
const Telepulesek = require("../../public/js/core/telepulesek");
const irodak = require("./irodak");

const router = express.Router();

router.get("/api/ingatlanok", async (req, res) => {

    try {

        const city = req.query.city;
        // Egész megye (2026-12-16): a megye összes városa (és a környék-városaik) egyszerre
        const megye = String(req.query.megye || "").trim();
        // A teszthirdetéseket (Admin → Tesztelés) csak az admin és a tesztfiókok látják
        const tesztSzur = require("../services/teszt").lat(req) ? "" : " AND NOT COALESCE(i.teszt, false)";

        let result;
        if (megye) {
            const nevek = await require("../lib/megye").varosai(megye);
            result = await db.query(`SELECT ${LISTA_MEZOK} FROM ingatlanok i WHERE i.varos = ANY($1::text[]) AND i.statusz = 'aktiv'${tesztSzur} ORDER BY i.id`, [nevek]);
        } else {
            result = city
                ? await db.query(`SELECT ${LISTA_MEZOK} FROM ingatlanok i WHERE i.varos = $1 AND i.statusz = 'aktiv'${tesztSzur} ORDER BY i.id`, [city])
                : await db.query(`SELECT ${LISTA_MEZOK} FROM ingatlanok i WHERE i.statusz = 'aktiv'${tesztSzur} ORDER BY i.id`);
        }

        res.json(nyilvanosSorok(result.rows, req));

    } catch (err) {
        hiba(res, err);
    }

});

router.get("/api/ingatlanok/:id", async (req, res) => {

    try {

        const r = await db.query(`
            SELECT ${LISTA_MEZOK}, i.leiras, i.forras_szoveg, i.megbizas_id, i.teszt,
                   (SELECT COALESCE(u.nev, u.felhasznalonev) FROM users u WHERE u.id = i.owner_id) AS hirdeto_nev
            FROM ingatlanok i WHERE i.id = $1`, [req.params.id]);

        if (!r.rowCount) return res.status(404).json({ error: "not_found" });

        const kepek = await db.query(
            "SELECT id FROM ingatlan_kepek WHERE ingatlan_id = $1 ORDER BY sorrend, id",
            [req.params.id]
        );

        const i = r.rows[0];

        // Teszthirdetés: csak az admin és a tesztfiókok látják
        if (i.teszt && !require("../services/teszt").lat(req)) return res.status(404).json({ error: "not_found" });

        // Bejelentés miatt eltávolított hirdetés: csak a hirdető és az admin látja
        if (i.statusz === "tiltott" && req.szerep !== "admin" && !(req.user && req.user.id === i.owner_id)) {
            return res.status(404).json({ error: "not_found" });
        }

        // Megbízásos hirdetés előnézete (még nem nyilvános): az admin, a hirdető,
        // a megbízás eladója és a jogosult munkatárs látja
        if (i.statusz === "elonezet" && req.szerep !== "admin" && !(req.user && req.user.id === i.owner_id)) {
            const elado = i.megbizas_id && req.user
                ? (await db.query("SELECT 1 FROM megbizasok WHERE id = $1 AND user_id = $2", [i.megbizas_id, req.user.id])).rowCount
                : 0;
            if (!elado && !(await csapat.hirdetesJog(req, i.id, "kepek")) && !(i.megbizas_id && await csapat.megbizasJog(req, i.megbizas_id, "megbizas_lat"))) {
                return res.status(404).json({ error: "not_found" });
            }
        }

        // Ingatlanirodás hirdetés: az iroda és az ügynök elérhetősége
        let iroda = null, ugynok = null, belso = {};

        if (i.iroda_id) {

            const tag = (await irodak.jog(req, i.iroda_id)).tag;

            const ir = await db.query(
                "SELECT id, nev, telefon, email, weboldal, cim, ellenorzott, statusz, (logo IS NOT NULL) AS van_logo FROM irodak WHERE id = $1",
                [i.iroda_id]);

            // A még nem jóváhagyott iroda neve / elérhetősége csak a tagoknak
            // látszik – mindenki más magánhirdetésként látja
            iroda = ir.rows[0] && (ir.rows[0].statusz === "jovahagyva" || tag) ? ir.rows[0] : null;

            if (iroda && i.ugynok_id) {
                const u = await db.query("SELECT id, nev, telefon, email, user_id IS NOT NULL AS van_fiok FROM iroda_ugynokok WHERE id = $1 AND aktiv", [i.ugynok_id]);
                ugynok = u.rows[0] || null;
            }

            // A belső adatok csak az iroda tagjainak
            if (tag) {
                const b = await db.query("SELECT iroda_mappa, iroda_megjegyzes FROM ingatlanok WHERE id = $1", [i.id]);
                belso = b.rows[0] || {};
            }

        }

        // Más oldalról átvett hirdetés: a leírás a hirdetőé (szerzői jog), és személyes
        // adatot (nevet, telefonszámot) is tartalmazhat – nyilvánosan nem mutatjuk, csak
        // az eredeti hirdetés linkjét. A forrásoldal nyers szövege senkinek, aki nem
        // szerkesztheti. Az admin és a szerkesztésre jogosult látja (ellenőrzés, javítás).
        const szerkesztheti = req.user ? (await sajatVagyAdmin(req, i.id)).ok : false;
        if (!szerkesztheti) {
            delete i.forras_szoveg;
            // Csak az adatokat használjuk: se a leírás, se a hirdetés saját címe nem jelenik meg
            if (i.forras_tipus === "import") { i.leiras = null; i.cim = null; i.leiras_rejtve = true; }
        }

        // 360°-os panorámák (csak az itt feladott hirdetéseknél vannak)
        const pano = await db.query(
            "SELECT id, cim, szelesseg AS w, magassag AS h FROM ingatlan_panorama WHERE ingatlan_id = $1 ORDER BY sorrend, id",
            [req.params.id]
        );

        res.json({ ...i, ...belso, iroda, ugynok, kepek: kepek.rows.map(k => k.id), panoramak: pano.rows });

    } catch (err) {
        hiba(res, err);
    }

});

async function vannakKeruletek(varos) {
    if (!varos) return false;
    // A "<város> és környéke" városban a település számít, nem a kerület
    if (await kornyek.isKornyek(varos)) return false;
    const r = await db.query("SELECT 1 FROM keruletek WHERE varos = $1 LIMIT 1", [varos]);
    return r.rowCount > 0;
}

// A környék-városban minden típusnál megmarad a település (melyik faluban van),
// kerület nincs
async function kornyekMezok(d, body) {
    if (!d.varos || !(await kornyek.isKornyek(d.varos))) return false;
    if (!d.telepules && body && body.telepules) {
        const t = String(body.telepules).trim().slice(0, 100);
        const ismert = Telepulesek.keres(t);
        d.telepules = ismert ? ismert.ro : (t || null);
    }
    d.kerulet = null;
    return true;
}

// Szerkesztheti / törölheti-e: az admin mindent, a felhasználó a sajátját,
// az ingatlaniroda tagja az iroda hirdetéseit
async function sajatVagyAdmin(req, id) {
    const r = await db.query("SELECT id, owner_id, iroda_id, megbizas_id FROM ingatlanok WHERE id = $1", [id]);
    if (!r.rowCount) return { nincs: true };
    // Megbízásos (Eladjuk helyetted) hirdetést csak az admin törölhet
    if (req.szerep !== "admin" && r.rows[0].megbizas_id && !(req.user && csapat.globalis(await csapat.kontextus(req), "ellenorzes"))) {
        const ok = (req.user && r.rows[0].owner_id === req.user.id) || await csapat.hirdetesJog(req, id, "hirdetes");
        return { ok, admin: false, csapat: true };
    }
    if (req.szerep === "admin") return { ok: true, admin: true };
    // A hirdetések ellenőrzését megkapott munkatárs: mint az admin
    if (req.user && csapat.globalis(await csapat.kontextus(req), "ellenorzes")) return { ok: true, admin: true };
    if (req.user && r.rows[0].owner_id === req.user.id) return { ok: true, admin: false };
    if (r.rows[0].iroda_id && (await irodak.jog(req, r.rows[0].iroda_id)).tag) return { ok: true, admin: false, iroda: true };
    // Munkatárs, akinek az admin szerkesztési jogot adott (Admin → Csapat és jogosultságok)
    if (await csapat.hirdetesJog(req, id, "hirdetes")) return { ok: true, admin: false, csapat: true };
    return { ok: false, admin: false };
}

// Az űrlap iroda-mezői (ki hirdeti: magánszemély vagy egy iroda, melyik ügynök)
//  -> null (a kérés nem küldött ilyet), vagy { iroda_id, ugynok_id, iroda_ref, iroda_mappa, iroda_megjegyzes }
async function irodaMezok(req, b) {

    if (!("iroda_id" in (b || {}))) return null;

    const irodaId = b.iroda_id ? Number(b.iroda_id) : null;
    const sz = (v, max) => (v === null || v === undefined || String(v).trim() === "") ? null : String(v).trim().slice(0, max);

    if (!irodaId) return { iroda_id: null, ugynok_id: null, iroda_ref: null, iroda_mappa: null, iroda_megjegyzes: null };

    const ij = await irodak.jog(req, irodaId);
    if (!ij.tag) {
        const e = new Error("not_member");
        e.kod = "not_member";
        throw e;
    }

    let ugynokId = b.ugynok_id ? Number(b.ugynok_id) : null;

    if (ugynokId) {
        const u = await db.query("SELECT 1 FROM iroda_ugynokok WHERE id = $1 AND iroda_id = $2", [ugynokId, irodaId]);
        if (!u.rowCount) ugynokId = null;
    }

    // Az ügynök (nem vezető) csak a saját nevére tölthet fel – különben a hirdetés nem
    // jelenne meg nála (az ügynök csak a saját hirdetéseit látja)
    if (!ij.vezeto && req.user) {
        b.ugynok_id = await irodak.sajatUgynok(irodaId, req.user);
        ugynokId = b.ugynok_id;
    }

    // A kérésből hiányzó mező = marad a régi (undefined)
    const ha = (k, max) => (k in b ? sz(b[k], max) : undefined);

    return {
        iroda_id: irodaId,
        ugynok_id: "ugynok_id" in b ? ugynokId : undefined,
        iroda_ref: ha("iroda_ref", 40),
        iroda_mappa: ha("iroda_mappa", 60),
        iroda_megjegyzes: ha("iroda_megjegyzes", 2000)
    };

}

async function irodaMent(client, id, m) {
    if (!m) return;
    const mezok = Object.keys(m).filter(k => m[k] !== undefined);
    await client.query(
        `UPDATE ingatlanok SET ${mezok.map((k, n) => `${k} = $${n + 2}`).join(", ")} WHERE id = $1`,
        [id, ...mezok.map(k => m[k])]
    );
}

// A saját hirdetéseim (Fiókom oldal)
router.get("/api/sajat-hirdetesek", csakBelepve, async (req, res) => {
    try {
        const r = await db.query(`SELECT ${LISTA_MEZOK} FROM ingatlanok i WHERE i.owner_id = $1 ORDER BY i.id DESC`, [req.user.id]);
        res.json(r.rows);
    } catch (err) {
        hiba(res, err);
    }
});

// A hirdető statisztikája: hányan nézték meg a hirdetéseit, kedvencek, érdeklődők.
// A részletes rész (napi bontás, látogatók, honnan jöttek, milyen eszközről, a
// hirdetésenkénti görbe) a "Részletes statisztika" csomaggal jár – amíg a díjak
// nincsenek bekapcsolva (Admin → Pénzügyek), mindenkinek.
// A látogatásokat névtelenül mérjük (sütik nélkül, a látogató azonosítója naponta
// változik), ezért a "látogató" naponta egyedi látogatót jelent.
router.get("/api/sajat-hirdetesek/statisztika", csakBelepve, async (req, res) => {

    try {

        const napok = [7, 30, 90].includes(Number(req.query.napok)) ? Number(req.query.napok) : 30;
        // Részletes rész: amíg a „Részletes statisztika csak csomaggal” nincs bekapcsolva, mindenkinek
        const sj = await require("../services/penzugy").statJog(req).catch(() => ({ fizetos: false, pro: true }));
        const pro = sj.pro;

        const h = await db.query(`
            SELECT i.id, i.cim, i.tipus, i.ugylet, i.varos, i.kerulet, i.ar, i.nm, i.statusz, i.created_at, i.forras_tipus,
                   (SELECT k.id FROM ingatlan_kepek k WHERE k.ingatlan_id = i.id ORDER BY k.sorrend, k.id LIMIT 1) AS kep_id,
                   i.kulso_kepek->>0 AS kulso_kep
            FROM ingatlanok i WHERE i.owner_id = $1 ORDER BY i.id DESC`, [req.user.id]);

        const ids = h.rows.map(r => r.id);
        const ures = { pro, fizetos: sj.fizetos, napok, osszesen: { megtekintes: 0, megtekintes_ossz: 0, het: 0, ma: 0, latogato: pro ? 0 : null, kedvenc: 0, erdeklodo: 0 }, napi: pro ? [] : null, hirdetesek: [], forrasok: pro ? [] : null, eszkozok: pro ? [] : null };
        if (!ids.length) return res.json(ures);

        const idoszak = `NOW() - INTERVAL '${napok} days'`;

        const [lat, kedv, erd] = await Promise.all([
            db.query(`
                SELECT ingatlan_id,
                       COUNT(*)::int AS ossz,
                       COUNT(*) FILTER (WHERE ido >= ${idoszak})::int AS idoszak,
                       COUNT(*) FILTER (WHERE ido >= NOW() - INTERVAL '7 days')::int AS het,
                       COUNT(*) FILTER (WHERE ido >= date_trunc('day', NOW()))::int AS ma,
                       COUNT(DISTINCT (latogato, (ido AT TIME ZONE 'Europe/Bucharest')::date)) FILTER (WHERE ido >= ${idoszak})::int AS latogato,
                       MAX(ido) AS utolso
                FROM latogatasok WHERE ingatlan_id = ANY($1::int[]) AND oldal = 'listing'
                GROUP BY ingatlan_id`, [ids]),
            db.query("SELECT property_id AS id, COUNT(*)::int AS n FROM favorites WHERE property_id = ANY($1::int[]) GROUP BY 1", [ids]),
            db.query("SELECT ingatlan_id AS id, COUNT(DISTINCT felado_id)::int AS n FROM uzenetek WHERE ingatlan_id = ANY($1::int[]) AND cimzett_id = $2 GROUP BY 1", [ids, req.user.id])
        ]);

        const L = new Map(lat.rows.map(r => [r.ingatlan_id, r]));
        const K = new Map(kedv.rows.map(r => [r.id, r.n]));
        const E = new Map(erd.rows.map(r => [r.id, r.n]));

        // Napi bontás (az időszak minden napja, a hiányzó napok 0-val)
        let napi = null, hNapi = new Map(), forrasok = null, eszkozok = null;

        if (pro) {

            const nr = await db.query(`
                SELECT ingatlan_id, to_char((ido AT TIME ZONE 'Europe/Bucharest')::date, 'YYYY-MM-DD') AS nap,
                       COUNT(*)::int AS n, COUNT(DISTINCT latogato)::int AS l
                FROM latogatasok WHERE ingatlan_id = ANY($1::int[]) AND oldal = 'listing' AND ido >= ${idoszak}
                GROUP BY 1, 2`, [ids]);

            const napLista = [];
            const ma = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Bucharest" }));
            for (let k = napok - 1; k >= 0; k--) {
                const d = new Date(ma.getFullYear(), ma.getMonth(), ma.getDate() - k);
                napLista.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
            }

            const ossz = new Map(napLista.map(n => [n, { nap: n, n: 0, l: 0 }]));
            nr.rows.forEach(r => {
                const o = ossz.get(r.nap);
                if (o) { o.n += r.n; o.l += r.l; }
                if (!hNapi.has(r.ingatlan_id)) hNapi.set(r.ingatlan_id, new Map());
                hNapi.get(r.ingatlan_id).set(r.nap, r.n);
            });
            napi = [...ossz.values()];
            hNapi = new Map([...hNapi.entries()].map(([id, m]) => [id, napLista.map(n => m.get(n) || 0)]));

            const [fr, es] = await Promise.all([
                db.query(`SELECT COALESCE(forras, '') AS k, COUNT(*)::int AS n FROM latogatasok
                          WHERE ingatlan_id = ANY($1::int[]) AND oldal = 'listing' AND ido >= ${idoszak} GROUP BY 1 ORDER BY 2 DESC LIMIT 6`, [ids]),
                db.query(`SELECT COALESCE(eszkoz, 'asztali') AS k, COUNT(*)::int AS n FROM latogatasok
                          WHERE ingatlan_id = ANY($1::int[]) AND oldal = 'listing' AND ido >= ${idoszak} GROUP BY 1 ORDER BY 2 DESC`, [ids])
            ]);
            forrasok = fr.rows;
            eszkozok = es.rows;

        }

        const hirdetesek = h.rows.map(r => {
            const l = L.get(r.id) || {};
            return {
                id: r.id, cim: r.forras_tipus === "import" ? null : r.cim, tipus: r.tipus, ugylet: r.ugylet, varos: r.varos, kerulet: r.kerulet,
                ar: r.ar, nm: r.nm, statusz: r.statusz, created_at: r.created_at,
                kep: r.kep_id ? "/api/kepek/" + r.kep_id
                    : r.kulso_kep ? (/^https?:\/\//i.test(r.kulso_kep) ? "/api/img?u=" + encodeURIComponent(r.kulso_kep) : r.kulso_kep) : null,
                megtekintes: l.idoszak || 0, megtekintes_ossz: l.ossz || 0, het: l.het || 0, ma: l.ma || 0,
                latogato: pro ? (l.latogato || 0) : null, utolso: l.utolso || null,
                kedvenc: K.get(r.id) || 0, erdeklodo: E.get(r.id) || 0,
                napi: pro ? (hNapi.get(r.id) || null) : null
            };
        });

        const sum = k => hirdetesek.reduce((s, x) => s + (x[k] || 0), 0);

        res.json({
            pro, fizetos: sj.fizetos, napok,
            osszesen: {
                megtekintes: sum("megtekintes"), megtekintes_ossz: sum("megtekintes_ossz"), het: sum("het"), ma: sum("ma"),
                latogato: pro ? sum("latogato") : null, kedvenc: sum("kedvenc"), erdeklodo: sum("erdeklodo")
            },
            napi, hirdetesek, forrasok, eszkozok
        });

    } catch (err) {
        hiba(res, err);
    }

});

// Kerület a helyből (csak ahol van kerület):
//  - pontos helynél a megrajzolt kerülethatár mindig nyer
//  - különben csak akkor töltjük ki, ha üres
async function keruletPotlas(d) {
    if (!d.varos || !(d.x && d.y)) return;
    if (!(TIPUS_MEZOK[d.tipus] || TIPUS_MEZOK.lakas).kerulet) return;
    if (await kornyek.isKornyek(d.varos)) return;
    if (["pontos", "utca"].includes(d.hely_pontossag)) {
        try {
            const k = await districts.keruletPontbol(d.varos, d.x, d.y);
            if (k) { d.kerulet = k; return; }
        } catch (e) { /* nem kritikus */ }
    }
    if (d.kerulet) return;
    try {
        d.kerulet = await quality.keruletHelybol(d.varos, d.x, d.y);
    } catch (e) { /* nem kritikus */ }
}

async function panoramakMent(client, ingatlanId, lista, kezdoSorrend = 0) {
    let sorrend = kezdoSorrend;
    for (const p of lista) {
        await client.query(
            "INSERT INTO ingatlan_panorama (ingatlan_id, sorrend, cim, mime, adat, szelesseg, magassag) VALUES ($1,$2,$3,$4,$5,$6,$7)",
            [ingatlanId, sorrend++, p.cim, p.mime, p.adat, p.w, p.h]
        );
    }
}

async function kepeketMent(client, ingatlanId, kepek, kezdoSorrend = 0) {

    let sorrend = kezdoSorrend;

    for (const k of kepek) {
        await client.query(
            "INSERT INTO ingatlan_kepek (ingatlan_id, sorrend, mime, adat) VALUES ($1,$2,$3,$4)",
            [ingatlanId, sorrend++, k.mime, k.adat]
        );
    }

}

// Új hirdetés – bárki (bejelentkezve). Minden kötelező adatot ki kell tölteni.
router.post("/api/ingatlanok", csakBelepve, async (req, res) => {

    let client;

    try {

        client = await db.connect();

        const d = normalize(req.body);
        const kepek = parseKepek(req.body.kepek);
        const iroda = await irodaMezok(req, req.body);

        // Díjcsomagok: elérte-e a hirdetésszám-korlátot (csak ha az adminban
        // be van kapcsolva a díjak érvényesítése – Admin → Pénzügyek → Beállítások)
        const korlat = await require("../services/penzugy").hirdetesKorlat(req, iroda && iroda.iroda_id).catch(() => null);
        if (korlat) return res.status(402).json({ error: "listing_limit", ...korlat });

        // Csomaghoz kötött iroda: kifizetett irodai csomag nélkül az iroda nevében nem lehet feltölteni
        if (iroda && iroda.iroda_id && req.szerep !== "admin") {
            const ia = await require("../services/penzugy").irodaAktiv(iroda.iroda_id).catch(() => ({ aktiv: true }));
            if (!ia.aktiv) return res.status(402).json({ error: "agency_inactive" });
        }

        // Ha a város egy faluja (pl. Uzon) van megadva, a "<város> és környéke" városba kerül
        d.forras_tipus = "kezi";
        const at = await kornyek.helyreTesz(d);
        await kornyekMezok(d, req.body);

        await keruletPotlas(d);

        const hianyzo = hianyzoMezok(d, {
            mod: d.link ? "link" : "kezi",
            kepDb: kepek.length,
            vannakKeruletek: await vannakKeruletek(d.varos)
        });

        // Itt feladott hirdetésnél pontos hely kell: a közelítő helyet (kör) már nem
        // lehet választani (a régi, közelítő helyű hirdetések maradnak, ahogy vannak)
        if (!d.link && d.tipus !== "telek" && d.hely_pontossag === "kozelito" && !hianyzo.includes("hely")) hianyzo.push("hely");

        if (hianyzo.length) {
            return res.status(400).json({ error: "missing_fields", hianyzo });
        }

        // A térképen megjelölt hely a városban / mellette van-e
        const helyGond = await location.helyTavol(d);

        // Gyanús adatok (pl. irreális €/m²) – a hirdetés megjelenik, de az admin ellenőrzi
        const q = await quality.ertekel(d, { mod: d.link ? "link" : "kezi", kepDb: kepek.length, helyTavol: helyGond });

        await client.query("BEGIN");

        const r = await client.query(`
            INSERT INTO ingatlanok
            (link, ar, nm, arnm, szobak, emelet, allapot, eladva, x, y, varos, kerulet,
             tipus, ugylet, cim, leiras, telek_nm, statusz, forras_tipus, hely_pontossag,
             kulso_kepek, hianyzo, problemak, ellenorzott, forras_szoveg, telepules, telek_jelleg, hely_sugar,
             owner_id, hely_forras, hely_kezi, allapot_forras, varos_ok, varos_eredeti)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'aktiv','kezi',$18,$19::jsonb,'[]'::jsonb,$20::jsonb,$21,$22,$23,$24,$25,
                    $26,$27,$28,$29,$30,$31)
            RETURNING id
        `, [
            d.link, d.ar, d.nm, d.arnm, d.szobak, d.emelet, d.allapot, d.eladva, d.x, d.y,
            d.varos, d.kerulet, d.tipus, d.ugylet, d.cim, d.leiras, d.telek_nm, d.hely_pontossag,
            JSON.stringify(d.kulso_kepek || []), JSON.stringify(q.problemak), q.ellenorzott,
            req.body.forras_szoveg ? String(req.body.forras_szoveg).slice(0, 5000) : null,
            d.telepules, d.telek_jelleg, d.hely_sugar,
            req.user.id, d.x && d.y ? "kezi" : null, !!(d.x && d.y),
            d.allapot ? "kezi" : null,
            at.athelyezve ? d.varos_ok : null, at.athelyezve ? d.varos_eredeti : null
        ]);

        const id = r.rows[0].id;

        await kepeketMent(client, id, kepek);
        // 360°-os panorámák: csak az itt (link nélkül) feladott hirdetéshez
        if (!d.link) await panoramakMent(client, id, parsePanoramak(req.body.panoramak));
        await irodaMent(client, id, iroda);

        // Eladjuk helyetted: az admin a megbízás adataiból adta fel → a hirdetés a megbízásé
        //  (vagy a megbízás kezelésére jogosult munkatárs)
        let megbizasId = Number(req.body.megbizas_id) || null;
        if (megbizasId && req.szerep !== "admin" && !(await csapat.megbizasJog(req, megbizasId, "megbizas"))) megbizasId = null;
        if (megbizasId) {
            const mr = await client.query("UPDATE megbizasok SET ingatlan_id = $1, updated_at = NOW() WHERE id = $2 RETURNING id", [id, megbizasId]);
            if (mr.rowCount) {
                await client.query("UPDATE ingatlanok SET megbizas_id = $1 WHERE id = $2", [megbizasId, id]);
                await client.query("INSERT INTO megbizas_naplo (megbizas_id, tipus, szoveg, lathato_eladonak, created_by) VALUES ($1, 'jegyzet', $2, false, $3)",
                    [megbizasId, `Hirdetés feladva: #${id}`, req.user.id]);
            }
        }

        await client.query("COMMIT");

        // A megbízás: ha a szerződés már megvan, „hirdetés kint van”
        if (megbizasId) await require("../services/megbizas").hirdetesKapcsolva(megbizasId, req.user.id).catch(() => { });

        res.json({ siker: true, id, varos: d.varos, athelyezve: !!at.athelyezve, telepules: d.telepules });

    } catch (err) {

        if (client) await client.query("ROLLBACK").catch(() => { });
        hiba(res, err);

    } finally {

        if (client) client.release();

    }

});

// Hirdetés módosítása – az admin bármelyiket, a felhasználó a sajátját
//  body.jovahagy = true   -> függő (importált) hirdetés élesítése (csak admin)
//  body.torlendoKepek     -> törlendő képek azonosítói
//  body.kepek             -> új képek (data URL)
router.put("/api/ingatlanok/:id", csakBelepve, async (req, res) => {

    let client;

    try {

        const id = Number(req.params.id);

        const jog = await sajatVagyAdmin(req, id);
        if (jog.nincs) return res.status(404).json({ error: "not_found" });
        if (!jog.ok) return res.status(403).json({ error: "not_owner" });
        if (!jog.admin) delete req.body.jovahagy;

        client = await db.connect();

        const regi = await client.query("SELECT statusz, forras_tipus, jovahagyva, forras_kerulet, kerulet, x, y, hely_kezi, hely_forras, allapot, allapot_forras, varos, varos_kezi, varos_ok, varos_eredeti FROM ingatlanok WHERE id = $1", [id]);

        if (!regi.rowCount) return res.status(404).json({ error: "not_found" });

        const elozo = regi.rows[0];

        const d = normalize(req.body);

        // Város és környéke: ha a városát kézzel átírták, az a döntés (az automatika
        // többé nem mozgatja); különben ha a megadott település egy falu, a
        // "<város> és környéke" városba kerül
        let varosKezi = !!elozo.varos_kezi;
        let varosOk = elozo.varos_ok || null;
        let varosEredeti = elozo.varos_eredeti || null;
        let athelyezve = false;

        if (d.varos && elozo.varos && d.varos !== elozo.varos) {
            varosKezi = true;
            varosOk = (await kornyek.isKornyek(d.varos)) ? "kezi" : null;
        } else if (!varosKezi) {
            d.forras_tipus = elozo.forras_tipus;
            const at = await kornyek.helyreTesz(d);
            if (at.athelyezve) {
                athelyezve = true;
                varosOk = d.varos_ok;
                varosEredeti = d.varos_eredeti;
            }
        }

        await kornyekMezok(d, req.body);
        await keruletPotlas(d);
        const iroda = await irodaMezok(req, req.body);
        const ujKepek = parseKepek(req.body.kepek);
        const torlendo = Array.isArray(req.body.torlendoKepek) ? req.body.torlendoKepek.map(Number).filter(Boolean) : [];

        const maradoKep = await client.query(
            "SELECT COUNT(*)::int AS n FROM ingatlan_kepek WHERE ingatlan_id = $1 AND NOT (id = ANY($2::int[]))",
            [id, torlendo]
        );

        const kepDb = maradoKep.rows[0].n + ujKepek.length;
        const importalt = elozo.forras_tipus === "import";

        let statusz = elozo.statusz;
        let jovahagyva = !!elozo.jovahagyva;

        // Jóváhagyás: az alapadatok mindenképp kellenek
        if (req.body.jovahagy) {

            const alap = hianyzoMezok(d, { mod: "import" }).filter(m => ["ar", "nm", "varos"].includes(m));

            if (alap.length) {
                return res.status(400).json({ error: "missing_fields", hianyzo: alap });
            }

            statusz = "aktiv";
            jovahagyva = true;

        }

        d.forras_kerulet = elozo.forras_kerulet;

        // Ha a helyet kézzel áthelyezték a térképen, az automatika többé nem mozgatja
        const helyValtozott = !!(d.x && d.y) && (Math.abs((elozo.x || 0) - d.x) > 1e-6 || Math.abs((elozo.y || 0) - d.y) > 1e-6);
        const helyKezi = helyValtozott ? true : (d.x && d.y ? !!elozo.hely_kezi : false);
        const helyForras = helyValtozott ? "kezi" : (d.x && d.y ? elozo.hely_forras : null);

        const helyGond = helyKezi || !importalt ? await location.helyTavol(d) : false;

        // Az állapot forrása: ha kézzel módosították (vagy az admin jóváhagyta), "kezi";
        // különben marad, ahonnan jött (pl. a leírásból felismert)
        const allapotForras = !d.allapot ? null
            : (req.body.jovahagy || allapotok.norm(d.allapot) !== allapotok.norm(elozo.allapot) ? "kezi" : (elozo.allapot_forras || "kezi"));

        const q = await quality.ertekel(d, {
            mod: importalt ? "import" : (d.link ? "link" : "kezi"),
            kepDb,
            jovahagyva,
            helyTavol: helyGond && !jovahagyva
        });

        const hianyzo = q.hianyzo;

        // Ha az admin kerületet rendelt egy ismeretlen forrás-környékhez,
        // megjegyezzük, hogy legközelebb magától menjen
        if (d.kerulet && elozo.forras_kerulet && d.kerulet !== elozo.kerulet) {
            await quality.aliasHozzaad(d.varos, d.kerulet, elozo.forras_kerulet);
        }

        await client.query("BEGIN");

        await client.query(`
            UPDATE ingatlanok SET
                link=$1, ar=$2, nm=$3, arnm=$4, szobak=$5, emelet=$6, allapot=$7, eladva=$8,
                x=$9, y=$10, varos=$11, kerulet=$12, tipus=$13, ugylet=$14, cim=$15, leiras=$16,
                telek_nm=$17, hely_pontossag=$18, kulso_kepek=$19::jsonb, statusz=$20,
                hianyzo=$21::jsonb, tovabbi_linkek=COALESCE($22::jsonb, tovabbi_linkek),
                problemak=$23::jsonb, ellenorzott=$24, jovahagyva=$25, telepules=$27,
                telek_jelleg=$28, hely_sugar=$29, hely_kezi=$30, hely_forras=$31, allapot_forras=$32,
                varos_kezi=$33, varos_ok=$34, varos_eredeti=$35, updated_at=NOW()
            WHERE id=$26
        `, [
            d.link, d.ar, d.nm, d.arnm, d.szobak, d.emelet, d.allapot, d.eladva,
            d.x, d.y, d.varos, d.kerulet, d.tipus, d.ugylet, d.cim, d.leiras,
            d.telek_nm, d.hely_pontossag, JSON.stringify(d.kulso_kepek || []), statusz,
            JSON.stringify(hianyzo), d.tovabbi_linkek ? JSON.stringify(d.tovabbi_linkek) : null,
            JSON.stringify(q.problemak), q.ellenorzott, jovahagyva, id, d.telepules, d.telek_jelleg, d.hely_sugar,
            helyKezi, helyForras, allapotForras,
            varosKezi, varosOk, varosEredeti
        ]);

        if (torlendo.length) {
            await client.query("DELETE FROM ingatlan_kepek WHERE ingatlan_id = $1 AND id = ANY($2::int[])", [id, torlendo]);
        }

        const max = await client.query("SELECT COALESCE(MAX(sorrend), -1) AS m FROM ingatlan_kepek WHERE ingatlan_id = $1", [id]);

        await kepeketMent(client, id, ujKepek, max.rows[0].m + 1);

        // 360°-os panorámák: törlés, átnevezés, új feltöltés (a beolvasott hirdetésnél nincs)
        if (!importalt) {
            const torlendoP = Array.isArray(req.body.torlendoPanoramak) ? req.body.torlendoPanoramak.map(Number).filter(Boolean) : [];
            if (torlendoP.length) {
                await client.query("DELETE FROM ingatlan_panorama WHERE ingatlan_id = $1 AND id = ANY($2::int[])", [id, torlendoP]);
            }
            const cimek = req.body.panoramaCimek && typeof req.body.panoramaCimek === "object" ? req.body.panoramaCimek : {};
            for (const [pid, cim] of Object.entries(cimek)) {
                if (!/^\d+$/.test(pid)) continue;
                await client.query("UPDATE ingatlan_panorama SET cim = $1 WHERE id = $2 AND ingatlan_id = $3",
                    [String(cim || "").trim().slice(0, 60) || null, Number(pid), id]);
            }
            const vanP = await client.query("SELECT COUNT(*)::int AS n, COALESCE(MAX(sorrend), -1) AS m FROM ingatlan_panorama WHERE ingatlan_id = $1", [id]);
            const ujP = parsePanoramak(req.body.panoramak).slice(0, Math.max(0, PANORAMA_MAX - vanP.rows[0].n));
            await panoramakMent(client, id, ujP, vanP.rows[0].m + 1);
        }

        await irodaMent(client, id, iroda);

        await client.query("COMMIT");

        // Eladva: a munkaterületen a tulajdonos ügye lezárul, az elfogadott ajánlatú vevő sikeres
        if (d.eladva && !elozo.eladva && elozo.iroda_id) await require("../services/crmTeendo").eladva([id], req.user ? req.user.id : null);

        res.json({ siker: true, hianyzo, problemak: q.problemak, ellenorzott: q.ellenorzott, statusz, varos: d.varos, athelyezve, telepules: d.telepules });

    } catch (err) {

        if (client) await client.query("ROLLBACK").catch(() => { });
        hiba(res, err);

    } finally {

        if (client) client.release();

    }

});

router.delete("/api/ingatlanok/:id", csakBelepve, async (req, res) => {

    try {

        const jog = await sajatVagyAdmin(req, Number(req.params.id));
        if (jog.nincs) return res.json({ siker: true });
        // A munkatárs szerkesztheti, de nem törölheti
        if (!jog.ok || jog.csapat) return res.status(403).json({ error: "not_owner" });

        // A vevők értesítése, a megtekintések / ajánlatok lezárása (services/hirdetesTorles.js)
        await hirdetesTorles.elott(req.params.id).catch(e => console.error("Törlés előtt:", e.message));
        await db.query("DELETE FROM favorites WHERE property_id = $1", [req.params.id]);
        await db.query("DELETE FROM ingatlanok WHERE id = $1", [req.params.id]);

        res.json({ siker: true });

    } catch (err) {
        hiba(res, err);
    }

});

// Tömeges kerület-beállítás
router.patch("/api/ingatlanok/bulk-kerulet", csapat.csakResz("ellenorzes"), csapat.csakHirdetesen("ellenorzes", { lista: "ids" }), async (req, res) => {

    try {

        const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(n => !isNaN(n)) : [];
        const kerulet = (req.body.kerulet || "").trim();

        if (ids.length === 0) return res.status(400).json({ error: "Hiányzó ingatlan azonosítók" });
        if (!kerulet) return res.status(400).json({ error: "Hiányzó kerület" });

        await db.query("UPDATE ingatlanok SET kerulet=$1, updated_at=NOW() WHERE id = ANY($2::int[])", [kerulet, ids]);

        res.json({ siker: true, updated: ids.length });

    } catch (err) {
        hiba(res, err);
    }

});

// Mi nyíljon meg kattintásra (egy vagy több hirdetésnél):
//  auto = automatikus (átvett → forrásoldal, a többi → saját adatlap), lap, forras
router.patch("/api/ingatlanok/bulk-megnyitas", csapat.csakResz("ellenorzes"), csapat.csakHirdetesen("ellenorzes", { lista: "ids" }), async (req, res) => {

    try {

        const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(n => n > 0) : [];
        const m = String(req.body.megnyitas || "");

        if (!ids.length) return res.status(400).json({ error: "Hiányzó ingatlan azonosítók" });
        if (!["auto", "lap", "forras"].includes(m)) return res.status(400).json({ error: "Hibás érték" });

        const r = await db.query(
            "UPDATE ingatlanok SET megnyitas = $1, updated_at = NOW() WHERE id = ANY($2::int[])",
            [m === "auto" ? null : m, ids]
        );

        res.json({ siker: true, updated: r.rowCount });

    } catch (err) {
        hiba(res, err);
    }

});

// Kerület-javaslat egy térképi pontra (az űrlapok hívják, amikor a jelölőt mozgatják)
router.get("/api/kerulet-helybol", async (req, res) => {
    try {
        const x = Number(req.query.x), y = Number(req.query.y);
        res.json({ kerulet: await quality.keruletHelybol(String(req.query.varos || ""), x, y) });
    } catch (err) {
        hiba(res, err);
    }
});

// ===================== LINK BEOLVASÁSA =====================
// Bárki használhatja az "Új ingatlan" űrlapon az adatok előtöltésére.

router.post("/api/scrape", csakBelepve, async (req, res) => {

    try {

        const url = String(req.body.url || "").trim();

        if (!/^https?:\/\//i.test(url)) {
            return res.status(400).json({ error: "bad_url" });
        }

        // Egy felhasználó óránként legfeljebb 60 linket olvastathat be (az admin korlátlanul)
        if (req.valodiSzerep !== "admin" && acc.korlat("scrape:" + req.user.id, 60, 60 * 60 * 1000)) {
            return res.status(429).json({ error: "too_many" });
        }

        const d = await scrape(url);

        // A hiányzó adatok a hirdetés szövegéből: telek mérete, szobák,
        // kerület (magyar / román név), település, közelítő hely
        const v = await autofix.javaslat({
            tipus: d.tipus || req.body.tipus || "lakas", ugylet: d.ugylet || req.body.ugylet || "elado", ar: d.ar,
            varos: req.body.varos || null,
            cim: d.cim, leiras: d.leiras, forras_szoveg: d.forrasSzoveg,
            nm: d.nm, telek_nm: d.telek_nm, szobak: d.szobak, emelet: d.emelet, evszam: d.evszam,
            forras_kerulet: d.kerulet, x: d.x, y: d.y
        }, { utca: d.utca, varosForras: d.varosForras });

        ["ar", "nm", "telek_nm", "szobak", "emelet", "evszam", "telepules", "telek_jelleg", "x", "y", "hely_pontossag", "hely_sugar"].forEach(k => {
            if (v[k] !== undefined) d[k] = v[k];
        });

        if (v.kerulet) d.keruletNev = v.kerulet;

        res.json(d);

    } catch (err) {

        // Belső hálózati / nem http(s) cím: nem kérjük le
        if (err.code === "blocked_url") return res.status(400).json({ error: "bad_url" });

        console.error("Scrape hiba:", err.message);
        res.status(502).json({ error: "scrape_failed", message: err.message });

    }

});

module.exports = router;
