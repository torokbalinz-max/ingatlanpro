// ============================================================
//  CRM – ügyfelek, tevékenységek, feladatok, beérkező érdeklődések
//
//  Térségek (ter): minden irodának külön, zárt CRM-je van (ter = az iroda
//  id-je); az oldal saját értékesítésének CRM-je ter = 0 (iroda_id NULL,
//  csak az admin). Egy iroda soha nem látja a másikét.
//
//  Ki mit lát egy irodán belül:
//   - a vezető (és az admin): mindent, és ő osztja ki / adja át az ügyfeleket
//   - a tag (ügynök): csak a saját ügyfeleit (felelős = ő) és a saját feladatait;
//     a beérkező érdeklődések közül a neki címzetteket
//
//  Ügyfél: név, elérhetőség, szerepek (vevő / eladó / bérlő / bérbeadó),
//  állapot (új → kapcsolatban → aktív → tárgyalás → nyert / elvesztett /
//  inaktív), forrás, címkék, keresési igény (a saját ingatlanok közül az
//  illeszkedőket mutatja), jegyzet, kapcsolódó ingatlanok, idővonal.
//
//  Beérkező: a térség hirdetéseire jött üzenetek, küldőnként csoportosítva –
//  egy kattintással ügyfél lesz belőle (vagy a meglévő ügyfélhez kerül).
//
//  Vevők és eladók külön: a vevőnél a keresés fázisa (új → kapcsolatban → keres →
//  tárgyal → sikeres), az eladónál az eladás tíz lépése számít. Hogy kinél mi a
//  következő teendő, a crmTeendo.js számolja – ezt mutatja a Ma oldal és a listák is.
// ============================================================

const db = require("../db/database");
const T = require("./crmTeendo");
const { sqlNorm, minta, norm, telVege, sqlSzamjegy } = require("../lib/ekezet");

const ALLAPOTOK = ["uj", "kapcsolat", "aktiv", "targyalas", "nyert", "elvesztett", "inaktiv"];
const NYITOTT = T.NYITOTT;
const SZEREPEK = ["vevo", "elado", "berlo", "berbeado"];
const FORRASOK = ["hirdetes", "telefon", "ajanlas", "weboldal", "kozosseg", "szemelyes", "olx", "storia", "imobiliare", "publi24", "facebook", "egyeb"];
// Naptárbejegyzés típusai és az eladói folyamat lépései
const MEGT_TIPUSOK = ["megtekintes", "talalkozo", "online", "hivas", "felmeres", "kozjegyzo"];
const FOLYAMAT_LEPESEK = T.FOLYAMAT_LEPESEK;
// Hívás kimenetele (a bejegyzés elejére kerül: „[nem_vette_fel] …”, a felület a saját szövegével mutatja)
const KIMENET = ["beszelt", "nem_vette_fel", "visszahiv"];
const TEV_TIPUSOK = ["jegyzet", "hivas", "email", "uzenet", "talalkozo", "megtekintes", "ajanlat", "rendszer"];
const KAPCS_ALLAPOT = ["uj", "kuldve", "megtekintes", "ajanlat", "elvetve"];

function hibaKod(kod, status = 400) {
    const e = new Error(kod);
    e.kod = kod;
    e.status = status;
    return e;
}

const sz = (v, max = 300) => {
    if (v === undefined || v === null) return null;
    const t = String(v).trim();
    return t ? t.slice(0, max) : null;
};
const szam = v => (v === "" || v === null || v === undefined || !Number.isFinite(Number(v))) ? null : Number(v);

// ---------- Jogosultság ----------
// ctx: { ter, irodaId (null = az oldalé), userId, vezeto, admin }
async function kontextus(req, terParam) {
    const ter = Number(terParam) || 0;
    if (!req.user && req.szerep !== "admin") throw hibaKod("login_required", 401);
    const userId = req.user ? req.user.id : null;
    if (ter === 0) {
        if (req.szerep !== "admin") throw hibaKod("forbidden", 403);
        return { ter: 0, irodaId: null, userId, vezeto: true, admin: true };
    }
    const j = await require("../routes/irodak").jog(req, ter);
    if (!j.tag) throw hibaKod("not_member", 403);
    // Csomaghoz kötött iroda: amíg nincs kifizetve, a CRM zárva
    if (!j.admin) {
        const ia = await require("./penzugy").irodaAktiv(ter).catch(() => ({ aktiv: true }));
        if (!ia.aktiv) throw hibaKod("agency_inactive", 402);
    }
    return { ter, irodaId: ter, userId, vezeto: !!j.vezeto, admin: !!j.admin };
}

// A térség szűrője az SQL-ben (alias.iroda_id)
function terSql(ctx, alias, p) {
    if (ctx.irodaId === null) return `${alias}.iroda_id IS NULL`;
    p.push(ctx.irodaId);
    return `${alias}.iroda_id = $${p.length}`;
}

// A tag csak a saját ügyfeleit látja
function lathatoSql(ctx, alias, p) {
    if (ctx.vezeto) return "TRUE";
    p.push(ctx.userId);
    return `${alias}.felelos_id = $${p.length}`;
}

async function ugyfelJog(ctx, id) {
    const p = [Number(id) || 0];
    const r = await db.query(`SELECT * FROM crm_ugyfelek u WHERE u.id = $1 AND ${terSql(ctx, "u", p)} AND ${lathatoSql(ctx, "u", p)}`, p);
    if (!r.rowCount) throw hibaKod("not_found", 404);
    return r.rows[0];
}

// Kik lehetnek felelősök (az iroda aktív tagjai; az oldalnál az adminok)
async function tagok(ctx) {
    if (ctx.irodaId === null) {
        const r = await db.query(`SELECT id, COALESCE(nev, felhasznalonev, email) AS nev FROM users WHERE szerep = 'admin' ORDER BY nev`).catch(() => ({ rows: [] }));
        return r.rows;
    }
    const r = await db.query(`
        SELECT u.id, COALESCE(u.nev, u.felhasznalonev, u.email) AS nev, t.szerep
        FROM iroda_tagok t JOIN users u ON u.id = t.user_id
        WHERE t.iroda_id = $1 AND COALESCE(t.statusz, 'aktiv') = 'aktiv' ORDER BY nev`, [ctx.irodaId]);
    return r.rows;
}

async function felelosOk(ctx, felelosId) {
    if (!felelosId) return null;
    if (!ctx.vezeto) return ctx.userId;              // a tag csak magának
    const t = await tagok(ctx);
    if (!t.some(x => x.id === Number(felelosId))) throw hibaKod("bad_owner");
    return Number(felelosId);
}

// ---------- Ügyfél adatainak tisztítása ----------
function igenyTisztit(i) {
    if (!i || typeof i !== "object") return null;
    const o = {
        ugylet: ["elado", "kiado"].includes(i.ugylet) ? i.ugylet : null,
        tipus: sz(i.tipus, 30),
        varos: sz(i.varos, 80),
        kerulet: sz(i.kerulet, 80),
        ar_min: szam(i.ar_min),
        ar_max: szam(i.ar_max),
        szoba_min: szam(i.szoba_min),
        nm_min: szam(i.nm_min),
        megjegyzes: sz(i.megjegyzes, 500)
    };
    return Object.values(o).some(v => v !== null) ? o : null;
}

function lista(v, ervenyes) {
    const a = Array.isArray(v) ? v : [];
    return [...new Set(a.map(x => String(x).trim()).filter(x => x && (!ervenyes || ervenyes.includes(x))))].slice(0, 12);
}

function cimkeLista(v) {
    const a = Array.isArray(v) ? v : String(v || "").split(",");
    return [...new Set(a.map(x => String(x).trim().slice(0, 30)).filter(Boolean))].slice(0, 12);
}

// ---------- Tevékenység (idővonal) ----------
async function naploz(ugyfelId, userId, tipus, szoveg, ingatlanId = null, kapcsolat = false) {
    await db.query(`INSERT INTO crm_tevekenysegek (ugyfel_id, user_id, tipus, szoveg, ingatlan_id) VALUES ($1,$2,$3,$4,$5)`,
        [ugyfelId, userId, tipus, sz(szoveg, 4000), ingatlanId]);
    if (kapcsolat) await db.query("UPDATE crm_ugyfelek SET utolso_kapcsolat = NOW(), updated_at = NOW() WHERE id = $1", [ugyfelId]);
    else await db.query("UPDATE crm_ugyfelek SET updated_at = NOW() WHERE id = $1", [ugyfelId]);
}

// ===================== MA =====================
// Egy kérésből az egész nap: ki vár válaszra, mi a mai teendő, kivel nincs
// következő lépés, és mi a program a következő egy hétben.

// Amit a Ma oldal máshol mutat (feladat, időpont, ajánlat), az ne legyen javaslat is
const NEM_JAVASLAT = ["eredmeny", "feladat_kesik", "feladat_ma", "megt_ma", "terv", "rendben", "ajanlat_valasz", "el_ajanlat_jott", "irat"];

const UGYFEL_MEZOK = `u.id, u.nev, u.telefon, u.telefon2, u.email, u.szerepek, u.allapot, u.forras, u.cimkek, u.igeny, u.folyamat, u.cim,
               u.felelos_id, COALESCE(us.nev, us.felhasznalonev) AS felelos_nev, u.utolso_kapcsolat, u.created_at, u.updated_at`;

// Iratok, amiket az ügyfelek a saját linkjükön beküldtek, de még nem nézte meg senki (ügyfelenként egy sor)
async function bekuldottIratok(ctx) {
    const p = [];
    const t = terSql(ctx, "u", p), l = lathatoSql(ctx, "u", p);
    return (await db.query(`
        SELECT u.id AS ugyfel_id, u.nev, u.telefon, u.szerepek, u.felelos_id, COALESCE(us.nev, us.felhasznalonev) AS felelos_nev, MAX(i.updated_at) AS created_at,
               json_agg(json_build_object('id', i.id, 'kulcs', i.kulcs, 'nev', i.nev) ORDER BY i.sorrend, i.id) AS iratok
        FROM crm_iratok i JOIN crm_ugyfelek u ON u.id = i.ugyfel_id LEFT JOIN users us ON us.id = u.felelos_id
        WHERE i.statusz = 'bekuldve' AND ${t} AND ${l} GROUP BY u.id, us.nev, us.felhasznalonev ORDER BY MAX(i.updated_at) DESC LIMIT 40`, p)).rows;
}

async function ma(ctx) {
    const iroda = ctx.irodaId !== null;
    const mk = require("./megtekintes");

    const mp = [];
    const mt = terSql(ctx, "m", mp);
    let ml = "TRUE";
    if (!ctx.vezeto) { mp.push(ctx.userId); ml = `(m.felelos_id = $${mp.length} OR u.felelos_id = $${mp.length})`; }

    const fp = [];
    const ft = terSql(ctx, "f", fp);
    let fl = "TRUE";
    if (!ctx.vezeto) { fp.push(ctx.userId); fl = `f.felelos_id = $${fp.length}`; }

    const up = [];
    const ut = terSql(ctx, "u", up);
    const ul = lathatoSql(ctx, "u", up);

    const [keres, ajanlatok, uzenetek, program, lezaratlan, feladatok, ugyfelek, tev, iratok] = await Promise.all([
        iroda ? mk.irodaLista(ctx, { statusz: "nyitott" }).catch(() => ({ keresek: [], hivasok: [] })) : { keresek: [], hivasok: [] },
        iroda ? require("./ajanlat").irodaLista(ctx, { statusz: "nyitott" }) : [],
        beerkezo(ctx),
        // a mai nap (ami már megvolt, az is) és a következő hét
        db.query(`${MEGT_SELECT}
            WHERE ${mt} AND ${ml} AND m.kezdet >= ${T.MOST}::date AND m.kezdet < ${T.MOST}::date + INTERVAL '8 days'
              AND (m.statusz = 'tervezett' OR (m.statusz = 'megtortent' AND m.kezdet::date = ${T.MOST}::date))
            ORDER BY m.kezdet LIMIT 60`, mp),
        db.query(`${MEGT_SELECT} WHERE ${mt} AND ${ml} AND m.statusz = 'tervezett' AND ${T.VEGE} < ${T.MOST} ORDER BY m.kezdet DESC LIMIT 30`, mp),
        db.query(`${FELADAT_SELECT} WHERE ${ft} AND ${fl} AND f.kesz IS NULL AND f.hatarido::date <= ${T.MOST}::date ORDER BY f.hatarido, f.id LIMIT 80`, fp),
        db.query(`SELECT ${UGYFEL_MEZOK} FROM crm_ugyfelek u LEFT JOIN users us ON us.id = u.felelos_id WHERE ${ut} AND ${ul} ORDER BY u.created_at LIMIT 2000`, up),
        db.query(`
            SELECT t.id, t.tipus, t.szoveg, t.created_at, u.id AS ugyfel_id, u.nev AS ugyfel_nev, COALESCE(us.nev, us.felhasznalonev) AS user_nev
            FROM crm_tevekenysegek t JOIN crm_ugyfelek u ON u.id = t.ugyfel_id LEFT JOIN users us ON us.id = t.user_id
            WHERE ${ut} AND ${ul} ORDER BY t.id DESC LIMIT 10`, up),
        bekuldottIratok(ctx)
    ]);

    // Kinél mi a teendő (csak a nyitottaknál számoljuk)
    const L = ugyfelek.rows;
    await T.bovit(ctx, L.filter(u => (T.vevoE(u) && NYITOTT.includes(u.allapot)) || (T.eladoE(u) && T.eladoNyitott(u))));
    const javaslat = L.filter(u => u.teendo && !NEM_JAVASLAT.includes(u.teendo.kod)).sort((x, y) => y.teendo.suly - x.teendo.suly || (y.teendo.napja || 0) - (x.teendo.napja || 0));

    return {
        keresek: keres.keresek, hivasok: keres.hivasok, ajanlatok, uzenetek, iratok,
        program: program.rows, lezaratlan: lezaratlan.rows, feladatok: feladatok.rows,
        javaslatok: javaslat.slice(0, 40).map(u => ({
            id: u.id, nev: u.nev, telefon: u.telefon, szerepek: u.szerepek, felelos_id: u.felelos_id, felelos_nev: u.felelos_nev, teendo: u.teendo,
            ingatlan: (u.ingatlanai && u.ingatlanai[0] && u.ingatlanai[0].cim) || (u.kapcs && u.kapcs[0] && u.kapcs[0].cim) || null
        })),
        javaslat_db: javaslat.length,
        allas: allas(L),
        tevekenysegek: tev.rows
    };
}

// Hány vevő és eladó hol tart
function allas(L) {
    const v = Object.fromEntries(ALLAPOTOK.map(a => [a, 0]));
    const e = Object.fromEntries([...T.SZAKASZOK, "lezarva", "vissza"].map(a => [a, 0]));
    for (const u of L) {
        if (T.vevoE(u)) v[u.allapot] = (v[u.allapot] || 0) + 1;
        if (T.eladoE(u)) e[T.szakasz(u)]++;
    }
    return { vevo: v, elado: e, vevo_db: NYITOTT.reduce((s, a) => s + v[a], 0), elado_db: T.SZAKASZOK.reduce((s, a) => s + e[a], 0) };
}

// A menü számai (minden oldalon): ki vár válaszra, hány mai teendő, vevő, eladó, mai időpont
async function szamok(ctx) {
    const iroda = ctx.irodaId !== null;
    const mk = require("./megtekintes");
    const p = [];
    const t = terSql(ctx, "x", p);
    let sajat = "TRUE";
    if (!ctx.vezeto) { p.push(ctx.userId); sajat = `x.felelos_id = $${p.length}`; }
    const [keres, hivas, ajanlat, uzenet, r, L, iratok] = await Promise.all([
        iroda ? mk.irodaNyitottDb(ctx).catch(() => 0) : 0,
        iroda ? mk.hivasok(ctx).then(l => l.length).catch(() => 0) : 0,
        iroda ? require("./ajanlat").nyitottDb(ctx) : 0,
        beerkezo(ctx, { csakSzam: true }),
        db.query(`
            SELECT (SELECT COUNT(*)::int FROM crm_feladatok x WHERE ${t} AND ${sajat} AND x.kesz IS NULL AND x.hatarido::date <= ${T.MOST}::date) AS feladat,
                   (SELECT COUNT(*)::int FROM crm_megtekintesek x WHERE ${t} AND ${sajat} AND x.statusz = 'tervezett' AND x.kezdet::date = ${T.MOST}::date) AS ma,
                   (SELECT COUNT(*)::int FROM crm_megtekintesek x WHERE ${t} AND ${sajat} AND x.statusz = 'tervezett' AND ${T.VEGE.replace(/\bm\./g, "x.")} < ${T.MOST}) AS eredmeny`, p),
        db.query(`SELECT x.szerepek, x.allapot, jsonb_build_object('lepes', x.folyamat->>'lepes') AS folyamat FROM crm_ugyfelek x WHERE ${t} AND ${sajat}`, p),
        bekuldottIratok(ctx)
    ]);
    const a = allas(L.rows);
    return { varnak: keres + hivas + ajanlat + uzenet + iratok.length, keres, hivas, ajanlat, uzenet, irat: iratok.length, teendo: r.rows[0].feladat + r.rows[0].eredmeny, naptar_ma: r.rows[0].ma, vevok: a.vevo_db, eladok: a.elado_db };
}

// ===================== ÜGYFELEK =====================

// Keresés: minden beírt szónak egyeznie kell valamivel (név, e-mail, cím, jegyzet, címke,
// a hozzá tartozó ingatlan címe) – ékezet nélkül is; számoknál a telefonszám, IP-123: a hirdetés
function keresSql(q, p) {
    const kod = String(q).trim().match(/^(?:ip[-\s]?|#)(\d{1,7})$/i);
    if (kod) { p.push(Number(kod[1])); return `EXISTS (SELECT 1 FROM crm_ugyfel_ingatlan k WHERE k.ugyfel_id = u.id AND k.ingatlan_id = $${p.length})`; }
    if (/^[\d\s+()/.-]+$/.test(String(q).trim())) {
        const v = telVege(q);
        if (!v) return "TRUE";
        p.push(`%${v}%`);
        return `(${sqlSzamjegy("u.telefon")} LIKE $${p.length} OR ${sqlSzamjegy("u.telefon2")} LIKE $${p.length})`;
    }
    return "(" + norm(q).split(" ").filter(Boolean).slice(0, 6).map(szo => {
        p.push(minta(szo));
        const n = `$${p.length}`;
        return `(${sqlNorm("u.nev")} LIKE ${n} OR ${sqlNorm("u.email")} LIKE ${n} OR ${sqlNorm("u.cim")} LIKE ${n} OR ${sqlNorm("u.jegyzet")} LIKE ${n} OR ${sqlNorm("u.cimkek::text")} LIKE ${n}
            OR EXISTS (SELECT 1 FROM crm_ugyfel_ingatlan k JOIN ingatlanok i ON i.id = k.ingatlan_id WHERE k.ugyfel_id = u.id AND k.szerep = 'tulajdonos'
                       AND (${sqlNorm("i.cim")} LIKE ${n} OR ${sqlNorm("i.iroda_ref")} LIKE ${n})))`;
    }).join(" AND ") + ")";
}

const HIDEG_NAP = 14;
const hideg = u => (Date.now() - new Date(u.utolso_kapcsolat || u.created_at).getTime()) >= HIDEG_NAP * 86400000;

// q: { kor: vevo | elado (üres = mindenki), q, allapot (fázis / szakasz), fokusz: most | lepes | hideg,
//      szerep, felelos, cimke, rend: teendo | friss | kapcsolat | uj | nev, db }
async function ugyfelLista(ctx, q = {}) {
    const kor = ["vevo", "elado"].includes(q.kor) ? q.kor : null;
    const p = [];
    const felt = [terSql(ctx, "u", p), lathatoSql(ctx, "u", p)];
    if (String(q.q || "").trim()) felt.push(keresSql(q.q, p));
    if (SZEREPEK.includes(q.szerep)) { p.push(JSON.stringify([q.szerep])); felt.push(`u.szerepek @> $${p.length}::jsonb`); }
    if (q.felelos === "nincs") felt.push("u.felelos_id IS NULL");
    else if (szam(q.felelos)) { p.push(Number(q.felelos)); felt.push(`u.felelos_id = $${p.length}`); }
    if (q.cimke) { p.push(JSON.stringify([String(q.cimke)])); felt.push(`u.cimkek @> $${p.length}::jsonb`); }

    const r = await db.query(`SELECT ${UGYFEL_MEZOK} FROM crm_ugyfelek u LEFT JOIN users us ON us.id = u.felelos_id
        WHERE ${felt.join(" AND ")} ORDER BY u.updated_at DESC LIMIT 2000`, p);

    const ez = u => kor === "vevo" ? T.vevoE(u) : kor === "elado" ? T.eladoE(u) : true;
    const L = r.rows.filter(ez);
    await T.bovit(ctx, L, kor);

    // fázis (vevő) vagy szakasz (eladó)
    const fazis = u => kor === "elado" ? u.szakasz : u.allapot;
    const nyitott = u => kor === "elado" ? T.SZAKASZOK.includes(u.szakasz) : NYITOTT.includes(u.allapot);
    const FOK = { most: u => nyitott(u) && u.csoport === "most", lepes: u => nyitott(u) && u.csoport === "nincs", hideg: u => nyitott(u) && hideg(u) };
    const fokusz = Object.fromEntries(Object.entries(FOK).map(([k, f]) => [k, L.filter(f).length]));

    const S = FOK[q.fokusz] ? L.filter(FOK[q.fokusz]) : L;
    const fazisok = {};
    S.forEach(u => { fazisok[fazis(u)] = (fazisok[fazis(u)] || 0) + 1; });

    const a = String(q.allapot || "");
    let ki = S;
    if (a === "nyitott") ki = S.filter(nyitott);
    else if (a === "lezart") ki = S.filter(u => ["elvesztett", "inaktiv"].includes(u.allapot));
    else if (a && fazisok[a] !== undefined) ki = S.filter(u => fazis(u) === a);
    else if (ALLAPOTOK.includes(a) || [...T.SZAKASZOK, "lezarva", "vissza"].includes(a)) ki = [];

    const REND = { most: 0, nincs: 1, terv: 2, kesz: 3 };
    const kapcsolat = u => new Date(u.utolso_kapcsolat || u.created_at).getTime();
    const rend = {
        teendo: (x, y) => REND[x.csoport] - REND[y.csoport] || ((y.teendo || {}).suly || 0) - ((x.teendo || {}).suly || 0)
            || String((x.kov && x.kov.ido) || "9").localeCompare(String((y.kov && y.kov.ido) || "9")) || kapcsolat(x) - kapcsolat(y),
        friss: (x, y) => new Date(y.updated_at) - new Date(x.updated_at),
        nev: (x, y) => String(x.nev).localeCompare(String(y.nev), "hu"),
        kapcsolat: (x, y) => kapcsolat(x) - kapcsolat(y),
        uj: (x, y) => new Date(y.created_at) - new Date(x.created_at)
    }[q.rend];
    if (rend) ki = [...ki].sort(rend);

    // a térség címkéi (a szűrőhöz)
    const cp = [];
    const c = await db.query(`SELECT DISTINCT jsonb_array_elements_text(u.cimkek) AS c FROM crm_ugyfelek u WHERE ${terSql(ctx, "u", cp)} AND ${lathatoSql(ctx, "u", cp)} ORDER BY 1 LIMIT 60`, cp);

    const db_ = Math.min(2000, Math.max(1, Number(q.db) || 500));
    return {
        ugyfelek: ki.slice(0, db_).map(u => ({ ...u, kapcs: (u.kapcs || []).filter(k => k.kapcs !== "elvetve").slice(0, 3), kapcs_db: (u.kapcs || []).filter(k => k.kapcs !== "elvetve").length })),
        ossz: ki.length, cimkek: c.rows.map(x => x.c), fazisok, fokusz,
        // keresésnél: hány találat van a másik listában
        masik: kor && q.q ? r.rows.filter(u => !ez(u)).length : 0
    };
}

// Van-e már ilyen ügyfél (e-mail vagy telefon alapján) – figyelmeztetéshez
async function hasonlo(ctx, { email, telefon }, kiveve = 0) {
    const p = [];
    const t = terSql(ctx, "u", p);
    const f = [];
    if (email) { p.push(String(email).trim().toLowerCase()); f.push(`LOWER(u.email) = $${p.length}`); }
    const tel = String(telefon || "").replace(/[^0-9]/g, "").slice(-9);
    if (tel.length >= 7) { p.push("%" + tel); f.push(`REGEXP_REPLACE(COALESCE(u.telefon,''), '[^0-9]', '', 'g') LIKE $${p.length}`); }
    if (!f.length) return null;
    p.push(kiveve);
    const r = await db.query(`SELECT u.id, u.nev, u.felelos_id FROM crm_ugyfelek u WHERE ${t} AND (${f.join(" OR ")}) AND u.id <> $${p.length} LIMIT 1`, p);
    return r.rows[0] || null;
}

async function ugyfelMent(ctx, id, b) {
    const nev = sz(b.nev, 160);
    if (!nev) throw hibaKod("name_required");
    const mezo = {
        nev,
        telefon: sz(b.telefon, 40),
        email: sz(b.email, 160),
        szerepek: JSON.stringify(lista(b.szerepek, SZEREPEK)),
        allapot: ALLAPOTOK.includes(b.allapot) ? b.allapot : "uj",
        forras: FORRASOK.includes(b.forras) ? b.forras : (sz(b.forras, 40) || null),
        cimkek: JSON.stringify(cimkeLista(b.cimkek)),
        igeny: JSON.stringify(igenyTisztit(b.igeny)),
        jegyzet: sz(b.jegyzet, 4000),
        telefon2: sz(b.telefon2, 40),
        cim: sz(b.cim, 200),
        kapcsolat_mod: ["telefon", "email", "whatsapp", "sms", "barmely"].includes(b.kapcsolat_mod) ? b.kapcsolat_mod : null,
        hozzajarulas: !!b.hozzajarulas
    };
    if (mezo.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mezo.email)) throw hibaKod("bad_email");

    if (!id) {
        const masik = !b.mindenkepp ? await hasonlo(ctx, mezo) : null;
        if (masik) { const e = hibaKod("duplicate", 409); e.extra = { masik }; throw e; }
        const felelos = b.felelos_id !== undefined && b.felelos_id !== "" ? await felelosOk(ctx, b.felelos_id) : ctx.userId;
        const r = await db.query(`
            INSERT INTO crm_ugyfelek (iroda_id, felelos_id, user_id, nev, telefon, email, szerepek, allapot, forras, cimkek, igeny, jegyzet, created_by,
                                      telefon2, cim, kapcsolat_mod, hozzajarulas)
            VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10::jsonb,$11::jsonb,$12,$13,$14,$15,$16, CASE WHEN $17::boolean THEN NOW() END) RETURNING id`,
            [ctx.irodaId, felelos, szam(b.user_id), mezo.nev, mezo.telefon, mezo.email, mezo.szerepek, mezo.allapot, mezo.forras, mezo.cimkek, mezo.igeny, mezo.jegyzet, ctx.userId,
             mezo.telefon2, mezo.cim, mezo.kapcsolat_mod, mezo.hozzajarulas]);
        await naploz(r.rows[0].id, ctx.userId, "rendszer", "letrehozva");
        // eladónál a hozzá tartozó hirdetés, és az első teendő (pl. „Visszahívni holnap 10-kor”)
        if (szam(b.ingatlan_id)) await ingatlanKapcsol(ctx, r.rows[0].id, { ingatlan_id: b.ingatlan_id, szerep: b.ingatlan_szerep });
        if (b.feladat && b.feladat.cim) await feladatMent(ctx, null, { ...b.feladat, ugyfel_id: r.rows[0].id, felelos_id: ctx.vezeto ? felelos : null });
        return ugyfel(ctx, r.rows[0].id);
    }

    const regi = await ugyfelJog(ctx, id);
    if (b.allapot === undefined) mezo.allapot = regi.allapot;
    let felelos = regi.felelos_id;
    if (b.felelos_id !== undefined && ctx.vezeto) felelos = b.felelos_id === "" || b.felelos_id === null ? null : await felelosOk(ctx, b.felelos_id);
    await db.query(`
        UPDATE crm_ugyfelek SET nev=$2, telefon=$3, email=$4, szerepek=$5::jsonb, allapot=$6, forras=$7, cimkek=$8::jsonb, igeny=$9::jsonb,
               jegyzet=$10, felelos_id=$11, telefon2=$12, cim=$13, kapcsolat_mod=$14,
               hozzajarulas = CASE WHEN $15::boolean THEN COALESCE(hozzajarulas, NOW()) END, updated_at=NOW() WHERE id=$1`,
        [regi.id, mezo.nev, mezo.telefon, mezo.email, mezo.szerepek, mezo.allapot, mezo.forras, mezo.cimkek, mezo.igeny, mezo.jegyzet, felelos,
         mezo.telefon2, mezo.cim, mezo.kapcsolat_mod, mezo.hozzajarulas]);
    if (regi.allapot !== mezo.allapot) await naploz(regi.id, ctx.userId, "rendszer", `allapot:${regi.allapot}>${mezo.allapot}`);
    if (regi.felelos_id !== felelos) {
        await feladatokAtadasa(regi, felelos);
        await naploz(regi.id, ctx.userId, "rendszer", `felelos:${felelos || ""}`);
    }
    return ugyfel(ctx, regi.id);
}

// Más munkatárshoz kerül az ügyfél: a nyitott feladatai is vele mennek
async function feladatokAtadasa(u, felelos) {
    await db.query("UPDATE crm_feladatok SET felelos_id = $2 WHERE ugyfel_id = $1 AND kesz IS NULL AND (felelos_id IS NULL OR felelos_id = $3)", [u.id, felelos, u.felelos_id]);
}

// Gyors módosítás: állapot vagy felelős
async function ugyfelValt(ctx, id, b) {
    const regi = await ugyfelJog(ctx, id);
    if (b.allapot !== undefined) {
        if (!ALLAPOTOK.includes(b.allapot)) throw hibaKod("bad_status");
        if (b.allapot !== regi.allapot) {
            await db.query("UPDATE crm_ugyfelek SET allapot = $2, updated_at = NOW() WHERE id = $1", [regi.id, b.allapot]);
            await naploz(regi.id, ctx.userId, "rendszer", `allapot:${regi.allapot}>${b.allapot}`);
        }
    }
    if (b.felelos_id !== undefined) {
        if (!ctx.vezeto) throw hibaKod("forbidden", 403);
        const f = b.felelos_id === "" || b.felelos_id === null ? null : await felelosOk(ctx, b.felelos_id);
        if (f !== regi.felelos_id) {
            await db.query("UPDATE crm_ugyfelek SET felelos_id = $2, updated_at = NOW() WHERE id = $1", [regi.id, f]);
            await feladatokAtadasa(regi, f);
            await naploz(regi.id, ctx.userId, "rendszer", `felelos:${f || ""}`);
        }
    }
    return { ok: true };
}

async function ugyfelTorol(ctx, id) {
    if (!ctx.vezeto) throw hibaKod("forbidden", 403);
    const u = await ugyfelJog(ctx, id);
    await db.query("DELETE FROM crm_ugyfelek WHERE id = $1", [u.id]);
    return { torolve: true };
}

async function ugyfel(ctx, id) {
    const u = await ugyfelJog(ctx, id);
    const [fel, tev, feladatok, ingatlanok, megt, iratok, ajanlatok] = await Promise.all([
        u.felelos_id ? db.query("SELECT COALESCE(nev, felhasznalonev) AS nev FROM users WHERE id = $1", [u.felelos_id]).then(r => r.rows[0]) : null,
        db.query(`
            SELECT t.*, COALESCE(us.nev, us.felhasznalonev) AS user_nev, i.cim AS ingatlan_cim
            FROM crm_tevekenysegek t LEFT JOIN users us ON us.id = t.user_id LEFT JOIN ingatlanok i ON i.id = t.ingatlan_id
            WHERE t.ugyfel_id = $1 ORDER BY t.created_at DESC, t.id DESC LIMIT 300`, [u.id]),
        db.query(`${FELADAT_SELECT} WHERE f.ugyfel_id = $1 ORDER BY (f.kesz IS NOT NULL), f.hatarido NULLS LAST, f.id DESC LIMIT 100`, [u.id]),
        db.query(`
            SELECT k.szerep, k.allapot AS kapcs_allapot, k.created_at AS kapcs_ido, i.id, i.cim, i.ar, i.nm, i.szobak, i.tipus, i.ugylet, i.varos, i.kerulet, i.statusz, i.eladva, i.kulso_kepek, i.iroda_id,
                   ${KEP_ID},
                   (SELECT json_build_object('ido', ${T.IDO("m.kezdet")}, 'erdeklodes', m.erdeklodes, 'visszajelzes', m.visszajelzes) FROM crm_megtekintesek m
                     WHERE m.ugyfel_id = k.ugyfel_id AND m.ingatlan_id = i.id AND m.statusz = 'megtortent' ORDER BY m.kezdet DESC LIMIT 1) AS latta
            FROM crm_ugyfel_ingatlan k JOIN ingatlanok i ON i.id = k.ingatlan_id
            WHERE k.ugyfel_id = $1 ORDER BY CASE k.allapot WHEN 'ajanlat' THEN 1 WHEN 'megtekintes' THEN 2 WHEN 'kuldve' THEN 3 WHEN 'uj' THEN 4 ELSE 5 END, k.created_at DESC`, [u.id]),
        db.query(`${MEGT_SELECT} WHERE m.ugyfel_id = $1 ORDER BY m.kezdet DESC LIMIT 100`, [u.id]),
        require("./crmIratok").lista(u.id),
        db.query(`
            SELECT a.id, a.nev, a.osszeg, a.penznem, a.statusz, a.ellen_osszeg, a.created_at, a.ingatlan_id, a.kulso_link, a.uzenet, a.finanszirozas, a.hitel_elobiralat, i.cim AS ingatlan_cim, i.ar AS ingatlan_ar
            FROM ajanlatok a LEFT JOIN ingatlanok i ON i.id = a.ingatlan_id WHERE a.crm_ugyfel_id = $1 ORDER BY a.id DESC LIMIT 50`, [u.id])
    ]);
    const [b] = await T.bovit(ctx, [{ ...u }]);
    // Az eladó oldalán: kik érdeklődnek az ingatlana(i) iránt
    const sajatok = ingatlanok.rows.filter(x => x.szerep === "tulajdonos").map(x => x.id);
    return {
        ...u,
        teendo: b.teendo, kov: b.kov, csoport: b.csoport, szakasz: b.szakasz,
        ingatlanai: b.ingatlanai || [],
        vevok: sajatok.length ? await ingatlanVevok(ctx, sajatok) : [],
        iratok,
        ajanlatok: ajanlatok.rows.map(x => ({ ...x, osszeg: Number(x.osszeg), ellen_osszeg: x.ellen_osszeg === null ? null : Number(x.ellen_osszeg) })),
        megtekintesek: megt.rows,
        felelos_nev: fel ? fel.nev : null,
        tevekenysegek: tev.rows,
        feladatok: feladatok.rows,
        ingatlanok: ingatlanok.rows,
        illeszkedo: u.igeny && T.vevoE(u) ? await illeszkedo(ctx, u) : []
    };
}

const KEP_ID = "(SELECT kk.id FROM ingatlan_kepek kk WHERE kk.ingatlan_id = i.id ORDER BY kk.sorrend, kk.id LIMIT 1) AS kep_id";

// A keresési igényhez illeszkedő ingatlanok: az iroda saját aktív hirdetései
// (az oldal CRM-jében az összes aktív hirdetés). A már szóba jött ingatlanok nélkül.
async function illeszkedo(ctx, u) {
    const p = [u.id];
    const felt = ["i.statusz = 'aktiv'", "COALESCE(i.eladva, false) = false", T.illikSql("u", "i"),
        "NOT EXISTS (SELECT 1 FROM crm_ugyfel_ingatlan k WHERE k.ugyfel_id = $1 AND k.ingatlan_id = i.id)"];
    if (ctx.irodaId !== null) { p.push(ctx.irodaId); felt.push(`i.iroda_id = $${p.length}`); }
    felt.push(T.sajatHirdetesSql(ctx, "i", p));
    const r = await db.query(`
        SELECT i.id, i.cim, i.ar, i.nm, i.szobak, i.tipus, i.ugylet, i.varos, i.kerulet, i.kulso_kepek, i.created_at, ${KEP_ID}
        FROM crm_ugyfelek u, ingatlanok i WHERE u.id = $1 AND ${felt.join(" AND ")} ORDER BY i.created_at DESC LIMIT 12`, p);
    return r.rows;
}

// Fordítva: kik keresnek ilyet az ügyfelek közül (új hirdetésnél: kiknek ajánlható azonnal)
async function illeszkedoVevok(ctx, ingatlanId) {
    if (ctx.irodaId === null) return [];
    const p = [Number(ingatlanId) || 0];
    const r = await db.query(`
        SELECT u.id, u.nev, u.telefon, u.email, u.igeny, u.allapot, u.utolso_kapcsolat, u.felelos_id, COALESCE(us.nev, us.felhasznalonev) AS felelos_nev
        FROM crm_ugyfelek u JOIN ingatlanok i ON i.id = $1 LEFT JOIN users us ON us.id = u.felelos_id
        WHERE ${terSql(ctx, "u", p)} AND ${lathatoSql(ctx, "u", p)} AND u.allapot IN ('uj', 'kapcsolat', 'aktiv', 'targyalas')
          AND i.statusz = 'aktiv' AND COALESCE(i.eladva, false) = false AND ${T.illikSql("u", "i")}
          AND NOT EXISTS (SELECT 1 FROM crm_ugyfel_ingatlan k WHERE k.ugyfel_id = u.id AND k.ingatlan_id = i.id)
        ORDER BY u.utolso_kapcsolat DESC NULLS LAST LIMIT 30`, p);
    return r.rows;
}

// Az ingatlan(ok) érdeklődői: ki hol tart, mikor látta, mennyire érdekli, ajánlata, következő lépése
async function ingatlanVevok(ctx, ids) {
    const p = [ids];
    const r = await db.query(`
        SELECT k.ingatlan_id, k.allapot AS kapcs_allapot, k.created_at AS kapcs_ido, ${UGYFEL_MEZOK},
               (SELECT json_build_object('ido', ${T.IDO("m.kezdet")}, 'erdeklodes', m.erdeklodes, 'visszajelzes', m.visszajelzes) FROM crm_megtekintesek m
                 WHERE m.ugyfel_id = u.id AND m.ingatlan_id = k.ingatlan_id AND m.statusz = 'megtortent' ORDER BY m.kezdet DESC LIMIT 1) AS latta,
               (SELECT json_build_object('id', a.id, 'osszeg', a.osszeg, 'penznem', a.penznem, 'statusz', a.statusz, 'ellen_osszeg', a.ellen_osszeg) FROM ajanlatok a
                 WHERE a.crm_ugyfel_id = u.id AND a.ingatlan_id = k.ingatlan_id ORDER BY a.id DESC LIMIT 1) AS ajanlat
        FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek u ON u.id = k.ugyfel_id LEFT JOIN users us ON us.id = u.felelos_id
        WHERE k.ingatlan_id = ANY($1::int[]) AND k.szerep <> 'tulajdonos' AND ${terSql(ctx, "u", p)} AND ${lathatoSql(ctx, "u", p)}
        ORDER BY CASE k.allapot WHEN 'ajanlat' THEN 1 WHEN 'megtekintes' THEN 2 WHEN 'kuldve' THEN 3 WHEN 'uj' THEN 4 ELSE 5 END, k.created_at DESC`, p);
    await T.bovit(ctx, r.rows, "vevo");
    return r.rows.map(({ kapcs, folyamat, ...x }) => x);
}

async function tevekenyseg(ctx, id, b) {
    const u = await ugyfelJog(ctx, id);
    const tipus = TEV_TIPUSOK.includes(b.tipus) && b.tipus !== "rendszer" ? b.tipus : "jegyzet";
    const kimenet = tipus === "hivas" && KIMENET.includes(b.kimenet) ? b.kimenet : null;
    const szoveg = [kimenet ? `[${kimenet}]` : "", sz(b.szoveg, 3900) || ""].filter(Boolean).join(" ");
    if (!szoveg) throw hibaKod("text_required");
    const ingatlanId = szam(b.ingatlan_id);
    // kapcsolatfelvételnek számít minden, ami nem belső jegyzet – és amit tényleg felvettek
    const beszeltek = tipus !== "jegyzet" && kimenet !== "nem_vette_fel";
    await naploz(u.id, ctx.userId, tipus, szoveg, ingatlanId, beszeltek);
    // az új ügyfél az első kapcsolattal „kapcsolatban” lesz
    if (beszeltek && u.allapot === "uj") {
        await db.query("UPDATE crm_ugyfelek SET allapot = 'kapcsolat' WHERE id = $1", [u.id]);
        await naploz(u.id, ctx.userId, "rendszer", "allapot:uj>kapcsolat");
    }
    return { ok: true };
}

// „Mi történt?” – egy lépésben: a bejegyzés, a vele elvégzett feladatok és hogy mikor keresed újra
// b: { tipus, kimenet, szoveg, ingatlan_id, kesz: [feladat id], kovetkezo: { cim, ido } }
async function rogzit(ctx, id, b) {
    const u = await ugyfelJog(ctx, id);
    const kesz = (Array.isArray(b.kesz) ? b.kesz : []).map(Number).filter(Boolean).slice(0, 20);
    const kov = b.kovetkezo && b.kovetkezo.ido ? b.kovetkezo : null;
    // csak egy típus, szöveg és kimenet nélkül: üres bejegyzés nem kell (de a feladatok és a következő lépés igen)
    const vanSzoveg = !!sz(b.szoveg, 10) || KIMENET.includes(b.kimenet);
    if (!vanSzoveg && !kesz.length && !kov) throw hibaKod("text_required");
    if (vanSzoveg) await tevekenyseg(ctx, u.id, b);
    for (const f of kesz) await feladatKesz(ctx, f, true).catch(e => { if (e.kod !== "not_found") throw e; });
    if (kov) await feladatMent(ctx, null, { cim: sz(kov.cim, 200) || u.nev, hatarido: kov.ido, ugyfel_id: u.id, felelos_id: ctx.vezeto ? (u.felelos_id || ctx.userId) : null });
    return { ok: true };
}

async function tevekenysegTorol(ctx, id, tid) {
    const u = await ugyfelJog(ctx, id);
    const p = [Number(tid) || 0, u.id];
    let felt = "id = $1 AND ugyfel_id = $2 AND tipus <> 'rendszer'";
    if (!ctx.vezeto) { p.push(ctx.userId); felt += ` AND user_id = $3`; }
    const r = await db.query(`DELETE FROM crm_tevekenysegek WHERE ${felt}`, p);
    if (!r.rowCount) throw hibaKod("not_found", 404);
    return { torolve: true };
}

// ---------- Kapcsolódó ingatlanok ----------

const sajatHirdetesSql = T.sajatHirdetesSql;

async function ingatlanJog(ctx, ingatlanId) {
    const r = await db.query("SELECT id, iroda_id, cim, ugylet, statusz, eladva FROM ingatlanok WHERE id = $1", [Number(ingatlanId) || 0]);
    const i = r.rows[0];
    if (!i) throw hibaKod("listing_not_found", 404);
    // az iroda CRM-jében bármely hirdetés kapcsolható (a vevő más hirdetést is nézhet),
    // de a saját hirdetései a lényeg – ezt a kereső mutatja előre
    return i;
}

// Az ügyfél és egy ingatlan kapcsolata. Csak ezt kell állítani, a többi magától követi:
//  - a szerep (vevő / eladó) az ügyfélre is rákerül, így a megfelelő listában látszik
//  - a vevő fázisa: elküldve / megnézte → keres, ajánlatot tett → tárgyal
//  - az eladás lépése: élő hirdetés → meghirdetve, érdeklődő → érdeklődők, ajánlat → ajánlat
async function ingatlanKapcsol(ctx, id, b) {
    const u = await ugyfelJog(ctx, id);
    const i = await ingatlanJog(ctx, b.ingatlan_id);
    const szerep = ["erdeklodik", "tulajdonos", "berlo"].includes(b.szerep) ? b.szerep : "erdeklodik";
    const regi = (await db.query("SELECT szerep, allapot FROM crm_ugyfel_ingatlan WHERE ugyfel_id = $1 AND ingatlan_id = $2", [u.id, i.id])).rows[0];
    const allapot = KAPCS_ALLAPOT.includes(b.allapot) ? b.allapot : (regi && regi.szerep === szerep ? regi.allapot : "uj");
    await db.query(`
        INSERT INTO crm_ugyfel_ingatlan (ugyfel_id, ingatlan_id, szerep, allapot) VALUES ($1,$2,$3,$4)
        ON CONFLICT (ugyfel_id, ingatlan_id) DO UPDATE SET szerep = EXCLUDED.szerep, allapot = EXCLUDED.allapot`,
        [u.id, i.id, szerep, allapot]);
    if (!regi || regi.allapot !== allapot || regi.szerep !== szerep) await naploz(u.id, ctx.userId, "rendszer", `ingatlan:${szerep}:${allapot}`, i.id);

    const kiado = i.ugylet === "kiado";
    const szerepek = u.szerepek || [];
    if (szerep === "tulajdonos") {
        if (!T.eladoE(u)) await szerepHozzaad(u, kiado ? "berbeado" : "elado");
        if (i.statusz === "aktiv" && !i.eladva) await T.eladasLep({ ugyfelId: u.id }, "hirdetve", ctx.userId);
    } else {
        if (!szerepek.some(x => x === "vevo" || x === "berlo")) await szerepHozzaad(u, kiado ? "berlo" : "vevo");
        const cel = allapot === "ajanlat" ? "targyalas" : ["kuldve", "megtekintes"].includes(allapot) ? "aktiv" : null;
        if (cel && NYITOTT.indexOf(cel) > NYITOTT.indexOf(u.allapot) && NYITOTT.includes(u.allapot)) {
            await db.query("UPDATE crm_ugyfelek SET allapot = $2 WHERE id = $1", [u.id, cel]);
            await naploz(u.id, ctx.userId, "rendszer", `allapot:${u.allapot}>${cel}`);
        }
        if (allapot !== "elvetve") await T.eladasLep({ ingatlanId: i.id }, allapot === "ajanlat" ? "ajanlat" : "megtekintesek", ctx.userId);
    }
    return { ok: true };
}

async function szerepHozzaad(u, szerep) {
    await db.query("UPDATE crm_ugyfelek SET szerepek = COALESCE(szerepek, '[]'::jsonb) || $2::jsonb, updated_at = NOW() WHERE id = $1 AND NOT COALESCE(szerepek, '[]'::jsonb) @> $2::jsonb",
        [u.id, JSON.stringify([szerep])]);
}

async function ingatlanLevesz(ctx, id, ingatlanId) {
    const u = await ugyfelJog(ctx, id);
    await db.query("DELETE FROM crm_ugyfel_ingatlan WHERE ugyfel_id = $1 AND ingatlan_id = $2", [u.id, Number(ingatlanId) || 0]);
    return { ok: true };
}

// Hirdetés keresése a kapcsoláshoz: előbb a térség saját hirdetései (csakSajat: csak azok)
async function ingatlanKeres(ctx, q, csakSajat = false) {
    const p = [];
    const felt = ["i.statusz <> 'torolve'"];
    const t = String(q || "").trim();
    if (/^(?:ip[-\s]?|#)?\d{1,7}$/i.test(t)) { p.push(Number(t.replace(/\D/g, ""))); felt.push(`i.id = $${p.length}`); }
    else if (t) { p.push(minta(t)); felt.push(`(${sqlNorm("i.cim")} LIKE $${p.length} OR ${sqlNorm("i.kerulet")} LIKE $${p.length} OR ${sqlNorm("i.iroda_ref")} LIKE $${p.length})`); }
    let sajat = "FALSE";
    if (ctx.irodaId !== null) { p.push(ctx.irodaId); sajat = `(i.iroda_id = $${p.length} AND ${sajatHirdetesSql(ctx, "i", p)})`; if (!t || csakSajat) felt.push(sajat); }
    const r = await db.query(`
        SELECT i.id, i.cim, i.ar, i.nm, i.szobak, i.tipus, i.ugylet, i.varos, i.kerulet, i.statusz, i.iroda_ref, i.kulso_kepek, ${KEP_ID}, (${sajat}) AS sajat
        FROM ingatlanok i WHERE ${felt.join(" AND ")}
        ORDER BY (${sajat}) DESC, (i.statusz = 'aktiv') DESC, i.id DESC LIMIT 20`, p);
    return r.rows;
}

// ===================== FELADATOK =====================

const FELADAT_SELECT = `
    SELECT f.*, to_char(f.hatarido, 'YYYY-MM-DD"T"HH24:MI') AS hatarido, u.nev AS ugyfel_nev, u.telefon AS ugyfel_telefon, u.szerepek AS ugyfel_szerepek,
           COALESCE(us.nev, us.felhasznalonev) AS felelos_nev
    FROM crm_feladatok f LEFT JOIN crm_ugyfelek u ON u.id = f.ugyfel_id LEFT JOIN users us ON us.id = f.felelos_id`;

async function feladatLista(ctx, q = {}) {
    const p = [];
    const felt = [terSql(ctx, "f", p)];
    if (!ctx.vezeto) { p.push(ctx.userId); felt.push(`f.felelos_id = $${p.length}`); }
    else if (q.felelos === "en") { p.push(ctx.userId); felt.push(`f.felelos_id = $${p.length}`); }
    else if (szam(q.felelos)) { p.push(Number(q.felelos)); felt.push(`f.felelos_id = $${p.length}`); }
    felt.push(q.kesz ? "f.kesz IS NOT NULL" : "f.kesz IS NULL");
    if (q.tol) { p.push(String(q.tol).slice(0, 10)); felt.push(`f.hatarido >= $${p.length}::date`); }
    if (q.ig) { p.push(String(q.ig).slice(0, 10)); felt.push(`f.hatarido < $${p.length}::date + INTERVAL '1 day'`); }
    const r = await db.query(`${FELADAT_SELECT}
        WHERE ${felt.join(" AND ")}
        ORDER BY ${q.kesz ? "f.kesz DESC" : "f.hatarido NULLS LAST, f.fontos DESC, f.id"} LIMIT 300`, p);
    return r.rows;
}

async function feladatJog(ctx, id) {
    const p = [Number(id) || 0];
    let felt = `f.id = $1 AND ${terSql(ctx, "f", p)}`;
    if (!ctx.vezeto) { p.push(ctx.userId); felt += ` AND (f.felelos_id = $${p.length} OR f.created_by = $${p.length})`; }
    const r = await db.query(`SELECT * FROM crm_feladatok f WHERE ${felt}`, p);
    if (!r.rowCount) throw hibaKod("not_found", 404);
    return r.rows[0];
}

async function feladatMent(ctx, id, b) {
    const cim = sz(b.cim, 200);
    if (!cim) throw hibaKod("title_required");
    const hatarido = b.hatarido ? new Date(b.hatarido) : null;
    if (hatarido && isNaN(hatarido)) throw hibaKod("bad_date");
    const hi = hatarido ? String(b.hatarido).slice(0, 16).replace("T", " ") : null;     // helyi idő, ahogy beírta
    let ugyfelId = szam(b.ugyfel_id);
    if (ugyfelId) await ugyfelJog(ctx, ugyfelId);
    const felelos = b.felelos_id ? await felelosOk(ctx, b.felelos_id) : ctx.userId;
    if (!id) {
        const r = await db.query(`
            INSERT INTO crm_feladatok (iroda_id, ugyfel_id, felelos_id, cim, hatarido, fontos, created_by)
            VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
            [ctx.irodaId, ugyfelId, felelos, cim, hi, !!b.fontos, ctx.userId]);
        if (ugyfelId) await naploz(ugyfelId, ctx.userId, "rendszer", `feladat:${cim}`);
        return r.rows[0];
    }
    const f = await feladatJog(ctx, id);
    const r = await db.query(`UPDATE crm_feladatok SET cim=$2, hatarido=$3, fontos=$4, felelos_id=$5, ugyfel_id=$6 WHERE id=$1 RETURNING *`,
        [f.id, cim, hi, !!b.fontos, felelos, ugyfelId]);
    return r.rows[0];
}

// Halasztás: csak a határidő változik (a Ma oldalon: holnap / egy hét múlva)
async function feladatHalaszt(ctx, id, b) {
    const f = await feladatJog(ctx, id);
    const ido = idoTisztit(b.hatarido);
    await db.query("UPDATE crm_feladatok SET hatarido = $2 WHERE id = $1", [f.id, ido]);
    return { ok: true };
}

async function feladatKesz(ctx, id, kesz = true, jegyzet = null) {
    const f = await feladatJog(ctx, id);
    await db.query("UPDATE crm_feladatok SET kesz = CASE WHEN $2 THEN NOW() END WHERE id = $1", [f.id, !!kesz]);
    if (kesz && f.ugyfel_id) await naploz(f.ugyfel_id, ctx.userId, "rendszer", `kesz:${f.cim}${jegyzet ? " – " + String(jegyzet).slice(0, 500) : ""}`);
    return { ok: true };
}

async function feladatTorol(ctx, id) {
    const f = await feladatJog(ctx, id);
    await db.query("DELETE FROM crm_feladatok WHERE id = $1", [f.id]);
    return { torolve: true };
}

// ===================== BEÉRKEZŐ ÉRDEKLŐDÉSEK =====================
// A térség hirdetéseire jött üzenetek (az irodánál: az iroda hirdetései; az
// oldalnál: az adminnak címzettek), amelyeket még nem dolgoztak fel.
// A tag csak a neki címzetteket látja.

async function beerkezoAlap(ctx) {
    const p = [ctx.ter];
    const felt = ["NOT EXISTS (SELECT 1 FROM crm_feldolgozott d WHERE d.ter = $1 AND d.uzenet_id = m.id)",
        "m.created_at > NOW() - INTERVAL '120 days'"];
    if (ctx.irodaId !== null) {
        p.push(ctx.irodaId);
        felt.push(`i.iroda_id = $${p.length}`);
        // az iroda saját tagjainak üzenetei (válaszok) nem érdeklődések
        felt.push(`m.felado_id NOT IN (SELECT user_id FROM iroda_tagok WHERE iroda_id = $${p.length})`);
        if (!ctx.vezeto) { p.push(ctx.userId); felt.push(`m.cimzett_id = $${p.length}`); }
    } else {
        felt.push("m.cimzett_id IN (SELECT id FROM users WHERE szerep = 'admin')");
        felt.push("m.felado_id NOT IN (SELECT id FROM users WHERE szerep = 'admin')");
    }
    return { p, felt };
}

async function beerkezo(ctx, { csakSzam = false } = {}) {
    const { p, felt } = await beerkezoAlap(ctx);
    const join = ctx.irodaId !== null ? "JOIN ingatlanok i ON i.id = m.ingatlan_id" : "LEFT JOIN ingatlanok i ON i.id = m.ingatlan_id";
    if (csakSzam) {
        const r = await db.query(`SELECT COUNT(DISTINCT m.felado_id)::int AS n FROM uzenetek m ${join} WHERE ${felt.join(" AND ")}`, p).catch(() => ({ rows: [{ n: 0 }] }));
        return r.rows[0].n;
    }
    const r = await db.query(`
        SELECT m.id, m.felado_id, m.cimzett_id, m.ingatlan_id, m.szoveg, m.created_at,
               i.cim AS ingatlan_cim, i.tipus, i.ugylet, i.ar, i.varos,
               COALESCE(f.nev, f.felhasznalonev) AS felado_nev, f.email AS felado_email, f.telefon AS felado_telefon
        FROM uzenetek m ${join} LEFT JOIN users f ON f.id = m.felado_id
        WHERE ${felt.join(" AND ")} ORDER BY m.created_at DESC LIMIT 400`, p);

    // küldőnként csoportosítva; a meglévő ügyfél (fiók vagy e-mail alapján) megjelölve
    const csop = new Map();
    for (const m of r.rows) {
        const k = m.felado_id || "x" + m.id;
        if (!csop.has(k)) csop.set(k, { felado_id: m.felado_id, nev: m.felado_nev, email: m.felado_email, telefon: m.felado_telefon, uzenetek: [], ingatlanok: new Map(), utolso: m.created_at });
        const c = csop.get(k);
        c.uzenetek.push({ id: m.id, szoveg: m.szoveg, created_at: m.created_at, ingatlan_id: m.ingatlan_id, ingatlan_cim: m.ingatlan_cim });
        if (m.ingatlan_id) c.ingatlanok.set(m.ingatlan_id, { id: m.ingatlan_id, cim: m.ingatlan_cim, tipus: m.tipus, ugylet: m.ugylet, ar: m.ar, varos: m.varos });
    }
    const ki = [];
    for (const c of csop.values()) {
        let meglevo = null;
        const mp = [];
        const t = terSql(ctx, "u", mp);
        const f = [];
        if (c.felado_id) { mp.push(c.felado_id); f.push(`u.user_id = $${mp.length}`); }
        if (c.email) { mp.push(c.email.toLowerCase()); f.push(`LOWER(u.email) = $${mp.length}`); }
        if (f.length) {
            const mr = await db.query(`SELECT u.id, u.nev, u.felelos_id FROM crm_ugyfelek u WHERE ${t} AND (${f.join(" OR ")}) LIMIT 1`, mp);
            meglevo = mr.rows[0] || null;
        }
        ki.push({ ...c, ingatlanok: [...c.ingatlanok.values()], meglevo });
    }
    return ki;
}

// Felvétel: új ügyfél (vagy a meglévőhöz), az üzenetek az idővonalra, a hirdetések kapcsolva
async function beerkezoFelvesz(ctx, b) {
    const lista = await beerkezo(ctx);
    const c = lista.find(x => String(x.felado_id) === String(b.felado_id));
    if (!c) throw hibaKod("not_found", 404);

    let ugyfelId = c.meglevo ? c.meglevo.id : null;
    if (ugyfelId) {
        try { await ugyfelJog(ctx, ugyfelId); }
        catch (e) {
            // a tag nem látja (másé): nem kerülhet hozzá – a vezető dönt
            throw hibaKod("belongs_to_other", 409);
        }
    } else {
        const ugylet = c.ingatlanok[0] && c.ingatlanok[0].ugylet;
        const r = await db.query(`
            INSERT INTO crm_ugyfelek (iroda_id, felelos_id, user_id, nev, telefon, email, szerepek, allapot, forras, igeny, created_by)
            VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,'uj','hirdetes',$8::jsonb,$9) RETURNING id`,
            [ctx.irodaId, b.felelos_id && ctx.vezeto ? await felelosOk(ctx, b.felelos_id) : ctx.userId, c.felado_id,
             c.nev || c.email || "Érdeklődő", c.telefon || null, c.email || null,
             JSON.stringify([ugylet === "kiado" ? "berlo" : "vevo"]),
             JSON.stringify(c.ingatlanok[0] ? igenyTisztit({ ugylet: c.ingatlanok[0].ugylet, tipus: c.ingatlanok[0].tipus, varos: c.ingatlanok[0].varos }) : null),
             ctx.userId]);
        ugyfelId = r.rows[0].id;
        await naploz(ugyfelId, ctx.userId, "rendszer", "letrehozva_uzenetbol");
    }
    // időrendben az idővonalra
    for (const m of [...c.uzenetek].reverse()) {
        await db.query(`INSERT INTO crm_tevekenysegek (ugyfel_id, user_id, tipus, szoveg, ingatlan_id, created_at) VALUES ($1,NULL,'uzenet',$2,$3,$4)`,
            [ugyfelId, m.szoveg, m.ingatlan_id, m.created_at]);
        await db.query("INSERT INTO crm_feldolgozott (ter, uzenet_id, ugyfel_id) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [ctx.ter, m.id, ugyfelId]);
    }
    for (const i of c.ingatlanok) {
        await db.query(`INSERT INTO crm_ugyfel_ingatlan (ugyfel_id, ingatlan_id, szerep) VALUES ($1,$2,'erdeklodik') ON CONFLICT DO NOTHING`, [ugyfelId, i.id]);
    }
    await db.query("UPDATE crm_ugyfelek SET utolso_kapcsolat = GREATEST(COALESCE(utolso_kapcsolat, 'epoch'), $2), updated_at = NOW() WHERE id = $1", [ugyfelId, c.utolso]);
    // Visszahívás feladat (ha kérte)
    if (b.feladat) {
        await db.query(`INSERT INTO crm_feladatok (iroda_id, ugyfel_id, felelos_id, cim, hatarido, created_by) VALUES ($1,$2,$3,$4, (NOW() AT TIME ZONE 'Europe/Bucharest') + INTERVAL '1 day', $5)`,
            [ctx.irodaId, ugyfelId, ctx.userId, sz(b.feladat, 200), ctx.userId]);
    }
    return { ugyfel_id: ugyfelId, uj: !c.meglevo };
}

async function beerkezoElvet(ctx, b) {
    const lista = await beerkezo(ctx);
    const c = lista.find(x => String(x.felado_id) === String(b.felado_id));
    if (!c) throw hibaKod("not_found", 404);
    for (const m of c.uzenetek) await db.query("INSERT INTO crm_feldolgozott (ter, uzenet_id) VALUES ($1,$2) ON CONFLICT DO NOTHING", [ctx.ter, m.id]);
    return { ok: true };
}

// ===================== MEGTEKINTÉSEK =====================
// Ki (ügyfél), melyik ingatlant, mikor, melyik munkatárssal; utána az eredmény
// (megtörtént / elmaradt / lemondva, mennyire érdekli, visszajelzés). A kezdés
// helyi (romániai) idő, ahogy beírták – szövegként adjuk vissza.

const MEGT_STATUSZ = ["tervezett", "megtortent", "elmaradt", "lemondva"];
const ERDEKLODES = ["nagyon", "talan", "nem"];

const MEGT_SELECT = `
    SELECT m.id, m.iroda_id, m.ugyfel_id, m.ingatlan_id, m.felelos_id, m.hossz_perc, m.hely, m.megjegyzes, m.statusz, m.erdeklodes, m.visszajelzes,
           COALESCE(m.tipus, 'megtekintes') AS tipus,
           to_char(m.kezdet, 'YYYY-MM-DD"T"HH24:MI') AS kezdet,
           u.nev AS ugyfel_nev, u.telefon AS ugyfel_telefon, u.szerepek AS ugyfel_szerepek,
           ${T.VEGE} < ${T.MOST} AS elmult,
           i.cim AS ingatlan_cim, i.tipus AS ingatlan_tipus, i.ar AS ingatlan_ar, i.kulso_kepek, ${KEP_ID},
           COALESCE(us.nev, us.felhasznalonev) AS felelos_nev
    FROM crm_megtekintesek m
    LEFT JOIN crm_ugyfelek u ON u.id = m.ugyfel_id
    LEFT JOIN ingatlanok i ON i.id = m.ingatlan_id
    LEFT JOIN users us ON us.id = m.felelos_id`;

function idoTisztit(v) {
    const t = String(v || "").trim().replace(" ", "T").slice(0, 16);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(t)) throw hibaKod("bad_date");
    return t.replace("T", " ");
}

async function megtLista(ctx, q = {}) {
    const p = [];
    const felt = [terSql(ctx, "m", p)];
    if (!ctx.vezeto) { p.push(ctx.userId); felt.push(`(m.felelos_id = $${p.length} OR u.felelos_id = $${p.length})`); }
    else if (q.felelos === "en") { p.push(ctx.userId); felt.push(`m.felelos_id = $${p.length}`); }
    else if (szam(q.felelos)) { p.push(Number(q.felelos)); felt.push(`m.felelos_id = $${p.length}`); }
    if (q.tol) { p.push(String(q.tol).slice(0, 10)); felt.push(`m.kezdet >= $${p.length}::date`); }
    if (q.ig) { p.push(String(q.ig).slice(0, 10)); felt.push(`m.kezdet < $${p.length}::date + INTERVAL '1 day'`); }
    if (szam(q.ingatlan)) { p.push(Number(q.ingatlan)); felt.push(`m.ingatlan_id = $${p.length}`); }
    if (MEGT_STATUSZ.includes(q.statusz)) { p.push(q.statusz); felt.push(`m.statusz = $${p.length}`); }
    if (szam(q.id)) { p.push(Number(q.id)); felt.push(`m.id = $${p.length}`); }
    const r = await db.query(`${MEGT_SELECT} WHERE ${felt.join(" AND ")} ORDER BY m.kezdet LIMIT 500`, p);
    return r.rows;
}

async function megtJog(ctx, id) {
    const p = [Number(id) || 0];
    let felt = `m.id = $1 AND ${terSql(ctx, "m", p)}`;
    if (!ctx.vezeto) { p.push(ctx.userId); felt += ` AND (m.felelos_id = $${p.length} OR m.created_by = $${p.length})`; }
    const r = await db.query(`SELECT m.* FROM crm_megtekintesek m WHERE ${felt}`, p);
    if (!r.rowCount) throw hibaKod("not_found", 404);
    return r.rows[0];
}

async function megtMent(ctx, id, b) {
    const ugyfelId = szam(b.ugyfel_id);
    if (!ugyfelId) throw hibaKod("contact_required");
    const u = await ugyfelJog(ctx, ugyfelId);
    const ingatlanId = szam(b.ingatlan_id);
    if (ingatlanId) await ingatlanJog(ctx, ingatlanId);
    const kezdet = idoTisztit(b.kezdet);
    const hossz = Math.min(480, Math.max(10, Number(b.hossz_perc) || 30));
    const felelos = b.felelos_id ? await felelosOk(ctx, b.felelos_id) : (u.felelos_id || ctx.userId);

    // Ütközés: ugyanannak a munkatársnak átfedő megtekintése (figyelmeztetés, nem tiltás)
    const utk = felelos ? await db.query(`
        SELECT m.id, to_char(m.kezdet, 'HH24:MI') AS ido, i.cim FROM crm_megtekintesek m LEFT JOIN ingatlanok i ON i.id = m.ingatlan_id
        WHERE m.felelos_id = $1 AND m.statusz = 'tervezett' AND m.id <> $2
          AND m.kezdet < $3::timestamp + ($4 || ' minutes')::interval AND m.kezdet + (m.hossz_perc || ' minutes')::interval > $3::timestamp
        LIMIT 1`, [felelos, Number(id) || 0, kezdet, String(hossz)]) : { rows: [] };
    if (utk.rows[0] && !b.mindenkepp) { const e = hibaKod("overlap", 409); e.extra = { utkozes: utk.rows[0] }; throw e; }

    let hely = sz(b.hely, 200);
    if (!hely && ingatlanId) {
        const i = (await db.query("SELECT cim FROM ingatlanok WHERE id = $1", [ingatlanId])).rows[0];
        hely = i && i.cim ? String(i.cim).slice(0, 200) : null;
    }

    // Típus: megtekintés (alap) vagy találkozó / online megbeszélés / hívás (pl. az eladóval)
    const tipus = MEGT_TIPUSOK.includes(b.tipus) ? b.tipus : "megtekintes";
    if (!id) {
        const r = await db.query(`
            INSERT INTO crm_megtekintesek (iroda_id, ugyfel_id, ingatlan_id, felelos_id, kezdet, hossz_perc, hely, megjegyzes, created_by, tipus)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
            [ctx.irodaId, u.id, ingatlanId, felelos, kezdet, hossz, hely, sz(b.megjegyzes, 1000), ctx.userId, tipus]);
        if (tipus !== "megtekintes") {
            // nem megtekintés: az ügyfél nem lesz az ingatlan „érdeklődője”. A tervezett időpont még
            // nem kapcsolatfelvétel – azt az eredmény rögzítése jegyzi fel.
            await naploz(u.id, ctx.userId, "rendszer", `ido_terv:${tipus}:${kezdet}`, ingatlanId);
            // Az eladás lépése az időpont fajtája szerint: találkozó, felmérés, közjegyző
            const cel = { talalkozo: "talalkozo", online: "talalkozo", felmeres: "felmeres", kozjegyzo: "adasvetel" }[tipus];
            if (cel) await T.eladasLep(T.eladoE(u) ? { ugyfelId: u.id } : { ingatlanId }, cel, ctx.userId);
            return { id: r.rows[0].id };
        }
        await naploz(u.id, ctx.userId, "rendszer", `megt_terv:${kezdet}`, ingatlanId);
        if (ingatlanId) {
            await db.query(`INSERT INTO crm_ugyfel_ingatlan (ugyfel_id, ingatlan_id, szerep, allapot) VALUES ($1,$2,'erdeklodik','uj') ON CONFLICT DO NOTHING`, [u.id, ingatlanId]);
            if (!T.vevoE(u)) await szerepHozzaad(u, "vevo");
            await T.eladasLep({ ingatlanId }, "megtekintesek", ctx.userId);
        }
        if (["uj", "kapcsolat"].includes(u.allapot)) {
            await db.query("UPDATE crm_ugyfelek SET allapot = 'aktiv' WHERE id = $1", [u.id]);
            await naploz(u.id, ctx.userId, "rendszer", `allapot:${u.allapot}>aktiv`);
        }
        return { id: r.rows[0].id };
    }
    const m = await megtJog(ctx, id);
    await db.query(`UPDATE crm_megtekintesek SET ugyfel_id=$2, ingatlan_id=$3, felelos_id=$4, kezdet=$5, hossz_perc=$6, hely=$7, megjegyzes=$8, tipus=$9 WHERE id=$1`,
        [m.id, u.id, ingatlanId, felelos, kezdet, hossz, hely, sz(b.megjegyzes, 1000), tipus]);
    return { id: m.id };
}

// ===================== AZ ELADÓ ÜGYE: lépések, megegyezés, hol van meghirdetve =====================
// Megkeresés → Találkozó → Megegyezés → Szerződés → Meghirdetve → Megtekintések → Ajánlat → Lezárva
// b: { lepes, feltetelek: { ar, penznem, jutalek, kizarolagos, lejar, vallalas, igeny }, portalok: [{ nev, link }] }
async function folyamatMent(ctx, id, b) {
    const u = await ugyfelJog(ctx, id);
    const regi = u.folyamat || {};
    const uj = { lepes: regi.lepes || "megkereses", datumok: { ...(regi.datumok || {}) }, feltetelek: { ...(regi.feltetelek || {}) }, portalok: regi.portalok || [] };
    const ma = (await db.query("SELECT to_char(NOW() AT TIME ZONE 'Europe/Bucharest', 'YYYY-MM-DD') AS d")).rows[0].d;
    if (FOLYAMAT_LEPESEK.includes(b.lepes) && b.lepes !== uj.lepes) {
        const i = FOLYAMAT_LEPESEK.indexOf(b.lepes);
        // előre lépve a kihagyott lépések is „megvannak” (mai dátummal); visszalépve a későbbiek dátuma törlődik
        FOLYAMAT_LEPESEK.forEach((k, n) => { if (n <= i) { if (!uj.datumok[k]) uj.datumok[k] = ma; } else delete uj.datumok[k]; });
        await naploz(u.id, ctx.userId, "rendszer", `folyamat:${uj.lepes}>${b.lepes}`);
        // Lezárva = sikeres ügyfél; ha visszanyitod, újra élő (aki vevő is, annál a két ügy külön él)
        if (!T.mindketto(u)) {
            if (b.lepes === "lezarva") await db.query("UPDATE crm_ugyfelek SET allapot = 'nyert' WHERE id = $1", [u.id]);
            else if (!NYITOTT.includes(u.allapot) || ["uj", "kapcsolat"].includes(u.allapot)) await db.query("UPDATE crm_ugyfelek SET allapot = 'aktiv' WHERE id = $1", [u.id]);
        }
        uj.lepes = b.lepes;
    }
    if (!uj.datumok.megkereses) uj.datumok.megkereses = u.created_at ? new Date(u.created_at).toISOString().slice(0, 10) : ma;
    if (b.feltetelek && typeof b.feltetelek === "object") {
        const f = b.feltetelek;
        const num = v => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : null; };
        uj.feltetelek = {
            ar: num(f.ar), penznem: ["EUR", "RON"].includes(f.penznem) ? f.penznem : "EUR",
            jutalek: num(f.jutalek) !== null ? Math.min(100, num(f.jutalek)) : null,
            kizarolagos: !!f.kizarolagos,
            lejar: /^\d{4}-\d{2}-\d{2}$/.test(String(f.lejar || "")) ? f.lejar : null,
            vallalas: sz(f.vallalas, 2000), igeny: sz(f.igeny, 2000)
        };
    }
    if (Array.isArray(b.portalok)) {
        uj.portalok = b.portalok.slice(0, 20).map(x => ({ nev: sz(x && x.nev, 40), link: /^https?:\/\//i.test(String((x && x.link) || "")) ? sz(x.link, 500) : null })).filter(x => x.nev);
    }
    await db.query("UPDATE crm_ugyfelek SET folyamat = $2::jsonb, updated_at = NOW() WHERE id = $1", [u.id, JSON.stringify(uj)]);
    return { folyamat: uj };
}

// Az eredmény: megtörtént (mennyire érdekli + visszajelzés) / elmaradt / lemondva
async function megtEredmeny(ctx, id, b) {
    const m = await megtJog(ctx, id);
    const statusz = MEGT_STATUSZ.includes(b.statusz) ? b.statusz : "megtortent";
    const megtekintes = !m.tipus || m.tipus === "megtekintes";
    const erd = megtekintes && statusz === "megtortent" && ERDEKLODES.includes(b.erdeklodes) ? b.erdeklodes : null;
    const vissza = sz(b.visszajelzes, 2000);
    await db.query("UPDATE crm_megtekintesek SET statusz = $2, erdeklodes = $3, visszajelzes = $4 WHERE id = $1", [m.id, statusz, erd, vissza]);
    if (m.ugyfel_id) {
        if (statusz === "megtortent") {
            await naploz(m.ugyfel_id, ctx.userId, megtekintes ? "megtekintes" : m.tipus === "hivas" ? "hivas" : "talalkozo", [erd ? `[${erd}]` : "", vissza || ""].filter(Boolean).join(" ") || "–", m.ingatlan_id, true);
            if (megtekintes && m.ingatlan_id) {
                await db.query(`UPDATE crm_ugyfel_ingatlan SET allapot = $3 WHERE ugyfel_id = $1 AND ingatlan_id = $2 AND szerep = 'erdeklodik' AND allapot <> 'ajanlat'`,
                    [m.ugyfel_id, m.ingatlan_id, erd === "nem" ? "elvetve" : "megtekintes"]);
            }
        } else {
            await naploz(m.ugyfel_id, ctx.userId, "rendszer", `megt_${statusz}${vissza ? ":" + vissza : ""}`, m.ingatlan_id);
        }
    }
    return { ok: true };
}

async function megtTorol(ctx, id) {
    const m = await megtJog(ctx, id);
    await db.query("DELETE FROM crm_megtekintesek WHERE id = $1", [m.id]);
    return { torolve: true };
}

// ===================== INGATLANOK (ki az ügyfél melyik ingatlanhoz) =====================
// Az iroda hirdetései az érdeklődőkkel, a tulajdonossal és a megtekintésekkel.
// (Az oldal CRM-jében: a CRM-ben kapcsolt ingatlanok.) Az ügynök csak a saját
// ügyfeleit látja a számokban is.

async function ingatlanLista(ctx, q = {}) {
    const p = [];
    // a látható ügyfelek szűrője a belső lekérdezésekhez
    let lathato = "TRUE";
    if (!ctx.vezeto) { p.push(ctx.userId); lathato = `cu.felelos_id = $${p.length}`; }
    const felt = [];
    if (ctx.irodaId !== null) { p.push(ctx.irodaId); felt.push(`i.iroda_id = $${p.length}`); }
    else felt.push(`EXISTS (SELECT 1 FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek cu ON cu.id = k.ugyfel_id WHERE k.ingatlan_id = i.id AND cu.iroda_id IS NULL)`);
    felt.push(sajatHirdetesSql(ctx, "i", p));
    if (q.statusz === "aktiv") felt.push("i.statusz = 'aktiv' AND COALESCE(i.eladva, false) = false");
    else if (q.statusz === "eladva") felt.push("COALESCE(i.eladva, false) = true");
    else felt.push("i.statusz <> 'torolve'");
    if (q.q) { p.push(minta(q.q)); felt.push(`(${sqlNorm("i.cim")} LIKE $${p.length} OR ${sqlNorm("i.kerulet")} LIKE $${p.length} OR i.id::text = REPLACE($${p.length}, '%', ''))`); }
    if (szam(q.ugynok)) { p.push(Number(q.ugynok)); felt.push(`i.ugynok_id = $${p.length}`); }
    const r = await db.query(`
        SELECT i.id, i.cim, i.ar, i.nm, i.szobak, i.tipus, i.ugylet, i.varos, i.kerulet, i.statusz, i.eladva, i.kulso_kepek, i.ugynok_id,
               (SELECT k.id FROM ingatlan_kepek k WHERE k.ingatlan_id = i.id ORDER BY k.sorrend, k.id LIMIT 1) AS kep_id,
               ag.nev AS ugynok_nev,
               (SELECT COUNT(*)::int FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek cu ON cu.id = k.ugyfel_id
                 WHERE k.ingatlan_id = i.id AND k.szerep = 'erdeklodik' AND k.allapot <> 'elvetve' AND ${lathato}) AS erdeklodok,
               (SELECT COUNT(*)::int FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek cu ON cu.id = k.ugyfel_id
                 WHERE k.ingatlan_id = i.id AND k.allapot = 'ajanlat' AND ${lathato}) AS ajanlatok,
               (SELECT string_agg(cu.nev, ', ') FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek cu ON cu.id = k.ugyfel_id
                 WHERE k.ingatlan_id = i.id AND k.szerep = 'tulajdonos' AND ${lathato}) AS tulajdonos,
               -- az eladó (tulajdonos) és a vevők (érdeklődők) a kártyához: ki hol tart ennél az ingatlannál
               (SELECT json_build_object('id', cu.id, 'nev', cu.nev, 'telefon', cu.telefon, 'allapot', cu.allapot, 'szerepek', cu.szerepek, 'folyamat', cu.folyamat) FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek cu ON cu.id = k.ugyfel_id
                 WHERE k.ingatlan_id = i.id AND k.szerep = 'tulajdonos' AND ${lathato} ORDER BY k.created_at LIMIT 1) AS tulaj,
               (SELECT json_agg(vv ORDER BY vv.sor, vv.ido DESC) FROM (
                   SELECT cu.id, cu.nev, k.allapot AS kapcs, cu.allapot, k.created_at AS ido,
                          CASE k.allapot WHEN 'ajanlat' THEN 1 WHEN 'megtekintes' THEN 2 WHEN 'kuldve' THEN 3 WHEN 'uj' THEN 4 ELSE 5 END AS sor
                   FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek cu ON cu.id = k.ugyfel_id
                   WHERE k.ingatlan_id = i.id AND k.szerep <> 'tulajdonos' AND ${lathato}) vv) AS vevok,
               (SELECT json_build_object('osszeg', a.osszeg, 'penznem', a.penznem) FROM ajanlatok a
                 WHERE a.ingatlan_id = i.id AND a.statusz IN ('uj', 'megnezve', 'ellenajanlat') ORDER BY a.osszeg DESC LIMIT 1) AS ajanlat_max,
               i.iroda_ref, i.owner_id,
               (SELECT COUNT(*)::int FROM crm_megtekintesek m JOIN crm_ugyfelek cu ON cu.id = m.ugyfel_id
                 WHERE m.ingatlan_id = i.id AND m.statusz = 'megtortent' AND ${lathato}) AS megtekintve,
               (SELECT to_char(MIN(m.kezdet), 'YYYY-MM-DD"T"HH24:MI') FROM crm_megtekintesek m JOIN crm_ugyfelek cu ON cu.id = m.ugyfel_id
                 WHERE m.ingatlan_id = i.id AND m.statusz = 'tervezett' AND m.kezdet >= (NOW() AT TIME ZONE 'Europe/Bucharest') - INTERVAL '3 hours' AND ${lathato}) AS kov_megtekintes
        FROM ingatlanok i LEFT JOIN iroda_ugynokok ag ON ag.id = i.ugynok_id
        WHERE ${felt.join(" AND ")}
        ORDER BY (i.statusz = 'aktiv') DESC, i.updated_at DESC NULLS LAST, i.id DESC LIMIT 400`, p);
    return r.rows;
}

async function ingatlanReszlet(ctx, ingatlanId) {
    const i = (await db.query(`
        SELECT i.id, i.cim, i.ar, i.nm, i.szobak, i.tipus, i.ugylet, i.varos, i.kerulet, i.statusz, i.eladva, i.kulso_kepek, i.iroda_id, i.ugynok_id,
               i.created_at, i.iroda_mappa, i.iroda_megjegyzes, i.ellenorzott,
               (SELECT k.id FROM ingatlan_kepek k WHERE k.ingatlan_id = i.id ORDER BY k.sorrend, k.id LIMIT 1) AS kep_id, i.iroda_ref,
               ag.nev AS ugynok_nev, ag.telefon AS ugynok_telefon
        FROM ingatlanok i LEFT JOIN iroda_ugynokok ag ON ag.id = i.ugynok_id WHERE i.id = $1`, [Number(ingatlanId) || 0])).rows[0];
    if (!i) throw hibaKod("listing_not_found", 404);
    if (ctx.irodaId !== null && i.iroda_id !== ctx.irodaId) throw hibaKod("not_found", 404);
    if (!ctx.vezeto && ctx.irodaId !== null) {
        const sp = [i.id];
        const ok = await db.query(`SELECT 1 FROM ingatlanok x WHERE x.id = $1 AND ${sajatHirdetesSql(ctx, "x", sp)}`, sp);
        if (!ok.rowCount) throw hibaKod("not_found", 404);
    }
    const p = [i.id];
    const mp = [i.id];
    const mt = terSql(ctx, "m", mp);
    let ml = "TRUE";
    if (!ctx.vezeto) { mp.push(ctx.userId); ml = `(m.felelos_id = $${mp.length} OR u.felelos_id = $${mp.length})`; }
    const [tulaj, vevok, megt, ajanlatok, illik] = await Promise.all([
        db.query(`SELECT k.szerep, k.allapot AS kapcs_allapot, ${UGYFEL_MEZOK} FROM crm_ugyfel_ingatlan k JOIN crm_ugyfelek u ON u.id = k.ugyfel_id LEFT JOIN users us ON us.id = u.felelos_id
            WHERE k.ingatlan_id = $1 AND k.szerep = 'tulajdonos' AND ${terSql(ctx, "u", p)} AND ${lathatoSql(ctx, "u", p)} ORDER BY k.created_at`, p),
        ingatlanVevok(ctx, [i.id]),
        db.query(`${MEGT_SELECT} WHERE m.ingatlan_id = $1 AND ${mt} AND ${ml} ORDER BY m.kezdet DESC LIMIT 100`, mp),
        // Ajánlatok erre az ingatlanra (az iroda CRM-jében; az oldal CRM-jében nincs)
        ctx.irodaId !== null ? db.query(`
            SELECT a.id, a.nev, a.osszeg, a.penznem, a.statusz, a.ellen_osszeg, a.created_at, a.crm_ugyfel_id, a.uzenet, a.finanszirozas, a.hitel_elobiralat
            FROM ajanlatok a WHERE a.ingatlan_id = $1 AND a.iroda_id = $2 ORDER BY a.created_at DESC LIMIT 50`, [i.id, ctx.irodaId]) : { rows: [] },
        illeszkedoVevok(ctx, i.id)
    ]);
    await T.bovit(ctx, tulaj.rows, "elado");
    return {
        ingatlan: i,
        tulaj: tulaj.rows.map(({ kapcs, ...x }) => x),
        vevok, megtekintesek: megt.rows, illik,
        ajanlatok: ajanlatok.rows.map(a => ({ ...a, ingatlan_id: i.id, ingatlan_ar: i.ar, ingatlan_cim: i.cim, osszeg: Number(a.osszeg), ellen_osszeg: a.ellen_osszeg === null ? null : Number(a.ellen_osszeg) }))
    };
}

// ===================== CSAPAT (a vezetőnek) =====================
// Munkatársanként: ügyfelek állapot szerint, nyitott és késő feladatok,
// e heti megtekintések, nyert ügyek az elmúlt 90 napban.

async function csapat(ctx) {
    if (!ctx.vezeto) throw hibaKod("forbidden", 403);
    const t = await tagok(ctx);
    const p = [];
    const ter = terSql(ctx, "u", p);
    const ugy = await db.query(`
        SELECT u.felelos_id, u.allapot, u.szerepek, jsonb_build_object('lepes', u.folyamat->>'lepes') AS folyamat FROM crm_ugyfelek u WHERE ${ter}`, p);
    const fp = [];
    const ft = terSql(ctx, "f", fp);
    const fel = await db.query(`
        SELECT f.felelos_id, COUNT(*)::int AS nyitott,
               COUNT(*) FILTER (WHERE f.hatarido::date < ${T.MOST}::date)::int AS kesik
        FROM crm_feladatok f WHERE ${ft} AND f.kesz IS NULL GROUP BY 1`, fp);
    const mp = [];
    const mt = terSql(ctx, "m", mp);
    const megt = await db.query(`
        SELECT m.felelos_id,
               COUNT(*) FILTER (WHERE m.statusz = 'tervezett' AND m.kezdet >= date_trunc('week', NOW() AT TIME ZONE 'Europe/Bucharest') AND m.kezdet < date_trunc('week', NOW() AT TIME ZONE 'Europe/Bucharest') + INTERVAL '7 days')::int AS heti,
               COUNT(*) FILTER (WHERE m.statusz = 'megtortent' AND m.kezdet >= NOW() - INTERVAL '30 days')::int AS megtortent30
        FROM crm_megtekintesek m WHERE ${mt} GROUP BY 1`, mp);
    const np = [];
    const nt = terSql(ctx, "u", np);
    const nyert = await db.query(`
        SELECT u.felelos_id, COUNT(*)::int AS n FROM crm_ugyfelek u
        WHERE ${nt} AND u.allapot = 'nyert' AND u.updated_at >= NOW() - INTERVAL '90 days' GROUP BY 1`, np);

    const sor = id => {
        const a = allas(ugy.rows.filter(r => (r.felelos_id || null) === id));
        const f = fel.rows.find(r => (r.felelos_id || null) === id) || {};
        const m = megt.rows.find(r => (r.felelos_id || null) === id) || {};
        const n = nyert.rows.find(r => (r.felelos_id || null) === id) || {};
        return { allas: a, vevok: a.vevo_db, eladok: a.elado_db, nyitott_ugyfel: a.vevo_db + a.elado_db, feladat: f.nyitott || 0, kesik: f.kesik || 0, heti_megt: m.heti || 0, megtortent30: m.megtortent30 || 0, nyert90: n.n || 0 };
    };
    return {
        tagok: t.map(x => ({ ...x, ...sor(x.id) })),
        nincs: sor(null)
    };
}

// ===================== EXPORT (CSV) =====================
async function csv(ctx) {
    const { ugyfelek } = await ugyfelLista(ctx, { db: 2000, rend: "nev" });
    const esc = v => {
        let t = v === null || v === undefined ? "" : Array.isArray(v) ? v.join(", ") : String(v);
        // képletként értelmezhető kezdőjel ne fusson le a táblázatkezelőben (a +40… telefonszám marad)
        if (/^[=@]/.test(t) || /^[+-](?![\d\s()/.-]*$)/.test(t)) t = "'" + t;
        return /[",;\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    };
    const nap = d => d ? new Date(d).toISOString().slice(0, 10) : "";
    const fej = ["id", "nev", "telefon", "email", "szerepek", "allapot", "eladas_lepese", "forras", "cimkek", "felelos", "ingatlan", "kovetkezo_lepes", "utolso_kapcsolat", "letrehozva"];
    const sorok = ugyfelek.map(u => [u.id, u.nev, u.telefon, u.email, u.szerepek, u.allapot, T.eladoE(u) ? (u.folyamat && u.folyamat.lepes) || "megkereses" : "", u.forras, u.cimkek, u.felelos_nev,
        ((u.ingatlanai && u.ingatlanai[0]) || (u.kapcs && u.kapcs[0]) || {}).cim, u.kov ? [u.kov.ido && u.kov.ido.replace("T", " "), u.kov.cim].filter(Boolean).join(" ") : "",
        nap(u.utolso_kapcsolat), nap(u.created_at)].map(esc).join(";"));
    return "\uFEFF" + [fej.join(";"), ...sorok].join("\n");
}

module.exports = {
    ALLAPOTOK, NYITOTT, SZEREPEK, FORRASOK, TEV_TIPUSOK, KAPCS_ALLAPOT,
    folyamatMent, FOLYAMAT_LEPESEK, MEGT_TIPUSOK,
    kontextus, tagok, ma, szamok, bekuldottIratok, ugyfelJog,
    ugyfelLista, ugyfel, ugyfelMent, ugyfelValt, ugyfelTorol, hasonlo,
    tevekenyseg, tevekenysegTorol, rogzit, ingatlanKapcsol, ingatlanLevesz, ingatlanKeres,
    feladatLista, feladatMent, feladatKesz, feladatHalaszt, feladatTorol,
    beerkezo, beerkezoFelvesz, beerkezoElvet, csv,
    megtLista, megtMent, megtEredmeny, megtTorol, ingatlanLista, ingatlanReszlet, csapat
};
