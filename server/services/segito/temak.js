// ============================================================
//  A segítő tudása: a témák betöltése és összerakása
//
//  Egy téma (temak/*.js):
//    id        a neve; a "?"-lel kezdődő visszakérdez (valaszok: miből választhat)
//    cim       [hu, ro, en]  ez áll a felkínált gombokon
//    minta     fogalmak, | jellel elválasztva (fogalmak.js) – minden nyelven érvényes
//    pelda     { hu, ro, en }  mondatok, ahogy kérdezni szokták, | jellel elválasztva
//    egesz     { hu, ro, en }  minta az egész mondatra (köszönés és hasonlók)
//    v         [hu, ro, en]  a válasz; lehet függvény is: c => szöveg
//                (c: belepve, google, mail, meghivo, zartReg, ertekesites, iroda, admin)
//    tobb      ha rögtön újra ugyanezt kérdezi: részletesebb válasz
//    gond      hibakeresés: ha újra kérdezi, megkérjük, hogy írjon nekünk
//    gomb      [[felirat, hova, feltétel]]  feltétel: vendeg | belepve | iroda | nemIroda
//    rokon     kapcsolódó témák (a válasz alatt felkínáljuk)
//    sajat     a sajat.js függvénye: a felhasználó saját adata vagy élő adat
//    kapcsolat a végére odaírjuk az elérhetőségünket
//    lap       ha épp egy hirdetés van nyitva, arról válaszol (hirdetes.js)
//    ertekesites / admin   csak ha be van kapcsolva / csak adminnak
//
//  A szövegben {kulcs} a felület felirata (i18n), {#profil} egy menüútvonal (UT).
//  Új kérdés megtanítása: egy mondat a mondatok/hu.js (ro.js, en.js) megfelelő sorába, utána
//  npm run segito-tanit   és ellenőrzés:   npm run segito-teszt
// ============================================================

const { feliratok } = require("../../lib/feliratok");
const ny = require("./nyelv");
const tanul = require("./tanul");

const NYELVEK = ny.NYELVEK;

const TEMAK = [
    ...require("./temak/fiok"),
    ...require("./temak/csomag"),
    ...require("./temak/hirdetes"),
    ...require("./temak/kereses"),
    ...require("./temak/kapcsolat"),
    ...require("./temak/piac"),
    ...require("./temak/iroda"),
    ...require("./temak/egyeb"),
    ...require("./temak/visszakerdez"),
    ...require("./temak/admin")
];

// Menüútvonalak a szövegekhez
const UT = {
    csomag: ["menuFiok", "acGrp_settings", "accTabBilling"],
    profil: ["menuFiok", "acGrp_settings", "acNav_profil"],
    ertesites: ["menuFiok", "acGrp_settings", "acNav_ertesitesBeall"],
    hirdetesek: ["menuFiok", "accTabListings"],
    ugyek: ["menuFiok", "acNav_ugyek"]
};

const lista = s => String(s || "").split("|").map(x => x.trim()).filter(Boolean);

// ---------- feliratok ----------

let FEL = null;

function felirat(kulcs, nyelv) {
    if (!FEL) {
        const kell = new Set([...Object.values(UT).flat(), ...require("./hirdetes").FELIRATOK]);
        const gyujt = x => {
            if (typeof x === "function") [...x.toString().matchAll(/\{([a-zA-Z][A-Za-z0-9_]+)\}/g)].forEach(m => kell.add(m[1]));
            else if (typeof x === "string") [...x.matchAll(/\{([a-zA-Z][A-Za-z0-9_]+)\}/g)].forEach(m => kell.add(m[1]));
            else if (Array.isArray(x)) x.forEach(gyujt);
        };
        TEMAK.forEach(t => [t.cim, t.v, t.tobb, t.gomb].forEach(gyujt));
        FEL = feliratok([...kell]);
    }
    return FEL[nyelv][kulcs];
}

// A felirat elé a hozzá illő névelő kerül: „a **Mentés**”, de „az **Előzmények törlése**”
const nevelo = s => s.replace(/(^|[\s(])([aA])z? (\*\*|„)(?=([\p{L}]))/gu, (m, el, a, jel, betu) => `${el}${a}${/[aáeéiíoóöőuúüű]/i.test(betu) ? "z" : ""} ${jel}`);

function kitolt(szoveg, nyelv) {
    const kesz = behelyettesit(szoveg, nyelv);
    return nyelv === "hu" ? nevelo(kesz) : kesz;
}

function behelyettesit(szoveg, nyelv) {
    return String(szoveg)
        .replace(/\{#(\w+)\}/g, (m, k) => (UT[k] ? UT[k].map(x => felirat(x, nyelv)).join(" → ") : m))
        .replace(/\{([a-zA-Z][A-Za-z0-9_]+)\}/g, (m, k) => { const f = felirat(k, nyelv); return f === undefined ? m : f.replace(/<[^>]+>/g, ""); });
}

// ---------- a minták előkészítése ----------

let KESZ = null;

function kesz() {
    if (KESZ) return KESZ;

    // Előbb megtanuljuk a felület és a Súgó szavait, hogy azokat ne „javítsuk ki”
    try { require("./sugo").szavak((nyelv, szoveg) => ny.tanit(nyelv, szoveg)); } catch (e) { console.error("Segítő, Súgó:", e.message); }

    const idk = new Map(TEMAK.map(t => [t.id, t]));
    const mintak = { hu: [], ro: [], en: [] };

    // Ami egy visszakérdezés mintájával azonos („csomag”), az példamondatból sem válasz:
    // a „nem kell már a csomag” ettől még nem jelenti, hogy a „csomag” szó a lemondást kérné
    const jel = e => [...e.f.keys()].filter(k => ny.FAJTA[k] !== "k").sort().join(" ");
    const felkesz = new Set(TEMAK.filter(t => t.kerdez).flatMap(t => lista(t.minta).map(m => jel(ny.mintabol(m)))));
    const kihagyott = [];
    TEMAK.forEach(t => {
        const kozos = lista(t.minta).map(m => ny.mintabol(m));
        NYELVEK.forEach(n => {
            kozos.forEach(e => mintak[n].push({ t, e, minta: true }));
            lista(t.pelda && t.pelda[n]).forEach(p => {
                const e = ny.elemez(p, n), j = jel(e);
                if (!t.kerdez && (!j || felkesz.has(j))) { kihagyott.push({ id: t.id, nyelv: n, p, j }); return; }
                mintak[n].push({ t, e, p });
            });
        });
    });

    // Ritkaság: amiről csak egy-két téma szól, az többet elárul
    const suly = {};
    NYELVEK.forEach(n => {
        const hany = new Map(), db = TEMAK.length;
        const tema = new Map();
        mintak[n].forEach(({ t, e }) => e.f.forEach((v, k) => { if (!tema.has(k)) tema.set(k, new Set()); tema.get(k).add(t.id); }));
        tema.forEach((s, k) => hany.set(k, Math.log(1 + db / s.size) / Math.log(1 + db)));
        suly[n] = hany;
    });

    KESZ = { idk, mintak, suly, kihagyott, jel };
    return KESZ;
}

const tema = id => kesz().idk.get(id);

// Mely témák jöhetnek szóba ennek a felhasználónak
const latszik = (t, c) => (!t.admin || c.admin) && (!t.ertekesites || c.ertekesites);

// Mennyire hasonlít a kérdés a témák mintáira: Map(id -> 0..1)
function hasonlok(e, nyelv, c) {
    const { mintak, suly } = kesz();
    const ki = new Map();
    mintak[nyelv].forEach(m => {
        if (!latszik(m.t, c)) return;
        const s = ny.hasonlo(e, m.e, suly[nyelv]);
        if (s > (ki.get(m.t.id) || 0)) ki.set(m.t.id, s);
    });
    return ki;
}

// A kérdéshez illő témák, csökkenő sorrendben: [{ t, p, s }]
//   p  mennyire valószínű (tanul.js); az admin témáinál, amelyeket nem tanul, a hasonlóság
//   s  mennyire hasonlít egy leírt mintára
// A "*mas" (nem az oldalról szól) t nélkül szerepel.
function rangsor(e, nyelv, c) {
    const h = hasonlok(e, nyelv, c), J = tanul.joslat(e, nyelv), { idk } = kesz();
    const ki = [];
    if (!J.size) h.forEach((s, id) => ki.push({ t: idk.get(id), p: s, s }));
    else {
        J.forEach((p, id) => {
            const t = idk.get(id), s = h.get(id) || 0;
            if (id === "*mas") ki.push({ t: null, p, s: 0 });
            else if (t && latszik(t, c)) ki.push({ t, p, s });
        });
        h.forEach((s, id) => { if (!J.has(id) && s >= 0.5) ki.push({ t: idk.get(id), p: idk.get(id).admin ? Math.max(0, (s - 0.7) * 2) : 0, s }); });
    }
    return ki.sort((a, b) => b.p - a.p);
}

module.exports = { TEMAK, tema, latszik, rangsor, hasonlok, kitolt, felirat, kesz, lista, UT };
