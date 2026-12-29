// ============================================================
//  A segítő keresője: „2 szobás lakás 80 ezerig a Csíki negyedben”
//
//  A mondatból feltételek lesznek (feltetelek), a választ a saját adatbázisból
//  adjuk: hirdetések (keresValasz), piaci árak (piacValasz), becslés (becslesValasz).
//  Ugyanazokat a szűrőket használja, mint az Ingatlanok oldal, ezért a „Megnyitom a
//  keresőben” gomb pontosan ugyanazt a listát mutatja.
// ============================================================

const db = require("../../db/database");
const megyek = require("../../lib/megye");
const { _belso: adatok } = require("../chatbot");
const { sima, szavakra, tav, SZOTAR } = require("./nyelv");
const Telepulesek = require("../../../public/js/core/telepulesek");

const tolt = (s, p = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in p ? p[k] : m));

// ---------- szövegek ----------

const TX = {
    hu: {
        gombMind: "Megnyitom a keresőben", gombIngatlanok: "Ingatlanok", gombIgeny: "Keresési igény feladása", gombStat: "Statisztikák", gombErtek: "Értékbecslő", gombBelep: "Belépés",
        gombMent: "Értesítést kérek az újakról",
        talalat: "**{n} találat**:", talalat1: "**1 találat**:", legolcsobb: "A legolcsóbb **{v} €**.", legdragabb: "A legdrágább **{v} €**.", tol: "Az árak {a} €-tól {b} €-ig.",
        nincsVaros: "{v}: itt most nincs hirdetésünk. Válassz másik várost az Ingatlanok oldalon.",
        melyikVaros: "Melyik városban? Írd hozzá a nevét, például: {pl} Sepsiszentgyörgyön.",
        nincs: "Ilyen most nincs: {mi} ({hely}).", deVan: "{mit} viszont **{n}** van:",
        nincsTipp: "Mentsd el a keresést, és szólunk, ha jön ilyen, vagy adj fel egy keresési igényt, és az eladók megtalálnak.",
        engedKerulet: "Az egész városban", engedAr: "{v} €-ig", engedNm: "Más alapterülettel", engedSzoba: "Más szobaszámmal", engedArMind: "Más áron", engedAllapot: "Más állapotban", engedEmelet: "Más emeleten",
        kivansag: "Erre nem tudok szűrni: {k}. Nézd meg a leírásokban és a képeken, vagy kérdezd meg a hirdetőt.",
        varosVan: "**{v}**: most **{n} aktív hirdetés** van. A keresőben a városválasztóban válaszd ki.",
        nincsAdat: "{v}: ehhez most nincs elég hirdetésünk.",
        piac: "**{hely}**, {mi}: átlagosan **{a} €/m²**, a medián {m} €/m². Egy tipikus ár {ar} €. ({n} hirdetés alapján)",
        piacEgy: "**{hely}**, {mi}: jellemzően **{ar} €** körül ({a}-{b} € között), átlagosan {m} €/m². ({n} hirdetés alapján)",
        legolcsobbReszek: "A legolcsóbb részek:", legdragabbReszek: "A legdrágább részek:", kertAr: "Ezek hirdetési árak, a tényleges vételár általában valamivel alacsonyabb.",
        osszevet: "Átlagos ár, {mi}:", osszevetEgy: "{a} a drágább, nagyjából {p}%-kal.",
        becsMehet: "Ehhez kell a város, a típus és az alapterület. Írd le így: mennyit ér egy 60 m²-es lakás Sepsiszentgyörgyön? Vagy töltsd ki az Értékbecslőt, ott az állapotot és az emeletet is megadhatod.",
        becsBelep: "A becsléshez be kell lépned (ingyenes). Utána itt is megmondom, vagy az Értékbecslőben részletesen is megnézheted.",
        becsNincs: "Ehhez most nincs elég hasonló hirdetésünk. Az Értékbecslőben több adattal is megpróbálhatod.",
        becs: "Nagyjából **{ar} €**, jellemzően {a} és {b} € között ({n} hasonló hirdetés alapján). Ez tájékoztató becslés, nem hivatalos értékbecslés. Az Értékbecslőben az állapotot és az emeletet is megadhatod.",
        kod: "Ez az **IP-{n}** kódú hirdetés:", kodNincs: "IP-{n}: ilyen kódú aktív hirdetés nincs. Lehet, hogy elkelt vagy levették, vagy elírtad a kódot.", kodMegnyit: "IP-{n} megnyitása",
        tipus: { lakas: "lakás", haz: "ház", telek: "telek", kereskedelmi: "üzlethelyiség", iroda: "iroda" }, ugylet: { elado: "eladó", kiado: "kiadó" },
        szoba: "szoba", szoba1: "szoba", legfeljebb: "legfeljebb {v}", legalabb: "legalább {v}", foldszint: "földszint", emelet: "{n}. emelet", emeletFel: "legalább {n}. emelet", nemFoldszint: "nem földszint", kepes: "fényképes"
    },
    ro: {
        gombMind: "Deschide în căutare", gombIngatlanok: "Proprietăți", gombIgeny: "Publică o cerere", gombStat: "Statistici", gombErtek: "Evaluare", gombBelep: "Autentificare",
        gombMent: "Vreau notificări despre cele noi",
        talalat: "**{n} rezultate**:", talalat1: "**1 rezultat**:", legolcsobb: "Cel mai ieftin: **{v} €**.", legdragabb: "Cel mai scump: **{v} €**.", tol: "Prețuri între {a} € și {b} €.",
        nincsVaros: "{v}: aici nu avem anunțuri acum. Alege alt oraș pe pagina Proprietăți.",
        melyikVaros: "În ce oraș? Scrie și numele lui, de exemplu: {pl} în Sfântu Gheorghe.",
        nincs: "Acum nu există: {mi} ({hely}).", deVan: "{mit} avem însă **{n}**:",
        nincsTipp: "Salvează căutarea și te anunțăm când apare ceva potrivit, sau publică o cerere și te găsesc vânzătorii.",
        engedKerulet: "În tot orașul", engedAr: "Până la {v} €", engedNm: "Cu altă suprafață", engedSzoba: "Cu alt număr de camere", engedArMind: "La alt preț", engedAllapot: "În altă stare", engedEmelet: "La alt etaj",
        kivansag: "După asta nu pot filtra: {k}. Verifică în descrieri și în poze sau întreabă vânzătorul.",
        varosVan: "**{v}**: acum sunt **{n} anunțuri active**. Alege orașul în căutare.",
        nincsAdat: "{v}: nu avem destule anunțuri pentru asta acum.",
        piac: "**{hely}**, {mi}: în medie **{a} €/m²**, mediana {m} €/m². Un preț tipic este {ar} €. (din {n} anunțuri)",
        piacEgy: "**{hely}**, {mi}: de obicei în jur de **{ar} €** (între {a} și {b} €), în medie {m} €/m². (din {n} anunțuri)",
        legolcsobbReszek: "Cele mai ieftine zone:", legdragabbReszek: "Cele mai scumpe zone:", kertAr: "Acestea sunt prețuri din anunțuri; prețul real de vânzare este de obicei puțin mai mic.",
        osszevet: "Preț mediu, {mi}:", osszevetEgy: "{a} este mai scump, cu aproximativ {p}%.",
        becsMehet: "Am nevoie de oraș, tip și suprafață. Scrie așa: cât valorează un apartament de 60 m² în Sfântu Gheorghe? Sau completează pagina Evaluare, unde poți indica și starea și etajul.",
        becsBelep: "Pentru evaluare trebuie să te autentifici (gratuit). Apoi îți spun și aici, sau vezi detaliile pe pagina Evaluare.",
        becsNincs: "Nu avem acum destule anunțuri asemănătoare. Pe pagina Evaluare poți încerca și cu mai multe date.",
        becs: "Aproximativ **{ar} €**, de obicei între {a} și {b} € (din {n} anunțuri asemănătoare). Este o estimare informativă, nu o evaluare oficială. Pe pagina Evaluare poți indica și starea și etajul.",
        kod: "Acesta este anunțul cu codul **IP-{n}**:", kodNincs: "IP-{n}: nu există un anunț activ cu acest cod. Poate s-a vândut, a fost retras sau codul e greșit.", kodMegnyit: "Deschide IP-{n}",
        tipus: { lakas: "apartament", haz: "casă", telek: "teren", kereskedelmi: "spațiu comercial", iroda: "birou" }, ugylet: { elado: "de vânzare", kiado: "de închiriat" },
        szoba: "camere", szoba1: "cameră", legfeljebb: "cel mult {v}", legalabb: "cel puțin {v}", foldszint: "parter", emelet: "etajul {n}", emeletFel: "cel puțin etajul {n}", nemFoldszint: "nu la parter", kepes: "cu poze"
    },
    en: {
        gombMind: "Open in search", gombIngatlanok: "Properties", gombIgeny: "Post a wanted ad", gombStat: "Statistics", gombErtek: "Valuation", gombBelep: "Sign in",
        gombMent: "Alert me about new ones",
        talalat: "**{n} results**:", talalat1: "**1 result**:", legolcsobb: "The cheapest is **{v} €**.", legdragabb: "The most expensive is **{v} €**.", tol: "Prices range from {a} € to {b} €.",
        nincsVaros: "{v}: we have no listings here right now. Choose another city on the Properties page.",
        melyikVaros: "In which city? Add its name, for example: {pl} in Sfântu Gheorghe.",
        nincs: "Nothing like this right now: {mi} ({hely}).", deVan: "{mit} there are **{n}**:",
        nincsTipp: "Save the search and we will let you know when one comes up, or post a wanted ad and sellers will find you.",
        engedKerulet: "In the whole city", engedAr: "Up to {v} €", engedNm: "With a different size", engedSzoba: "With a different number of rooms", engedArMind: "At a different price", engedAllapot: "In a different condition", engedEmelet: "On another floor",
        kivansag: "I cannot filter by this: {k}. Check the descriptions and photos, or ask the advertiser.",
        varosVan: "**{v}**: there are **{n} active listings** right now. Pick the city in the search.",
        nincsAdat: "{v}: we do not have enough listings for this right now.",
        piac: "**{hely}**, {mi}: **{a} €/m²** on average, median {m} €/m². A typical price is {ar} €. (from {n} listings)",
        piacEgy: "**{hely}**, {mi}: typically around **{ar} €** (between {a} and {b} €), {m} €/m² on average. (from {n} listings)",
        legolcsobbReszek: "The cheapest areas:", legdragabbReszek: "The most expensive areas:", kertAr: "These are asking prices; the actual sale price is usually a little lower.",
        osszevet: "Average price, {mi}:", osszevetEgy: "{a} is more expensive, by about {p}%.",
        becsMehet: "I need the city, the type and the size. Write it like this: what is a 60 m² flat worth in Sfântu Gheorghe? Or fill in the Valuation page, where you can also set the condition and the floor.",
        becsBelep: "You need to sign in for a valuation (it is free). After that I can tell you here, or see the details on the Valuation page.",
        becsNincs: "We do not have enough similar listings right now. You can try with more details on the Valuation page.",
        becs: "Roughly **{ar} €**, typically between {a} and {b} € (from {n} similar listings). This is an informative estimate, not an official valuation. On the Valuation page you can also set the condition and the floor.",
        kod: "This is listing **IP-{n}**:", kodNincs: "IP-{n}: there is no active listing with this code. It may have been sold or taken down, or the code is mistyped.", kodMegnyit: "Open IP-{n}",
        tipus: { lakas: "flat", haz: "house", telek: "plot", kereskedelmi: "commercial space", iroda: "office" }, ugylet: { elado: "for sale", kiado: "for rent" },
        szoba: "rooms", szoba1: "room", legfeljebb: "up to {v}", legalabb: "at least {v}", foldszint: "ground floor", emelet: "floor {n}", emeletFel: "at least floor {n}", nemFoldszint: "not ground floor", kepes: "with photos"
    }
};

// ---------- helyek a szövegben ----------

const BECENEV = {
    Sepsiszentgyorgy: ["szentgyorgy", "sepsi", "sfantu gheorghe", "sf gheorghe"], Kezdivasarhely: ["kezdi", "targu secuiesc"],
    Csikszereda: ["csikszereda", "szereda", "miercurea ciuc"], Marosvasarhely: ["vasarhely", "targu mures", "tg mures"],
    Szekelyudvarhely: ["udvarhely", "odorheiu secuiesc", "odorhei"], Gyergyoszentmiklos: ["gyergyo", "gheorgheni"],
    Brasso: ["brasov"], Kolozsvar: ["cluj", "cluj napoca"], Kovaszna: ["covasna"], Barot: ["baraolt"],
    Nagyvarad: ["oradea"], Temesvar: ["timisoara"], Nagyszeben: ["sibiu", "szeben"], Bukarest: ["bucuresti", "bucharest"]
};
const VAROS_HU = {
    Sepsiszentgyorgy: "Sepsiszentgyörgy", Kezdivasarhely: "Kézdivásárhely", Marosvasarhely: "Marosvásárhely", Szekelyudvarhely: "Székelyudvarhely",
    Gyergyoszentmiklos: "Gyergyószentmiklós", Brasso: "Brassó", Kolozsvar: "Kolozsvár", Kovaszna: "Kovászna", Barot: "Barót", Nagyvarad: "Nagyvárad", Temesvar: "Temesvár"
};
// hasonlít egy városnévre, de mást jelent
const NEM_HELY = /^(szerda\w*|kezdi|kezdek|kezdem|kezdeni|kezdj\w*|kezdhet\w*|vasarol\w*|vasarla\w*|marad\w*|adatok)$/;

// Benne van-e a név a szövegben (a végén rag lehet: „brassoban”, „kozpontba”)
function benne(t, nev, elgepeles) {
    const n = szavakra(nev).join(" ");
    if (n.length < 3) return false;
    const m = t.match(new RegExp(`(?:^| )(${n}${n.length >= 4 ? "[a-z]{0,5}" : ""})(?: |$)`));
    if (m && !NEM_HELY.test(m[1])) return true;
    if (!elgepeles || n.length < 6 || n.includes(" ")) return false;
    return t.split(" ").some(w => w.length >= 6 && !NEM_HELY.test(w) && !SZOTAR.hu.ismert.has(w) && !SZOTAR.ro.ismert.has(w) && !SZOTAR.en.ismert.has(w)
        && Math.min(tav(w, n), tav(w.slice(0, n.length), n)) <= (n.length >= 9 ? 2 : 1));
}

let helyCache = null;
async function helyek() {
    if (helyCache && Date.now() - helyCache.ido < 5 * 60000) return helyCache;
    try {
        const v = (await db.query("SELECT nev, nev_ro, megye, anyavaros FROM varosok")).rows;
        const k = (await db.query("SELECT varos, nev, nev_ro, aliasok FROM keruletek")).rows;
        helyCache = { ido: Date.now(), v, k };
    } catch (e) {
        // adatbázis nélkül a kérdésekre még tud válaszolni
        console.error("Segítő, helyek:", e.message);
        return helyCache || { v: [], k: [] };
    }
    return helyCache;
}

const kulcs = s => szavakra(s).join("");
const nevek = x => [x.nev, x.nev_ro, ...(Object.entries(BECENEV).find(([k]) => k.toLowerCase() === kulcs(x.nev)) || [0, []])[1]].filter(Boolean);

// „ház Árkoson”, „teren in Ozun”: egy környező falu (telepulesek.js). Ami köznév vagy
// keresztnév is („frumoasa”, „Zoltán”), az csak „in …” után számít.
const KETES_FALU = new Set(["frumoasa", "fotos", "bita", "zalan", "zoltan", "olteni", "cristian", "catalina", "reci", "bod", "racu"]);
const faluKeres = t => Telepulesek.LISTA.find(x => [x.hu, x.ro].some(n => {
    if (!n) return false;
    const s = szavakra(n).join(" ");
    return KETES_FALU.has(s) ? new RegExp(`(^| )(in|la|din) ${s}( |$)`).test(t) : benne(t, n);
})) || null;

// -> { varosok: ["Brasso", "megye:Covasna"], falu: { ro, hu, regio }, ismeretlen }
async function helyKeres(szoveg) {
    let t = szavakra(szoveg).join(" ");
    const { v } = await helyek();
    const ki = { varosok: [], falu: null, ismeretlen: null };

    if (/\b(megy|judet|county)/.test(t)) {
        const m = [...new Set(v.map(x => x.megye).filter(Boolean))].find(x => benne(t, x) || benne(t, megyek.magyarNev(x) || x));
        if (m) { ki.varosok = ["megye:" + m]; return ki; }
    }
    // hosszabb név előbb: „Sepsiszentgyörgy”, ne „Szentgyörgy”
    const sorban = v.filter(x => !x.anyavaros).sort((a, b) => b.nev.length - a.nev.length);
    [false, true].forEach(elg => {
        if (elg && ki.varosok.length) return;
        sorban.forEach(x => {
            const n = nevek(x).sort((a, b) => b.length - a.length).find(y => benne(t, y, elg));
            if (!n) return;
            ki.varosok.push(x.nev);
            t = t.replace(new RegExp(`(^| )${szavakra(n).join(" ")}[a-z]{0,5}(?= |$)`), "$1");
        });
    });
    if (ki.varosok.length) return ki;
    ki.falu = faluKeres(t);
    if (ki.falu) return ki;
    // ismert város, de nálunk nincs
    const mas = Object.entries(BECENEV).find(([k, l]) => !v.some(x => kulcs(x.nev) === k.toLowerCase()) && [k, ...l].some(n => benne(t, n)));
    if (mas) ki.ismeretlen = VAROS_HU[mas[0]] || mas[0];
    return ki;
}

async function keruletKeres(szoveg, varos) {
    let t = szavakra(szoveg).join(" ");
    const { k } = await helyek();
    const talalt = k.filter(x => x.varos === varos).map(x => ({ x, n: [x.nev, x.nev_ro, ...String(x.aliasok || "").split(",")].filter(n => n && benne(t, n)).sort((a, b) => b.length - a.length)[0] }))
        .filter(r => r.n).sort((a, b) => b.n.length - a.n.length);
    const ki = [];
    talalt.forEach(r => { if (benne(t, r.n) && ki.length < 5) { ki.push(r.x); t = t.replace(szavakra(r.n).join(" "), "#"); } });
    return ki;
}

const faluNev = (x, ny) => (ny === "hu" ? x.hu || x.ro : x.ro);
// A falu hirdetései a keresőben: a „… és környéke” város, ha van ilyen
async function kornyeke(falu) {
    const { v } = await helyek();
    const x = v.find(y => y.anyavaros && kulcs(y.anyavaros) === kulcs(falu.regio)) || v.find(y => kulcs(y.nev) === kulcs(falu.regio));
    return x ? x.nev : falu.regio;
}

async function varosCim(nev, ny) {
    if (String(nev).startsWith("megye:")) {
        const m = nev.slice(6);
        return ny === "hu" ? `${megyek.magyarNev(m) || m} megye` : ny === "ro" ? `județul ${m}` : `${m} county`;
    }
    const x = (await helyek()).v.find(a => a.nev === nev);
    if (ny !== "hu" && x && x.nev_ro) return x.nev_ro;
    const h = Object.entries(VAROS_HU).find(([k]) => kulcs(k) === kulcs(nev));
    return h ? h[1] : nev;
}

// Mely városnevek alatt vannak a hirdetései: a város és a környéke, vagy a megye városai
async function benneVan(varos, kornyekkel = true) {
    const { v } = await helyek();
    if (String(varos).startsWith("megye:")) {
        const m = varos.slice(6), fo = v.filter(x => x.megye === m).map(x => x.nev);
        return v.filter(x => fo.includes(x.nev) || fo.includes(x.anyavaros)).map(x => x.nev);
    }
    return [varos, ...(kornyekkel ? v.filter(x => x.anyavaros === varos).map(x => x.nev) : [])];
}

// ---------- keresési feltételek a mondatból ----------

const SZAMNEV = { egy: 1, ket: 2, ketto: 2, harom: 3, negy: 4, ot: 5, o: 1, doua: 2, trei: 3, patru: 4, cinci: 5, one: 1, two: 2, three: 3, four: 4, five: 5 };
const SORSZAM = { elso: 1, masodik: 2, harmadik: 3, negyedik: 4, otodik: 5, first: 1, second: 2, third: 3, fourth: 4, fifth: 5, unu: 1, intai: 1, doi: 2 };

// Amire nem tudunk szűrni, de sokan kérik: őszintén megmondjuk
const KIVANSAG = [
    [/\b(erkel\w*|terasz\w*|balcon\w*|balkon\w*|teras[ae]\w*|terrac\w*)/, { hu: "erkély, terasz", ro: "balcon, terasă", en: "balcony, terrace" }],
    [/\b(lift\w*|ascensor|elevator)/, { hu: "lift", ro: "lift", en: "lift" }],
    [/\b(garazs\w*|parkol\w*|garaj\w*|parcare\w*|garage|parking)/, { hu: "garázs, parkoló", ro: "garaj, parcare", en: "garage, parking" }],
    [/\b(butor\w*|mobilat\w*|furnish\w*)/, { hu: "bútorozott", ro: "mobilat", en: "furnished" }],
    [/\b(kutya\w*|kisallat\w*|allatbarat\w*|animale|caine|pet|pets|dog)\b/, { hu: "kisállat hozható", ro: "animale acceptate", en: "pets allowed" }],
    [/\b(kertes|kerttel|kertje|udvarral|udvaros|gradina\w*|curte|garden|yard)\b/, { hu: "kert", ro: "grădină, curte", en: "garden" }],
    [/\b(gazfut\w*|hocentral\w*|sajat futes\w*|centrala\w*|central heating)/, { hu: "fűtés módja", ro: "tipul încălzirii", en: "heating type" }],
    [/\b(tomb\w* nelkul|panel\w*|tegla\w*|caramida|brick)/, { hu: "építőanyag", ro: "materialul clădirii", en: "building material" }]
];

function feltetelek(szoveg) {

    let t = " " + sima(szoveg).replace(/€/g, " euro ").replace(/(\d)[ .](?=\d{3}(?!\d))/g, "$1").replace(/(\d),(\d{3})(?!\d)/g, "$1$2").replace(/[?!;:()„”"]/g, " ") + " ";
    const f = {};

    if (/\b(kiado|kivenn|kiven\w* egy|berel|berbe|berle|alberlet|inchiri|chirie|rent|lease|to let)/.test(t)) f.ugylet = "kiado";
    else if (/\b(elado|megvenn|vasarol|vennek|venni|vanzare|cumpar|for sale|buy)/.test(t)) f.ugylet = "elado";

    if (/\b(garzon|garsonier|studio)/.test(t)) { f.tipus = "lakas"; f.min_szoba = f.max_szoba = 1; }
    else if (/\b(telek|telk|teren|plot|land)\b|\b(telk|terenu|foldterulet|szantofold|kaszalo)/.test(t)) f.tipus = "telek";
    else if (/\b(uzlet|spatiu comercial|spatii comerciale|shop|commercial)/.test(t)) f.tipus = "kereskedelmi";
    else if (/\b(irodahely|elado iroda|kiado iroda|birou de|birouri|office space|office for)\w*/.test(t)) f.tipus = "iroda";
    else if (/\b(haz|hazat|hazak|hazakat|hazam\w*|csaladi haz\w*|kertes haz\w*|casa|case|vila|house|houses)\b/.test(t)) f.tipus = "haz";
    else if (/\b(lakas|alberlet|apartament|apartment|flat|tombhaz)/.test(t)) f.tipus = "lakas";

    // szobák
    const sz = t.match(/\b(\d|egy|ketto|ket|harom|negy|ot|o|doua|trei|patru|cinci|one|two|three|four|five)\s*-?\s*(?:(?:-|vagy|es|sau|or|to)\s*(\d)\s*)?(?:szob|camer|room|bed)/);
    if (sz) {
        const a = Number(sz[1]) || SZAMNEV[sz[1]], b = Number(sz[2]) || a;
        f.min_szoba = Math.min(a, b); f.max_szoba = Math.max(a, b);
        if (/\b(legalabb|minimum|min|cel putin|at least)\.?\s*$/.test(t.slice(0, sz.index))) delete f.max_szoba;
        t = t.replace(sz[0], " # ");
    }

    // emelet: „nem földszint”, „2. emelet”, „etajul 1”, „ground floor”
    const FOLD = "(?:foldszint\\w*|parter\\w*|ground floor)";
    if (new RegExp(`\\b(?:ne|nem|nu|not|kivetelevel)\\s+(?:legyen\\s+|a\\s+|la\\s+|on\\s+|the\\s+)*${FOLD}`).test(t) || /\bfoldszint kivetelevel/.test(t)) f.min_emelet = 1;
    else if (new RegExp(`\\b${FOLD}`).test(t)) { f.min_emelet = 0; f.max_emelet = 0; }
    else {
        const em = t.match(/\b(\d{1,2}|elso|masodik|harmadik|negyedik|otodik|first|second|third|fourth|fifth)\s*(?:-?\s*(?:ik|os|as|es|th|st|nd|rd))?\s*\.?\s*(?:emelet|floor)/) || t.match(/\betaj(?:ul)?\s*(\d{1,2}|unu|intai|doi|trei|patru)\b/);
        if (em) {
            const n = Number(em[1]) || SORSZAM[em[1]] || SZAMNEV[em[1]];
            if (n) { f.min_emelet = f.max_emelet = n; t = t.replace(em[0], " # "); }
        }
    }

    // állapot
    if (/\b(felujitando|felujitasra|renovalando|necesita renovare|de renovat|needs renovation|to renovate|fixer)/.test(t)) f.allapot = "felújítandó";
    else if (/\b(ujepitesu|uj epitesu|constructie noua|constructii noi|bloc nou|new build|newly built)/.test(t)) f.allapot = "újépítésű";
    else if (/\b(luxus|de lux|luxury)/.test(t)) f.allapot = "luxus";
    else if (/\b(ujszeru|ca nou|like new)/.test(t)) f.allapot = "újszerű";

    if (/\b(kepes|kepekkel|fenykepes|fotos|fotoval|cu poze|cu fotografii|with photos|with pictures)\b/.test(t)) f.kepes = true;

    f.kivansag = KIVANSAG.filter(([re]) => re.test(t)).map(x => x[1]);
    if (!f.kivansag.length) delete f.kivansag;

    // ezres: "60-80 ezer", "80 ezerig", "80k", "80 de mii"
    const EZER = "\\s*(?:de\\s+)?(?:ezer|mii|mie|k\\b|thousand)";
    t = t.replace(new RegExp(`(\\d+(?:[.,]\\d+)?)\\s*(-|–|es|si|and|to|la|until)\\s*(\\d+(?:[.,]\\d+)?)${EZER}`, "g"), (m, a, k, b) => `${1000 * parseFloat(a.replace(",", "."))} ${k} ${1000 * parseFloat(b.replace(",", "."))}`);
    t = t.replace(new RegExp(`(\\d+(?:[.,]\\d+)?)${EZER}`, "g"), (m, a) => String(1000 * parseFloat(a.replace(",", "."))) + " ");

    const MAX = /^\s*(?:euro\w*|eur)?\s*-?\s*(?:ig\b|alatt|alatti|maximum|max\b)|(?:legfeljebb|maximum|maxim|max\.?|sub|pana la|pana in|under|below|up to|less than|kevesebb mint|kisebb mint)\s*$/;
    const MIN = /^\s*(?:euro\w*|eur)?\s*-?\s*(?:tol\b|felett|folott|feletti|folotti|plusz)|(?:legalabb|minimum|min\.?|peste|cel putin|over|above|at least|more than|tobb mint|nagyobb mint)\s*$/;
    const irany = (elott, utan) => {
        const e = elott.slice(-18), u = utan.slice(0, 22);
        return MAX.test(u) || MAX.test(e) ? "max" : MIN.test(u) || MIN.test(e) ? "min" : "";
    };

    // alapterület
    const NM = "\\s*(?:m2|nm\\b|mp\\b|sqm|sq m|negyzetmet\\w*|metri patrati|square met\\w*|m\\b)";
    let m = t.match(new RegExp(`(\\d+)\\s*(?:-|–|es|si|and|to)\\s*(\\d+)${NM}`));
    if (m) { f.min_nm = Math.min(+m[1], +m[2]); f.max_nm = Math.max(+m[1], +m[2]); t = t.replace(m[0], " # "); }
    else if ((m = t.match(new RegExp(`(\\d+)${NM}`)))) {
        const v = +m[1], ir = irany(t.slice(0, m.index), t.slice(m.index + m[0].length));
        f.nm = v;
        if (ir === "max") f.max_nm = v; else if (ir === "min") f.min_nm = v;
        else { f.min_nm = Math.round(v * 0.87); f.max_nm = Math.round(v * 1.13); }
        t = t.replace(m[0], " # ");
    }

    // ár
    const ar = v => (f.ugylet !== "kiado" && v < 1000 && v >= 15 ? v * 1000 : v);
    const elfogad = (v, mellette) => v >= (f.ugylet === "kiado" ? 50 : 1000) || mellette;
    m = t.match(/(\d+)\s*(?:euro\w*|eur)?\s*(?:-|–|es|si|and|to|la)\s*(\d+)/);
    if (m && elfogad(+m[2], /euro|eur\b|kozott|kozti|intre|between/.test(t))) {
        f.min_ar = Math.min(ar(+m[1]), ar(+m[2])); f.max_ar = Math.max(ar(+m[1]), ar(+m[2]));
    } else {
        for (const x of t.matchAll(/\d+/g)) {
            const v = +x[0], utan = t.slice(x.index + x[0].length), ir = irany(t.slice(0, x.index), utan);
            if (!elfogad(v, ir || /^\s*(euro|eur\b)/.test(utan))) continue;
            // évszám („2015-ben épült”) nem ár
            if (v >= 1900 && v <= 2035 && !ir && !/^\s*(euro|eur\b)/.test(utan)) continue;
            if (ir === "min") f.min_ar = ar(v); else f.max_ar = ar(v);
        }
    }

    if (/\b(legolcsobb|cele? mai ieftin|cheapest)/.test(t) || (/\b(olcso|olcson|ieftin|ieftina|ieftine|cheap)\b/.test(t) && !/\b(mennyi\w*|melyik|hol|cat|care|unde|how|which|where)\b/.test(t))) f.rendezes = "legolcsobb";
    else if (/\b(legdragabb|cele? mai scump|most expensive)/.test(t)) f.rendezes = "legdragabb";
    else if (/\b(legujabb|legfrissebb|cele? mai noi|newest|latest)/.test(t)) f.rendezes = "legujabb";
    else if (/\b(legnagyobb|cele? mai mare|largest|biggest)/.test(t)) f.rendezes = "legnagyobb";

    return f;
}

const CSOPORT = { ar: ["min_ar", "max_ar"], nm: ["min_nm", "max_nm"], szoba: ["min_szoba", "max_szoba"], emelet: ["min_emelet", "max_emelet"], allapot: ["allapot"], kepes: ["kepes"] };
// hány konkrét feltétel van benne (ár, méret, szoba…)
const konkret = f => Object.values(CSOPORT).filter(l => l.some(k => f[k] !== undefined)).length;

const LOKALIS = { hu: "hu-HU", ro: "ro-RO", en: "en-GB" };
const szam = (n, ny) => Number(n).toLocaleString(LOKALIS[ny]).replace(/[\u00a0\u202f]/g, " ");

// "lakás, eladó, 2 szoba, legfeljebb 80 000 €"
function leir(f, ny) {
    const x = TX[ny], ki = [x.tipus[f.tipus || "lakas"], x.ugylet[f.ugylet || "elado"]];
    const sav = (a, b, e) => (a && b ? (a === b ? `${szam(a, ny)} ${e}` : `${szam(a, ny)}-${szam(b, ny)} ${e}`) : b ? tolt(x.legfeljebb, { v: `${szam(b, ny)} ${e}` }) : tolt(x.legalabb, { v: `${szam(a, ny)} ${e}` }));
    if (f.min_szoba || f.max_szoba) ki.push(sav(f.min_szoba, f.max_szoba, f.max_szoba === 1 ? x.szoba1 : x.szoba));
    if (f.min_ar || f.max_ar) ki.push(sav(f.min_ar, f.max_ar, "€"));
    if (f.min_nm || f.max_nm) ki.push(sav(f.min_nm, f.max_nm, "m²"));
    if (f.max_emelet === 0) ki.push(x.foldszint);
    else if (f.min_emelet === 1 && f.max_emelet === undefined) ki.push(x.nemFoldszint);
    else if (f.min_emelet !== undefined) ki.push(tolt(f.max_emelet === undefined ? x.emeletFel : x.emelet, { n: f.min_emelet }));
    if (f.allapot) ki.push(f.allapotCim || f.allapot);
    if (f.kepes) ki.push(x.kepes);
    return ki.join(", ");
}

// A böngésző keresőjének szűrői (SavedSearches.alkalmaz)
const szuro = (f, varos, keruletek) => ({
    varos, tipus: f.tipus || "lakas", ugylet: f.ugylet || "elado", keruletek: (keruletek || []).map(k => k.nev),
    minAr: f.min_ar, maxAr: f.max_ar, minNm: f.min_nm, maxNm: f.max_nm, minSzoba: f.min_szoba, maxSzoba: f.max_szoba,
    minEmelet: f.min_emelet, maxEmelet: f.max_emelet, allapot: f.allapot, onlyPhotos: f.kepes || undefined
});

const RENDEZES = { legolcsobb: "i.ar ASC", legdragabb: "i.ar DESC", legujabb: "i.created_at DESC NULLS LAST, i.id DESC", legnagyobb: "i.nm DESC NULLS LAST" };

async function talalatok(f, varos, keruletek, kihagy) {
    const p = [f.falu ? f.falu.ro : await benneVan(varos), f.tipus || "lakas", f.ugylet || "elado"];
    const felt = ["i.statusz = 'aktiv'", "i.ar > 0", f.falu ? "i.telepules = $1" : "i.varos = ANY($1::text[])", "COALESCE(i.tipus, 'lakas') = $2", "COALESCE(i.ugylet, 'elado') = $3"];
    const be = (kif, v) => { p.push(v); felt.push(kif.replace("@", () => "$" + p.length)); };
    [["min_ar", "i.ar >= @"], ["max_ar", "i.ar <= @"], ["min_nm", "i.nm >= @"], ["max_nm", "i.nm <= @"], ["min_szoba", "i.szobak >= @"], ["max_szoba", "i.szobak <= @"],
        ["min_emelet", "SUBSTRING(i.emelet FROM '^-?[0-9]+')::int >= @"], ["max_emelet", "SUBSTRING(i.emelet FROM '^-?[0-9]+')::int <= @"], ["allapot", "i.allapot = @"]]
        .forEach(([k, kif]) => { if (f[k] !== undefined && f[k] !== null) be(kif, f[k]); });
    if (keruletek && keruletek.length) be("i.kerulet = ANY(@::text[])", keruletek.map(k => k.nev));
    if (kihagy) be("i.id <> @", kihagy);
    const w = felt.join(" AND ");
    const o = (await db.query(`SELECT COUNT(*)::int AS n, MIN(i.ar)::int AS a, MAX(i.ar)::int AS b FROM ingatlanok i WHERE ${w}`, p)).rows[0];
    const l = await db.query(`SELECT i.id FROM ingatlanok i WHERE ${w} ORDER BY ${RENDEZES[f.rendezes] || RENDEZES.legujabb} LIMIT 6`, p);
    return { n: o.n, a: o.a, b: o.b, lista: l.rows.map(x => x.id) };
}

// kihagy: a megnyitott hirdetés, amikor ahhoz hasonlót keres
async function keresValasz(f, varos, keruletek, ny, { kihagy } = {}) {

    const x = TX[ny];
    const kerNev = (keruletek || []).map(k => (ny === "hu" ? k.nev : k.nev_ro || k.nev)).join(", ");
    const hely = f.falu ? faluNev(f.falu, ny) : await varosCim(varos, ny) + (kerNev ? `, ${kerNev}` : "");
    if (f.falu) {
        varos = await kornyeke(f.falu);
        // típus nélkül („van valami Uzonban?”): amiből ott a legtöbb van
        if (!f.tipus) f = { ...f, tipus: await gyakoriTipus(f.falu) };
    }
    if (f.allapot) f = { ...f, allapotCim: await allapotNev(f.allapot, ny) };
    const megj = f.kivansag ? `\n\n${tolt(x.kivansag, { k: f.kivansag.map(k => k[ny]).join("; ") })}` : "";

    const r = await talalatok(f, varos, keruletek, kihagy);
    if (r.n) {
        const extra = f.rendezes === "legolcsobb" ? tolt(x.legolcsobb, { v: szam(r.a, ny) }) : f.rendezes === "legdragabb" ? tolt(x.legdragabb, { v: szam(r.b, ny) }) : r.n > 2 ? tolt(x.tol, { a: szam(r.a, ny), b: szam(r.b, ny) }) : "";
        return {
            valasz: `${tolt(r.n === 1 ? x.talalat1 : x.talalat, { n: szam(r.n, ny) })} ${leir(f, ny)} (${hely}). ${extra}`.trim() + megj,
            hirdetesek: r.lista, rendezve: !!f.rendezes,
            gombok: [{ cim: x.gombMind, szuro: szuro(f, varos, keruletek) }]
        };
    }

    // Nincs ilyen: egy feltételt elengedve mennyi van?
    const nelkul = (...k) => { const g = { ...f }; k.forEach(y => delete g[y]); return g; };
    const probak = [
        keruletek && keruletek.length && [f, null, x.engedKerulet],
        f.min_emelet !== undefined && [nelkul("min_emelet", "max_emelet"), keruletek, x.engedEmelet],
        f.allapot && [nelkul("allapot"), keruletek, x.engedAllapot],
        f.max_ar && [{ ...f, max_ar: Math.round(f.max_ar * 1.2) }, keruletek, tolt(x.engedAr, { v: szam(Math.round(f.max_ar * 1.2), ny) })],
        (f.min_nm || f.max_nm) && [nelkul("min_nm", "max_nm"), keruletek, x.engedNm],
        (f.min_szoba || f.max_szoba) && [nelkul("min_szoba", "max_szoba"), keruletek, x.engedSzoba],
        (f.min_ar || f.max_ar) && [nelkul("min_ar", "max_ar"), keruletek, x.engedArMind]
    ].filter(Boolean);
    const nincs = tolt(x.nincs, { mi: leir(f, ny), hely });
    for (const [g, k, sz] of probak) {
        const r2 = await talalatok(g, varos, k, kihagy);
        if (r2.n) return {
            valasz: `${nincs} ${tolt(x.deVan, { mit: sz, n: szam(r2.n, ny) })}`,
            hirdetesek: r2.lista, gombok: [{ cim: x.gombMind, szuro: szuro(g, varos, k) }]
        };
    }
    return { valasz: `${nincs} ${x.nincsTipp}`, gombok: [{ cim: x.gombMind, szuro: szuro(f, varos, keruletek) }, { cim: x.gombIgeny, hova: "igenyek/uj" }] };

}

async function gyakoriTipus(falu) {
    const r = await db.query("SELECT COALESCE(tipus, 'lakas') AS tipus FROM ingatlanok WHERE statusz = 'aktiv' AND telepules = $1 GROUP BY 1 ORDER BY COUNT(*) DESC LIMIT 1", [falu.ro]).catch(() => ({ rows: [] }));
    return r.rows.length ? r.rows[0].tipus : "haz";
}

async function allapotNev(k, ny) {
    try { const r = await db.query("SELECT nev_hu, nev_ro, nev_en FROM allapotok WHERE kulcs = $1", [k]); return (r.rows[0] && r.rows[0]["nev_" + ny]) || k; } catch (e) { return k; }
}

// ---------- piaci árak ----------

async function piacAdat(f, varos, keruletek) {
    const p = [await benneVan(varos, String(varos).startsWith("megye:")), f.tipus || "lakas", f.ugylet || "elado"];
    let w = `FROM ingatlanok WHERE varos = ANY($1::text[]) AND statusz = 'aktiv' AND ellenorzott IS NOT FALSE AND ar > 0 AND nm > 0 AND COALESCE(tipus, 'lakas') = $2 AND COALESCE(ugylet, 'elado') = $3`;
    [["min_szoba", "szobak >= "], ["max_szoba", "szobak <= "], ["min_nm", "nm >= "], ["max_nm", "nm <= "], ["allapot", "allapot = "]].forEach(([k, kif]) => { if (f[k] !== undefined) { p.push(f[k]); w += ` AND ${kif}$${p.length}`; } });
    if (keruletek && keruletek.length) { p.push(keruletek.map(k => k.nev)); w += ` AND kerulet = ANY($${p.length}::text[])`; }
    const o = (await db.query(`SELECT COUNT(*)::int AS n, ROUND(AVG(ar / nm))::int AS atlag,
        ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ar / nm))::int AS median,
        ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY ar))::int AS ar, ROUND(PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY ar))::int AS a, ROUND(PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY ar))::int AS b ${w}`, p)).rows[0];
    const cs = String(varos).startsWith("megye:") ? "varos" : "kerulet";
    const r = await db.query(`SELECT ${cs} AS nev, COUNT(*)::int AS db, ROUND(AVG(ar / nm))::int AS atlag ${w} AND ${cs} IS NOT NULL GROUP BY ${cs} HAVING COUNT(*) >= 2`, p);
    return { ...o, reszek: r.rows };
}

const kerekit = v => (v >= 20000 ? Math.round(v / 500) * 500 : v >= 2000 ? Math.round(v / 100) * 100 : v >= 100 ? Math.round(v / 10) * 10 : v);

// egy: „mennyibe kerül egy 2 szobás lakás”; dragabb: a drága részeket kérdezi
async function piacValasz(f, varosok, keruletek, ny, { egy, dragabb }) {
    const x = TX[ny], mi = leir({ tipus: f.tipus, ugylet: f.ugylet, min_szoba: f.min_szoba, max_szoba: f.max_szoba, min_nm: f.min_nm, max_nm: f.max_nm }, ny);
    const gombok = [{ cim: x.gombStat, hova: "market" }];

    // két-három város összevetése
    if (varosok.length > 1) {
        const sorok = [];
        for (const v of varosok.slice(0, 3)) { const a = await piacAdat(f, v); if (a.n) sorok.push({ nev: await varosCim(v, ny), a }); }
        if (sorok.length > 1) {
            sorok.sort((a, b) => b.a.atlag - a.a.atlag);
            const p = Math.round((sorok[0].a.atlag / sorok[1].a.atlag - 1) * 100);
            return { valasz: `${tolt(x.osszevet, { mi })}\n\n${sorok.map(s => `- **${s.nev}**: ${szam(s.a.atlag, ny)} €/m²`).join("\n")}\n\n${p >= 1 && sorok.length === 2 ? tolt(x.osszevetEgy, { a: sorok[0].nev, p }) + " " : ""}${x.kertAr}`, gombok };
        }
    }

    const varos = varosok[0];
    const hely = await varosCim(varos, ny) + (keruletek && keruletek.length ? ", " + keruletek.map(k => (ny === "hu" ? k.nev : k.nev_ro || k.nev)).join(", ") : "");
    const r = await piacAdat(f, varos, keruletek);
    if (r.n < 3) return { valasz: tolt(x.nincsAdat, { v: hely }), gombok };

    const ki = [egy
        ? tolt(x.piacEgy, { hely, mi, ar: szam(kerekit(r.ar), ny), a: szam(kerekit(r.a), ny), b: szam(kerekit(r.b), ny), m: szam(r.atlag, ny), n: szam(r.n, ny) })
        : tolt(x.piac, { mi, hely, a: szam(r.atlag, ny), m: szam(r.median, ny), n: szam(r.n, ny), ar: szam(kerekit(r.ar), ny) })];
    const reszek = r.reszek.sort((a, b) => (dragabb ? b.atlag - a.atlag : a.atlag - b.atlag)).slice(0, 4);
    if (!egy && reszek.length > 1) {
        const { k } = await helyek(), megye = String(varos).startsWith("megye:"), sorok = [];
        for (const s of reszek) {
            const ker = k.find(y => y.varos === varos && y.nev === s.nev);
            sorok.push(`- **${megye ? await varosCim(s.nev, ny) : ny === "hu" ? s.nev : (ker && ker.nev_ro) || s.nev}**: ${szam(s.atlag, ny)} €/m²`);
        }
        ki.push(dragabb ? x.legdragabbReszek : x.legolcsobbReszek, sorok.join("\n"));
    }
    ki.push(x.kertAr);
    return { valasz: ki.join("\n\n"), gombok };
}

async function becslesValasz(f, varos, keruletek, belepve, ny) {
    const x = TX[ny];
    const gombok = [{ cim: x.gombErtek, hova: "valuation" }];
    if (!f.nm || !varos || String(varos).startsWith("megye:")) return { valasz: x.becsMehet, gombok };
    if (!belepve) return { valasz: x.becsBelep, gombok: [{ cim: x.gombBelep, hova: "belepes" }, ...gombok] };
    const r = await adatok.ertekbecsles({ varos, tipus: f.tipus, ugylet: f.ugylet, nm: f.nm, szobak: f.min_szoba, allapot: f.allapot, emelet: f.min_emelet !== undefined && f.min_emelet === f.max_emelet ? String(f.min_emelet) : undefined, kerulet: keruletek && keruletek[0] && keruletek[0].nev }, true);
    if (r.hiba || !r.becsult_ar_eur) return { valasz: x.becsNincs, gombok };
    return { valasz: tolt(x.becs, { ar: szam(kerekit(r.becsult_ar_eur), ny), a: szam(kerekit(r.also_eur), ny), b: szam(kerekit(r.felso_eur), ny), n: r.osszevetett_hirdetesek }), gombok };
}

// „miért nincs fent Marosvásárhely?”
async function varosValasz(varos, ny) {
    const x = TX[ny], hely = await varosCim(varos, ny);
    const r = await db.query("SELECT COALESCE(tipus, 'lakas') AS tipus, COUNT(*)::int AS n FROM ingatlanok WHERE statusz = 'aktiv' AND varos = ANY($1::text[]) GROUP BY 1 ORDER BY 2 DESC", [await benneVan(varos)]);
    const n = r.rows.reduce((a, y) => a + y.n, 0);
    if (!n) return { valasz: tolt(x.nincsVaros, { v: hely }), gombok: [{ cim: x.gombIngatlanok, hova: "properties" }] };
    return { valasz: tolt(x.varosVan, { v: hely, n: szam(n, ny) }), gombok: [{ cim: x.gombMind, szuro: szuro({ tipus: r.rows[0].tipus }, varos) }] };
}

// „IP-123”
async function kodValasz(id, ny) {
    const x = TX[ny];
    const r = await db.query("SELECT id FROM ingatlanok WHERE id = $1 AND statusz = 'aktiv'", [id]).catch(() => ({ rows: [] }));
    if (!r.rows.length) return { valasz: tolt(x.kodNincs, { n: id }), gombok: [{ cim: x.gombIngatlanok, hova: "properties" }] };
    return { valasz: tolt(x.kod, { n: id }), hirdetesek: [id], gombok: [{ cim: tolt(x.kodMegnyit, { n: id }), hova: "listing/" + id }] };
}

module.exports = { TX, CSOPORT, tolt, szam, helyek, helyKeres, kornyeke, keruletKeres, varosCim, feltetelek, konkret, leir, szuro, keresValasz, piacValasz, becslesValasz, kodValasz, varosValasz };
