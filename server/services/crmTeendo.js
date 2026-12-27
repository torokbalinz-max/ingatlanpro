// ============================================================
//  CRM – „mi a következő lépés?”
//
//  Minden nyitott ügyfélnél pontosan EGY teendő van: vagy az, ami már be van
//  tervezve (megtekintés, feladat), vagy amit a helyzete alapján érdemes tenni
//  (hívd fel, ajánlj neki, kérdezd meg, hogy döntött, egyeztess találkozót…).
//  Ezt mutatja a Ma oldal, a Vevők / Eladók lista és az ügyfél oldala is –
//  ugyanaz a számítás, így soha nem mondanak mást.
//
//  bovit(ctx, sorok, kor)   az ügyfél-sorokhoz: kov (a következő betervezett
//                           dolog), teendo { kod, suly, … }, csoport, kapcs
//                           (szóba jött ingatlanok), eladónál az ingatlana
//  eladasLep(…)             az eladás lépése magától halad (csak előre):
//                           megtekintés → Érdeklődők, ajánlat → Ajánlat,
//                           elfogadott ajánlat → Adásvétel, eladva → Lezárva
// ============================================================

const db = require("../db/database");

const NYITOTT = ["uj", "kapcsolat", "aktiv", "targyalas"];

// Az eladó (bérbeadó) ügyének lépései
const FOLYAMAT_LEPESEK = ["megkereses", "talalkozo", "megegyezes", "felmeres", "szerzodes", "hirdetve", "megtekintesek", "ajanlat", "adasvetel", "lezarva"];

// A tíz lépés öt szakaszban (a lista fülei és a tábla oszlopai)
const SZAKASZOK = ["egyeztetes", "elokeszites", "hirdetve", "ajanlat", "adasvetel"];
const SZAKASZ_LEPESEI = {
    egyeztetes: ["megkereses", "talalkozo", "megegyezes"],
    elokeszites: ["felmeres", "szerzodes"],
    hirdetve: ["hirdetve", "megtekintesek"],
    ajanlat: ["ajanlat"],
    adasvetel: ["adasvetel"]
};

const eladoE = u => (u.szerepek || []).some(x => x === "elado" || x === "berbeado");
// Vevő: aki vesz vagy bérel – és az is, akinek még nincs szerepe (ne tűnjön el egyik listából se)
const vevoE = u => (u.szerepek || []).some(x => x === "vevo" || x === "berlo") || !eladoE(u);

// Vevő is és eladó is: a két ügye külön halad, az egyik lezárása nem zárja a másikat
const mindketto = u => eladoE(u) && (u.szerepek || []).some(x => x === "vevo" || x === "berlo");

// Az eladó szakasza: egyeztetes … adasvetel | lezarva (sikeres) | vissza (elvesztett, inaktív)
function szakasz(u) {
    if (u.allapot === "elvesztett" || u.allapot === "inaktiv") return "vissza";
    const lepes = (u.folyamat && u.folyamat.lepes) || "megkereses";
    if (lepes === "lezarva" || (u.allapot === "nyert" && !mindketto(u))) return "lezarva";
    return SZAKASZOK.find(s => SZAKASZ_LEPESEI[s].includes(lepes)) || "egyeztetes";
}
const eladoNyitott = u => SZAKASZOK.includes(szakasz(u));

// Az ügynök (nem vezető) csak a saját hirdetéseit látja: a rá bízottakat és amit ő töltött fel
function sajatHirdetesSql(ctx, alias, p) {
    if (ctx.vezeto || ctx.irodaId === null) return "TRUE";
    p.push(ctx.userId);
    return `(${alias}.owner_id = $${p.length} OR ${alias}.ugynok_id IN (SELECT a.id FROM iroda_ugynokok a WHERE a.user_id = $${p.length}))`;
}

// Helyi (romániai) idő: a naptár és a határidők is így vannak tárolva
const MOST = "(NOW() AT TIME ZONE 'Europe/Bucharest')";
// Egy naptárbejegyzés vége
const VEGE = "(m.kezdet + (COALESCE(m.hossz_perc, 30) || ' minutes')::interval)";
const IDO = k => `to_char(${k}, 'YYYY-MM-DD"T"HH24:MI')`;

const csoportosit = (sorok, kulcs) => {
    const m = new Map();
    for (const r of sorok) { if (!m.has(r[kulcs])) m.set(r[kulcs], []); m.get(r[kulcs]).push(r); }
    return m;
};
const napok = (d, most) => d ? Math.floor((most - new Date(d).getTime()) / 86400000) : null;

// ---------- A sorok kiegészítése ----------
// sorok: crm_ugyfelek sorok (id, szerepek, allapot, folyamat, igeny, utolso_kapcsolat, created_at)
// kor: "vevo" | "elado" | null (null = a sürgősebb)
async function bovit(ctx, sorok, kor = null) {
    if (!sorok.length) return sorok;
    const ids = sorok.map(u => u.id);

    const [jovo, mult, latta, felad, kapcs, ajanl, irat] = await Promise.all([
        // a következő betervezett időpont
        db.query(`
            SELECT DISTINCT ON (m.ugyfel_id) m.ugyfel_id, m.id, ${IDO("m.kezdet")} AS ido, COALESCE(m.tipus, 'megtekintes') AS tipus,
                   COALESCE(i.cim, m.hely) AS cim, m.ingatlan_id, m.kezdet::date = ${MOST}::date AS ma
            FROM crm_megtekintesek m LEFT JOIN ingatlanok i ON i.id = m.ingatlan_id
            WHERE m.ugyfel_id = ANY($1::int[]) AND m.statusz = 'tervezett' AND ${VEGE} >= ${MOST}
            ORDER BY m.ugyfel_id, m.kezdet`, [ids]),
        // elmúlt, de nincs rögzítve, hogy sikerült
        db.query(`
            SELECT DISTINCT ON (m.ugyfel_id) m.ugyfel_id, m.id, ${IDO("m.kezdet")} AS ido, COALESCE(m.tipus, 'megtekintes') AS tipus,
                   COALESCE(i.cim, m.hely) AS cim, m.ingatlan_id
            FROM crm_megtekintesek m LEFT JOIN ingatlanok i ON i.id = m.ingatlan_id
            WHERE m.ugyfel_id = ANY($1::int[]) AND m.statusz = 'tervezett' AND ${VEGE} < ${MOST}
            ORDER BY m.ugyfel_id, m.kezdet DESC`, [ids]),
        // az utolsó megtörtént megtekintés és hogy mennyire érdekli
        db.query(`
            SELECT DISTINCT ON (m.ugyfel_id) m.ugyfel_id, m.erdeklodes, m.ingatlan_id, i.cim, ${IDO("m.kezdet")} AS ido
            FROM crm_megtekintesek m LEFT JOIN ingatlanok i ON i.id = m.ingatlan_id
            WHERE m.ugyfel_id = ANY($1::int[]) AND m.statusz = 'megtortent' AND COALESCE(m.tipus, 'megtekintes') = 'megtekintes'
            ORDER BY m.ugyfel_id, m.kezdet DESC`, [ids]),
        // a legközelebbi nyitott feladat
        db.query(`
            SELECT DISTINCT ON (f.ugyfel_id) f.ugyfel_id, f.id, f.cim, f.fontos, ${IDO("f.hatarido")} AS ido,
                   f.hatarido::date < ${MOST}::date AS kesik, f.hatarido::date = ${MOST}::date AS ma
            FROM crm_feladatok f WHERE f.ugyfel_id = ANY($1::int[]) AND f.kesz IS NULL
            ORDER BY f.ugyfel_id, f.hatarido NULLS LAST, f.id`, [ids]),
        // a szóba jött ingatlanok, a legtovább jutott elöl
        db.query(`
            SELECT k.ugyfel_id, k.szerep, k.allapot AS kapcs, i.id, i.cim, i.ar, i.tipus, i.ugylet, i.nm, i.szobak, i.statusz, i.eladva, i.kulso_kepek,
                   (SELECT kk.id FROM ingatlan_kepek kk WHERE kk.ingatlan_id = i.id ORDER BY kk.sorrend, kk.id LIMIT 1) AS kep_id
            FROM crm_ugyfel_ingatlan k JOIN ingatlanok i ON i.id = k.ingatlan_id WHERE k.ugyfel_id = ANY($1::int[])
            ORDER BY CASE k.allapot WHEN 'ajanlat' THEN 1 WHEN 'megtekintes' THEN 2 WHEN 'kuldve' THEN 3 WHEN 'uj' THEN 4 ELSE 5 END, k.created_at DESC`, [ids]),
        // a vevő nyitott / elfogadott ajánlata
        db.query(`
            SELECT DISTINCT ON (a.crm_ugyfel_id) a.crm_ugyfel_id AS ugyfel_id, a.id, a.statusz, a.osszeg::float AS osszeg, a.ellen_osszeg::float AS ellen_osszeg, a.penznem, a.ingatlan_id
            FROM ajanlatok a WHERE a.crm_ugyfel_id = ANY($1::int[]) AND a.statusz IN ('uj', 'megnezve', 'ellenajanlat', 'elfogadva')
            ORDER BY a.crm_ugyfel_id, CASE a.statusz WHEN 'uj' THEN 1 WHEN 'megnezve' THEN 2 WHEN 'ellenajanlat' THEN 3 ELSE 4 END, a.id DESC`, [ids]),
        // iratok, amiket az ügyfél beküldött, de még senki nem nézte meg
        db.query("SELECT ugyfel_id, COUNT(*)::int AS n FROM crm_iratok WHERE ugyfel_id = ANY($1::int[]) AND statusz = 'bekuldve' GROUP BY ugyfel_id", [ids])
    ]);

    // Az eladók ingatlanai: hány érdeklődő, megtekintés, mi a legjobb ajánlat
    const sajatIng = [...new Set(kapcs.rows.filter(k => k.szerep === "tulajdonos").map(k => k.id))];
    const ingStat = new Map();
    if (sajatIng.length && kor !== "vevo") {
        const p = [sajatIng];
        const hol = ctx.irodaId === null ? "c.iroda_id IS NULL" : (p.push(ctx.irodaId), `c.iroda_id = $${p.length}`);
        const r = await db.query(`
            SELECT i.id,
                   (SELECT COUNT(*)::int FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek c ON c.id = k.ugyfel_id WHERE k.ingatlan_id = i.id AND k.szerep <> 'tulajdonos' AND k.allapot <> 'elvetve' AND ${hol}) AS erdeklodo,
                   (SELECT COUNT(*)::int FROM crm_megtekintesek m JOIN crm_ugyfelek c ON c.id = m.ugyfel_id WHERE m.ingatlan_id = i.id AND m.statusz = 'megtortent' AND COALESCE(m.tipus, 'megtekintes') = 'megtekintes' AND ${hol}) AS megnezte,
                   (SELECT json_build_object('id', a.id, 'osszeg', a.osszeg, 'penznem', a.penznem, 'statusz', a.statusz) FROM ajanlatok a
                     WHERE a.ingatlan_id = i.id AND a.statusz IN ('uj', 'megnezve', 'ellenajanlat') ORDER BY a.osszeg DESC LIMIT 1) AS ajanlat
            FROM unnest($1::int[]) AS i(id)`, p);
        r.rows.forEach(x => ingStat.set(x.id, x));
    }

    // Hány saját, még nem ajánlott hirdetés illik a kereséséhez (csak az iroda munkaterületén)
    const illik = new Map();
    if (ctx.irodaId !== null && kor !== "elado") {
        const kell = sorok.filter(u => NYITOTT.includes(u.allapot) && u.igeny && vevoE(u)).map(u => u.id);
        if (kell.length) {
            const p = [kell, ctx.irodaId];
            const r = await db.query(`
                SELECT u.id, COUNT(*)::int AS n FROM crm_ugyfelek u JOIN ingatlanok i ON i.iroda_id = $2 AND ${illikSql("u", "i")}
                WHERE u.id = ANY($1::int[]) AND i.statusz = 'aktiv' AND COALESCE(i.eladva, false) = false AND ${sajatHirdetesSql(ctx, "i", p)}
                  AND NOT EXISTS (SELECT 1 FROM crm_ugyfel_ingatlan k WHERE k.ugyfel_id = u.id AND k.ingatlan_id = i.id)
                GROUP BY u.id`, p);
            r.rows.forEach(x => illik.set(x.id, x.n));
        }
    }

    const egy = r => new Map(r.rows.map(x => [x.ugyfel_id, x]));
    const J = egy(jovo), M = egy(mult), L = egy(latta), F = egy(felad), A = egy(ajanl), I = egy(irat), K = csoportosit(kapcs.rows, "ugyfel_id");
    const most = Date.now();

    for (const u of sorok) {
        const a = {
            jovo: J.get(u.id) || null, mult: M.get(u.id) || null, latta: L.get(u.id) || null,
            feladat: F.get(u.id) || null, ajanlat: A.get(u.id) || null, kapcs: K.get(u.id) || [], illik: illik.get(u.id) || 0,
            irat: (I.get(u.id) || {}).n || 0
        };
        const tulaj = a.kapcs.filter(k => k.szerep === "tulajdonos");
        u.kapcs = a.kapcs.filter(k => k.szerep !== "tulajdonos");
        u.illik = a.illik;
        if (eladoE(u)) {
            u.szakasz = szakasz(u);
            u.ingatlanai = tulaj.map(k => ({ ...k, ...(ingStat.get(k.id) || {}) }));
        }
        u.kov = kovetkezo(a);
        const v = kor !== "elado" && vevoE(u) ? vevoTeendo(u, a, most) : null;
        const e = kor !== "vevo" && eladoE(u) ? eladoTeendo(u, a, most) : null;
        u.teendo = v && e ? (e.suly > v.suly ? e : v) : (v || e);
        u.csoport = !u.teendo ? "kesz" : u.teendo.suly >= 75 ? "most" : ["terv", "rendben"].includes(u.teendo.kod) ? "terv" : "nincs";
    }
    return sorok;
}

// A legközelebbi betervezett dolog (időpont vagy feladat)
function kovetkezo(a) {
    const l = [];
    if (a.jovo) l.push({ mi: "megt", id: a.jovo.id, ido: a.jovo.ido, cim: a.jovo.cim, tipus: a.jovo.tipus, ingatlan_id: a.jovo.ingatlan_id, ma: a.jovo.ma });
    if (a.feladat && a.feladat.ido) l.push({ mi: "feladat", id: a.feladat.id, ido: a.feladat.ido, cim: a.feladat.cim, fontos: a.feladat.fontos, kesik: a.feladat.kesik, ma: a.feladat.ma });
    l.sort((x, y) => x.ido < y.ido ? -1 : 1);
    if (l[0]) return l[0];
    return a.feladat ? { mi: "feladat", id: a.feladat.id, ido: null, cim: a.feladat.cim, fontos: a.feladat.fontos } : null;
}

// Ami vevőnél és eladónál közös: lezáratlan időpont, késő / mai feladat, beküldött irat, mai időpont
function kozosTeendo(a) {
    if (a.mult) return { kod: "eredmeny", suly: 95, megt_id: a.mult.id, tipus: a.mult.tipus, cim: a.mult.cim, ido: a.mult.ido };
    if (a.feladat && a.feladat.kesik) return { kod: "feladat_kesik", suly: 90, feladat_id: a.feladat.id, cim: a.feladat.cim, ido: a.feladat.ido };
    if (a.feladat && a.feladat.ma) return { kod: "feladat_ma", suly: 80, feladat_id: a.feladat.id, cim: a.feladat.cim, ido: a.feladat.ido };
    if (a.irat) return { kod: "irat", suly: 78, db: a.irat };
    if (a.jovo && a.jovo.ma) return { kod: "megt_ma", suly: 75, megt_id: a.jovo.id, tipus: a.jovo.tipus, cim: a.jovo.cim, ido: a.jovo.ido };
    return null;
}

const van = a => !!(a.jovo || a.feladat);

function vevoTeendo(u, a, most) {
    if (!NYITOTT.includes(u.allapot)) return null;
    const aj = a.ajanlat;
    if (aj && ["uj", "megnezve"].includes(aj.statusz)) return { kod: "ajanlat_valasz", suly: 92, ajanlat_id: aj.id, osszeg: aj.osszeg, penznem: aj.penznem };
    const k = kozosTeendo(a);
    if (k) return k;
    if (!u.utolso_kapcsolat && u.allapot === "uj" && !van(a)) return { kod: "hivd_uj", suly: 85, napja: napok(u.created_at, most) };
    if (van(a)) return { kod: "terv", suly: 10 };
    if (aj && aj.statusz === "elfogadva") return { kod: "adasvetel", suly: 66 };
    if (aj && aj.statusz === "ellenajanlat") return { kod: "ellen_var", suly: 64, osszeg: aj.ellen_osszeg, penznem: aj.penznem };
    if (a.latta && a.latta.erdeklodes !== "nem" && !["ajanlat", "elvetve"].includes((a.kapcs.find(x => x.id === a.latta.ingatlan_id) || {}).kapcs)) {
        return { kod: "dontes", suly: 60, cim: a.latta.cim, ingatlan_id: a.latta.ingatlan_id };
    }
    if (a.illik) return { kod: "ajanlj", suly: 55, db: a.illik };
    const g = u.igeny || {};
    if (!g.ar_max && !g.szoba_min && !g.nm_min && !g.kerulet) return { kod: "igeny", suly: 50 };
    const csend = napok(u.utolso_kapcsolat || u.created_at, most);
    if (csend >= 14) return { kod: "hideg", suly: 45, napja: csend };
    return { kod: "tervezz", suly: 40 };
}

function eladoTeendo(u, a, most) {
    if (!eladoNyitott(u)) return null;
    const f = u.folyamat || {};
    const lepes = f.lepes || "megkereses";
    const ing = (u.ingatlanai || [])[0] || null;
    const legjobb = (u.ingatlanai || []).map(i => i.ajanlat).filter(x => x && x.statusz !== "ellenajanlat").sort((x, y) => y.osszeg - x.osszeg)[0];
    if (legjobb) return { kod: "el_ajanlat_jott", suly: 91, ajanlat_id: legjobb.id, osszeg: Number(legjobb.osszeg), penznem: legjobb.penznem };
    const k = kozosTeendo(a);
    if (k) return k;
    // a megbízás lejárta
    const lejar = f.feltetelek && f.feltetelek.lejar;
    const lejarNap = lejar ? Math.ceil((new Date(lejar + "T23:59:59").getTime() - most) / 86400000) : null;
    if (lejarNap !== null && lejarNap <= 0) return { kod: "lejart", suly: 88, datum: lejar };
    if (!u.utolso_kapcsolat && u.allapot === "uj" && !van(a)) return { kod: "hivd_uj", suly: 85, napja: napok(u.created_at, most) };
    if (lejarNap !== null && lejarNap <= 14 && !van(a)) return { kod: "lejar", suly: 70, nap: lejarNap, datum: lejar };
    if (van(a)) return { kod: "terv", suly: 10 };
    const csend = napok(u.utolso_kapcsolat || u.created_at, most);
    switch (lepes) {
        case "megkereses": return { kod: "el_megkereses", suly: 60 };
        case "talalkozo": return { kod: "el_talalkozo", suly: 58 };
        case "megegyezes": return { kod: "el_megegyezes", suly: 56 };
        case "felmeres": return { kod: "el_felmeres", suly: 56 };
        case "szerzodes": return { kod: ing ? "el_portalok" : "el_hirdetes", suly: 62 };
        case "ajanlat": return { kod: "el_ajanlat", suly: 65 };
        case "adasvetel": return { kod: "el_adasvetel", suly: 66 };
        default: {
            // meghirdetve: ha két hete nincs érdeklődő, vagy két hete nem beszéltek
            const ota = napok((f.datumok && f.datumok.hirdetve) || u.created_at, most);
            if (ing && !ing.erdeklodo && ota >= 14) return { kod: "el_nincs_erdeklodo", suly: 52, napja: ota };
            if (csend >= 14) return { kod: "el_beszamolo", suly: 50, napja: csend, erdeklodo: ing ? ing.erdeklodo || 0 : 0, megnezte: ing ? ing.megnezte || 0 : 0 };
            return { kod: "rendben", suly: 5 };
        }
    }
}

// ---------- Illik-e a hirdetés az ügyfél keresési igényéhez ----------
// Csak az számít, amit megadott. Kell hozzá legalább egy valódi szempont (ár, szoba, terület
// vagy kerület) – a típus és a város egyedül kevés: arra minden lakás „illene”.
// A város és a kerület ékezet nélkül is egyezik. Az árnál 5% ráhagyás felfelé.
const { sqlNorm } = require("../lib/ekezet");
function illikSql(u, i) {
    const g = `${u}.igeny`;
    const n = k => `NULLIF(${g}->>'${k}', '')::numeric`;
    return `(jsonb_typeof(${g}) = 'object'
        AND (${g}->>'ar_max' IS NOT NULL OR ${g}->>'szoba_min' IS NOT NULL OR ${g}->>'nm_min' IS NOT NULL OR ${g}->>'kerulet' IS NOT NULL)
        AND (${g}->>'ugylet' IS NULL OR ${i}.ugylet = ${g}->>'ugylet')
        AND (${g}->>'tipus' IS NULL OR ${i}.tipus = ${g}->>'tipus')
        AND (${g}->>'varos' IS NULL OR ${sqlNorm(i + ".varos")} = ${sqlNorm(g + "->>'varos'")})
        AND (${g}->>'kerulet' IS NULL OR ${sqlNorm(i + ".kerulet")} LIKE '%' || ${sqlNorm(g + "->>'kerulet'")} || '%')
        AND (${n("ar_min")} IS NULL OR ${i}.ar >= ${n("ar_min")})
        AND (${n("ar_max")} IS NULL OR ${i}.ar <= ${n("ar_max")} * 1.05)
        AND (${n("szoba_min")} IS NULL OR COALESCE(${i}.szobak, 0) >= ${n("szoba_min")})
        AND (${n("nm_min")} IS NULL OR COALESCE(${i}.nm, 0) >= ${n("nm_min")}))`;
}

// ---------- Az eladás lépése magától halad ----------
// felt: { ingatlanId } – az ingatlan tulajdonosának ügye, vagy { ugyfelId } – az eladóé.
// Csak előre lép (amit kézzel visszaállítottál, azt egy régi esemény nem tolja el);
// a kihagyott lépések mai dátumot kapnak. Hibája soha nem állítja meg a fő műveletet.
async function eladasLep(felt, cel, userId = null) {
    try {
        const cl = FOLYAMAT_LEPESEK.indexOf(cel);
        if (cl < 0) return;
        const r = felt.ugyfelId
            ? await db.query("SELECT id, szerepek, folyamat, allapot, created_at FROM crm_ugyfelek WHERE id = $1 AND szerepek ?| ARRAY['elado', 'berbeado']", [felt.ugyfelId])
            : await db.query(`SELECT u.id, u.szerepek, u.folyamat, u.allapot, u.created_at FROM crm_ugyfelek u JOIN crm_ugyfel_ingatlan k ON k.ugyfel_id = u.id
                              WHERE k.ingatlan_id = $1 AND k.szerep = 'tulajdonos'`, [Number(felt.ingatlanId) || 0]);
        for (const u of r.rows) {
            if (!eladoNyitott(u)) continue;
            const f = u.folyamat || {};
            const mostani = f.lepes || "megkereses";
            if (cl <= FOLYAMAT_LEPESEK.indexOf(mostani)) continue;
            const ma = (await db.query(`SELECT to_char(${MOST}, 'YYYY-MM-DD') AS d`)).rows[0].d;
            const datumok = { ...(f.datumok || {}) };
            if (!datumok.megkereses) datumok.megkereses = u.created_at ? new Date(u.created_at).toISOString().slice(0, 10) : ma;
            FOLYAMAT_LEPESEK.forEach((k, n) => { if (n <= cl && !datumok[k]) datumok[k] = ma; });
            await db.query("UPDATE crm_ugyfelek SET folyamat = $2::jsonb, allapot = $3, updated_at = NOW() WHERE id = $1",
                [u.id, JSON.stringify({ ...f, lepes: cel, datumok }),
                 cel === "lezarva" && !mindketto(u) ? "nyert" : (["uj", "kapcsolat"].includes(u.allapot) ? "aktiv" : u.allapot)]);
            await db.query("INSERT INTO crm_tevekenysegek (ugyfel_id, user_id, tipus, szoveg, ingatlan_id) VALUES ($1, $2, 'rendszer', $3, $4)",
                [u.id, userId, `folyamat_auto:${mostani}>${cel}`, felt.ingatlanId || null]);
        }
    } catch (e) { console.error("Eladás lépése:", e.message); }
}

// Az ingatlant eladták: a tulajdonos ügye lezárul, az elfogadott ajánlatú vevő sikeres
async function eladva(ingatlanIds, userId = null) {
    for (const id of ingatlanIds || []) {
        await eladasLep({ ingatlanId: id }, "lezarva", userId);
        await db.query(`
            UPDATE crm_ugyfelek c SET allapot = 'nyert', updated_at = NOW()
            WHERE c.allapot = ANY($2) AND EXISTS (SELECT 1 FROM ajanlatok a WHERE a.crm_ugyfel_id = c.id AND a.ingatlan_id = $1 AND a.statusz = 'elfogadva')`,
            [id, NYITOTT]).catch(e => console.error("Eladva, vevő:", e.message));
    }
}

module.exports = {
    NYITOTT, FOLYAMAT_LEPESEK, SZAKASZOK, SZAKASZ_LEPESEI, MOST, VEGE, IDO,
    eladoE, vevoE, mindketto, szakasz, eladoNyitott, sajatHirdetesSql, illikSql,
    bovit, eladasLep, eladva
};
