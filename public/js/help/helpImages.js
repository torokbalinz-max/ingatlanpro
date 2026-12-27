// ============================================================
//  Súgó – képernyőképek a témákhoz (img/sugo/<nyelv>/<kép>.webp)
//
//  téma id → képek. utan: a téma hányadik szakasza után álljon a kép
//  (-1: a bevezető után, a téma elején). A számok (1, 2, 3…) a képen
//  narancssárgán bekarikázott részekre utalnak.
//  A képeket újra lehet készíteni, ha az oldal változik (fejlesztői szkript).
// ============================================================

const HELP_KEPEK = {

    kezdes: [
        { utan: 0, kep: "kezdolap", f: {
            hu: "<b>1</b> Gyorskeresés. <b>2</b> Főmenü. <b>3</b> Saját hirdetés feladása.",
            ro: "<b>1</b> Căutare rapidă. <b>2</b> Meniul principal. <b>3</b> Publicarea unui anunț.",
            en: "<b>1</b> Quick search. <b>2</b> Main menu. <b>3</b> Post your own listing." } },
        { utan: 1, kep: "mobil", mobil: true, f: {
            hu: "Telefonon <b>1</b> a szűrők egy gombra nyílnak, <b>2</b> a menü lent van.",
            ro: "Pe telefon <b>1</b> filtrele se deschid dintr-un buton, <b>2</b> meniul este jos.",
            en: "On a phone <b>1</b> the filters open from one button and <b>2</b> the menu is at the bottom." } }
    ],
    kereses: [
        { utan: 0, kep: "kereses", f: {
            hu: "<b>1</b> A kereső. <b>2</b> Rendezés és elrendezés. <b>3</b> Egy hirdetés kártyája.",
            ro: "<b>1</b> Căutarea. <b>2</b> Sortare și aranjare. <b>3</b> Cardul unui anunț.",
            en: "<b>1</b> The search panel. <b>2</b> Sorting and layout. <b>3</b> A listing card." } }
    ],
    terkep: [
        { utan: 0, kep: "terkep", f: {
            hu: "<b>1</b> Egy hirdetés az árával. <b>2</b> Ami nincs a térképen.",
            ro: "<b>1</b> Un anunț cu prețul lui. <b>2</b> Ce nu apare pe hartă.",
            en: "<b>1</b> A listing with its price. <b>2</b> What is not on the map." } }
    ],
    hirdetes: [
        { utan: 0, kep: "hirdetes", f: {
            hu: "<b>1</b> Fényképek. <b>2</b> Ár, kedvencekhez adás, értékbecslés. <b>3</b> A hirdető elérhetősége.",
            ro: "<b>1</b> Fotografii. <b>2</b> Preț, favorite, evaluare. <b>3</b> Contactul celui care publică.",
            en: "<b>1</b> Photos. <b>2</b> Price, favourites, valuation. <b>3</b> The advertiser's contact details." } }
    ],
    megtekintes: [
        { utan: 0, kep: "idopont", f: {
            hu: "<b>1</b> A legközelebbi szabad időpontok a hirdetés oldalán.",
            ro: "<b>1</b> Cele mai apropiate ore libere, pe pagina anunțului.",
            en: "<b>1</b> The next free times on the listing's page." } }
    ],
    kedvencek: [
        { utan: 0, kep: "kedvencek", f: {
            hu: "A kedvenceid kártyákon, rendezhetően.",
            ro: "Favoritele tale pe carduri, cu sortare.",
            en: "Your favourites as cards you can sort." } }
    ],
    keresek: [
        { utan: 0, kep: "keresek", f: {
            hu: "<b>1</b> Igény feladása. <b>2</b> Mások igényei, amikre válaszolhatsz.",
            ro: "<b>1</b> Publicarea unei cereri. <b>2</b> Cererile altora, la care poți răspunde.",
            en: "<b>1</b> Post a request. <b>2</b> Other people's requests you can answer." } }
    ],
    piac: [
        { utan: 0, kep: "piac", f: {
            hu: "<b>1</b> A három nézet. <b>2</b> A fő számok. <b>3</b> A négyzetméterárak eloszlása.",
            ro: "<b>1</b> Cele trei vizualizări. <b>2</b> Cifrele principale. <b>3</b> Distribuția prețurilor pe metru pătrat.",
            en: "<b>1</b> The three views. <b>2</b> Key figures. <b>3</b> The spread of prices per square metre." } },
        { utan: 2, kep: "piac-artrend", f: {
            hu: "<b>1</b> Mutató, bontás, időszak. <b>2</b> A vonal a medián, a sáv a tipikus árak.",
            ro: "<b>1</b> Indicator, defalcare, perioadă. <b>2</b> Linia este mediana, banda arată prețurile tipice.",
            en: "<b>1</b> Measure, breakdown, period. <b>2</b> The line is the median, the band shows typical prices." } }
    ],
    ertekbecslo: [
        { utan: 0, kep: "ertekbecslo", f: {
            hu: "<b>1</b> Az ingatlan adatai. <b>2</b> A becsült ár, a tipikus sáv, és hogy hova esik benne a kért ár.",
            ro: "<b>1</b> Datele proprietății. <b>2</b> Prețul estimat, intervalul tipic și unde se află prețul cerut.",
            en: "<b>1</b> The property's details. <b>2</b> The estimate, the typical range and where the asking price falls in it." } }
    ],
    feladas: [
        { utan: 0, kep: "feladas", f: {
            hu: "<b>1</b> A négy lépés. <b>2</b> Adatok betöltése linkből. <b>3</b> Élő előnézet és a hiányzó adatok.",
            ro: "<b>1</b> Cei patru pași. <b>2</b> Completarea datelor din link. <b>3</b> Previzualizare și ce mai lipsește.",
            en: "<b>1</b> The four steps. <b>2</b> Fill in details from a link. <b>3</b> Live preview and what is still missing." } }
    ],
    eladjuk: [
        { utan: 0, kep: "eladjuk", f: {
            hu: "<b>1</b> A folyamat öt lépésben. <b>2</b> Itt kérheted a megbízást.",
            ro: "<b>1</b> Procesul în cinci pași. <b>2</b> De aici ceri mandatul.",
            en: "<b>1</b> The process in five steps. <b>2</b> Request the service here." } }
    ],
    csomagok: [
        { utan: 1, kep: "csomagok", f: {
            hu: "<b>1</b> Váltás magánszemélyek és irodák között. <b>2</b> A választható csomagok.",
            ro: "<b>1</b> Comutare între persoane fizice și agenții. <b>2</b> Pachetele disponibile.",
            en: "<b>1</b> Switch between private sellers and agencies. <b>2</b> The available packages." } }
    ],
    iroda: [
        { utan: 1, kep: "munkaterulet", f: {
            hu: "A munkaterület: <b>1</b> a menü, <b>2</b> ami rád vár, <b>3</b> a mai program.",
            ro: "Spațiul de lucru: <b>1</b> meniul, <b>2</b> ce te așteaptă, <b>3</b> programul de azi.",
            en: "The workspace: <b>1</b> the menu, <b>2</b> what is waiting for you, <b>3</b> today's schedule." } },
        { utan: 2, kep: "ugyfel", f: {
            hu: "Egy vevő lapja: <b>1</b> hol tart, <b>2</b> a következő lépés, <b>3</b> ide írod, mi történt.",
            ro: "Pagina unui cumpărător: <b>1</b> unde a ajuns, <b>2</b> pasul următor, <b>3</b> aici scrii ce s-a întâmplat.",
            en: "A buyer's page: <b>1</b> where they stand, <b>2</b> the next step, <b>3</b> write here what happened." } }
    ],
    fiok: [
        { utan: 0, kep: "fiok", f: {
            hu: "<b>1</b> A Fiókom menüje. <b>2</b> Áttekintés: minden rész egy kattintásra.",
            ro: "<b>1</b> Meniul contului. <b>2</b> Prezentare: orice parte la un clic.",
            en: "<b>1</b> The account menu. <b>2</b> Overview: every part one click away." } }
    ],
    admin: [
        { utan: 0, kep: "admin", f: {
            hu: "<b>1</b> A modulok. <b>2</b> Gyors ugrás (Ctrl+K). <b>3</b> A mai teendők.",
            ro: "<b>1</b> Modulele. <b>2</b> Salt rapid (Ctrl+K). <b>3</b> Sarcinile de azi.",
            en: "<b>1</b> The modules. <b>2</b> Quick jump (Ctrl+K). <b>3</b> Today's to-dos." } }
    ]

};
