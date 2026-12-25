// ============================================================
//  Illeszkedés: melyik hirdetés felel meg egy mentett keresésnek
//  vagy egy vevő keresési igényének
//
//  A mentett keresés szűrői ugyanazok, mint a kereső oldalon
//  (public/js/listings/filterManager.js – read()).
// ============================================================

const db = require("../db/database");
const { megyeKulcs, varosai } = require("../lib/megye");

const szam = v => (v === null || v === undefined || v === "" || isNaN(Number(v))) ? null : Number(v);

// Ugyanúgy, mint a böngészőben (public/js/core/utils.js)
function emeletSzam(e) {
    const n = parseInt(String(e || "").split("/")[0], 10);
    return isNaN(n) ? null : n;
}

// Egységes állapot-kulcs (services/allapotok.js – ugyanaz, mint a weboldalon)
function normAllapot(a) {
    return require("./allapotok").norm(a);
}

// A kerület-szűrő: több kerület egyszerre (keruletek), vagy a régi mentett
// keresésekben egy kerület (kerulet)
function keruletLista(f) {
    if (Array.isArray(f.keruletek) && f.keruletek.length) return f.keruletek.filter(Boolean);
    return f.kerulet ? [f.kerulet] : [];
}

function keruletIllik(i, f) {
    const l = keruletLista(f);
    return !l.length || l.includes(i.kerulet || "");
}

// A település-szűrő: "_varos" = a városban (nincs település), különben a falu neve
function telepulesLista(f) {
    if (Array.isArray(f.telepulesek) && f.telepulesek.length) return f.telepulesek.filter(Boolean);
    return f.telepules ? [f.telepules] : [];
}

function telepulesIllik(i, f) {
    const l = telepulesLista(f);
    if (!l.length) return true;
    return i.telepules ? l.includes(i.telepules) : l.includes("_varos");
}

// Mentett keresés szűrői -> illik-e a hirdetés
function keresesIllik(i, f) {

    if (!f) return false;

    // Egész megye ("megye:Covasna"): a megye városait már az aktivHirdetesek() kiválogatta;
    // azon belül a kiválasztott városok (ha van ilyen szűrő)
    if (f.varos && !megyeKulcs(f.varos) && i.varos !== f.varos) return false;
    if (Array.isArray(f.varosok) && f.varosok.length && !f.varosok.includes(i.varos)) return false;
    if ((i.tipus || "lakas") !== (f.tipus || "lakas")) return false;
    if ((i.ugylet || "elado") !== (f.ugylet || "elado")) return false;

    // Legfeljebb ennyi km a várostól; aminek nem tudjuk a távolságát, az kimarad (mint a keresőben)
    if (szam(f.maxTav) !== null && !(i.tav !== null && i.tav !== undefined && i.tav <= szam(f.maxTav))) return false;

    const rng = (v, min, max) => {
        if (szam(min) !== null && !(v >= szam(min))) return false;
        if (szam(max) !== null && !(v <= szam(max))) return false;
        return true;
    };

    // Ha árra vagy méretre szűr, az ár / méret nélküli hirdetés nem felel meg (NaN: egyik határnak sem)
    if (!rng(i.ar > 0 ? i.ar : NaN, f.minAr, f.maxAr)) return false;
    if (!rng(i.nm > 0 ? i.nm : NaN, f.minNm, f.maxNm)) return false;
    if (!rng(i.szobak || 0, f.minSzoba, f.maxSzoba)) return false;

    if (szam(f.minEmelet) !== null || szam(f.maxEmelet) !== null) {
        const e = emeletSzam(i.emelet);
        if (e === null || !rng(e, f.minEmelet, f.maxEmelet)) return false;
    }

    if (f.jelleg && i.telek_jelleg !== f.jelleg) return false;
    if (f.allapot && normAllapot(i.allapot) !== f.allapot) return false;

    if (!keruletIllik(i, f)) return false;
    if (!telepulesIllik(i, f)) return false;

    if (f.hely) {
        const h = i.hely_pontossag || (i.x && i.y ? "pontos" : "nincs");
        if (h !== f.hely && !(f.hely === "pontos" && h === "utca")) return false;
    }

    if (f.onlyPhotos && !(i.kep_db > 0 || (Array.isArray(i.kulso_kepek) && i.kulso_kepek.length))) return false;

    return true;

}

// Vevői igény -> illik-e a hirdetés
function igenyIllik(i, g) {

    if (g.varos && i.varos !== g.varos) return false;
    if ((i.tipus || "lakas") !== (g.tipus || "lakas")) return false;
    if ((i.ugylet || "elado") !== (g.ugylet || "elado")) return false;

    const ker = Array.isArray(g.keruletek) ? g.keruletek.filter(Boolean) : [];
    if (ker.length && !ker.includes(i.kerulet || "")) return false;

    if (g.telepules === "_varos" && i.telepules) return false;
    if (g.telepules && g.telepules !== "_varos" && (i.telepules || "") !== g.telepules) return false;

    // Az ár 10%-kal lehet a határ fölött (az eladók alkudnak)
    if (szam(g.max_ar) !== null && !(i.ar > 0 && i.ar <= g.max_ar * 1.1)) return false;
    if (szam(g.min_ar) !== null && !(i.ar >= g.min_ar)) return false;
    if (szam(g.min_nm) !== null && !(i.nm >= g.min_nm)) return false;
    if (szam(g.max_nm) !== null && !(i.nm <= g.max_nm)) return false;
    if (szam(g.min_szoba) !== null && !((i.szobak || 0) >= g.min_szoba)) return false;
    if (szam(g.max_szoba) !== null && !((i.szobak || 0) <= g.max_szoba)) return false;

    return true;

}

const MEZOK = `i.id, i.varos, i.tipus, i.ugylet, i.ar, i.nm, i.szobak, i.emelet, i.allapot, i.kerulet, i.forras_tipus,
               i.telepules, i.telek_jelleg, i.kulso_kepek, i.cim, i.created_at, i.link, i.hely_pontossag, i.x, i.y,
               (SELECT COUNT(*) FROM ingatlan_kepek k WHERE k.ingatlan_id = i.id)::int AS kep_db,
               (SELECT k.id FROM ingatlan_kepek k WHERE k.ingatlan_id = i.id ORDER BY k.sorrend, k.id LIMIT 1) AS kep_id`;

// ---------- távolság a várostól ----------
//  Ugyanúgy, mint a böngészőben (public/js/listings/cityManager.js – tavOf): magában a városban 0,
//  egy falunál a falu hirdetéseinek közepe, különben a hirdetés pontja

function km(x1, y1, x2, y2) {
    const r = Math.PI / 180;
    const a = Math.sin((y2 - y1) * r / 2) ** 2 + Math.cos(y1 * r) * Math.cos(y2 * r) * Math.sin((x2 - x1) * r / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function tavolsagok(lista) {
    if (!lista.length) return lista;
    const nevek = [...new Set(lista.map(i => i.varos))];
    const v = new Map((await db.query("SELECT nev, x, y, anyavaros FROM varosok")).rows.map(x => [x.nev, x]));
    const falvak = await db.query(`
        SELECT varos, telepules, PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY x) AS x, PERCENTILE_DISC(0.5) WITHIN GROUP (ORDER BY y) AS y
        FROM ingatlanok
        WHERE statusz = 'aktiv' AND varos = ANY($1::text[]) AND telepules IS NOT NULL AND x IS NOT NULL AND y IS NOT NULL
          AND COALESCE(hely_pontossag, 'pontos') <> 'nincs'
        GROUP BY 1, 2`, [nevek]);
    const falu = new Map(falvak.rows.map(f => [f.varos + "|" + f.telepules, f]));
    lista.forEach(i => {
        const sajat = v.get(i.varos);
        const anya = sajat && sajat.anyavaros ? v.get(sajat.anyavaros) || sajat : sajat;
        const kozep = anya && anya.x && anya.y ? [Number(anya.x), Number(anya.y)] : null;
        i.tav = null;
        if (!i.telepules && !(sajat && sajat.anyavaros)) { i.tav = 0; return; }
        if (!kozep) return;
        const f = i.telepules ? falu.get(i.varos + "|" + i.telepules) : null;
        if (f) i.tav = km(kozep[0], kozep[1], Number(f.x), Number(f.y));
        else if (i.x && i.y && i.hely_pontossag !== "nincs") i.tav = km(kozep[0], kozep[1], Number(i.x), Number(i.y));
    });
    return lista;
}

// Aktív hirdetések egy városban vagy egy egész megyében ("megye:Covasna"), opcionálisan egy időpont
// után felvettek. opts.tav: a várostól mért távolság is kell (i.tav)
async function aktivHirdetesek(varos, tipus, ugylet, utana, opts = {}) {

    const felt = ["i.statusz = 'aktiv'"];
    const p = [];

    const megye = megyeKulcs(varos);
    if (megye) { p.push(await varosai(megye)); felt.push(`i.varos = ANY($${p.length}::text[])`); }
    else if (varos) { p.push(varos); felt.push(`i.varos = $${p.length}`); }
    if (tipus) { p.push(tipus); felt.push(`COALESCE(i.tipus, 'lakas') = $${p.length}`); }
    if (ugylet) { p.push(ugylet); felt.push(`COALESCE(i.ugylet, 'elado') = $${p.length}`); }
    // Új = azóta vették fel, vagy azóta lett nyilvános (előnézetből / jóváhagyásból – pl. az „Eladjuk
    // helyetted” ingatlanja, amit napokkal korábban kezdtünk előkészíteni)
    if (utana) {
        p.push(utana);
        felt.push(`(i.created_at > $${p.length} OR i.id IN (SELECT v.ingatlan_id FROM hirdetes_valtozasok v
            WHERE v.created_at > $${p.length} AND v.mezo = 'statusz' AND v.regi IN ('fuggo', 'elonezet') AND v.uj = 'aktiv'))`);
    }

    const r = await db.query(`SELECT ${MEZOK} FROM ingatlanok i WHERE ${felt.join(" AND ")} ORDER BY i.created_at DESC`, p);

    return opts.tav ? tavolsagok(r.rows) : r.rows;

}

module.exports = { keresesIllik, igenyIllik, aktivHirdetesek, emeletSzam, normAllapot, keruletIllik, telepulesIllik, keruletLista, telepulesLista };
