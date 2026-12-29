// ============================================================
//  Súgó – a mostani felülethez írt témák (2026-12-25)
//
//  Itt van minden téma sorrendje és csoportja is (HELP_REND), és minden
//  téma szövege, kivéve: Értékbecslő, Adminnak, Adatvédelem (helpContent.js).
//
//  Szakaszok: { h, p, ul, steps } | { tip } | { h, qa: [[kérdés, válasz]] }
//  A lead egy mondat: a téma elején és a súgó kezdőlapján is ez látszik.
// ============================================================

const HELP_REND = [
    { cim: "helpGrpStart", temak: ["kezdes", "fiok", "jo-tudni"] },
    { cim: "helpGrpBuy", temak: ["kereses", "terkep", "hirdetes", "megtekintes", "kedvencek", "keresek"] },
    { cim: "helpGrpPrices", temak: ["piac", "ertekbecslo"] },
    { cim: "helpGrpSell", temak: ["feladas", "eladjuk", "csomagok", "iroda"] },
    { cim: "helpGrpOther", temak: ["jogi", "admin"] }
];

// A súgó kezdőlapjának gyors útmutatói: mit szeretnél → hol van leírva
const HELP_GYORS = [
    { cim: "helpQ1", tema: "kereses", icon: "fa-solid fa-magnifying-glass" },
    { cim: "helpQ2", tema: "megtekintes", icon: "fa-regular fa-calendar-check" },
    { cim: "helpQ3", tema: "kedvencek", icon: "fa-solid fa-bell" },
    { cim: "helpQ4", tema: "ertekbecslo", icon: "fa-solid fa-calculator" },
    { cim: "helpQ5", tema: "feladas", icon: "fa-solid fa-circle-plus" },
    { cim: "helpQ6", tema: "iroda", icon: "fa-solid fa-briefcase" }
];

const HELP_LEAD = {
    hu: { ertekbecslo: "Nagyjából mennyit ér egy ingatlan, és drága-e a kért ár.", jogi: "Feltételek, adatkezelés, sütik és tartalom bejelentése.", admin: "Mi hol van az admin felületen, és mire való." },
    ro: { ertekbecslo: "Cât valorează aproximativ o proprietate și dacă prețul cerut e mare.", jogi: "Condiții, prelucrarea datelor, cookie-uri și semnalarea conținutului.", admin: "Unde se află fiecare parte din administrare și la ce folosește." },
    en: { ertekbecslo: "Roughly what a property is worth, and whether the asking price is high.", jogi: "Terms, data protection, cookies and reporting content.", admin: "Where everything is in the admin area and what it is for." }
};

(() => {

    const V9 = {

        // ============================================================ MAGYAR
        hu: [
            { id: "kezdes", icon: "fa-solid fa-flag", title: "Első lépések",
              lead: "Egy város összes ingatlanhirdetése egy helyen, valós piaci árakkal és értékbecsléssel.",
              sections: [
                { h: "Így indulj el", steps: [
                    "A kezdőlapon válaszd ki, hogy <b>eladó</b> vagy <b>kiadó</b> ingatlan érdekel, add meg a várost és a típust, majd nyomd meg a Keresés gombot.",
                    "Az Ingatlanok oldalon szűkíts: kerület, ár, alapterület, szobák, állapot.",
                    "Ami tetszik, azt jelöld meg a <b>csillaggal</b>, a szűrést pedig mentsd el, hogy szóljunk az új találatokról."
                ] },
                { h: "Hol mit találsz?", ul: [
                    "<b>Fent</b>: Ingatlanok, Térkép, Keresek, Statisztikák, Csomagok, Eladjuk helyetted. A <b>Több</b> alatt: Értékbecslő, Ingatlanirodák, Súgó. Kisebb képernyőn több menüpont kerül a Több alá.",
                    "<b>Telefonon</b> az alsó sávban: Ingatlanok, Térkép, Feladás, Keresek, Menü. Minden más a Menüben van.",
                    "A <b>logó</b> mindig a kezdőlapra visz.",
                    "<b>Ctrl+K</b> (Macen ⌘K): gyorskereső, amivel bármelyik oldalra vagy súgótémára ugorhatsz."
                ] },
                { h: "Beállítások", ul: [
                    "<b>Nyelv</b>: EN, HU, RO a fejlécben, telefonon a Menüben. A kerületek neve is a választott nyelven látszik.",
                    "<b>Sötét mód</b>: a hold ikon.",
                    "<b>Fiók</b>: böngészni nélküle is lehet. Kedvencekhez, üzenethez, időpontfoglaláshoz, értékbecsléshez és hirdetésfeladáshoz kell (e-mail címmel vagy Google-lel)."
                ] }
              ] },

            { id: "kereses", icon: "fa-solid fa-magnifying-glass", title: "Ingatlanok keresése",
              lead: "Egy kereső az Ingatlanok, a Térkép és a Statisztikák oldalon: amit beállítasz, mindhárom helyen érvényes.",
              sections: [
                { h: "Mit keresel, és hol?", ul: [
                    "<b>Eladó vagy kiadó</b>, és a típus: lakás, ház, telek, üzlet, iroda.",
                    "<b>Város vagy megye</b>: kezdd el beírni, és válassz a listából. Megyét választva a megye összes városa egyszerre látszik.",
                    "<b>Kerület vagy település</b>: egyszerre többet is bejelölhetsz, mindegyik mellett ott a hirdetések száma.",
                    "<b>A környező falvak</b> hirdetései külön, a „város és környéke” alatt vannak. A városválasztó alatti link odavisz."
                ] },
                { h: "Szűkítés", ul: [
                    "<b>Ár, alapterület, szobák</b>: írj be határokat, vagy kattints egy kész sávra.",
                    "<b>Emelet</b>: 0 a földszint. Ha mindkét mezőbe 1-et írsz, csak az első emeletiek látszanak.",
                    "<b>Megtekintett ingatlanok</b>: elrejtheted, amit már megnéztél.",
                    "<b>Kapcsolók</b>: csak fényképes, csak aminek csökkent az ára, duplikált hirdetések elrejtése.",
                    "<b>Hirdetési oldal</b>: melyik oldalról származó hirdetéseket lásd."
                ] },
                { h: "Jelölések a kártyákon", ul: [
                    "<b>Új</b>: az elmúlt 3 napban került fel.",
                    "<b>Megtekintve</b>: belépve jelöljük, amit már megnyitottál, telefonon és gépen ugyanúgy.",
                    "<b>Csökkent az ára</b>: az elmúlt 60 napban olcsóbb lett, látszik a régi ár is.",
                    "<b>Közelítő hely</b>: a hirdető csak a környéket adta meg."
                ] },
                { h: "Keresés mentése", steps: [
                    "Állítsd be a szűrőket.",
                    "A kereső alján nyomd meg a <b>Keresés mentése</b> gombot, és adj neki nevet.",
                    "Kapcsold be az értesítést: naponta legfeljebb egy e-mailt küldünk az új találatokról.",
                    "Később a Fiókom, <b>Kereséseim</b> alatt egy kattintással újra megnyithatod."
                ] },
                { tip: "Más oldalról átvett hirdetésre kattintva általában az eredeti hirdetés nyílik meg új lapon. Az IngatlanPro-n feladott hirdetéseknek saját adatlapjuk van." }
              ] },

            { id: "terkep", icon: "fa-solid fa-map-location-dot", title: "Térkép",
              lead: "Ugyanazok a találatok térképen, közelről az árral együtt.",
              sections: [
                { h: "Mit látsz?", ul: [
                    "<b>Távolról</b> minden hirdetés egy pont, így látszik, hol van belőlük sok.",
                    "<b>Közelebb nagyítva</b> megjelenik az ára. Kattints rá a rövid adatlapért.",
                    "<b>Halványabb jelölő</b>: ezt az ingatlant már megnézted.",
                    "<b>Kerülethatárok</b> és <b>Közelítő helyek</b>: a térkép fölötti kapcsolókkal ki- és bekapcsolhatók."
                ] },
                { h: "Ami nincs a térképen", p: "Ha egy hirdetésnek nem ismert a helye, a térkép sarkában szólunk, hány ilyen van. A Miért? gombra megkapod a magyarázatot, és listában is megnézheted őket." },
                { tip: "Telefonon két ujjal nagyíts. Gépen állj meg egy pillanatra a térképen, és utána görgess, vagy tartsd lenyomva a Ctrl billentyűt." }
              ] },

            { id: "hirdetes", icon: "fa-solid fa-rectangle-list", title: "Egy hirdetés adatlapja",
              lead: "Képek, ár, €/m², hely és kapcsolat egy oldalon.",
              sections: [
                { h: "Mi van rajta?", ul: [
                    "Nagyítható képek, ár, €/m², alapterület, szobák, emelet, állapot, építés éve.",
                    "Az ingatlan helye a térképen, pontosan vagy közelítőleg.",
                    "Ha több oldalon is fent van, mindegyik eredeti hirdetés linkje.",
                    "A hirdető vagy az iroda és az ügynök elérhetősége."
                ] },
                { h: "Mit tehetsz?", ul: [
                    "<b>Kedvencekhez</b>: megjegyezzük, és jelezzük, ha lekerül.",
                    "<b>Értékbecslés erre</b>: megmutatja, drága-e a hasonlókhoz képest.",
                    "<b>Üzenet, időpont, ajánlat</b>: az IngatlanPro-n feladott hirdetéseknél, belépve.",
                    "<b>Bejelentés</b>: ha a hirdetés jogellenes vagy megtévesztő."
                ] },
                { h: "Ha már nem elérhető", p: "Az átvett hirdetéseket naponta ellenőrizzük az eredeti oldalon, és ami eltűnt, azt levesszük. Ha te veszed észre előbb, visszatérve egy kattintással jelezheted." }
              ] },

            { id: "megtekintes", icon: "fa-regular fa-calendar-check", title: "Megtekintés és ajánlat",
              lead: "Időpontfoglalás telefonálgatás nélkül, utána ajánlat az oldalon.",
              sections: [
                { h: "Időpontot foglalok", steps: [
                    "Nyisd meg az IngatlanPro-n feladott hirdetést, és jelentkezz be.",
                    "A <b>Szabad időpontok</b> közül kattints az egyikre, vagy az Összes időpont gombra.",
                    "Nyomd meg a <b>Lefoglalom</b> gombot. Ha a hirdető azonnali visszaigazolást állított be, az időpont rögtön a tiéd, különben ő hagyja jóvá."
                ] },
                { h: "Ha nincs jó időpont", p: "Az „Egyik időpont sem jó? Javasolj másikat” linkkel, vagy ha nincs meghirdetett időpont, a Megtekintést kérek gombbal te javasolhatsz néhány időpontot." },
                { h: "Ajánlatot teszek", ul: [
                    "Ajánlatot akkor tehetsz, ha már kapcsolatban vagy a hirdetővel: elfogadta a megtekintést, válaszolt az üzenetedre, vagy meghívott ajánlattételre.",
                    "A hirdető elfogadja, elutasítja, vagy ellenajánlatot tesz. Minden lépésről értesítést kapsz."
                ] },
                { h: "Hol követem?", p: "Fiókom, <b>Megtekintések és ajánlatok</b>: itt látod az állapotot, itt mondhatod le, fogadhatod el a másik időpontot, és mentheted a naptáradba." },
                { h: "Ha te hirdetsz", steps: [
                    "Fiókom, Megtekintések és ajánlatok: a lap tetején nyomd meg a <b>Beállítás</b> gombot (irodáknak a Munkaterület, Naptár oldalán).",
                    "Add meg naponként, mikor jöhetnek, mennyi ideig tart egy megtekintés, és mennyi szünet kell kettő között.",
                    "Döntsd el, hogy azonnal visszaigazoljuk-e a foglalást, vagy te hagyod jóvá."
                ] },
                { tip: "Telefonáláskor mondd be a hirdetésen látható kódot (például IP-123), így a hirdető azonnal tudja, melyik ingatlanról van szó." }
              ] },

            { id: "kedvencek", icon: "fa-solid fa-star", title: "Kedvencek és mentett keresések",
              lead: "Ne vessz el a hirdetések között: jelöld meg, ami tetszik, és kérj értesítést az újakról.",
              sections: [
                { h: "Kedvencek", ul: [
                    "A csillag a kártyán vagy az adatlapon menti el a hirdetést. A fiókodhoz tartozik, ezért minden eszközödön látod.",
                    "A Kedvencek oldalon rendezheted őket, és egy gombbal mindet megnézheted a térképen.",
                    "Ha egy hirdetést levettek, halványan ott marad „Már nem elérhető” jelöléssel, amíg ki nem veszed."
                ] },
                { h: "Értesítés az új találatokról", steps: [
                    "Az Ingatlanok oldalon állítsd be, mit keresel.",
                    "Nyomd meg a <b>Keresés mentése</b> gombot a kereső alján.",
                    "Hagyd bekapcsolva az értesítést. Naponta legfeljebb egy e-mail jön."
                ] },
                { h: "Fiókom, Kereséseim", ul: [
                    "<b>Mentett keresések</b>: megnyitás, átnevezés, értesítés ki és be.",
                    "<b>Keresési igényeim</b>: amit a Keresek oldalon feladtál.",
                    "<b>Megnézett ingatlanok</b>: a már megnyitott hirdetések, itt törölheted is az előzményeket."
                ] }
              ] },

            { id: "keresek", icon: "fa-solid fa-bullhorn", title: "Keresek (vevői igények)",
              lead: "Írd le, mit keresel, és az eladók találnak meg téged.",
              sections: [
                { h: "Igényt adok fel", steps: [
                    "Keresek oldal, <b>Keresési igény feladása</b>.",
                    "Add meg a típust, a várost, a kerületeket, az ár- és méretsávot, és pár mondatban, mi fontos.",
                    "Megmutatjuk a már most megfelelő hirdetéseket, a válaszok pedig a Fiókom, Üzenetek alá érkeznek."
                ] },
                { h: "Eladó vagy ingatlanos vagyok", p: "Szűrd az igényeket városra és típusra, és válaszolj annak, akinek megfelel az ingatlanod. Egy hirdetésedet is csatolhatod." }
              ] },

            { id: "piac", icon: "fa-solid fa-chart-line", title: "Statisztikák",
              lead: "Mennyibe kerülnek az ingatlanok most, és merre mennek az árak.",
              sections: [
                { h: "Jelenlegi piac", ul: [
                    "<b>Fő számok</b>: darab, medián ár, átlag €/m², és a tipikus ársáv, amibe az árak középső fele esik.",
                    "<b>Négyzetméterárak eloszlása</b>: hány hirdetés esik egy-egy ársávba. A sötétebb oszlopok a középső fele.",
                    "<b>Ár és alapterület</b>: minden pont egy hirdetés. Ami a vonal alatt van, a méretéhez képest olcsóbb. Kattints rá, és megnyílik.",
                    "<b>Bontások</b>: a sáv balra zöld, ha az átlagnál olcsóbb, jobbra narancs, ha drágább. Halvány, ahol 5-nél kevesebb a hirdetés.",
                    "<b>Legalacsonyabb négyzetméterár</b>: az öt legolcsóbb a szűrésedben."
                ] },
                { h: "Előzmények", ul: [
                    "Havonta kétszer, 1-jén és 16-án elmentjük a piac állapotát.",
                    "Kattints a görbe egy pontjára vagy a lista egy sorára, és megnyílik az a nap.",
                    "Az <b>Összevetés ezzel</b> választóval két mentést hasonlíthatsz össze."
                ] },
                { h: "Ártrend és összevetés", steps: [
                    "Válaszd ki a <b>mutatót</b> (például medián €/m²) és az időszakot. A halvány sáv a tipikus árakat mutatja, alatta a hirdetések száma.",
                    "A <b>Bontás</b> külön vonalat rajzol szobaszám, kerület, állapot vagy emelet szerint.",
                    "Lejjebb a <b>Két időszak összevetése</b> megmutatja, mi mennyit változott, és hogy ugyanazoknak a hirdetéseknek mennyit mozdult az ára."
                ] },
                { h: "Mit jelentenek a számok?", qa: [
                    ["Mi a medián?", "A középső érték: a hirdetések fele olcsóbb, fele drágább. Egy-két kiugró ár nem húzza el, ezért megbízhatóbb az átlagnál."],
                    ["Mi az összetétellel korrigált €/m²?", "Kiszűri, ha egy hónapban például több volt a kis lakás, ami áremelkedés nélkül is feljebb vinné az átlagot."],
                    ["Mi az azonos hirdetések árindexe?", "Csak a mindkét időszakban fent lévő hirdetések saját árváltozása. Ez a legtisztább kép arról, hogyan mozognak az árak."],
                    ["Miért nem számít bele minden hirdetés?", "A hiányos vagy gyanús adatú hirdetések kimaradnak, amíg nem ellenőriztük őket."],
                    ["Ezek eladási árak?", "Nem, hirdetési árak. A tényleges vételár általában néhány százalékkal alacsonyabb."]
                ] },
                { tip: "A PDF gombbal a nézet PDF-fájlként letölthető; telefonon és tableten meg is oszthatod." }
              ] },

            { id: "feladas", icon: "fa-solid fa-circle-plus", title: "Hirdetés feladása",
              lead: "Négy rövid lépés, és közben látod, hogyan fog kinézni.",
              sections: [
                { h: "Lépésről lépésre", steps: [
                    "<b>Mit hirdetsz?</b> Eladó vagy kiadó, típus, cím. Ha máshol már fent van, illeszd be a linkjét, és kitöltjük az adatokat.",
                    "<b>Adatok</b>: ár, alapterület, szobák, állapot, kerület, leírás. Csak az a mező látszik, ami annál a típusnál számít.",
                    "<b>Fényképek</b>: egyszerre többet is feltölthetsz, a méretükkel nem kell foglalkoznod.",
                    "<b>Elhelyezkedés</b>: kattints a térképen a házra, vagy jelölj közelítő helyet.",
                    "Nyomd meg a <b>Hirdetés mentése</b> gombot. Mindig látszik az oldal alján, és mellette az is, mi hiányzik még."
                ] },
                { h: "A hely megadása", ul: [
                    "<b>Címkereső</b>: írj be utcát házszámmal, kerületet vagy falut.",
                    "<b>A leírásból</b>: a szövegedben szereplő utca vagy kerület alapján teszi le a jelölőt. Utána ellenőrizd.",
                    "<b>Teljes képernyő</b>: nagyobb térképen könnyebb pontosan a házra kattintani.",
                    "Pontos helynél a kerület magától kitöltődik."
                ] },
                { h: "Feladás után", ul: [
                    "Fiókom, <b>Hirdetéseim</b>: szerkesztés, törlés, kiemelés, és hogy hányan nézték meg.",
                    "Állítsd be a <b>megtekintési időket</b>, és az érdeklődők maguk foglalnak.",
                    "Ha az ár nagyon eltér a hasonlókétól, a hirdetés megjelenik, de ellenőrizzük az adatait."
                ] }
              ] },

            { id: "eladjuk", icon: "fa-solid fa-key", title: "Eladjuk helyetted",
              lead: "Fotózás, hirdetés, érdeklődők, papírok: intézzük helyetted, és csak eladáskor fizetsz.",
              sections: [
                { h: "Hogyan zajlik?", steps: [
                    "Az <b>Eladjuk helyetted</b> oldalon válaszd ki a szolgáltatásokat, és add meg az alapadatokat.",
                    "Felhívunk, megbeszéljük az árat. Az ajánlatot e-mailben kapod, és egy kattintással jóváhagyod.",
                    "A szerződést online írod alá, e-mailben kapott kóddal, vagy személyesen.",
                    "Lefotózzuk, elkészítjük a hirdetést. Csak a jóváhagyásod után lesz nyilvános.",
                    "Az <b>Ingatlanom eladása</b> oldalon mindent látsz: mi vár rád, megtekintések, ajánlatok, iratok, üzenetek."
                ] },
                { h: "Az ajánlatokról te döntesz", p: "Minden vételi ajánlatot továbbítunk. Elfogadhatod, elutasíthatod, vagy ellenajánlatot tehetsz." },
                { h: "Vevőként", p: "Az ilyen hirdetéseken naptárból foglalsz időpontot, és a megtekintés után tehetsz ajánlatot. Ha nincs szabad időpont, várólistára kerülhetsz. A foglalásaidat és a válaszokat az <b>Érdeklődéseim</b> oldalon látod." }
              ] },

            { id: "csomagok", icon: "fa-solid fa-tags", title: "Csomagok és árak",
              lead: "Az alap ingyenes. Csomag akkor kell, ha többet hirdetsz, vagy extrát szeretnél.",
              sections: [
                { h: "Mi ingyenes?", p: "A keresés, a térkép, az értékbecslő, az üzenetek és néhány aktív hirdetés. A csomagok többek között több hirdetést, kiemelést, reklámmentes oldalt vagy részletes statisztikát adnak, az irodáknak pedig ügynök-helyeket." },
                { h: "Megrendelés", steps: [
                    "A <b>Csomagok</b> oldalon válts a Magánszemélyeknek és az Ingatlanirodáknak nézet között.",
                    "Megrendelem, majd add meg a számlázási adatokat. Cégnél az adószámból kitöltjük.",
                    "Fizess a megadott módon. A díjbekérőt e-mailben is megkapod.",
                    "A fizetés beérkezésekor a csomag magától bekapcsol."
                ] },
                { h: "Számlák és lemondás", p: "Fiókom, Beállítások, <b>Csomagom és számláim</b>. Lemondás után a csomag a kifizetett időszak végéig él, a még ki nem fizetett rendelést pedig visszavonhatod." },
                { tip: "Irodacsomagot az iroda vezetője rendelhet, az iroda nevére." }
              ] },

            { id: "iroda", icon: "fa-solid fa-briefcase", title: "Ingatlanirodáknak",
              lead: "Saját irodaoldal és munkaterület: ügyfelek, ingatlanok, naptár és csapat egy helyen.",
              sections: [
                { h: "Iroda regisztrálása", steps: [
                    "Több, <b>Ingatlanirodák</b>, majd Iroda regisztrálása.",
                    "Írd be az adószámot (CUI). A hivatalos nevet és a székhelyet az ANAF nyilvántartásából töltjük ki.",
                    "Add meg, hogyan jelenjen meg az iroda: név, telefon, e-mail, weboldal, logó.",
                    "Jóváhagyás után jelenik meg a listában és a hirdetéseken. Addig is dolgozhatsz benne."
                ] },
                { h: "A munkaterület", ul: [
                    "<b>Ma</b>: ki vár válaszra, mi a teendőd, és mi a mai program. A kérésekre és az ajánlatokra helyben válaszolhatsz.",
                    "<b>Vevők</b>: ki mit keres, hol tart, és mi vele a következő lépés.",
                    "<b>Eladók</b>: melyik eladás hol tart, és hányan érdeklődnek.",
                    "<b>Ingatlanok</b>: ingatlanonként az érdeklődők, a megtekintések és az ajánlatok. A Kezelés fülön mappák, és több hirdetés egyszerre.",
                    "<b>Naptár</b>: időpontok és feladatok hétről hétre. Itt állítod be a foglalható idősávokat is.",
                    "<b>Iroda</b>: csapat, az iroda adatai és a csomag."
                ] },
                { h: "Egy ügyfél, lépésről lépésre", steps: [
                    "<b>Új</b> gomb: vedd fel a vevőt vagy az eladót. Elég egy név és egy telefonszám.",
                    "A lapja tetején mindig ott a <b>következő lépés</b>, mellette a gomb hozzá.",
                    "Hívás után a <b>Mi történt?</b> mezőbe írd be pár szóban, és koppints rá, mikor keresed újra.",
                    "Megtekintés után egy koppintás, hogy érdekli-e. Ha ajánlat jön, az eladás magától a következő lépésre vált."
                ] },
                { h: "Jó, ha tudod", ul: [
                    "A nagyító (számítógépen <b>Ctrl+K</b>) név, telefonszám, cím vagy IP-kód szerint keres, hívás közben is.",
                    "Az ügyfél lapján iratlistát indíthatsz, és küldhetsz neki egy titkos linket: ott látja, mi hiányzik, és fel is töltheti.",
                    "Vevőnél az <b>Ezeket még ajánlhatod neki</b> rész mutatja, melyik ingatlanod illik ahhoz, amit keres."
                ] },
                { h: "Csapat", ul: [
                    "A vezető név, telefon és e-mail megadásával vesz fel ügynököt, és dönthet arról, kap-e belépést.",
                    "Az ügynök csak a saját ingatlanait és ügyfeleit látja, a vezető mindent.",
                    "A belépők száma a csomagtól függ, kapcsolattartóból bármennyi lehet."
                ] },
                { tip: "Ha az iroda neve vagy adószáma változik, újra jóvá kell hagynunk." }
              ] },

            { id: "fiok", icon: "fa-solid fa-circle-user", title: "Fiókom",
              lead: "Minden, ami a tiéd: üzenetek, keresések, hirdetések, beállítások.",
              sections: [
                { h: "Mi hol van?", ul: [
                    "<b>Kedvencek, Üzenetek, Értesítések</b>: amit naponta nézel.",
                    "<b>Kereséseim</b>: mentett keresések, keresési igények, megnézett ingatlanok.",
                    "<b>Hirdetéseim</b>: szerkesztés, törlés, látogatottság.",
                    "<b>Megtekintések és ajánlatok</b>: foglalások, kérések, ajánlatok.",
                    "<b>Beállítások</b>: profil és jelszó, értesítések, csomagom és számláim."
                ] },
                { h: "Értesítések", p: "A harang mutatja az új eseményeket. A Beállítások, <b>Értesítési beállítások</b> alatt választhatod ki, miről kérsz e-mailt." },
                { h: "Üzenetek", p: "Minden beszélgetés egy hirdetéshez vagy keresési igényhez tartozik, így mindig látod, miről szól." }
              ] },

            { id: "jo-tudni", icon: "fa-solid fa-circle-question", title: "Gyakori kérdések",
              lead: "Rövid válaszok arra, amit a legtöbben kérdeznek.",
              sections: [
                { h: "Hirdetések", qa: [
                    ["Honnan vannak a hirdetések?", "A nagyobb hirdetési oldalakról, és azoktól, akik közvetlenül nálunk hirdetnek. A forrás minden hirdetésen látszik."],
                    ["Mennyire frissek?", "Az oldalakat rendszeresen átnézzük, a meglévő hirdetéseket naponta ellenőrizzük. Ami az eredeti oldalon eltűnt, lekerül."],
                    ["Miért nem találok egy hirdetést?", "Lehet, hogy ugyanaz az ingatlan másik hirdetésével összevontuk, ellenőrzésre vár, vagy már lekerült."],
                    ["Mit jelent a csillag az állapot után?", "Az állapotot a hirdetés szövegéből becsültük, nem a hirdető adta meg."]
                ] },
                { h: "Az oldal használata", qa: [
                    ["Pénzbe kerül?", "A keresés és az alap hirdetésfeladás ingyenes. Fizetni a csomagokért és kiegészítőkért kell."],
                    ["Mire jó a Kérdezz gomb?", "Írd le a saját szavaiddal, mit szeretnél, és elmagyarázza, vagy odavisz, ahol elintézheted. Rákérdezhetsz újra is, például: „de hol?”. Azt is leírhatod, milyen ingatlant keresel: 2 szobás lakás 80 ezerig. Ha félreértett, nyomd meg alatta a „Nem erre gondoltál?” feliratot. Automatikus válasz, tévedhet; ne írj be személyes adatot."],
                    ["Hogyan jelentek be egy hibás vagy megtévesztő hirdetést?", "Az adatlap alján, vagy a lábléc <a href=\"#jogi/bejelentes\">Tartalom bejelentése</a> oldalán."]
                ] }
              ] }
        ],

        // ============================================================ ROMÂNĂ
        ro: [
            { id: "kezdes", icon: "fa-solid fa-flag", title: "Primii pași",
              lead: "Toate anunțurile imobiliare ale unui oraș într-un loc, cu prețuri reale de piață și evaluare.",
              sections: [
                { h: "Cum începi", steps: [
                    "Pe pagina principală alege <b>de vânzare</b> sau <b>de închiriat</b>, orașul și tipul, apoi apasă Căutare.",
                    "Pe pagina Proprietăți restrânge: cartier, preț, suprafață, camere, stare.",
                    "Marchează cu <b>steaua</b> ce îți place și salvează căutarea, ca să te anunțăm când apar rezultate noi."
                ] },
                { h: "Unde găsești ce cauți?", ul: [
                    "<b>Sus</b>: Proprietăți, Hartă, Caut, Statistici, Pachete, Vindem noi pentru tine. La <b>Mai mult</b>: Evaluare, Agenții imobiliare, Ajutor. Pe ecrane mai mici, mai multe puncte trec la Mai mult.",
                    "<b>Pe telefon</b>, în bara de jos: Proprietăți, Hartă, Publică, Caut, Meniu. Restul este în Meniu.",
                    "<b>Logo-ul</b> te duce mereu la pagina principală.",
                    "<b>Ctrl+K</b> (pe Mac ⌘K): căutare rapidă, cu care ajungi la orice pagină sau temă din ajutor."
                ] },
                { h: "Setări", ul: [
                    "<b>Limba</b>: EN, HU, RO în antet, pe telefon în Meniu. Și numele cartierelor apar în limba aleasă.",
                    "<b>Modul întunecat</b>: pictograma cu luna.",
                    "<b>Cont</b>: poți naviga și fără. Ai nevoie de el pentru favorite, mesaje, programări, evaluare și publicarea anunțurilor (cu e-mail sau Google)."
                ] }
              ] },

            { id: "kereses", icon: "fa-solid fa-magnifying-glass", title: "Căutarea proprietăților",
              lead: "O singură căutare pentru Proprietăți, Hartă și Statistici: ce setezi se aplică în toate trei.",
              sections: [
                { h: "Ce cauți și unde?", ul: [
                    "<b>De vânzare sau de închiriat</b> și tipul: apartament, casă, teren, spațiu comercial, birou.",
                    "<b>Oraș sau județ</b>: începe să scrii și alege din listă. Dacă alegi un județ, vezi deodată toate orașele lui.",
                    "<b>Cartier sau localitate</b>: poți bifa mai multe, iar lângă fiecare vezi numărul de anunțuri.",
                    "<b>Satele din jur</b> sunt separat, la „orașul și împrejurimile”. Linkul de sub oraș te duce acolo."
                ] },
                { h: "Filtrare", ul: [
                    "<b>Preț, suprafață, camere</b>: scrie limitele sau alege un interval gata pregătit.",
                    "<b>Etaj</b>: 0 înseamnă parter. Dacă scrii 1 în ambele câmpuri, vezi doar etajul întâi.",
                    "<b>Proprietăți văzute</b>: poți ascunde ce ai văzut deja.",
                    "<b>Comutatoare</b>: doar cu fotografii, doar cu preț redus, ascunde anunțurile duplicate.",
                    "<b>Site de anunțuri</b>: de pe ce site-uri vrei să vezi anunțuri."
                ] },
                { h: "Marcajele de pe carduri", ul: [
                    "<b>Nou</b>: publicat în ultimele 3 zile.",
                    "<b>Văzut</b>: când ești autentificat, marcăm ce ai deschis deja, la fel pe telefon și pe calculator.",
                    "<b>Preț redus</b>: s-a ieftinit în ultimele 60 de zile, se vede și prețul vechi.",
                    "<b>Locație aproximativă</b>: s-a indicat doar zona."
                ] },
                { h: "Salvarea căutării", steps: [
                    "Setează filtrele.",
                    "Jos în căutare apasă butonul de <b>salvare a căutării</b> și dă-i un nume.",
                    "Activează notificarea: trimitem cel mult un e-mail pe zi cu rezultatele noi.",
                    "Mai târziu o redeschizi cu un clic din Contul meu, <b>Căutările mele</b>."
                ] },
                { tip: "La un anunț preluat de pe alt site se deschide de obicei anunțul original, într-o filă nouă. Anunțurile publicate pe IngatlanPro au pagina lor." }
              ] },

            { id: "terkep", icon: "fa-solid fa-map-location-dot", title: "Harta",
              lead: "Aceleași rezultate pe hartă, iar de aproape vezi și prețul.",
              sections: [
                { h: "Ce vezi?", ul: [
                    "<b>De departe</b> fiecare anunț este un punct, așa vezi unde sunt multe.",
                    "<b>Când mărești</b> apare prețul. Apasă pe el pentru detalii pe scurt.",
                    "<b>Marcaj mai șters</b>: ai văzut deja proprietatea.",
                    "<b>Limitele cartierelor</b> și <b>Locații aproximative</b>: se pornesc și se opresc din comutatoarele de deasupra hărții."
                ] },
                { h: "Ce nu apare pe hartă", p: "Dacă nu se cunoaște locația unor anunțuri, în colțul hărții scrie câte sunt. Apasă De ce? pentru explicație, le poți vedea și în listă." },
                { tip: "Pe telefon mărești cu două degete. Pe calculator oprește-te o clipă pe hartă și apoi derulează, sau ține apăsat Ctrl." }
              ] },

            { id: "hirdetes", icon: "fa-solid fa-rectangle-list", title: "Pagina unui anunț",
              lead: "Fotografii, preț, €/m², locație și contact pe o singură pagină.",
              sections: [
                { h: "Ce conține?", ul: [
                    "Fotografii care se pot mări, preț, €/m², suprafață, camere, etaj, stare, anul construcției.",
                    "Locația pe hartă, exactă sau aproximativă.",
                    "Dacă apare pe mai multe site-uri, linkul fiecărui anunț original.",
                    "Contactul proprietarului sau al agenției și al agentului."
                ] },
                { h: "Ce poți face?", ul: [
                    "<b>La favorite</b>: îl păstrăm și îți arătăm dacă dispare.",
                    "<b>Evaluare pentru acest anunț</b>: vezi dacă e scump față de cele similare.",
                    "<b>Mesaj, programare, ofertă</b>: la anunțurile publicate pe IngatlanPro, când ești autentificat.",
                    "<b>Semnalare</b>: dacă anunțul e ilegal sau înșelător."
                ] },
                { h: "Dacă nu mai este disponibil", p: "Verificăm zilnic anunțurile preluate pe site-ul original și le scoatem pe cele dispărute. Dacă observi tu primul, când revii ne poți spune cu un clic." }
              ] },

            { id: "megtekintes", icon: "fa-regular fa-calendar-check", title: "Vizionare și ofertă",
              lead: "Programezi vizionarea fără telefoane, apoi faci oferta direct pe site.",
              sections: [
                { h: "Rezerv o oră", steps: [
                    "Deschide un anunț publicat pe IngatlanPro și autentifică-te.",
                    "La <b>Ore libere</b> apasă pe una dintre ele sau pe butonul Toate orele.",
                    "Apasă <b>Rezerv</b>. Dacă proprietarul a ales confirmarea imediată, ora e a ta pe loc, altfel o aprobă el."
                ] },
                { h: "Dacă nicio oră nu e bună", p: "Cu linkul „Nicio oră nu e bună? Propune alta”, sau cu butonul Solicit vizionare dacă nu există ore afișate, propui tu câteva variante." },
                { h: "Fac o ofertă", ul: [
                    "Poți face o ofertă dacă ești deja în contact: ți s-a acceptat vizionarea, ai primit răspuns la mesaj sau ai fost invitat să faci o ofertă.",
                    "Proprietarul acceptă, refuză sau face o contraofertă. Primești notificare la fiecare pas."
                ] },
                { h: "Unde urmăresc?", p: "Contul meu, <b>Vizionări și oferte</b>: vezi starea, poți anula, poți accepta altă oră și o poți salva în calendar." },
                { h: "Dacă publici anunțuri", steps: [
                    "Contul meu, Vizionări și oferte: sus apasă <b>Setează</b> (agențiile: Spațiu de lucru, Calendar).",
                    "Alege pentru fiecare zi când se poate veni, cât durează o vizionare și ce pauză e necesară.",
                    "Hotărăște dacă rezervarea se confirmă imediat sau o aprobi tu."
                ] },
                { tip: "La telefon spune codul de pe anunț (de exemplu IP-123), ca proprietarul să știe imediat despre ce proprietate e vorba." }
              ] },

            { id: "kedvencek", icon: "fa-solid fa-star", title: "Favorite și căutări salvate",
              lead: "Nu te pierde printre anunțuri: marchează ce îți place și cere notificări pentru cele noi.",
              sections: [
                { h: "Favorite", ul: [
                    "Steaua de pe card sau de pe pagina anunțului îl salvează. Ține de contul tău, deci îl vezi pe toate dispozitivele.",
                    "Pe pagina Favorite le poți sorta și le poți vedea pe toate pe hartă.",
                    "Dacă un anunț a fost retras, rămâne estompat, cu eticheta „Nu mai este disponibil”, până îl scoți."
                ] },
                { h: "Notificări pentru rezultate noi", steps: [
                    "Pe pagina Proprietăți setează ce cauți.",
                    "Apasă butonul de <b>salvare a căutării</b> din partea de jos a căutării.",
                    "Lasă notificarea activată. Primești cel mult un e-mail pe zi."
                ] },
                { h: "Contul meu, Căutările mele", ul: [
                    "<b>Căutări salvate</b>: deschidere, redenumire, notificare pornită sau oprită.",
                    "<b>Cererile mele</b>: ce ai publicat pe pagina Caut.",
                    "<b>Proprietăți văzute</b>: anunțurile deschise, de aici poți șterge și istoricul."
                ] }
              ] },

            { id: "keresek", icon: "fa-solid fa-bullhorn", title: "Caut (cererile cumpărătorilor)",
              lead: "Scrie ce cauți și te găsesc vânzătorii.",
              sections: [
                { h: "Public o cerere", steps: [
                    "Pe pagina Caut apasă butonul de publicare a unei cereri.",
                    "Alege tipul, orașul, cartierele, intervalul de preț și de suprafață și scrie în câteva fraze ce contează.",
                    "Îți arătăm anunțurile care se potrivesc deja, iar răspunsurile vin în Contul meu, Mesaje."
                ] },
                { h: "Sunt vânzător sau agent", p: "Filtrează cererile după oraș și tip și răspunde celor cărora li se potrivește proprietatea ta. Poți atașa și un anunț." }
              ] },

            { id: "piac", icon: "fa-solid fa-chart-line", title: "Statistici",
              lead: "Cât costă proprietățile acum și încotro merg prețurile.",
              sections: [
                { h: "Piața actuală", ul: [
                    "<b>Cifrele principale</b>: număr, preț median, medie €/m² și intervalul tipic, în care intră jumătatea din mijloc a prețurilor.",
                    "<b>Distribuția prețurilor pe metru pătrat</b>: câte anunțuri intră în fiecare interval. Coloanele mai închise sunt jumătatea din mijloc.",
                    "<b>Preț și suprafață</b>: fiecare punct este un anunț. Ce e sub linie e mai ieftin raportat la suprafață. Apasă și se deschide.",
                    "<b>Defalcări</b>: bara merge spre stânga, verde, dacă e sub medie, și spre dreapta, portocaliu, dacă e peste. E mai ștearsă unde sunt sub 5 anunțuri.",
                    "<b>Cel mai mic preț pe m²</b>: cele mai ieftine cinci din căutarea ta."
                ] },
                { h: "Istoric", ul: [
                    "De două ori pe lună, pe 1 și pe 16, salvăm starea pieței.",
                    "Apasă pe un punct al graficului sau pe un rând din listă și se deschide ziua respectivă.",
                    "Cu selectorul de <b>comparație</b> pui față în față două salvări."
                ] },
                { h: "Tendință și comparație", steps: [
                    "Alege <b>indicatorul</b> (de exemplu €/m² median) și perioada. Banda deschisă arată prețurile tipice, dedesubt e numărul de anunțuri.",
                    "<b>Defalcarea</b> desenează câte o linie pe camere, cartier, stare sau etaj.",
                    "Mai jos, <b>Compararea a două perioade</b> arată cât s-a schimbat fiecare și cum s-a mișcat prețul acelorași anunțuri."
                ] },
                { h: "Ce înseamnă cifrele?", qa: [
                    ["Ce este mediana?", "Valoarea din mijloc: jumătate dintre anunțuri sunt mai ieftine, jumătate mai scumpe. Câteva prețuri extreme nu o deformează, de aceea e mai sigură decât media."],
                    ["Ce este €/m² corectat după structură?", "Elimină efectul lunilor în care au fost, de exemplu, mai multe apartamente mici, care ar ridica media chiar fără scumpiri."],
                    ["Ce este indicele acelorași anunțuri?", "Doar schimbarea de preț a anunțurilor prezente în ambele perioade. Arată cel mai curat cum se mișcă prețurile."],
                    ["De ce nu intră toate anunțurile?", "Anunțurile cu date lipsă sau suspecte rămân pe dinafară până le verificăm."],
                    ["Sunt prețuri de vânzare?", "Nu, sunt prețuri cerute. Prețul final este de obicei cu câteva procente mai mic."]
                ] },
                { tip: "Cu butonul PDF descarci pagina ca fișier PDF; pe telefon și tabletă o poți și trimite." }
              ] },

            { id: "feladas", icon: "fa-solid fa-circle-plus", title: "Publicarea unui anunț",
              lead: "Patru pași scurți, iar între timp vezi cum va arăta.",
              sections: [
                { h: "Pas cu pas", steps: [
                    "<b>Ce publici?</b> Vânzare sau închiriere, tip, titlu. Dacă e deja pe alt site, lipește linkul și completăm datele.",
                    "<b>Date</b>: preț, suprafață, camere, stare, cartier, descriere. Vezi doar câmpurile care contează la tipul ales.",
                    "<b>Fotografii</b>: poți încărca mai multe deodată, de dimensiune nu trebuie să te ocupi.",
                    "<b>Locație</b>: apasă pe casă pe hartă sau alege o locație aproximativă.",
                    "Salvează anunțul cu butonul din partea de jos. Se vede mereu, iar lângă el scrie ce mai lipsește."
                ] },
                { h: "Indicarea locului", ul: [
                    "<b>Căutarea adresei</b>: scrie strada cu număr, cartierul sau satul.",
                    "<b>Din descriere</b>: pune marcajul după strada sau cartierul din textul tău. Verifică după aceea.",
                    "<b>Ecran complet</b>: pe o hartă mai mare nimerești mai ușor casa.",
                    "La locația exactă, cartierul se completează singur."
                ] },
                { h: "După publicare", ul: [
                    "Contul meu, <b>Anunțurile mele</b>: editare, ștergere, promovare și câți le-au văzut.",
                    "Setează <b>programul de vizionări</b> și cei interesați își rezervă singuri ora.",
                    "Dacă prețul diferă mult de cele similare, anunțul apare, dar îi verificăm datele."
                ] }
              ] },

            { id: "eladjuk", icon: "fa-solid fa-key", title: "Vindem noi pentru tine",
              lead: "Fotografii, anunț, cumpărători, acte: ne ocupăm noi, iar tu plătești doar la vânzare.",
              sections: [
                { h: "Cum decurge?", steps: [
                    "Pe pagina <b>Vindem noi pentru tine</b> alege serviciile și completează datele de bază.",
                    "Te sunăm și stabilim prețul. Primești oferta pe e-mail și o aprobi cu un clic.",
                    "Semnezi contractul online, cu un cod primit pe e-mail, sau în persoană.",
                    "Fotografiem și pregătim anunțul. Devine public doar după ce îl aprobi.",
                    "Pe pagina <b>vânzării proprietății tale</b> vezi tot: ce te așteaptă, vizionări, oferte, acte, mesaje."
                ] },
                { h: "Tu hotărăști despre oferte", p: "Îți transmitem fiecare ofertă de cumpărare. O poți accepta, refuza sau poți face o contraofertă." },
                { h: "În calitate de cumpărător", p: "La aceste anunțuri rezervi ora din calendar, iar după vizionare poți face o ofertă. Dacă nu sunt ore libere, te poți înscrie pe lista de așteptare. Rezervările și răspunsurile le vezi în Contul meu, la Vizionări și oferte." }
              ] },

            { id: "csomagok", icon: "fa-solid fa-tags", title: "Pachete și prețuri",
              lead: "Varianta de bază e gratuită. Ai nevoie de pachet dacă publici mai mult sau vrei ceva în plus.",
              sections: [
                { h: "Ce este gratuit?", p: "Căutarea, harta, evaluarea, mesajele și câteva anunțuri active. Pachetele oferă, între altele, mai multe anunțuri, promovare, site fără reclame sau statistici detaliate, iar agențiilor locuri pentru agenți." },
                { h: "Comanda", steps: [
                    "Pe pagina <b>Pachete</b> comută între persoane fizice și agenții imobiliare.",
                    "Comandă și completează datele de facturare. La firme le completăm după CUI.",
                    "Plătește în modul indicat. Primești proforma și pe e-mail.",
                    "Când sosește plata, pachetul se activează singur."
                ] },
                { h: "Facturi și anulare", p: "Contul meu, Setări, <b>Pachetul și facturile mele</b>. După anulare, pachetul rămâne activ până la sfârșitul perioadei plătite, iar o comandă neplătită o poți retrage." },
                { tip: "Pachetul de agenție îl comandă conducătorul agenției, pe numele acesteia." }
              ] },

            { id: "iroda", icon: "fa-solid fa-briefcase", title: "Pentru agenții imobiliare",
              lead: "Pagină proprie și spațiu de lucru: clienți, proprietăți, calendar și echipă într-un loc.",
              sections: [
                { h: "Înregistrarea agenției", steps: [
                    "Mai mult, <b>Agenții imobiliare</b>, apoi Înregistrează agenția.",
                    "Scrie CUI-ul. Denumirea oficială și sediul le completăm din registrul ANAF.",
                    "Stabilește cum apare agenția: nume, telefon, e-mail, site, logo.",
                    "După aprobare apare în listă și pe anunțuri. Până atunci poți deja lucra."
                ] },
                { h: "Spațiul de lucru", ul: [
                    "<b>Azi</b>: cine așteaptă răspuns, ce ai de făcut și programul zilei. La solicitări și oferte răspunzi direct de aici.",
                    "<b>Cumpărători</b>: cine ce caută, unde a ajuns și care e pasul următor.",
                    "<b>Vânzători</b>: unde a ajuns fiecare vânzare și câți sunt interesați.",
                    "<b>Proprietăți</b>: la fiecare, persoanele interesate, vizionările și ofertele. La Administrare ai dosare și poți modifica mai multe anunțuri deodată.",
                    "<b>Calendar</b>: programări și sarcini, săptămână de săptămână. Tot aici setezi intervalele care pot fi rezervate.",
                    "<b>Agenție</b>: echipa, datele agenției și pachetul."
                ] },
                { h: "Un client, pas cu pas", steps: [
                    "Butonul <b>Adaugă</b>: introdu cumpărătorul sau vânzătorul. Ajung un nume și un număr de telefon.",
                    "Sus pe pagina lui e mereu <b>pasul următor</b>, cu butonul potrivit lângă el.",
                    "După un apel scrie câteva cuvinte la <b>Ce s-a întâmplat?</b> și alege când îl cauți din nou.",
                    "După vizionare, un singur clic: îl interesează sau nu. Când vine o ofertă, vânzarea trece singură la pasul următor."
                ] },
                { h: "Bine de știut", ul: [
                    "Lupa (pe calculator <b>Ctrl+K</b>) caută după nume, telefon, adresă sau cod IP, chiar și în timpul unui apel.",
                    "Pe pagina clientului poți porni o listă de acte și îi poți trimite un link secret: vede ce lipsește și poate încărca singur.",
                    "La cumpărători, partea <b>Îi mai poți propune</b> arată care dintre proprietățile tale se potrivesc cu ce caută."
                ] },
                { h: "Echipa", ul: [
                    "Conducătorul adaugă un agent cu nume, telefon și e-mail și hotărăște dacă primește acces.",
                    "Agentul își vede doar proprietățile și clienții lui, conducătorul vede tot.",
                    "Numărul celor cu acces depinde de pachet, persoane de contact pot fi oricâte."
                ] },
                { tip: "Dacă se schimbă numele sau CUI-ul agenției, trebuie să o aprobăm din nou." }
              ] },

            { id: "fiok", icon: "fa-solid fa-circle-user", title: "Contul meu",
              lead: "Tot ce e al tău: mesaje, căutări, anunțuri, setări.",
              sections: [
                { h: "Unde se află?", ul: [
                    "<b>Favorite, Mesaje, Notificări</b>: ce verifici zilnic.",
                    "<b>Căutările mele</b>: căutări salvate, cereri, proprietăți văzute.",
                    "<b>Anunțurile mele</b>: editare, ștergere, vizualizări.",
                    "<b>Vizionări și oferte</b>: rezervări, solicitări, oferte.",
                    "<b>Setări</b>: profil și parolă, notificări, pachetul și facturile mele."
                ] },
                { h: "Notificări", p: "Clopoțelul arată noutățile. La Setări, <b>Setări notificări</b> alegi despre ce vrei e-mail." },
                { h: "Mesaje", p: "Fiecare conversație ține de un anunț sau de o cerere, așa că știi mereu despre ce este vorba." }
              ] },

            { id: "jo-tudni", icon: "fa-solid fa-circle-question", title: "Întrebări frecvente",
              lead: "Răspunsuri scurte la ce se întreabă cel mai des.",
              sections: [
                { h: "Anunțuri", qa: [
                    ["De unde sunt anunțurile?", "De pe marile site-uri de anunțuri și de la cei care publică direct la noi. Sursa se vede la fiecare anunț."],
                    ["Cât de noi sunt?", "Parcurgem regulat site-urile, iar anunțurile existente le verificăm zilnic. Ce a dispărut de pe site-ul original e scos."],
                    ["De ce nu găsesc un anunț?", "Poate l-am unit cu alt anunț al aceleiași proprietăți, așteaptă verificarea sau a fost deja scos."],
                    ["Ce înseamnă steluța de după stare?", "Starea am estimat-o din textul anunțului, nu a fost dată de cel care îl publică."]
                ] },
                { h: "Folosirea site-ului", qa: [
                    ["Costă ceva?", "Căutarea și publicarea de bază sunt gratuite. Se plătesc pachetele și opțiunile suplimentare."],
                    ["La ce e bun butonul Întreabă?", "Scrie cu cuvintele tale ce vrei să faci: îți explică sau te duce acolo unde poți rezolva. Poți întreba mai departe, de exemplu: „dar unde?”. Poți scrie și ce proprietate cauți: apartament cu 2 camere sub 80 de mii. Dacă te-a înțeles greșit, apasă dedesubt „Nu asta voiai să afli?”. Răspunsul este automat și poate greși; nu scrie date personale."],
                    ["Cum semnalez un anunț greșit sau înșelător?", "În partea de jos a anunțului sau din subsol, la <a href=\"#jogi/bejelentes\">Semnalează conținut</a>."]
                ] }
              ] }
        ],

        // ============================================================ ENGLISH
        en: [
            { id: "kezdes", icon: "fa-solid fa-flag", title: "Getting started",
              lead: "Every property listing in a town in one place, with real market prices and valuations.",
              sections: [
                { h: "Start here", steps: [
                    "On the home page choose <b>for sale</b> or <b>for rent</b>, the town and the type, then press Search.",
                    "On the Properties page narrow it down: district, price, floor area, rooms, condition.",
                    "Mark what you like with the <b>star</b>, and save the search so we can tell you about new results."
                ] },
                { h: "Where is everything?", ul: [
                    "<b>At the top</b>: Properties, Map, Wanted, Statistics, Packages, We sell it for you. Under <b>More</b>: Valuation, Agencies, Help. On smaller screens more items move under More.",
                    "<b>On a phone</b>, in the bottom bar: Properties, Map, Post, Wanted, Menu. Everything else is in the Menu.",
                    "The <b>logo</b> always takes you home.",
                    "<b>Ctrl+K</b> (⌘K on a Mac): quick search that jumps to any page or help topic."
                ] },
                { h: "Settings", ul: [
                    "<b>Language</b>: EN, HU, RO in the header, or in the Menu on a phone. District names follow the language too.",
                    "<b>Dark mode</b>: the moon icon.",
                    "<b>Account</b>: you can browse without one. You need it for favourites, messages, booking viewings, valuations and posting listings (by email or Google)."
                ] }
              ] },

            { id: "kereses", icon: "fa-solid fa-magnifying-glass", title: "Searching properties",
              lead: "One search for Properties, Map and Statistics: what you set applies to all three.",
              sections: [
                { h: "What and where?", ul: [
                    "<b>For sale or for rent</b>, and the type: flat, house, land, shop, office.",
                    "<b>City or county</b>: start typing and pick from the list. Choose a county to see all of its towns at once.",
                    "<b>District or village</b>: tick as many as you like. The number of listings is next to each.",
                    "<b>Nearby villages</b> are kept separately under “town and surroundings”. The link below the city box takes you there."
                ] },
                { h: "Narrowing down", ul: [
                    "<b>Price, floor area, rooms</b>: type limits or tap a ready-made range.",
                    "<b>Floor</b>: 0 is the ground floor. Enter 1 in both boxes for first floor only.",
                    "<b>Viewed properties</b>: you can hide what you have already seen.",
                    "<b>Switches</b>: only with photos, only with a price drop, hide duplicate listings.",
                    "<b>Listing site</b>: which sites you want to see listings from."
                ] },
                { h: "Labels on the cards", ul: [
                    "<b>New</b>: added in the last 3 days.",
                    "<b>Viewed</b>: when you are signed in we mark what you have opened, on phone and computer alike.",
                    "<b>Price drop</b>: it became cheaper in the last 60 days, and the old price is shown too.",
                    "<b>Approximate location</b>: only the area was given."
                ] },
                { h: "Saving a search", steps: [
                    "Set your filters.",
                    "Press the <b>save search</b> button at the bottom of the panel and give it a name.",
                    "Turn on notifications: we send at most one email a day about new results.",
                    "Reopen it later with one click under My account, <b>My searches</b>."
                ] },
                { tip: "Clicking a listing taken from another site usually opens the original in a new tab. Listings posted on IngatlanPro have their own page." }
              ] },

            { id: "terkep", icon: "fa-solid fa-map-location-dot", title: "Map",
              lead: "The same results on a map, with prices when you zoom in.",
              sections: [
                { h: "What do you see?", ul: [
                    "<b>From far away</b> each listing is a dot, so you can see where there are many.",
                    "<b>Zoomed in</b>, its price appears. Click it for a short summary.",
                    "<b>Faded marker</b>: you have already viewed this property.",
                    "<b>District borders</b> and <b>Approximate locations</b>: turn them on or off with the switches above the map."
                ] },
                { h: "What is not on the map", p: "If the location of some listings is unknown, the corner of the map tells you how many. Press Why? for the explanation, and you can see them as a list too." },
                { tip: "On a phone, zoom with two fingers. On a computer, pause over the map for a moment and then scroll, or hold down Ctrl." }
              ] },

            { id: "hirdetes", icon: "fa-solid fa-rectangle-list", title: "A listing's page",
              lead: "Photos, price, €/m², location and contact on one page.",
              sections: [
                { h: "What is on it?", ul: [
                    "Photos you can enlarge, price, €/m², floor area, rooms, floor, condition, year built.",
                    "The location on a map, exact or approximate.",
                    "If it is on several sites, a link to each original listing.",
                    "Contact details of the advertiser, or of the agency and agent."
                ] },
                { h: "What can you do?", ul: [
                    "<b>Add to favourites</b>: we keep it and show you if it is taken down.",
                    "<b>Value this listing</b>: see whether it is expensive compared with similar ones.",
                    "<b>Message, viewing, offer</b>: on listings posted on IngatlanPro, when signed in.",
                    "<b>Report</b>: if the listing is unlawful or misleading."
                ] },
                { h: "If it is no longer available", p: "We check listings from other sites against the original every day and take down those that are gone. If you notice first, you can tell us with one click when you come back." }
              ] },

            { id: "megtekintes", icon: "fa-regular fa-calendar-check", title: "Viewings and offers",
              lead: "Book a viewing without phone calls, then make your offer on the site.",
              sections: [
                { h: "Booking a time", steps: [
                    "Open a listing posted on IngatlanPro and sign in.",
                    "Tap one of the <b>Free times</b>, or the All times button.",
                    "Press <b>Book it</b>. If the advertiser uses instant confirmation the time is yours at once, otherwise they approve it."
                ] },
                { h: "If no time suits you", p: "Use the “None of these work? Suggest another” link, or the viewing request button when no times are published, and suggest a few times yourself." },
                { h: "Making an offer", ul: [
                    "You can make an offer once you are in contact: your viewing was accepted, your message was answered, or you were invited to make one.",
                    "The advertiser accepts, declines or makes a counter-offer. You are notified at every step."
                ] },
                { h: "Where do I follow it?", p: "My account, <b>Viewings & offers</b>: see the status, cancel, accept another time, and save it to your calendar." },
                { h: "If you are the advertiser", steps: [
                    "My account, Viewings & offers: press <b>Set up</b> at the top (agencies: Workspace, Calendar).",
                    "Say when people can come on each day, how long a viewing takes and how much break you need.",
                    "Decide whether bookings are confirmed instantly or need your approval."
                ] },
                { tip: "On the phone, mention the code shown on the listing (for example IP-123), so the advertiser knows at once which property you mean." }
              ] },

            { id: "kedvencek", icon: "fa-solid fa-star", title: "Favourites and saved searches",
              lead: "Keep track: mark what you like and get told about new listings.",
              sections: [
                { h: "Favourites", ul: [
                    "The star on a card or listing page saves it. It belongs to your account, so you see it on every device.",
                    "On the Favourites page you can sort them and see them all on the map.",
                    "If a listing was taken down it stays there, faded and marked “No longer available”, until you remove it."
                ] },
                { h: "Being told about new results", steps: [
                    "On the Properties page, set what you are looking for.",
                    "Press the <b>save search</b> button at the bottom of the panel.",
                    "Leave notifications on. You get at most one email a day."
                ] },
                { h: "My account, My searches", ul: [
                    "<b>Saved searches</b>: open, rename, turn notifications on or off.",
                    "<b>My wanted ads</b>: what you posted on the Wanted page.",
                    "<b>Viewed properties</b>: listings you have opened. You can clear the history here."
                ] }
              ] },

            { id: "keresek", icon: "fa-solid fa-bullhorn", title: "Wanted (buyers' requests)",
              lead: "Describe what you are looking for and let sellers find you.",
              sections: [
                { h: "Posting a request", steps: [
                    "On the Wanted page, press the button for posting a request.",
                    "Give the type, town, districts, price and size range, and a few sentences on what matters.",
                    "We show the listings that already match, and replies arrive under My account, Messages."
                ] },
                { h: "I am a seller or an agent", p: "Filter requests by town and type, and reply to those your property suits. You can attach one of your listings." }
              ] },

            { id: "piac", icon: "fa-solid fa-chart-line", title: "Statistics",
              lead: "What properties cost now, and which way prices are going.",
              sections: [
                { h: "Current market", ul: [
                    "<b>Key figures</b>: count, median price, average €/m², and the typical range that holds the middle half of prices.",
                    "<b>Spread of prices per square metre</b>: how many listings fall into each band. The darker columns are the middle half.",
                    "<b>Price and floor area</b>: each dot is a listing. Anything below the line is cheap for its size. Click it to open.",
                    "<b>Breakdowns</b>: the bar goes left in green when cheaper than average, right in orange when dearer. It is faded where there are fewer than 5 listings.",
                    "<b>Lowest price per m²</b>: the five cheapest in your search."
                ] },
                { h: "History", ul: [
                    "Twice a month, on the 1st and the 16th, we save the state of the market.",
                    "Click a point on the line or a row in the list to open that day.",
                    "Use the <b>compare</b> selector to put two saves side by side."
                ] },
                { h: "Price trend and comparison", steps: [
                    "Choose the <b>measure</b> (for example median €/m²) and the period. The pale band shows typical prices, with the number of listings below.",
                    "<b>Breakdown</b> draws a separate line by rooms, district, condition or floor.",
                    "Further down, <b>comparing two periods</b> shows how much each changed, and how the price of the same listings moved."
                ] },
                { h: "What do the figures mean?", qa: [
                    ["What is the median?", "The middle value: half of the listings are cheaper, half are dearer. A few extreme prices do not distort it, so it is more reliable than the average."],
                    ["What is mix-adjusted €/m²?", "It removes the effect of months with, say, more small flats, which would push the average up even without any price rise."],
                    ["What is the same-listing price index?", "Only the price change of listings that were online in both periods. It is the cleanest picture of how prices move."],
                    ["Why are some listings left out?", "Listings with missing or suspicious data are left out until we have checked them."],
                    ["Are these sale prices?", "No, they are asking prices. The final price is usually a few per cent lower."]
                ] },
                { tip: "The PDF button downloads the view as a PDF file; on a phone or tablet you can also share it." }
              ] },

            { id: "feladas", icon: "fa-solid fa-circle-plus", title: "Posting a listing",
              lead: "Four short steps, and you can see how it will look as you go.",
              sections: [
                { h: "Step by step", steps: [
                    "<b>What are you posting?</b> Sale or rent, type, title. If it is already on another site, paste the link and we fill in the details.",
                    "<b>Details</b>: price, floor area, rooms, condition, district, description. You only see the fields that matter for that type.",
                    "<b>Photos</b>: upload several at once. You need not worry about their size.",
                    "<b>Location</b>: click the building on the map, or mark an approximate area.",
                    "Save with the button at the bottom of the page. It is always visible, along with what is still missing."
                ] },
                { h: "Setting the location", ul: [
                    "<b>Address search</b>: type a street with a number, a district or a village.",
                    "<b>From the description</b>: places the marker using the street or district in your text. Check it afterwards.",
                    "<b>Full screen</b>: a larger map makes it easier to hit the right building.",
                    "With an exact location the district fills itself in."
                ] },
                { h: "After posting", ul: [
                    "My account, <b>My listings</b>: edit, delete, feature, and see how many people viewed it.",
                    "Set your <b>viewing hours</b> and let people book by themselves.",
                    "If the price is far from similar ones, the listing appears but we check its data."
                ] }
              ] },

            { id: "eladjuk", icon: "fa-solid fa-key", title: "We sell it for you",
              lead: "Photos, listing, buyers, paperwork: we take care of it, and you only pay when it sells.",
              sections: [
                { h: "How does it work?", steps: [
                    "On the <b>We sell it for you</b> page choose the services and give the basic details.",
                    "We call you and agree on the price. You get the offer by email and approve it with one click.",
                    "You sign the contract online with an emailed code, or in person.",
                    "We take photos and prepare the listing. It goes public only after you approve it.",
                    "The page for <b>selling your property</b> shows everything: what is waiting for you, viewings, offers, documents, messages."
                ] },
                { h: "You decide on offers", p: "We pass on every offer. You can accept it, decline it or make a counter-offer." },
                { h: "As a buyer", p: "On these listings you book a time from the calendar and can make an offer after the viewing. If there is no free time you can join the waiting list. Your bookings and the replies are in My account, under Viewings & offers." }
              ] },

            { id: "csomagok", icon: "fa-solid fa-tags", title: "Packages and prices",
              lead: "The basics are free. You need a package if you post more or want extras.",
              sections: [
                { h: "What is free?", p: "Search, map, valuation, messages and a few active listings. Packages add, among other things, more listings, featuring, an ad-free site or detailed statistics, and agent seats for agencies." },
                { h: "Ordering", steps: [
                    "On the <b>Packages</b> page switch between private sellers and agencies.",
                    "Order, then give your billing details. For companies we fill them in from the tax ID.",
                    "Pay as shown. You also get the proforma by email.",
                    "When the payment arrives the package switches on by itself."
                ] },
                { h: "Invoices and cancelling", p: "My account, Settings, <b>My plan & invoices</b>. After cancelling, the package runs until the end of the paid period. An unpaid order can be withdrawn." },
                { tip: "Agency packages are ordered by the agency's manager, in the agency's name." }
              ] },

            { id: "iroda", icon: "fa-solid fa-briefcase", title: "For agencies",
              lead: "Your own agency page and workspace: clients, properties, calendar and team in one place.",
              sections: [
                { h: "Registering an agency", steps: [
                    "More, <b>Agencies</b>, then register an agency.",
                    "Enter the tax ID (CUI). We fill in the official name and seat from the ANAF register.",
                    "Say how the agency should appear: name, phone, email, website, logo.",
                    "Once approved it shows in the directory and on listings. You can start working in it before that."
                ] },
                { h: "The workspace", ul: [
                    "<b>Today</b>: who is waiting for a reply, what you have to do, and today's schedule. You can answer enquiries and offers right there.",
                    "<b>Buyers</b>: what each one wants, where they stand and what comes next.",
                    "<b>Sellers</b>: where each sale stands and how many people are interested.",
                    "<b>Properties</b>: the interested buyers, viewings and offers for each one. Under Manage you have folders and can change several listings at once.",
                    "<b>Calendar</b>: appointments and tasks, week by week. You also set the bookable times here.",
                    "<b>Agency</b>: team, agency details and plan."
                ] },
                { h: "One client, step by step", steps: [
                    "The <b>New</b> button: add the buyer or the seller. A name and a phone number are enough.",
                    "The <b>next step</b> is always at the top of their page, with the right button next to it.",
                    "After a call, write a few words under <b>What happened?</b> and tap when you will contact them again.",
                    "After a viewing, one tap records whether they are interested. When an offer arrives, the sale moves to the next step by itself."
                ] },
                { h: "Good to know", ul: [
                    "The magnifier (<b>Ctrl+K</b> on a computer) searches by name, phone, address or IP code, even during a call.",
                    "On a client's page you can start a document list and send them a secret link: they see what is missing and can upload it.",
                    "For buyers, <b>You could also offer</b> shows which of your properties match what they are looking for."
                ] },
                { h: "Team", ul: [
                    "The manager adds an agent by name, phone and email, and decides whether they can sign in.",
                    "Agents see only their own properties and clients, the manager sees everything.",
                    "How many can sign in depends on the plan. Contact-only agents are unlimited."
                ] },
                { tip: "If the agency's name or tax ID changes, we have to approve it again." }
              ] },

            { id: "fiok", icon: "fa-solid fa-circle-user", title: "My account",
              lead: "Everything that is yours: messages, searches, listings, settings.",
              sections: [
                { h: "Where is what?", ul: [
                    "<b>Favourites, Messages, Notifications</b>: what you check every day.",
                    "<b>My searches</b>: saved searches, wanted ads, viewed properties.",
                    "<b>My listings</b>: edit, delete, view counts.",
                    "<b>Viewings & offers</b>: bookings, requests, offers.",
                    "<b>Settings</b>: profile and password, notifications, my plan and invoices."
                ] },
                { h: "Notifications", p: "The bell shows what is new. Under Settings, <b>Notification settings</b>, choose what you want emails about." },
                { h: "Messages", p: "Every conversation belongs to a listing or a wanted ad, so you always know what it is about." }
              ] },

            { id: "jo-tudni", icon: "fa-solid fa-circle-question", title: "Common questions",
              lead: "Short answers to what people ask most.",
              sections: [
                { h: "Listings", qa: [
                    ["Where do the listings come from?", "From the larger listing sites and from people who post directly with us. The source is shown on every listing."],
                    ["How fresh are they?", "We go through the sites regularly and check existing listings every day. Whatever disappeared from the original site is taken down."],
                    ["Why can't I find a listing?", "We may have merged it with another listing of the same property, it may be waiting for a check, or it has already been taken down."],
                    ["What does the asterisk after the condition mean?", "We estimated the condition from the text of the listing. The advertiser did not state it."]
                ] },
                { h: "Using the site", qa: [
                    ["Does it cost anything?", "Searching and basic posting are free. Packages and add-ons are paid."],
                    ["What is the Ask button for?", "Say in your own words what you want to do: it explains it or takes you where you can do it. You can ask on, for example: “but where?”. You can also describe the property you want: 2-room flat under 80k. If it got you wrong, press “Not what you meant?” below the answer. The answer is automatic and can be wrong; do not type personal data."],
                    ["How do I report a wrong or misleading listing?", "At the bottom of the listing, or in the footer under <a href=\"#jogi/bejelentes\">Report content</a>."]
                ] }
              ] }
        ]
    };

    // A témák a HELP_REND sorrendjében; amit itt nem írunk felül, a helpContent.js-ből jön
    const rend = HELP_REND.flatMap(g => g.temak);

    Object.keys(V9).forEach(ny => {
        const regi = HELP_CONTENT[ny] || [];
        HELP_CONTENT[ny] = rend
            .map(id => V9[ny].find(t => t.id === id) || regi.find(t => t.id === id))
            .filter(Boolean)
            .map(t => ({ ...t, lead: t.lead || HELP_LEAD[ny][t.id] || "", csoport: HELP_REND.find(g => g.temak.includes(t.id)).cim }));
    });

})();
