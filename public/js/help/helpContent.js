// ============================================================
//  Súgó – a tartalom (magyar, angol, román)
//
//  Témánként: { id, icon, title, admin?, intro?, sections: [{ h, p?, ul?, steps?, tip? }] }
//   p:     bekezdés (szöveg, egyszerű HTML: <b>, <i>, <a>)
//   ul:    felsorolás
//   steps: számozott lépések
//   tip:   kiemelt tipp
//  A "jo-tudni" téma a kezdőlapról átköltözött "Jó tudni" pontokat is mutatja
//  (homeGood1..6 kulcsok), ezeket a helpPage.js teszi hozzá.
// ============================================================

const HELP_CONTENT = {

    // ================================================================== MAGYAR
    hu: [
        {
            id: "kezdes", icon: "fa-solid fa-flag", title: "Első lépések",
            intro: "Az IngatlanPro egy város összes ingatlanhirdetését gyűjti egy helyre – bármelyik hirdetési oldalon vannak fent –, és piaci elemzést, értékbecslést ad hozzájuk.",
            sections: [
                { h: "Mit tudsz itt csinálni?", ul: [
                    "<b>Keresni</b>: egy város összes eladó vagy kiadó ingatlana egy listában, szűrőkkel, térképen.",
                    "<b>Összevetni az árakat</b>: a Piaci elemzés megmutatja az átlag- és medián €/m² árakat kerület, szobaszám, állapot szerint, és hogyan változnak.",
                    "<b>Becsülni</b>: az Értékbecslő megmondja, nagyjából mennyit ér egy ingatlan, és hogy egy kért ár drága-e.",
                    "<b>Hirdetni</b>: bejelentkezve feltöltheted a saját ingatlanodat, vagy egy másik oldal linkjéből kitöltjük az adatokat.",
                    "<b>Keresést feladni</b>: a „Keresek” oldalon leírhatod, mit keresel – az eladók válaszolhatnak."
                ] },
                { h: "Alapbeállítások", ul: [
                    "<b>Város</b>: a bal oldali keresőben (Hol? → Város). Az oldal megjegyzi a választásod.",
                    "<b>Nyelv</b>: a fejlécben EN / HU / RO. Magyarul a kerületek magyar, angolul és románul a román nevükkel látszanak.",
                    "<b>Sötét mód</b>: a hold ikon a fejlécben (telefonon a fiók menüben).",
                    "<b>Belépés</b>: böngészni belépés nélkül is lehet; kedvencekhez, hirdetésfeladáshoz, üzenetekhez kell fiók (e-mail vagy Google)."
                ] },
                { h: "Menü", p: "Nagy képernyőn a fejlécben, telefonon a bal felső lenyíló menüben éred el az oldalakat: Kezdőlap, Ingatlanok, Térkép, Piaci elemzés, Értékbecslő, Kedvencek, Keresek, Súgó." }
            ]
        },
        {
            id: "kereses", icon: "fa-solid fa-magnifying-glass", title: "Ingatlanok keresése",
            sections: [
                { h: "A kereső (bal oldalt)", p: "A kereső az Ingatlanok, a Térkép és a Piaci elemzés oldalon is ugyanaz – amit itt beállítasz, az mindhárom oldalon érvényes.", ul: [
                    "<b>Mit keresel?</b> Eladó vagy kiadó, és a típus: lakás, ház, telek, üzlethelyiség, iroda.",
                    "<b>Hol?</b> Város; lakásnál egy vagy több kerület (egyszerre több is bejelölhető, mindegyik mellett a hirdetések száma), háznál és teleknél a település (ha nem a városban van, hanem mellette) – szintén akár több.",
                    "<b>A környező falvak</b> hirdetései a „&lt;város&gt; és környéke” városban vannak (pl. Sepsiszentgyörgy és környéke). A városválasztó alatti link odavisz, és onnan vissza.",
                    "<b>Hely pontossága</b>: pontos hely, közelítő hely (csak a környék ismert), vagy nincs megadva.",
                    "<b>Paraméterek</b>: ár, alapterület, szobák, emelet (0 = földszint; 1–1 = csak első emelet), állapot, teleknél belterület / külterület.",
                    "<b>Duplikált hirdetések elrejtése</b>: ha ugyanaz az ingatlan több oldalon is fent van, csak egyszer látszik.",
                    "<b>Csak fényképes hirdetések</b>.",
                    "<b>Hirdetési oldal fül</b>: kiválaszthatod, melyik oldalról származó hirdetéseket lásd."
                ] },
                { h: "Nézetek", ul: [
                    "<b>Kártyák</b>: képpel, a legfontosabb adatokkal.",
                    "<b>Táblázat</b>: bármelyik oszlop szerint rendezhető (kattints az oszlop fejlécére).",
                    "<b>Térkép</b>: ugyanazok a találatok a térképen."
                ] },
                { h: "Keresés mentése és értesítés", steps: [
                    "Állítsd be a szűrőket.",
                    "Kattints a „Keresés mentése” gombra a kereső alján, és adj neki nevet.",
                    "Ha bekapcsolod az értesítést, naponta legfeljebb egyszer e-mailt kapsz az új találatokról.",
                    "A mentett kereséseidet a Fiókom → Mentett keresések alatt találod; egy kattintással visszatöltheted őket."
                ] },
                { h: "Jelölések a hirdetéseken", ul: [
                    "<b>Megtekintve</b>: ha be vagy jelentkezve, minden ingatlan, amit már megnyitottál, jelölést kap a kártyán, a térképen és a táblázatban – telefonon és gépen is ugyanúgy. A „Több szűrő” részben elrejtheted őket (Csak amit még nem láttam); a teljes lista és a törlés: Fiókom → Kereséseim → Megnézett ingatlanok.",
                    "<b>Új</b>: az elmúlt 3 napban került fel.",
                    "<b>Csökkent az ára</b>: az elmúlt 60 napban olcsóbb lett; látszik a régi ára és a csökkenés. Szűrni is lehet rá.",
                    "<b>Már nem elérhető</b>: a forrásoldalon levették. Ha ilyenre kattintasz, nálunk nyílik meg egy oldal hasonló ingatlanokkal. Ha te veszed észre, hogy egy hirdetés már nincs fent, visszatérve egy kattintással jelezheted."
                ] },
                { tip: "Telefonon a szűrők a „Szűrők” gombra nyílnak le; a Keresés gomb után maguktól becsukódnak, hogy lásd a találatokat." }
            ]
        },
        {
            id: "terkep", icon: "fa-solid fa-map-location-dot", title: "Térkép",
            sections: [
                { h: "Mit látsz a térképen?", ul: [
                    "Minden jelölő egy hirdetés; a <b>színe az állapotot</b> mutatja (a jelmagyarázat a térkép sarkában).",
                    "<b>Kör</b> jelzi a közelítő helyet: a hirdetés csak a környéket adja meg, az ingatlan a körön belül bárhol lehet.",
                    "<b>Számmal jelölt kör</b>: több hirdetés ugyanazon a ponton (ugyanaz az épület, vagy a hirdető iroda címe). Kattints rá, és listában látod mindet – így egyik sem bújik el a másik alatt.",
                    "A <b>halvány színes területek</b> a kerülethatárok (ahol az admin megrajzolta őket); a nevük a jelölők alatt van, nem takar el hirdetést.",
                    "Ha a <b>közelítő helyek</b> ki vannak kapcsolva, a térkép fölött szól, hány hirdetés rejtett – egy kattintással visszakapcsolható. A hely nélküli hirdetések a „Listában” gombbal nézhetők meg.",
                    "Kattints egy jelölőre: rövid adatlap, onnan megnyitható a teljes hirdetés."
                ] },
                { h: "Kerületek és a térkép", p: "Pontos helyű hirdetésnél a kerületet a megrajzolt határ dönti el – a hirdetés szövege ennél kevésbé számít. Ha két határ között kis rés maradt, a legközelebbi kerület számít (80 m-en belül). Egymásba lógó határoknál az a kerület, amelyiknek a pont mélyebben van a belsejében." }
            ]
        },
        {
            id: "hirdetes", icon: "fa-solid fa-rectangle-list", title: "Egy hirdetés adatlapja",
            sections: [
                { h: "Mi van az adatlapon?", ul: [
                    "Képek (nagyítható), ár, €/m², alapterület, szobák, emelet, állapot, építés éve.",
                    "Hely a térképen, a kerület vagy a település.",
                    "Az eredeti hirdetés linkje (és ha más oldalakon is fent van, azok is).",
                    "Ingatlanirodás hirdetésnél az iroda és az ügynök elérhetősége."
                ] },
                { h: "Mit tehetsz vele?", ul: [
                    "<b>Csillag</b>: a Kedvencek közé teszi.",
                    "<b>Üzenet</b>: kérdezhetsz a hirdetőtől (belépve).",
                    "<b>Értékbecslés</b>: az adataival megnyitja az Értékbecslőt – látod, drága-e.",
                    "<b>Bejelentés</b>: ha a hirdetés jogellenes vagy megtévesztő, jelezheted."
                ] }
            ]
        },
        {
            id: "piac", icon: "fa-solid fa-chart-line", title: "Piaci elemzés",
            intro: "Minden szám a bal oldali kereső szűrésére vonatkozik (típus, város, kerület, szobák, állapot...). Csak az ellenőrzött hirdetések számítanak – a hiányos vagy gyanús adatúak kimaradnak.",
            sections: [
                { h: "Jelenlegi piac", ul: [
                    "Darabszám, medián ár, átlag és medián €/m², tipikus ársáv (a középső 50%).",
                    "Bontások: kerület, állapot, szobaszám, emelet (háznál település) – táblázat és grafikon, a városátlagtól való eltéréssel.",
                    "A legolcsóbb négyzetméterárú hirdetések a szűrésben."
                ] },
                { h: "Előzmények (mentett piaci állapotok)", ul: [
                    "Minden hónapban <b>automatikusan</b> mentünk egy pillanatképet városonként és típusonként (az admin kézzel is menthet).",
                    "Válassz egy mentést, és megnézheted, milyen volt akkor a piac.",
                    "Az „Összevetés másik mentéssel” választóval két mentést tehetsz egymás mellé."
                ] },
                { h: "Ártrend és összevetés", p: "Megmutatja, hogyan változtak az árak hónapról hónapra (vagy negyedévenként) – nem csak a mentésekből, hanem közvetlenül a hirdetésekből.", ul: [
                    "<b>Mutató</b>: medián €/m² (a kilógó hirdetések nem húzzák el), átlag €/m², összetétellel korrigált €/m², medián ár, hirdetések száma, új hirdetések, azonos hirdetések árindexe.",
                    "<b>Bontás</b>: külön vonal szobaszám, kerület, állapot vagy emelet szerint.",
                    "<b>Szobák</b>: pl. csak a 2 szobás lakások trendje – ez felülírja a kereső szobaszám-szűrőjét.",
                    "<b>Időszak és felbontás</b>: tól–ig hónap, havi vagy negyedéves pontok."
                ] },
                { h: "Honnan jönnek az ártrend számai?", ul: [
                    "Minden hirdetésnél tudjuk, mikor került fel és mikor került le a piacról, és naplózzuk az ár minden változását.",
                    "Egy hónapban azok a hirdetések számítanak, amelyek abban a hónapban fent voltak – azon az áron, ami a hónap végén élt.",
                    "Az <b>összetétellel korrigált</b> €/m² kiszűri, ha egy hónapban például több volt a kis lakás (ami magasabb €/m²-t hozna áremelkedés nélkül is).",
                    "Az <b>azonos hirdetések árindexe</b> csak a mindkét időszakban fent lévő hirdetések saját árváltozását méri – ez a legtisztább árváltozás.",
                    "Ahol 5-nél kevesebb hirdetés van, a pont üres karikával látszik: ott óvatosan kell kezelni a számot."
                ] },
                { h: "Két időszak összevetése", steps: [
                    "Az „Ártrend és összevetés” fül alján add meg az A és a B időszakot (egy hónap, vagy tól–ig tartomány), pl. április és augusztus.",
                    "Kattints az Összevetés gombra.",
                    "Felül a fő számok változása, alatta szobaszám, kerület, állapot és emelet szerint – és hogy az azonos hirdetések ára mennyit változott."
                ] },
                { tip: "Az árnaplózás a mostani frissítéssel indult: a korábbi hónapokra a hirdetések felvételkori árát használjuk, az árváltozások innentől pontosan látszanak." }
            ]
        },
        {
            id: "ertekbecslo", icon: "fa-solid fa-calculator", title: "Értékbecslő",
            sections: [
                { h: "Használat", steps: [
                    "Válaszd ki az ügyletet (eladó / kiadó), a típust, a várost és ha tudod, a kerületet (a „… és környéke” városban a falut).",
                    "Add meg az alapterületet (kötelező; tizedessel is, pl. 48,8), a szobákat, az emeletet (és ha tudod, hány emeletes az épület), az állapotot és ha tudod, az építés évét.",
                    "Ha van kért ár, írd be – megmutatjuk, drága-e vagy olcsó.",
                    "Kattints a Becslés gombra. A becsléshez be kell jelentkezni (ingyenes): ha még nem vagy belépve, előbb a belépő ablak jön, és belépés után a becslés magától lefut – a kitöltött adatok megmaradnak."
                ] },
                { h: "Hogyan számol?", ul: [
                    "<b>Hasonlóság %-ban</b>: minden ellenőrzött hirdetéshez kiszámoljuk, mennyire hasonlít a tiédre – alapterület, szobák, állapot, kerület, emelet, épület (magas tömbház, építés éve). Új építésű és meglévő lakás alig hasonló egymáshoz.",
                    "<b>Kerületek árszintje</b>: a piaci statisztikából nézzük, hogy a te paramétereiddel (méret, szobák, állapot) mennyivel drágább vagy olcsóbb egyik kerület a másiknál. A nagyon más árszintű kerület hirdetése kevésbé hasonló, vagy egyáltalán nem számít.",
                    "<b>A leghasonlóbbak</b>: alapból 12 hirdetés, ha sok a nagyon hasonló (80 % fölött), akár 20, de legalább 6. Ezek saját €/m²-ét a hasonlóságukkal súlyozva átlagoljuk (az árakat nem számoljuk át); a kilógók kimaradnak.",
                    "<b>Becslés = súlyozott €/m² × alapterület.</b> A becslés és az ársáv (a súlyozott 20–80 %-os tartomány) mindig a felhasznált hirdetések árai között marad.",
                    "A táblázatban minden hasonlónál látod a hasonlóságot és a súlyát (mennyit számít a becslésben)."
                ] },
                { h: "Pontosabb, következetesebb becslés", ul: [
                    "<b>Újépítésű lakások külön</b>: egy olcsóbb negyedben is lehetnek drága új projektek – ezek nem húzzák fel a régebbi lakások becslését. Új lakásnál a becslés az új lakásokhoz hasonlít. Újnak számít, ami az elmúlt ~6 évben épült, „újépítésű” / „félkész” állapotú, vagy a címe szerint új projekt.",
                    "<b>Pontos alapterület</b>: a tizedes m² is számít, és a becslés folytonos – egy négyzetméterrel több csak kicsit változtat a €/m²-en, nem ugrik.",
                    "<b>Egy hirdetés becslése</b> („Értékbecslés erre”): a hirdetés saját ára és a más oldalon lévő példánya soha nem számít bele – akkor sem, ha közben átírod a méretet vagy az állapotot. A × gombbal veheted le a kötést.",
                    "<b>Állapot-sorrend</b>: jobb állapotra soha nem jön ki kisebb becslés.",
                    "<b>Kerületek következetesen</b>: meglévő lakásnál a kerület egyetlen szorzóval számít – ugyanaz a lakás két kerületben pontosan a két kerület szorzójának arányában különbözik, így egy olcsóbb kerület nem jöhet ki drágábbnak néhány véletlenül drága hirdetés miatt. A kerületek árszintjét az oldal szerkesztői is megadhatják, a becslés ezt a sorrendet betartja. (Újépítésűnél a konkrét projekt számít, ott a kerület hasonló hirdetései többet nyomnak.)",
                    "A városi és kerületi szám <b>medián</b> (a kilógó árak nem húzzák el), és a duplikált hirdetések csak egyszer számítanak."
                ] },
                { h: "Megbízhatóság és ársáv", ul: [
                    "<b>Magas</b>: sok nagyon hasonló hirdetés, a kerületből is.",
                    "<b>Közepes</b>: elég adat, de kevésbé hasonlók – vagy a modell elég adatból tanult.",
                    "<b>Alacsony</b>: kevés vagy eltérő hirdetés – tájékoztató jellegű.",
                    "Az ársáv a tipikus eltérést mutatja: a hasonló ingatlanok nagyjából fele ebbe esik."
                ] },
                { tip: "A becslés hirdetési (kért) árakon alapul, nem a tényleges eladási árakon – ezek általában néhány százalékkal alacsonyabbak." }
            ]
        },
        {
            id: "kedvencek", icon: "fa-solid fa-star", title: "Kedvencek és mentett keresések",
            sections: [
                { h: "Kedvencek", ul: [
                    "A csillaggal jelölt hirdetések a Kedvencek oldalon kártyákon látszanak, rendezhetők, és a levett hirdetés is jelölve marad.",
                    "A kedvencek a fiókodhoz tartoznak, bármelyik eszközön látod őket."
                ] },
                { h: "Mentett keresések", ul: [
                    "A kereső alján „Keresés mentése”.",
                    "Értesítés: naponta legfeljebb egy e-mail az új találatokról (a Fiókom oldalon kikapcsolható)."
                ] }
            ]
        },
        {
            id: "feladas", icon: "fa-solid fa-circle-plus", title: "Hirdetés feladása",
            sections: [
                { h: "Két út", ul: [
                    "<b>Link beolvasása</b>: ha az ingatlanod már fent van egy másik oldalon, illeszd be a linket – kitöltjük az adatokat, a képeket és ha lehet, a helyet.",
                    "<b>Kézi kitöltés</b>: minden adatot te adsz meg, és feltöltöd a képeket."
                ] },
                { h: "Lépések", steps: [
                    "Jelentkezz be, majd „Hirdetés feladása”.",
                    "Válaszd ki az ügyletet és a típust – csak az adott típusnál értelmes mezők látszanak.",
                    "Töltsd ki a kötelező mezőket (piros jelzés mutatja, mi hiányzik).",
                    "Jelöld meg a helyet a térképen (a jelölő húzható). Pontos helynél a kerület magától kitöltődik a kerülethatárok alapján.",
                    "Tölts fel képeket (a böngésző lekicsinyíti őket, nem kell külön).",
                    "Mentés: a mentés gomb az oldal alján mindig látszik, bárhol jársz az űrlapon. Később a Fiókom → Hirdetéseim alatt szerkesztheted vagy törölheted."
                ] },
                { h: "A hely pontos megadása", ul: [
                    "<b>Nagyítás</b>: a +/− gombok mellett görgővel is (állj meg egy pillanatra a térképen, vagy kattints rá), Ctrl + görgővel azonnal; telefonon és tableten két ujjal.",
                    "<b>Teljes képernyő</b>: a térkép sarkában vagy fölötte lévő gombbal a térkép kitölti a képernyőt – így könnyebb pontosan a házra kattintani. Esc vagy „Kész”: vissza.",
                    "<b>Címkereső</b>: írj be utcát (házszámmal), kerületet vagy falut – a kiválasztott város körül keres. Utcánál a térkép kiemeli az egész utcát, a házszámnál a házra ugrik; a messzi találatokat „messze” jelzi.",
                    "<b>A leírásból</b>: a címben és a leírásban szereplő utca / kerület / falu alapján teszi le a jelölőt – utána ellenőrizd, és ha kell, kattints a pontos helyre."
                ] },
                { tip: "Ha az ár nagyon eltér a hasonló hirdetésekétől, a hirdetés megjelenik, de az admin ellenőrzi az adatokat." }
            ]
        },
        {
            id: "keresek", icon: "fa-solid fa-bullhorn", title: "Keresek (vevői igények)",
            sections: [
                { h: "Ha vásárolni / bérelni szeretnél", steps: [
                    "A „Keresek” oldalon adj fel egy igényt: típus, város, kerületek, ár- és méretsáv, rövid leírás.",
                    "Az eladók és az irodák látják, és üzenetben ajánlhatnak ingatlant.",
                    "A válaszokat a Fiókom → Üzenetek alatt olvashatod."
                ] },
                { h: "Ha eladó vagy", p: "Nézd át a vevők igényeit, és válaszolj annak, akinek megfelel az ingatlanod – egy hirdetésedet is csatolhatod." }
            ]
        },
        {
            id: "fiok", icon: "fa-solid fa-circle-user", title: "Fiók és üzenetek",
            sections: [
                { h: "Fiókom", ul: [
                    "<b>Profil</b>: név, telefon, e-mail értesítések, jelszó.",
                    "<b>Hirdetéseim</b>: a feladott hirdetéseid, szerkesztés, törlés.",
                    "<b>Mentett keresések</b>, <b>keresési igényeim</b>, <b>üzenetek</b>."
                ] },
                { h: "Üzenetek", p: "A fejlécben a fiók ikonon piros szám jelzi az olvasatlan üzeneteket. Az üzenetek a hirdetéshez vagy az igényhez kapcsolódnak, így mindig látszik, miről szólnak." }
            ]
        },
        {
            id: "iroda", icon: "fa-solid fa-briefcase", title: "Ingatlanirodáknak",
            sections: [
                { h: "Ingatlanirodák listája", p: "A fejlécben az <a href=\"#irodak\">Irodák</a> oldalon látható minden ellenőrzött iroda. Név és város szerint kereshetsz; egy irodára kattintva megnyílik a profilja: weboldal, elérhetőségek, ügynökök és az iroda aktív hirdetései." },
                { h: "Iroda regisztrálása (ellenőrzéssel)", steps: [
                    "Irodák oldal → Iroda regisztrálása (vagy a menüben: Irodám kezelése → Új iroda).",
                    "Add meg a cég adószámát (CUI). A rendszer lekérdezi a román adóhatóság (ANAF) nyilvános adatbázisából a hivatalos nevet, a cégjegyzékszámot és a székhelyet. Nem létező, inaktív vagy megszűnt cég nem regisztrálható.",
                    "Töltsd ki a többi adatot: megjelenő név, telefon, e-mail, weboldal, logó.",
                    "Az admin jóváhagyása után az iroda megjelenik az irodák listájában és a hirdetéseken. Addig is kezelheted a hirdetéseket, de az iroda neve csak a jóváhagyás után látszik mások számára."
                ] },
                { tip: "Ha az iroda neve vagy adószáma megváltozik, újra jóvá kell hagyni – így nem lehet egy elfogadott irodát utólag kitalált névre átírni." },
                { h: "Munkatársak és ügynökök", ul: [
                    "Munkatársat e-mail címmel hívhatsz meg; a meghívást neki kell elfogadnia (a menüben jelzi a piros szám). Elfogadás előtt nem fér hozzá az irodához.",
                    "Ügynököket fiók nélkül is felvehetsz (név, telefon, e-mail): ők a hirdetéseken kapcsolattartóként jelennek meg."
                ] },
                { h: "Hirdetések kezelése", ul: [
                    "Hirdetésfeladáskor válaszd ki, hogy az iroda nevében hirdetsz, és melyik ügynök a felelős.",
                    "Saját hivatkozási szám, mappa / címke és belső megjegyzés (ezt csak az iroda látja).",
                    "Tömeges műveletek: ügynök hozzárendelése, mappába tétel, archiválás, eladottnak jelölés."
                ] }
            ]
        },
        {
            id: "jo-tudni", icon: "fa-solid fa-lightbulb", title: "Jó tudni",
            sections: [
                { h: "Gyakori kérdések", ul: [
                    "<b>Miért hiányzik egy hirdetés?</b> Lehet, hogy duplikátumként el van rejtve, vagy még ellenőrzésre vár, vagy a forrásoldalon már nem elérhető.",
                    "<b>Mit jelent a csillag (*) az állapot után?</b> Az állapotot a hirdetés szövegéből becsültük, nem a hirdető adta meg.",
                    "<b>Miért nem számít bele egy hirdetés a statisztikába?</b> Mert hiányos vagy gyanús az adata (pl. irreális €/m²), amíg az admin nem ellenőrzi.",
                    "<b>Mennyire friss az adat?</b> A figyelt oldalakat rendszeresen átnézzük; a már nem elérhető hirdetések lekerülnek."
                ] }
            ]
        },
        {
            id: "admin", icon: "fa-solid fa-user-shield", title: "Adminnak", admin: true,
            sections: [
                { h: "Mi hol van?", ul: [
                    "<b>Ma</b>: a teendők – ami vár, egy kattintásra.",
                    "<b>Hirdetések</b>: Ellenőrzésre vár, Hely-ellenőrzés, Állapot beállítása, Beolvasás, Bejelentések | Duplikátumok, Nem elérhető, Figyelt oldalak.",
                    "<b>Értékesítés</b>: Megbízások, Naptár, Fotók (a csapat helyszíni munkája: saját és átvett képek), Beállítások.",
                    "<b>Pénzügy, Irattár</b>: rendelések, díjbekérők, számlák, előfizetések, ügyfelek, kiadások, csomagok; az iratok.",
                    "<b>Partnerek</b>: Ingatlanirodák, Reklámfelületek.",
                    "<b>Rendszer</b>: Városok és kerületek, Város és környéke, Állapotok | Webhely, Csapat és jogosultságok, Karbantartás, Látogatottság.",
                    "Minden résznek saját címe van (pl. #admin/reklam), így a böngésző Vissza gombja és a frissítés is ugyanoda visz. Telefonon a menü egy lenyíló választó."
                ] },
                { h: "Ellenőrzésre vár", p: "A hiányos vagy gyanús adatú hirdetések, <b>városonként</b> (fent a városok fülei, darabszámmal). Billentyűkkel gyorsan végigmehetsz rajtuk; az AI-ellenőrzés (ha be van kapcsolva) javaslatot ad a javításra. A Nem elérhető hirdetések is városonként szűrhetők." },
                { h: "Állapot beállítása", ul: [
                    "Az állapot nélküli (vagy csak becsült, *-os) hirdetések egymás után, nagy képekkel.",
                    "<b>1–9</b> billentyű = állapot (az Állapotok lista sorrendjében), és jön a következő. <b>←/→</b> a képek, <b>S</b> kihagyás, <b>Z</b> visszavonás, <b>Enter</b> = a szövegből adott javaslat elfogadása.",
                    "<b>Rács nézet</b>: sok hirdetés egyszerre; kijelölheted őket, és egy kattintással mindre ugyanazt állíthatod.",
                    "A hirdetések táblázatában is: jelöld ki a sorokat, és a felső sávban állíthatsz állapotot."
                ] },
                { h: "Beolvasás, figyelt oldalak, duplikátumok", ul: [
                    "Beolvasás: egy hirdetés vagy egy teljes találati lista linkje.",
                    "Figyelt oldalak: időzítve újra átnézzük őket, az új hirdetések maguktól bekerülnek.",
                    "<b>Meglévő hirdetések ellenőrzése</b>: csak a már bent lévő hirdetéseket nézi meg a forrásoldalon (ár, elérhetőség, hiányzó adatok) – új hirdetést nem olvas be.",
                    "Duplikátumok: ugyanaz az ingatlan több oldalon – összevonhatod, vagy jelölheted, hogy nem ugyanaz.",
                    "<b>Nem elérhető</b>: minden átvett hirdetést naponta megnézünk a saját oldalán; amelyik már a keresőre vagy a térképre irányít át, lekerül. Itt látod oldalanként az állapotot, a látogatók jelzéseit, hogy miért került le egy hirdetés, és vissza is állíthatod."
                ] },
                { h: "Állapotok", ul: [
                    "Admin → Állapotok: az állapotok listája kód nélkül bővíthető (pl. újépítésű, félkész).",
                    "Minden állapotnak van magyar, román és angol neve, színe, szintje (sorrend és összehasonlítás), árszorzója (az értékbecsléshez) és kulcsszavai – ezekből ismeri fel a hirdetés szövegéből.",
                    "A beépített állapotok kikapcsolhatók, a sajátok törölhetők (a hirdetéseik ilyenkor másik állapotba sorolhatók).",
                    "A <b>Felismerés kipróbálása</b> mezőben megnézheted, mit ismer fel egy szövegből; a <b>Kitöltés a leírásokból</b> pótolja az állapot nélküli hirdetések állapotát (bizonytalan, *-os jelöléssel, hogy átnézhesd)."
                ] },
                { h: "Ingatlanirodák", ul: [
                    "Admin → Ingatlanirodák: az új és a módosított irodák jóváhagyásra várnak (az Áttekintésben teendőként is megjelennek).",
                    "Látod az ANAF-adatokat (hivatalos név, székhely, fő tevékenység, aktív-e); újra le is kérdezheted.",
                    "Jóváhagyás, elutasítás (indokkal) vagy felfüggesztés – az iroda vezetője látja a döntést és az indokot."
                ] },
                { h: "Webhely adatai", ul: [
                    "Admin → Webhely adatai: az üzemeltető adatai (név / cégnév, adószám, cím, kapcsolati e-mail, telefon).",
                    "Ezek jelennek meg automatikusan az Impresszumban, a Felhasználási feltételekben, az Adatvédelmi és a Süti-tájékoztatóban.",
                    "Cégnél az adószámból az ANAF-adatok egy gombnyomással kitölthetők. Ha a kapcsolati e-mail üres, az admin e-mail címe látszik."
                ] },
                { h: "Város és környéke", ul: [
                    "A város falvaiban lévő hirdetések (telek, ház, bármi) a „&lt;város&gt; és környéke” városba kerülnek, így nem torzítják a város statisztikáit és értékbecsléseit.",
                    "Létrehozás: Admin → Városok, kerületek → a város kártyáján „Létrehozás”, vagy Admin → Város és környéke.",
                    "Magától átkerül, ha a falu ismert (a „Hol van?” mezőből vagy a címből), vagy a pontos hely egyértelműen a városon kívül van – mentéskor, beolvasáskor és induláskor.",
                    "Admin → Város és környéke: a bizonytalan esetek (áthelyezés vagy „marad a városban”), a környék hirdetései falvanként (a falu javítása, vissza a városba), tömeges műveletek és térkép. A kézi döntést az automatika nem írja felül."
                ] },
                { h: "Hely-ellenőrzés", ul: [
                    "A beolvasás és az automatikus javítás ellenőrzi a hirdetési oldal pontját: ha messze van a várostól / a falutól, ha a leírásban szereplő utca vagy kerület máshol van, vagy ha csak a város „alapértelmezett” pontja (a hirdető nem jelölt helyet), a hirdetést a szöveg szerinti helyre teszi – vagy közelítő helyet ad.",
                    "Admin → Hirdetések → Hely-ellenőrzés, két rész. <b>Pontos hely nélkül</b>: a térképen nem szereplő vagy csak közelítő helyű hirdetések egy munkasorban, városonként. Balra a sor, jobbra a hirdetés képe és leírása – a helynevek (utca, tér, negyed) kiemelve, kattintásra a térkép rájuk keres –, mellette a térkép címkeresővel, „A leírásból” javaslattal és <b>Műhold</b> nézettel. <b>Mentés és következő</b> (Ctrl+Enter), <b>Kihagyás</b> (Ctrl+→), <b>Így marad</b> (a közelítő hely rendben van), <b>Nem található</b>. Nem kell a Google Térkép és az oldal között ugrálni.",
                    "<b>Áthelyezett</b>: amit az automatika máshová tett, városonként és okonként; a térképen piros az eredeti, zöld az új pont. <b>Rendben</b>: eltűnik a listából. <b>Vissza az eredetire</b>: a régi pont (és kerület) visszakerül, és az automatika többé nem mozgatja.",
                    "<b>Kézi hely</b>: ha egyik pont sem jó, egy ablakban helyben megadod a helyeset (kattintás a térképre, címkereső, „A leírásból”, pontos / közelítő, kerület, vagy „Nincs pontos hely”) – a hirdetést nem kell megnyitni. Utána az automatika nem mozgatja.",
                    "Amit ember tett le a térképen (hirdetésfeladás, ellenőrzés), azt az automatika soha nem mozgatja."
                ] },
                { h: "Csapat: városra szóló jogok", ul: [
                    "Admin → Rendszer → Csapat és jogosultságok: a munkatárs a saját fiókjával belépve csak a neki kiadott részeket látja.",
                    "A hirdetések ellenőrzése (ellenőrzésre vár, hely-ellenőrzés, állapot, nem elérhetők, bejelentések) <b>városra</b> is kiadható: a városi sorban pipáld be az „Ellenőrzés ebben a városban” jogot. Ilyenkor csak azoknak a városoknak a hirdetéseit látja és szerkesztheti; több városhoz adj több sort.",
                    "A duplikátumok és a tömeges műveletek csak az egész oldalra kapott ellenőrzési joggal érhetők el."
                ] },
                { h: "Pénzügyek", ul: [
                    "Admin → Pénzügyek: a weboldal bevételei és kiadásai rendszerezve. <b>Ügyfél</b> (iroda, magánszemély, reklámozó cég – regisztrált irodából / fiókból vagy az ANAF-ból kitölthető), <b>díjcsomag</b> (árlista és jogok), <b>előfizetés</b> (ki, mit, mennyiért, mikor esedékes), <b>díjbekérő</b> (tételes, sorszámozott: DB-2026-0001), <b>kiadás</b>.",
                    "Díjbekérő: nyomtatás / PDF, küldés e-mailben, Fizetve (dátum, fizetési mód, hivatalos számla száma), sztornó, másolat. A kiállítottat nem lehet törölni (folytonos sorszám), csak sztornózni.",
                    "Előfizetés: a „Következő díjbekérő” napja előtt pár nappal elkészül a következő időszak díjbekérője – gombbal, vagy ha a Számlázási beállításokban bekapcsolod, magától.",
                    "Reklámfelületek: az áras reklámokhoz, amelyeknek még nincs díjbekérője, az Áttekintés teendőként jelzi – egy kattintással elkészíthető.",
                    "Jogok: a csomag adhat hirdetésszámot, extra hirdetéseket, reklámmentes oldalt (belépve nem lát reklámot), részletes statisztikát, kiemelést. A <b>hirdetésszám-korlát</b> csak a „Díjak érvényesítése” kapcsolóval él (az „Előnézet” megmutatja, kiket érintene).",
                    "Export: a díjbekérők és a kiadások CSV-ben (Excel), a könyvelőnek. Fontos: a hivatalos számlát Romániában az e-Factura rendszeren kell kiállítani (pl. SmartBill, Oblio) – ennek számát írd a díjbekérőhöz."
                ] },
                { h: "Reklámfelületek", ul: [
                    "15 reklámhely, mindegyik a tartalom között (sosem fölötte), „Hirdetés” felirattal: kezdőlap (fent és lent), Ingatlanok (a találatok fölött, a kártyák között kártya méretben és egy teljes széles sorban, a kereső alatt álló formában, ami görgetéskor is látszik), térkép alatt, a hirdetés oldalán (jobb oldalt és a térkép alatt), értékbecslő (az űrlap alatt és az eredménynél), piaci elemzés (fent és lent), ingatlanirodák, keresési igények.",
                    "Admin → Partnerek, reklám → Reklámfelületek: <b>reklámok</b> feltöltése (a hirdető képe + telefonos kép, hova vigyen a kattintás, mely helyeken, mettől meddig, súly, saját jegyzet és ár), másolat, ki-be kapcsolás, napi és helyenkénti statisztika (megjelenés, kattintás, átkattintási arány – süti nélkül).",
                    "Ugyanitt: a reklámhelyek oldalanként a méretükkel és azzal, ami most fut rajtuk; helyenként kikapcsolhatók, vagy elrejthető a „Bérelhető reklámfelület” helyőrző; az érdeklődő hirdetők e-mail címe.",
                    "A szerkesztő megmutatja, mely helyek illenek a kép arányához, és ajánlott képméreteket ad (a hely kétszerese)."
                ] },
                { h: "Városok, kerületek, kerülethatárok", ul: [
                    "A kerületeknek magyar és román nevük, és más oldalakon használt neveik (aliasok) vannak.",
                    "A határ megrajzolása: kattints a térképre, a pontok húzhatók; a szomszéd kerület pontjaihoz tapad.",
                    "<b>Ellenőrzés</b> gomb: listázza a pontos helyű hirdetéseket, amelyek kerülete eltér a térképtől, vagy egyik határon sincsenek belül.",
                    "<b>Újrasorolás</b>: a határok szerint igazítja a kerületeket (induláskor és mentéskor magától is lefut)."
                ] },
                { h: "Piaci mentések és értékbecslő", ul: [
                    "Havonta automatikus piaci mentés készül; kézzel az Előzmények fülön menthetsz.",
                    "Karbantartás → „Értékbecslő pontossága”: a valós adatokon méri a becslő hibáját (minden hirdetést a többi alapján becsül) az első, az előző és a mostani módszerrel, a meglévő és az újépítésű lakásokra külön, és hogy 1 m² mennyit változtat a €/m²-en."
                ] }
            ]
        },
        {
            id: "jogi", icon: "fa-solid fa-scale-balanced", title: "Adatvédelem és jogi",
            sections: [
                { h: "Dokumentumok", ul: [
                    "<a href=\"#jogi/aszf\">Felhasználási feltételek</a>",
                    "<a href=\"#jogi/adatvedelem\">Adatvédelmi tájékoztató</a>",
                    "<a href=\"#jogi/sutik\">Sütik</a>",
                    "<a href=\"#jogi/impresszum\">Impresszum</a>",
                    "<a href=\"#jogi/bejelentes\">Tartalom bejelentése</a>"
                ] }
            ]
        }
    ],

    // ================================================================== ENGLISH
    en: [
        {
            id: "kezdes", icon: "fa-solid fa-flag", title: "Getting started",
            intro: "IngatlanPro collects every property listing of a city in one place – whichever site it is on – and adds market analysis and valuation.",
            sections: [
                { h: "What can you do here?", ul: [
                    "<b>Search</b>: all properties for sale or rent in a city in one list, with filters and a map.",
                    "<b>Compare prices</b>: Market analysis shows average and median €/m² by district, room count and condition, and how they change.",
                    "<b>Estimate</b>: the Valuation tool tells you roughly what a property is worth and whether an asking price is high.",
                    "<b>Post</b>: when signed in you can upload your own property, or we fill in the data from another site's link.",
                    "<b>Post a search request</b>: on the “Wanted” page describe what you are looking for – sellers can answer."
                ] },
                { h: "Basic settings", ul: [
                    "<b>City</b>: in the search panel on the left (Where? → City). Your choice is remembered.",
                    "<b>Language</b>: EN / HU / RO in the header. In English and Romanian districts show their Romanian name.",
                    "<b>Dark mode</b>: the moon icon in the header (on phones in the account menu).",
                    "<b>Sign in</b>: browsing works without an account; favourites, posting and messages need one (e-mail or Google)."
                ] },
                { h: "Menu", p: "On large screens the pages are in the header, on phones in the drop-down menu at the top left: Home, Properties, Map, Market analysis, Valuation, Favourites, Wanted, Help." }
            ]
        },
        {
            id: "kereses", icon: "fa-solid fa-magnifying-glass", title: "Searching properties",
            sections: [
                { h: "The search panel (left)", p: "The search panel is shared by the Properties, Map and Market analysis pages – what you set here applies on all three.", ul: [
                    "<b>What are you looking for?</b> For sale or for rent, and the type: apartment, house, land, commercial space, office.",
                    "<b>Where?</b> City; for apartments one or more districts (tick several at once – each shows its number of listings), for houses and land the locality (if it is next to the city, not in it) – also several.",
                    "<b>The surrounding villages</b>: their listings are in the „&lt;city&gt; és környéke” city (e.g. Sepsiszentgyörgy és környéke). The link below the city choice takes you there and back.",
                    "<b>Location accuracy</b>: exact, approximate (only the area is known), or not given.",
                    "<b>Parameters</b>: price, floor area, rooms, floor (0 = ground floor; 1–1 = first floor only), condition, for land intra-/extra-muros.",
                    "<b>Hide duplicate listings</b>: a property posted on several sites shows only once.",
                    "<b>Only listings with photos</b>.",
                    "<b>Listing site tab</b>: choose which sites' listings you want to see."
                ] },
                { h: "Views", ul: [
                    "<b>Cards</b>: with a photo and the key data.",
                    "<b>Table</b>: sortable by any column (click the header).",
                    "<b>Map</b>: the same results on a map."
                ] },
                { h: "Saving a search and alerts", steps: [
                    "Set the filters.",
                    "Click “Save search” at the bottom of the panel and give it a name.",
                    "With alerts on you get at most one e-mail a day about new matches.",
                    "Your saved searches are under My account → Saved searches; load them back with one click."
                ] },
                { h: "Marks on the listings", ul: [
                    "<b>Viewed</b>: when you are logged in, every property you have already opened is marked on the card, on the map and in the table – the same on your phone and computer. Under “More filters” you can hide them (Only ones I haven't seen); the full list and deleting: My account → My searches → Viewed properties.",
                    "<b>New</b>: added in the last 3 days.",
                    "<b>Price reduced</b>: it got cheaper in the last 60 days; you can see the old price and the drop. You can filter for it too.",
                    "<b>No longer available</b>: it was taken down on the original site. If you click one, a page with similar properties opens here. If you notice that a listing is gone, you can tell us with one click when you come back."
                ] },
                { tip: "On phones the filters open with the “Filters” button and close after you press Search, so you can see the results." }
            ]
        },
        {
            id: "terkep", icon: "fa-solid fa-map-location-dot", title: "Map",
            sections: [
                { h: "What is on the map?", ul: [
                    "Each marker is a listing; its <b>colour shows the condition</b> (legend in the corner).",
                    "A <b>circle</b> means an approximate location: the listing only gives the area, the property can be anywhere inside.",
                    "A <b>circle with a number</b>: several listings at the same point (the same building, or the agency's address). Click it to see them all in a list – none hides under another.",
                    "The <b>light coloured areas</b> are district borders (where the admin has drawn them); their names are below the markers, they never cover a listing.",
                    "If <b>approximate locations</b> are switched off, a note above the map says how many listings are hidden – one click switches them back. Listings without a location can be opened with the „List them” button.",
                    "Click a marker for a short card and open the full listing from there."
                ] },
                { h: "Districts and the map", p: "For listings with an exact location the drawn border decides the district – the listing text matters less. If a small gap was left between two borders, the nearest district counts (within 80 m). Where borders overlap, the district the point is deeper inside wins." }
            ]
        },
        {
            id: "hirdetes", icon: "fa-solid fa-rectangle-list", title: "A listing's page",
            sections: [
                { h: "What is on it?", ul: [
                    "Photos (zoomable), price, €/m², floor area, rooms, floor, condition, year built.",
                    "Location on the map, district or locality.",
                    "Link to the original listing (and to other sites where it is also posted).",
                    "For agency listings the agency's and agent's contact details."
                ] },
                { h: "What can you do?", ul: [
                    "<b>Star</b>: adds it to Favourites.",
                    "<b>Message</b>: ask the advertiser (signed in).",
                    "<b>Valuation</b>: opens the Valuation tool with its data – see whether it is expensive.",
                    "<b>Report</b>: flag it if it is illegal or misleading."
                ] }
            ]
        },
        {
            id: "piac", icon: "fa-solid fa-chart-line", title: "Market analysis",
            intro: "Every number follows the search panel's filters (type, city, district, rooms, condition...). Only verified listings count – those with missing or suspicious data are left out.",
            sections: [
                { h: "Current market", ul: [
                    "Count, median price, average and median €/m², typical price range (the middle 50%).",
                    "Breakdowns: district, condition, rooms, floor (locality for houses) – table and chart, with the difference from the city average.",
                    "The listings with the lowest price per m² in the search."
                ] },
                { h: "History (saved market states)", ul: [
                    "Every month a snapshot is saved <b>automatically</b> per city and type (the admin can also save manually).",
                    "Pick a snapshot to see what the market was like then.",
                    "Use “Compare with another snapshot” to put two side by side."
                ] },
                { h: "Price trend & comparison", p: "Shows how prices changed month by month (or by quarter) – computed directly from the listings, not only from snapshots.", ul: [
                    "<b>Indicator</b>: median €/m² (outliers don't skew it), average €/m², mix-adjusted €/m², median price, number of listings, new listings, same-listing price index.",
                    "<b>Split</b>: a separate line per room count, district, condition or floor.",
                    "<b>Rooms</b>: e.g. only 2-room apartments – overrides the search panel's room filter.",
                    "<b>Period and resolution</b>: from–to month, monthly or quarterly points."
                ] },
                { h: "Where do the trend numbers come from?", ul: [
                    "For every listing we know when it went on and came off the market, and we log every price change.",
                    "A month includes the listings that were on the market in that month – at the price valid at the end of the month.",
                    "The <b>mix-adjusted</b> €/m² removes the effect of, say, more small flats in one month (which would raise €/m² without any price increase).",
                    "The <b>same-listing price index</b> only measures price changes of listings present in both periods – the cleanest price change.",
                    "Where there are fewer than 5 listings the point is drawn hollow: treat that number with care."
                ] },
                { h: "Comparing two periods", steps: [
                    "At the bottom of the “Price trend & comparison” tab set period A and B (one month or a from–to range), e.g. April and August.",
                    "Click Compare.",
                    "At the top the change of the main figures, below by rooms, district, condition and floor – and how much the same listings' prices changed."
                ] },
                { tip: "Price logging started with this update: for earlier months the price at the time of listing is used; from now on price changes are tracked exactly." }
            ]
        },
        {
            id: "ertekbecslo", icon: "fa-solid fa-calculator", title: "Valuation",
            sections: [
                { h: "How to use it", steps: [
                    "Choose sale / rent, the type, the city and, if you know it, the district (in a „… és környéke” city the village).",
                    "Enter the floor area (required; decimals too, e.g. 48.8), rooms, floor (and if you know, how many floors the building has), condition and, if you know it, the year built.",
                    "If there is an asking price, enter it – we show whether it is high or low.",
                    "Click Estimate. You need to log in for an estimate (free): if you are not logged in yet, the login window comes first, and after logging in the estimate runs by itself – what you filled in stays."
                ] },
                { h: "How is it calculated?", ul: [
                    "<b>Similarity in %</b>: for every verified listing we compute how similar it is to yours – floor area, rooms, condition, district, floor, building (tall block, year built). New builds and existing homes are hardly similar to each other.",
                    "<b>District price levels</b>: from the market statistics we see how much more or less expensive one district is than another for your parameters (size, rooms, condition). Listings from very differently priced districts count as less similar, or not at all.",
                    "<b>The most similar ones</b>: 12 listings by default, up to 20 if many are very similar (above 80 %), at least 6. Their own €/m² is averaged, weighted by similarity (prices are not converted); outliers are left out.",
                    "<b>Estimate = weighted €/m² × floor area.</b> The estimate and the range (weighted 20–80 % band) always stay within the prices of the listings used.",
                    "The table shows each listing's similarity and weight (how much it counts in the estimate)."
                ] },
                { h: "More accurate, more consistent", ul: [
                    "<b>New builds separately</b>: a cheaper neighbourhood can have expensive new projects – they do not push up the estimate of older flats. A new flat is compared with new ones. New = built in the last ~6 years, in „new build” / „unfinished” condition, or a new project by its title.",
                    "<b>Exact floor area</b>: decimals count and the estimate is continuous – one square metre more changes the €/m² only a little, it does not jump.",
                    "<b>Estimating a listing</b> („Valuate this property”): the listing's own price and its copies on other sites are never counted – not even if you change the size or the condition. The × button removes the link.",
                    "<b>Condition order</b>: a better condition never gets a lower estimate.",
                    "<b>Consistent districts</b>: for an existing flat the district counts through a single multiplier – the same flat in two districts differs exactly by the ratio of the two districts' multipliers, so a cheaper district cannot come out dearer because of a few accidentally expensive listings. The site's editors can also set the districts' price levels, and the estimate keeps that order. (For a new build the specific project matters, so the district's similar listings weigh more there.)",
                    "City and district figures are <b>medians</b> (outliers do not distort them), and duplicate listings count only once."
                ] },
                { h: "Confidence and range", ul: [
                    "<b>High</b>: many very similar listings, also from the district.",
                    "<b>Medium</b>: enough data but less similar – or the model learned from enough data.",
                    "<b>Low</b>: few or different listings – indicative only.",
                    "The range shows the typical spread: about half of similar properties fall inside it."
                ] },
                { tip: "The estimate is based on asking prices, not actual sale prices – those are usually a few percent lower." }
            ]
        },
        {
            id: "kedvencek", icon: "fa-solid fa-star", title: "Favourites and saved searches",
            sections: [
                { h: "Favourites", ul: [
                    "Starred listings are shown as cards on the Favourites page; you can sort them, and a listing that was taken down stays marked.",
                    "Favourites belong to your account – you see them on any device."
                ] },
                { h: "Saved searches", ul: [
                    "“Save search” at the bottom of the search panel.",
                    "Alerts: at most one e-mail a day about new matches (can be turned off on My account)."
                ] }
            ]
        },
        {
            id: "feladas", icon: "fa-solid fa-circle-plus", title: "Posting a listing",
            sections: [
                { h: "Two ways", ul: [
                    "<b>Read a link</b>: if your property is already on another site, paste the link – we fill in the data, photos and, if possible, the location.",
                    "<b>Fill in by hand</b>: you enter everything and upload the photos."
                ] },
                { h: "Steps", steps: [
                    "Sign in, then “Post a listing”.",
                    "Choose the deal and the type – only the fields that make sense for it are shown.",
                    "Fill in the required fields (red marks show what is missing).",
                    "Mark the location on the map (the marker can be dragged). With an exact location the district is filled in from the district borders.",
                    "Upload photos (the browser resizes them).",
                    "Save: the save button is always visible at the bottom of the page, wherever you are in the form. Later you can edit or delete it under My account → My listings."
                ] },
                { h: "Setting the exact location", ul: [
                    "<b>Zoom</b>: besides the +/− buttons, with the mouse wheel too (rest on the map for a moment or click it), right away with Ctrl + wheel; on phones and tablets with two fingers.",
                    "<b>Full screen</b>: with the button on or above the map the map fills the screen – it is easier to click exactly on the house. Esc or “Done”: back.",
                    "<b>Address search</b>: type a street (with number), a district or a village – it searches around the chosen city. For a street the map highlights the whole street, for a house number it jumps to the house; far results are marked “far”.",
                    "<b>From the description</b>: places the pin by the street / district / village in the title and the description – then check it and click the exact spot if needed."
                ] },
                { tip: "If the price differs a lot from similar listings, the listing still appears, but the admin checks the data." }
            ]
        },
        {
            id: "keresek", icon: "fa-solid fa-bullhorn", title: "Wanted (buyer requests)",
            sections: [
                { h: "If you want to buy / rent", steps: [
                    "On the “Wanted” page post a request: type, city, districts, price and size range, short description.",
                    "Sellers and agencies see it and can offer a property by message.",
                    "Read the answers under My account → Messages."
                ] },
                { h: "If you are selling", p: "Look through buyers' requests and answer the ones your property fits – you can attach one of your listings." }
            ]
        },
        {
            id: "fiok", icon: "fa-solid fa-circle-user", title: "Account and messages",
            sections: [
                { h: "My account", ul: [
                    "<b>Profile</b>: name, phone, e-mail alerts, password.",
                    "<b>My listings</b>: your listings, edit, delete.",
                    "<b>Saved searches</b>, <b>my requests</b>, <b>messages</b>."
                ] },
                { h: "Messages", p: "A red number on the account icon shows unread messages. Messages belong to a listing or a request, so it is always clear what they are about." }
            ]
        },
        {
            id: "iroda", icon: "fa-solid fa-briefcase", title: "For real estate agencies",
            sections: [
                { h: "List of agencies", p: "The <a href=\"#irodak\">Agencies</a> page in the header shows every verified agency. Search by name and city; click an agency to open its profile: website, contact details, agents and the agency's active listings." },
                { h: "Registering an agency (with verification)", steps: [
                    "Agencies page → Register your agency (or in the menu: Manage my agency → New agency).",
                    "Enter the company's tax ID (CUI). The site looks up the official name, trade register number and registered office in the public database of the Romanian tax authority (ANAF). Non-existent, inactive or dissolved companies cannot be registered.",
                    "Fill in the rest: display name, phone, e-mail, website, logo.",
                    "Once the admin approves it, the agency appears in the agency list and on its listings. Until then you can already manage listings, but the agency name is shown to others only after approval."
                ] },
                { tip: "If the agency's name or tax ID changes, it has to be approved again – so an approved agency cannot later be renamed to something made up." },
                { h: "Colleagues and agents", ul: [
                    "Invite a colleague by e-mail; they have to accept the invitation (a red number in the menu shows it). Before accepting they have no access to the agency.",
                    "Agents can be added without an account (name, phone, e-mail): they appear as contacts on the listings."
                ] },
                { h: "Managing listings", ul: [
                    "When posting, choose to post on behalf of the agency and which agent is responsible.",
                    "Own reference number, folder / tag and internal note (only the agency sees it).",
                    "Bulk actions: assign agent, move to folder, archive, mark as sold."
                ] }
            ]
        },
        {
            id: "jo-tudni", icon: "fa-solid fa-lightbulb", title: "Good to know",
            sections: [
                { h: "Frequently asked questions", ul: [
                    "<b>Why is a listing missing?</b> It may be hidden as a duplicate, waiting for review, or no longer available on the source site.",
                    "<b>What does the asterisk (*) after the condition mean?</b> The condition was estimated from the listing text, not given by the advertiser.",
                    "<b>Why doesn't a listing count in the statistics?</b> Its data is missing or suspicious (e.g. unrealistic €/m²) until the admin checks it.",
                    "<b>How fresh is the data?</b> Watched sites are checked regularly; listings no longer available are removed."
                ] }
            ]
        },
        {
            id: "admin", icon: "fa-solid fa-user-shield", title: "For the admin", admin: true,
            sections: [
                { h: "Where is what?", ul: [
                    "<b>Today</b>: your to-dos – whatever is waiting, one click away.",
                    "<b>Listings</b>: Needs review, Location check, Set condition, Import, Reports | Duplicates, Not available, Watched sites.",
                    "<b>Sales</b>: Mandates, Calendar, Photos (the team's field work: own and taken-over images), Settings.",
                    "<b>Finance, Archive</b>: orders, proformas, invoices, subscriptions, customers, expenses, packages; the documents.",
                    "<b>Partners</b>: Real estate agencies, Ad spaces.",
                    "<b>System</b>: Cities and districts, City & surroundings, Conditions | Website, Team and permissions, Maintenance, Site statistics.",
                    "Every part has its own address (e.g. #admin/reklam), so the browser's Back button and reloading take you to the same place. On phones the menu is a drop-down."
                ] },
                { h: "Needs review", p: "Listings with missing or suspicious data, <b>city by city</b> (tabs with counts on top). Go through them quickly with the keyboard; the AI check (if enabled) suggests fixes. Not available listings can be filtered by city too." },
                { h: "Set condition", ul: [
                    "Listings without condition (or only estimated, with *) one after another, with large photos.",
                    "<b>1–9</b> keys = condition (in the order of the Conditions list), then the next one comes. <b>←/→</b> photos, <b>S</b> skip, <b>Z</b> undo, <b>Enter</b> = accept the suggestion from the text.",
                    "<b>Grid view</b>: many listings at once; select them and set the same condition for all with one click.",
                    "Also in the listings table: select rows and set the condition in the bar above."
                ] },
                { h: "Import, watched sites, duplicates", ul: [
                    "Import: the link of one listing or of a whole results page.",
                    "Watched sites: checked again on a schedule, new listings are added automatically.",
                    "<b>Check existing listings</b>: only looks at listings already in the database on their source site (price, availability, missing data) – it does not import new ones.",
                    "Duplicates: the same property on several sites – merge, or mark as different.",
                    "<b>Not available</b>: we check every imported listing on its own page once a day; if it now redirects to the search or the map, it is taken down. Here you see the state per site, the visitors' reports and why a listing was taken down, and you can restore it."
                ] },
                { h: "Conditions", ul: [
                    "Admin → Conditions: the list of conditions can be extended without code (e.g. new build, unfinished).",
                    "Each condition has a Hungarian, Romanian and English name, a colour, a level (order and comparison), a price multiplier (for the valuation) and keywords – these are used to recognise it in the listing text.",
                    "Built-in conditions can be switched off, your own ones deleted (their listings can be moved to another condition).",
                    "<b>Try the detection</b> shows what is recognised from a text; <b>Fill in from descriptions</b> fills in the condition of listings that have none (marked as uncertain, with *, so you can review them)."
                ] },
                { h: "Real estate agencies", ul: [
                    "Admin → Real estate agencies: new and changed agencies wait for approval (also shown as a to-do on the Overview).",
                    "You see the ANAF data (official name, registered office, main activity, active or not) and can look it up again.",
                    "Approve, reject (with a reason) or suspend – the agency manager sees the decision and the reason."
                ] },
                { h: "Website details", ul: [
                    "Admin → Website details: the operator's details (name / company name, tax ID, address, contact e-mail, phone).",
                    "They appear automatically in the Legal notice, the Terms of use, the Privacy and the Cookie policy.",
                    "For a company, the ANAF data can be filled in from the tax ID with one click. If the contact e-mail is empty, the admin's e-mail address is shown."
                ] },
                { h: "City & surroundings", ul: [
                    "Listings in the city's villages (plots, houses, anything) go to the „&lt;city&gt; és környéke” city, so they do not distort the city's statistics and valuations.",
                    "Create it: Admin → Cities, districts → „Create” on the city's card, or Admin → City & surroundings.",
                    "A listing moves automatically if its village is known (from the „Where is it?” field or the title) or its exact location is clearly outside the city – at saving, at import and at start-up.",
                    "Admin → City & surroundings: the uncertain cases (move or „stays in the city”), the listings of the surroundings by village (fix the village, back to the city), bulk actions and a map. Manual decisions are never overridden."
                ] },
                { h: "Location check", ul: [
                    "Import and the automatic fix check the listing site's pin: if it is far from the city / village, if the street or district in the description is elsewhere, or if it is only the city's “default” point (the advertiser did not mark a location), the listing is moved to the place the text says – or gets an approximate location.",
                    "Admin → Listings → Location check, two parts. <b>No exact location</b>: listings not on the map or only approximate, in a work queue by city. The queue on the left, the listing's photo and description on the right – place names (street, square, area) highlighted, click one and the map searches for it – next to the map with address search, “From the description” and a <b>Satellite</b> view. <b>Save and next</b> (Ctrl+Enter), <b>Skip</b> (Ctrl+→), <b>Keep as is</b> (the approximate place is fine), <b>Can't be found</b>. No more jumping between Google Maps and the site.",
                    "<b>Moved</b>: what the automation relocated, by city and reason; on the map red is the original, green the new point. <b>Fine</b>: it leaves the list. <b>Put back</b>: the old point (and district) comes back and the automation never moves it again.",
                    "<b>Set by hand</b>: if neither point is right, set the correct one in a window right there (click on the map, address search, “From the description”, exact / approximate, district, or “No exact location”) – no need to open the listing. After that the automation does not move it.",
                    "What a person placed on the map (posting, review) is never moved by the automation."
                ] },
                { h: "Team: permissions per city", ul: [
                    "Admin → System → Team and permissions: a team member logging in with their own account sees only the parts you gave them.",
                    "Listing review (needs review, location check, condition, not available, reports) can be given <b>for a city</b> too: tick “Review in this city” in the city row. They then see and edit only those cities' listings; add more rows for more cities.",
                    "Duplicates and bulk actions need the review right for the whole site."
                ] },
                { h: "Finance", ul: [
                    "Admin → Finance: the site's income and expenses in order. <b>Customer</b> (agency, private person, advertiser – fillable from a registered agency / account or from ANAF), <b>package</b> (price list and rights), <b>subscription</b> (who, what, how much, when due), <b>proforma</b> (itemised, numbered: DB-2026-0001), <b>expense</b>.",
                    "Proforma: print / PDF, send by e-mail, Paid (date, payment method, official invoice number), cancel, copy. An issued one cannot be deleted (continuous numbering), only cancelled.",
                    "Subscription: a few days before the “Next proforma” date the next period's proforma is created – with a button, or automatically if switched on in Billing settings.",
                    "Ad spaces: priced ads without a proforma show up as a to-do in the overview – one click creates it.",
                    "Rights: a package can give a listing count, extra listings, an ad-free site (no ads when signed in), detailed statistics, featuring. The <b>listing limit</b> only applies with the “Enforce the fees” switch (the “Preview” shows who it would affect).",
                    "Export: proformas and expenses as CSV (Excel) for the accountant. Note: in Romania the official invoice must be issued through e-Factura (e.g. SmartBill, Oblio) – write its number on the proforma."
                ] },
                { h: "Ad spaces", ul: [
                    "15 ad places, each between the content (never over it), labelled “Ad”: home page (top and bottom), Properties (above the results, among the cards in card size and in one full-width row, a tall one below the search that stays visible when scrolling), below the map, on the listing page (right side and below the map), valuation (below the form and with the result), market analysis (top and bottom), agencies, buyer requests.",
                    "Admin → Partners & ads → Ad spaces: upload <b>ads</b> (the advertiser's image + a phone image, where a click goes, which places, from when to when, weight, your own note and price), duplicate, switch on/off, daily and per-place statistics (views, clicks, click-through rate – without cookies).",
                    "Also there: the ad places by page with their size and what runs on them now; each can be switched off or its “Ad space for rent” placeholder hidden; the e-mail address for interested advertisers.",
                    "The editor shows which places fit the image's proportions and recommends image sizes (twice the place)."
                ] },
                { h: "Cities, districts, district borders", ul: [
                    "Districts have a Hungarian and a Romanian name, plus names used on other sites (aliases).",
                    "Drawing a border: click on the map, points can be dragged; they snap to the neighbouring district's points.",
                    "<b>Check</b> button: lists listings with an exact location whose district differs from the map, or that are outside every border.",
                    "<b>Re-sort</b>: aligns districts to the borders (also runs automatically at start-up and when saving)."
                ] },
                { h: "Market snapshots and valuation", ul: [
                    "A market snapshot is saved automatically every month; save manually on the History tab.",
                    "Maintenance → “Valuation accuracy”: measures the estimator's error on the real data (each listing estimated from the others) with the first, the previous and the current method, separately for existing homes and new builds, plus how much one square metre changes the €/m²."
                ] }
            ]
        },
        {
            id: "jogi", icon: "fa-solid fa-scale-balanced", title: "Privacy and legal",
            sections: [
                { h: "Documents", ul: [
                    "<a href=\"#jogi/aszf\">Terms of use</a>",
                    "<a href=\"#jogi/adatvedelem\">Privacy notice</a>",
                    "<a href=\"#jogi/sutik\">Cookies</a>",
                    "<a href=\"#jogi/impresszum\">Imprint</a>",
                    "<a href=\"#jogi/bejelentes\">Report content</a>"
                ] }
            ]
        }
    ],

    // ================================================================== ROMÂNĂ
    ro: [
        {
            id: "kezdes", icon: "fa-solid fa-flag", title: "Primii pași",
            intro: "IngatlanPro adună într-un singur loc toate anunțurile imobiliare ale unui oraș – de pe orice site – și adaugă analiza pieței și evaluare.",
            sections: [
                { h: "Ce poți face aici?", ul: [
                    "<b>Cauți</b>: toate proprietățile de vânzare sau de închiriat dintr-un oraș, într-o listă, cu filtre și hartă.",
                    "<b>Compari prețurile</b>: Analiza pieței arată €/m² mediu și median pe cartiere, număr de camere și stare, și cum se schimbă.",
                    "<b>Estimezi</b>: Evaluarea îți spune cât valorează aproximativ o proprietate și dacă un preț cerut este mare.",
                    "<b>Publici</b>: autentificat poți încărca propria proprietate, sau completăm datele din linkul altui site.",
                    "<b>Publici o cerere</b>: pe pagina „Caut” descrii ce cauți – vânzătorii îți pot răspunde."
                ] },
                { h: "Setări de bază", ul: [
                    "<b>Oraș</b>: în panoul de căutare din stânga (Unde? → Oraș). Alegerea este reținută.",
                    "<b>Limba</b>: EN / HU / RO în antet. În română și engleză cartierele apar cu numele românesc.",
                    "<b>Mod întunecat</b>: iconița lună din antet (pe telefon în meniul contului).",
                    "<b>Autentificare</b>: poți naviga fără cont; pentru favorite, anunțuri și mesaje îți trebuie cont (e-mail sau Google)."
                ] },
                { h: "Meniu", p: "Pe ecrane mari paginile sunt în antet, pe telefon în meniul din stânga sus: Acasă, Proprietăți, Hartă, Analiza pieței, Evaluare, Favorite, Caut, Ajutor." }
            ]
        },
        {
            id: "kereses", icon: "fa-solid fa-magnifying-glass", title: "Căutarea proprietăților",
            sections: [
                { h: "Panoul de căutare (stânga)", p: "Panoul este comun pentru paginile Proprietăți, Hartă și Analiza pieței – ce setezi aici se aplică pe toate trei.", ul: [
                    "<b>Ce cauți?</b> Vânzare sau închiriere și tipul: apartament, casă, teren, spațiu comercial, birou.",
                    "<b>Unde?</b> Orașul; la apartamente unul sau mai multe cartiere (poți bifa mai multe – fiecare arată numărul de anunțuri), la case și terenuri localitatea (dacă e lângă oraș, nu în el) – tot mai multe.",
                    "<b>Satele din jur</b>: anunțurile lor sunt la orașul „&lt;oraș&gt; és környéke” (de ex. Sepsiszentgyörgy és környéke). Linkul de sub alegerea orașului te duce acolo și înapoi.",
                    "<b>Precizia locației</b>: exactă, aproximativă (se știe doar zona) sau nespecificată.",
                    "<b>Parametri</b>: preț, suprafață, camere, etaj (0 = parter; 1–1 = doar etajul 1), stare, la teren intravilan / extravilan.",
                    "<b>Ascunde anunțurile duplicate</b>: o proprietate publicată pe mai multe site-uri apare o singură dată.",
                    "<b>Doar anunțuri cu fotografii</b>.",
                    "<b>Fila site-ului de anunțuri</b>: alegi de pe ce site-uri vrei să vezi anunțurile."
                ] },
                { h: "Vizualizări", ul: [
                    "<b>Carduri</b>: cu fotografie și datele principale.",
                    "<b>Tabel</b>: sortabil după orice coloană (clic pe antet).",
                    "<b>Hartă</b>: aceleași rezultate pe hartă."
                ] },
                { h: "Salvarea căutării și alerte", steps: [
                    "Setează filtrele.",
                    "Apasă „Salvează căutarea” jos în panou și dă-i un nume.",
                    "Cu alertele pornite primești cel mult un e-mail pe zi despre rezultatele noi.",
                    "Căutările salvate sunt la Contul meu → Căutări salvate; le reîncarci cu un clic."
                ] },
                { h: "Marcajele de pe anunțuri", ul: [
                    "<b>Văzut</b>: dacă ești autentificat, fiecare proprietate deschisă primește un marcaj pe card, pe hartă și în tabel – la fel pe telefon și pe calculator. La „Mai multe filtre” le poți ascunde (Doar cele nevăzute); lista completă și ștergerea: Contul meu → Căutările mele → Proprietăți văzute.",
                    "<b>Nou</b>: adăugat în ultimele 3 zile.",
                    "<b>Preț redus</b>: s-a ieftinit în ultimele 60 de zile; vezi prețul vechi și reducerea. Poți și filtra după asta.",
                    "<b>Nu mai este disponibil</b>: a fost retras de pe site-ul original. Dacă dai clic pe el, se deschide la noi o pagină cu proprietăți asemănătoare. Dacă observi că un anunț nu mai este acolo, ne poți spune cu un clic când revii."
                ] },
                { tip: "Pe telefon filtrele se deschid cu butonul „Filtre” și se închid după Căutare, ca să vezi rezultatele." }
            ]
        },
        {
            id: "terkep", icon: "fa-solid fa-map-location-dot", title: "Hartă",
            sections: [
                { h: "Ce vezi pe hartă?", ul: [
                    "Fiecare marcaj este un anunț; <b>culoarea arată starea</b> (legenda în colț).",
                    "Un <b>cerc</b> înseamnă locație aproximativă: anunțul dă doar zona, proprietatea poate fi oriunde în cerc.",
                    "Un <b>cerc cu număr</b>: mai multe anunțuri în același punct (aceeași clădire sau adresa agenției). Clic pe el și le vezi pe toate într-o listă – niciunul nu se ascunde sub altul.",
                    "<b>Zonele colorate deschis</b> sunt limitele cartierelor (unde administratorul le-a desenat); numele lor sunt sub marcaje, nu acoperă niciun anunț.",
                    "Dacă <b>locațiile aproximative</b> sunt oprite, deasupra hărții apare câte anunțuri sunt ascunse – un clic le repornește. Anunțurile fără locație se văd cu butonul „În listă”.",
                    "Clic pe un marcaj: un card scurt, de unde deschizi anunțul complet."
                ] },
                { h: "Cartierele și harta", p: "La anunțurile cu locație exactă cartierul este stabilit de limita desenată – textul anunțului contează mai puțin. Dacă între două limite a rămas un mic spațiu, contează cartierul cel mai apropiat (sub 80 m). Unde limitele se suprapun, câștigă cartierul în care punctul este mai adânc." }
            ]
        },
        {
            id: "hirdetes", icon: "fa-solid fa-rectangle-list", title: "Pagina unui anunț",
            sections: [
                { h: "Ce conține?", ul: [
                    "Fotografii (mărire), preț, €/m², suprafață, camere, etaj, stare, anul construcției.",
                    "Locația pe hartă, cartierul sau localitatea.",
                    "Linkul anunțului original (și alte site-uri unde apare).",
                    "La anunțurile de agenție, datele de contact ale agenției și agentului."
                ] },
                { h: "Ce poți face?", ul: [
                    "<b>Stea</b>: îl adaugă la Favorite.",
                    "<b>Mesaj</b>: întrebi agentul de publicitate (autentificat).",
                    "<b>Evaluare</b>: deschide Evaluarea cu datele lui – vezi dacă e scump.",
                    "<b>Raportare</b>: semnalezi dacă e ilegal sau înșelător."
                ] }
            ]
        },
        {
            id: "piac", icon: "fa-solid fa-chart-line", title: "Analiza pieței",
            intro: "Toate cifrele urmează filtrele din panoul de căutare (tip, oraș, cartier, camere, stare...). Contează doar anunțurile verificate – cele cu date lipsă sau suspecte sunt excluse.",
            sections: [
                { h: "Piața actuală", ul: [
                    "Număr, preț median, €/m² mediu și median, interval tipic de preț (cei 50% din mijloc).",
                    "Defalcări: cartier, stare, camere, etaj (la case localitate) – tabel și grafic, cu diferența față de media orașului.",
                    "Anunțurile cu cel mai mic preț pe m² din căutare."
                ] },
                { h: "Istoric (stări salvate ale pieței)", ul: [
                    "În fiecare lună se salvează <b>automat</b> o captură pe oraș și tip (administratorul poate salva și manual).",
                    "Alege o captură ca să vezi cum era piața atunci.",
                    "Cu „Compară cu altă captură” pui două una lângă alta."
                ] },
                { h: "Evoluția prețurilor și comparație", p: "Arată cum s-au schimbat prețurile lună de lună (sau trimestrial) – calculat direct din anunțuri, nu doar din capturi.", ul: [
                    "<b>Indicator</b>: €/m² median (valorile extreme nu îl distorsionează), €/m² mediu, €/m² ajustat la structură, preț median, număr de anunțuri, anunțuri noi, indicele de preț al acelorași anunțuri.",
                    "<b>Defalcare</b>: câte o linie pe număr de camere, cartier, stare sau etaj.",
                    "<b>Camere</b>: de ex. doar apartamentele cu 2 camere – înlocuiește filtrul de camere din panou.",
                    "<b>Perioadă și rezoluție</b>: de la – până la lună, puncte lunare sau trimestriale."
                ] },
                { h: "De unde vin cifrele evoluției?", ul: [
                    "Pentru fiecare anunț știm când a apărut și când a ieșit de pe piață, și înregistrăm fiecare schimbare de preț.",
                    "O lună include anunțurile care au fost pe piață în acea lună – la prețul valabil la sfârșitul lunii.",
                    "€/m² <b>ajustat la structură</b> elimină efectul, de exemplu, al mai multor garsoniere într-o lună (care ar crește €/m² fără creștere de preț).",
                    "<b>Indicele acelorași anunțuri</b> măsoară doar schimbarea de preț a anunțurilor prezente în ambele perioade – cea mai curată schimbare de preț.",
                    "Unde sunt mai puțin de 5 anunțuri, punctul apare gol: tratează cifra cu prudență."
                ] },
                { h: "Compararea a două perioade", steps: [
                    "Jos pe fila „Evoluția prețurilor și comparație” setează perioada A și B (o lună sau un interval), de ex. aprilie și august.",
                    "Apasă Compară.",
                    "Sus schimbarea cifrelor principale, dedesubt pe camere, cartier, stare și etaj – și cât s-au schimbat prețurile acelorași anunțuri."
                ] },
                { tip: "Înregistrarea prețurilor a început cu această actualizare: pentru lunile anterioare se folosește prețul de la publicare; de acum schimbările de preț se văd exact." }
            ]
        },
        {
            id: "ertekbecslo", icon: "fa-solid fa-calculator", title: "Evaluare",
            sections: [
                { h: "Utilizare", steps: [
                    "Alege vânzare / închiriere, tipul, orașul și, dacă știi, cartierul (la un oraș „… és környéke” satul).",
                    "Introdu suprafața (obligatoriu; și cu zecimale, ex. 48,8), camerele, etajul (și dacă știi, câte etaje are clădirea), starea și, dacă știi, anul construcției.",
                    "Dacă există un preț cerut, introdu-l – arătăm dacă e mare sau mic.",
                    "Apasă Estimare. Pentru estimare trebuie să te autentifici (gratuit): dacă nu ești autentificat, întâi apare fereastra de autentificare, iar după aceea estimarea pornește singură – datele completate rămân."
                ] },
                { h: "Cum se calculează?", ul: [
                    "<b>Similaritate în %</b>: pentru fiecare anunț verificat calculăm cât de asemănător este cu al tău – suprafață, camere, stare, cartier, etaj, clădire (bloc înalt, anul construcției). Construcțiile noi și locuințele existente sunt puțin asemănătoare.",
                    "<b>Nivelul de preț al cartierelor</b>: din statisticile pieței vedem cu cât e mai scump sau mai ieftin un cartier față de altul pentru parametrii tăi (suprafață, camere, stare). Anunțurile din cartiere cu prețuri foarte diferite contează ca mai puțin asemănătoare sau deloc.",
                    "<b>Cele mai asemănătoare</b>: implicit 12 anunțuri, până la 20 dacă multe sunt foarte asemănătoare (peste 80 %), cel puțin 6. Media €/m² propriu al acestora, ponderată cu similaritatea (prețurile nu sunt convertite); valorile extreme sunt excluse.",
                    "<b>Estimare = €/m² ponderat × suprafață.</b> Estimarea și intervalul (banda ponderată 20–80 %) rămân mereu între prețurile anunțurilor folosite.",
                    "Tabelul arată pentru fiecare anunț similaritatea și ponderea (cât contează în estimare)."
                ] },
                { h: "Mai precis, mai consecvent", ul: [
                    "<b>Construcțiile noi separat</b>: un cartier mai ieftin poate avea proiecte noi scumpe – acestea nu ridică estimarea apartamentelor mai vechi. Un apartament nou se compară cu cele noi. Nou = construit în ultimii ~6 ani, în stare „construcție nouă” / „nefinisat” sau proiect nou după titlu.",
                    "<b>Suprafața exactă</b>: zecimalele contează, iar estimarea este continuă – un metru pătrat în plus schimbă €/m² doar puțin, nu sare.",
                    "<b>Estimarea unui anunț</b> („Evaluează proprietatea”): prețul propriu al anunțului și copiile lui de pe alte site-uri nu se iau niciodată în calcul – nici dacă modifici suprafața sau starea. Butonul × anulează legătura.",
                    "<b>Ordinea stărilor</b>: o stare mai bună nu primește niciodată o estimare mai mică.",
                    "<b>Cartiere consecvente</b>: la un apartament existent cartierul contează printr-un singur multiplicator – același apartament în două cartiere diferă exact în raportul multiplicatorilor celor două cartiere, deci un cartier mai ieftin nu poate ieși mai scump din cauza câtorva anunțuri scumpe întâmplător. Editorii site-ului pot seta și nivelul de preț al cartierelor, iar estimarea păstrează această ordine. (La o construcție nouă contează proiectul concret, acolo anunțurile similare din cartier cântăresc mai mult.)",
                    "Cifrele orașului și ale cartierului sunt <b>mediane</b> (valorile extreme nu le distorsionează), iar anunțurile duplicate contează o singură dată."
                ] },
                { h: "Încredere și interval", ul: [
                    "<b>Ridicată</b>: multe anunțuri foarte similare, și din cartier.",
                    "<b>Medie</b>: date suficiente, dar mai puțin similare – sau modelul a învățat din suficiente date.",
                    "<b>Scăzută</b>: puține anunțuri sau diferite – doar orientativ.",
                    "Intervalul arată dispersia tipică: aproximativ jumătate din proprietățile similare se încadrează în el."
                ] },
                { tip: "Estimarea se bazează pe prețuri cerute, nu pe prețuri reale de vânzare – acestea sunt de obicei cu câteva procente mai mici." }
            ]
        },
        {
            id: "kedvencek", icon: "fa-solid fa-star", title: "Favorite și căutări salvate",
            sections: [
                { h: "Favorite", ul: [
                    "Anunțurile marcate cu stea apar ca și carduri pe pagina Favorite; le poți sorta, iar un anunț retras rămâne marcat.",
                    "Favoritele aparțin contului tău – le vezi pe orice dispozitiv."
                ] },
                { h: "Căutări salvate", ul: [
                    "„Salvează căutarea” jos în panoul de căutare.",
                    "Alerte: cel mult un e-mail pe zi despre rezultatele noi (se pot opri din Contul meu)."
                ] }
            ]
        },
        {
            id: "feladas", icon: "fa-solid fa-circle-plus", title: "Publicarea unui anunț",
            sections: [
                { h: "Două variante", ul: [
                    "<b>Citirea unui link</b>: dacă proprietatea e deja pe alt site, lipește linkul – completăm datele, fotografiile și, dacă se poate, locația.",
                    "<b>Completare manuală</b>: introduci totul și încarci fotografiile."
                ] },
                { h: "Pași", steps: [
                    "Autentifică-te, apoi „Publică anunț”.",
                    "Alege tranzacția și tipul – apar doar câmpurile care au sens.",
                    "Completează câmpurile obligatorii (marcajul roșu arată ce lipsește).",
                    "Marchează locația pe hartă (marcajul se poate trage). La locație exactă cartierul se completează din limitele cartierelor.",
                    "Încarcă fotografii (browserul le micșorează).",
                    "Salvează: butonul de salvare se vede mereu în partea de jos a paginii, oriunde ai fi în formular. Mai târziu le editezi sau ștergi la Contul meu → Anunțurile mele."
                ] },
                { h: "Locația exactă", ul: [
                    "<b>Zoom</b>: pe lângă butoanele +/−, și cu rotița (oprește-te o clipă pe hartă sau dă clic pe ea), imediat cu Ctrl + rotiță; pe telefon și tabletă cu două degete.",
                    "<b>Ecran complet</b>: cu butonul de pe hartă sau de deasupra ei harta umple ecranul – e mai ușor să dai clic exact pe casă. Esc sau „Gata”: înapoi.",
                    "<b>Căutarea adresei</b>: scrie o stradă (cu număr), un cartier sau un sat – caută în jurul orașului ales. La stradă harta evidențiază toată strada, la număr sare la casă; rezultatele îndepărtate sunt marcate „departe”.",
                    "<b>Din descriere</b>: pune marcajul după strada / cartierul / satul din titlu și descriere – apoi verifică și dă clic pe locul exact dacă e nevoie."
                ] },
                { tip: "Dacă prețul diferă mult de anunțurile similare, anunțul apare, dar administratorul verifică datele." }
            ]
        },
        {
            id: "keresek", icon: "fa-solid fa-bullhorn", title: "Caut (cereri de cumpărare)",
            sections: [
                { h: "Dacă vrei să cumperi / închiriezi", steps: [
                    "Pe pagina „Caut” publică o cerere: tip, oraș, cartiere, interval de preț și suprafață, descriere scurtă.",
                    "Vânzătorii și agențiile o văd și îți pot oferi o proprietate prin mesaj.",
                    "Citești răspunsurile la Contul meu → Mesaje."
                ] },
                { h: "Dacă vinzi", p: "Parcurge cererile cumpărătorilor și răspunde celor cărora li se potrivește proprietatea ta – poți atașa unul dintre anunțurile tale." }
            ]
        },
        {
            id: "fiok", icon: "fa-solid fa-circle-user", title: "Cont și mesaje",
            sections: [
                { h: "Contul meu", ul: [
                    "<b>Profil</b>: nume, telefon, alerte pe e-mail, parolă.",
                    "<b>Anunțurile mele</b>: editare, ștergere.",
                    "<b>Căutări salvate</b>, <b>cererile mele</b>, <b>mesaje</b>."
                ] },
                { h: "Mesaje", p: "Un număr roșu pe iconița contului arată mesajele necitite. Mesajele țin de un anunț sau de o cerere, așa că se vede mereu despre ce sunt." }
            ]
        },
        {
            id: "iroda", icon: "fa-solid fa-briefcase", title: "Pentru agenții imobiliare",
            sections: [
                { h: "Lista agențiilor", p: "Pagina <a href=\"#irodak\">Agenții</a> din antet arată toate agențiile verificate. Cauți după nume și oraș; cu un clic pe o agenție se deschide profilul ei: site, date de contact, agenți și anunțurile active ale agenției." },
                { h: "Înregistrarea unei agenții (cu verificare)", steps: [
                    "Pagina Agenții → Înregistrează agenția (sau din meniu: Gestionarea agenției mele → Agenție nouă).",
                    "Introdu codul fiscal (CUI) al firmei. Site-ul preia din baza de date publică a ANAF denumirea oficială, numărul de înregistrare la Registrul Comerțului și sediul. Firmele inexistente, inactive sau radiate nu pot fi înregistrate.",
                    "Completează restul: nume afișat, telefon, e-mail, site, logo.",
                    "După aprobarea administratorului, agenția apare în lista agențiilor și pe anunțuri. Până atunci poți gestiona deja anunțurile, dar numele agenției apare pentru ceilalți doar după aprobare."
                ] },
                { tip: "Dacă se schimbă numele sau codul fiscal al agenției, trebuie aprobată din nou – astfel o agenție aprobată nu poate fi redenumită ulterior într-una inventată." },
                { h: "Colegi și agenți", ul: [
                    "Inviți un coleg prin e-mail; el trebuie să accepte invitația (un număr roșu în meniu o semnalează). Până nu acceptă, nu are acces la agenție.",
                    "Agenții pot fi adăugați și fără cont (nume, telefon, e-mail): apar ca persoane de contact pe anunțuri."
                ] },
                { h: "Gestionarea anunțurilor", ul: [
                    "La publicare alegi să publici în numele agenției și ce agent răspunde.",
                    "Număr de referință propriu, dosar / etichetă și notă internă (o vede doar agenția).",
                    "Operații în masă: atribuire agent, mutare în dosar, arhivare, marcare ca vândut."
                ] }
            ]
        },
        {
            id: "jo-tudni", icon: "fa-solid fa-lightbulb", title: "Bine de știut",
            sections: [
                { h: "Întrebări frecvente", ul: [
                    "<b>De ce lipsește un anunț?</b> Poate e ascuns ca duplicat, așteaptă verificare sau nu mai e disponibil pe site-ul sursă.",
                    "<b>Ce înseamnă asteriscul (*) după stare?</b> Starea a fost estimată din textul anunțului, nu dată de agentul de publicitate.",
                    "<b>De ce nu intră un anunț în statistică?</b> Datele lui lipsesc sau sunt suspecte (de ex. €/m² nerealist) până le verifică administratorul.",
                    "<b>Cât de proaspete sunt datele?</b> Site-urile urmărite sunt verificate regulat; anunțurile care nu mai sunt disponibile sunt scoase."
                ] }
            ]
        },
        {
            id: "admin", icon: "fa-solid fa-user-shield", title: "Pentru administrator", admin: true,
            sections: [
                { h: "Ce unde găsești?", ul: [
                    "<b>Azi</b>: sarcinile – ce așteaptă, la un clic.",
                    "<b>Anunțuri</b>: De verificat, Verificarea locației, Setarea stării, Import, Sesizări | Duplicate, Indisponibile, Site-uri urmărite.",
                    "<b>Vânzări</b>: Mandate, Calendar, Fotografii (munca echipei pe teren: imagini proprii și preluate), Setări.",
                    "<b>Finanțe, Arhivă</b>: comenzi, proforme, facturi, abonamente, clienți, cheltuieli, pachete; documentele.",
                    "<b>Parteneri</b>: Agenții imobiliare, Spații publicitare.",
                    "<b>Sistem</b>: Orașe și cartiere, Oraș și împrejurimi, Stări | Site, Echipă și permisiuni, Întreținere, Statistici site.",
                    "Fiecare parte are adresa ei (ex. #admin/reklam), așa că butonul Înapoi al browserului și reîncărcarea duc în același loc. Pe telefon meniul este o listă derulantă."
                ] },
                { h: "De verificat", p: "Anunțurile cu date lipsă sau suspecte, <b>pe orașe</b> (sus filele orașelor, cu număr). Le parcurgi rapid cu tastatura; verificarea AI (dacă e activă) propune corecturi. Și anunțurile indisponibile se pot filtra pe orașe." },
                { h: "Setarea stării", ul: [
                    "Anunțurile fără stare (sau doar estimată, cu *) unul după altul, cu fotografii mari.",
                    "Tastele <b>1–9</b> = starea (în ordinea listei de stări), apoi vine următorul. <b>←/→</b> fotografiile, <b>S</b> sari peste, <b>Z</b> anulare, <b>Enter</b> = acceptă sugestia din text.",
                    "<b>Vizualizare grilă</b>: multe anunțuri odată; le selectezi și setezi aceeași stare pentru toate cu un clic.",
                    "Și în tabelul anunțurilor: selectează rândurile și setează starea din bara de sus."
                ] },
                { h: "Import, site-uri urmărite, duplicate", ul: [
                    "Import: linkul unui anunț sau al unei pagini întregi de rezultate.",
                    "Site-uri urmărite: reverificate periodic, anunțurile noi se adaugă automat.",
                    "<b>Verificarea anunțurilor existente</b>: verifică pe site-ul sursă doar anunțurile deja existente (preț, disponibilitate, date lipsă) – nu importă anunțuri noi.",
                    "Duplicate: aceeași proprietate pe mai multe site-uri – le unești sau marchezi că nu sunt la fel.",
                    "<b>Indisponibile</b>: verificăm zilnic fiecare anunț preluat pe pagina lui; dacă redirecționează la căutare sau la hartă, îl scoatem. Aici vezi starea pe fiecare site, semnalările vizitatorilor, motivul retragerii și îl poți restabili."
                ] },
                { h: "Stări", ul: [
                    "Admin → Stări: lista stărilor poate fi extinsă fără cod (de ex. construcție nouă, nefinalizat).",
                    "Fiecare stare are nume în maghiară, română și engleză, culoare, nivel (ordine și comparație), multiplicator de preț (pentru evaluare) și cuvinte cheie – după acestea este recunoscută în textul anunțului.",
                    "Stările predefinite pot fi dezactivate, cele proprii șterse (anunțurile lor pot fi mutate la altă stare).",
                    "<b>Testarea detectării</b> arată ce stare recunoaște dintr-un text; <b>Completare din descrieri</b> completează starea anunțurilor care nu au (marcate ca nesigure, cu *, ca să le poți verifica)."
                ] },
                { h: "Agenții imobiliare", ul: [
                    "Admin → Agenții imobiliare: agențiile noi și cele modificate așteaptă aprobarea (apar și ca sarcină în Prezentare).",
                    "Vezi datele ANAF (denumire oficială, sediu, activitate principală, activă sau nu) și le poți interoga din nou.",
                    "Aprobare, respingere (cu motiv) sau suspendare – managerul agenției vede decizia și motivul."
                ] },
                { h: "Datele site-ului", ul: [
                    "Admin → Datele site-ului: datele operatorului (nume / denumire, cod fiscal, adresă, e-mail de contact, telefon).",
                    "Apar automat în Datele de identificare, Termeni și condiții, Politica de confidențialitate și Politica de cookie-uri.",
                    "Pentru o firmă, datele ANAF se completează din codul fiscal cu un clic. Dacă e-mailul de contact este gol, apare adresa de e-mail a administratorului."
                ] },
                { h: "Oraș și împrejurimi", ul: [
                    "Anunțurile din satele orașului (terenuri, case, orice) ajung la orașul „&lt;oraș&gt; és környéke”, ca să nu distorsioneze statisticile și evaluările orașului.",
                    "Creare: Admin → Orașe, cartiere → „Creează” pe cardul orașului sau Admin → Oraș și împrejurimi.",
                    "Un anunț se mută automat dacă satul este cunoscut (din câmpul „Unde se află?” sau din titlu) ori locația exactă este clar în afara orașului – la salvare, la import și la pornire.",
                    "Admin → Oraș și împrejurimi: cazurile nesigure (mutare sau „rămâne în oraș”), anunțurile din împrejurimi pe sate (corectarea satului, înapoi în oraș), acțiuni în masă și hartă. Deciziile manuale nu sunt suprascrise."
                ] },
                { h: "Verificarea locației", ul: [
                    "Importul și corectarea automată verifică punctul de pe site-ul sursă: dacă e departe de oraș / sat, dacă strada sau cartierul din descriere e în altă parte, sau dacă e doar punctul „implicit” al orașului (agentul nu a marcat locația), anunțul e mutat unde spune textul – sau primește o locație aproximativă.",
                    "Admin → Anunțuri → Verificarea locației, două părți. <b>Fără loc exact</b>: anunțurile care nu sunt pe hartă sau doar aproximativ, într-o coadă de lucru pe orașe. În stânga coada, în dreapta fotografia și descrierea – numele de locuri (stradă, piață, cartier) evidențiate, cu un clic harta le caută – lângă hartă cu căutare, „Din descriere” și vedere <b>Satelit</b>. <b>Salvează și următorul</b> (Ctrl+Enter), <b>Sari peste</b> (Ctrl+→), <b>Rămâne așa</b> (locul aproximativ e bun), <b>Nu se găsește</b>. Nu mai trebuie sărit între Google Maps și site.",
                    "<b>Mutate</b>: ce a mutat automatizarea, pe orașe și motive; pe hartă roșu e punctul original, verde cel nou. <b>În regulă</b>: iese din listă. <b>Pune înapoi</b>: punctul (și cartierul) vechi revine și automatizarea nu-l mai mută.",
                    "<b>Manual</b>: dacă niciun punct nu e bun, îl stabilești pe cel corect într-o fereastră chiar acolo (clic pe hartă, căutare adresă, „Din descriere”, exact / aproximativ, cartier sau „Fără locație exactă”) – nu trebuie deschis anunțul. După aceea automatizarea nu-l mai mută.",
                    "Ce a pus un om pe hartă (publicare, verificare) nu este mutat niciodată de automatizare."
                ] },
                { h: "Echipa: permisiuni pe oraș", ul: [
                    "Admin → Sistem → Echipă și permisiuni: colegul care intră cu propriul cont vede doar părțile primite.",
                    "Verificarea anunțurilor (de verificat, verificarea locației, stare, indisponibile, sesizări) se poate da și <b>pe oraș</b>: bifează „Verificare în acest oraș” în rândul orașului. Atunci vede și editează doar anunțurile acelor orașe; pentru mai multe orașe adaugă mai multe rânduri.",
                    "Duplicatele și acțiunile în masă cer dreptul de verificare pentru tot site-ul."
                ] },
                { h: "Finanțe", ul: [
                    "Admin → Finanțe: veniturile și cheltuielile site-ului, ordonate. <b>Client</b> (agenție, persoană fizică, firmă care face reclamă – se completează dintr-o agenție / un cont înregistrat sau de la ANAF), <b>pachet</b> (listă de prețuri și drepturi), <b>abonament</b> (cine, ce, cu cât, când e scadent), <b>proformă</b> (pe articole, numerotată: DB-2026-0001), <b>cheltuială</b>.",
                    "Proformă: tipărire / PDF, trimitere pe e-mail, Achitată (data, modalitatea de plată, numărul facturii fiscale), anulare, copie. Una emisă nu se poate șterge (numerotare continuă), doar anula.",
                    "Abonament: cu câteva zile înainte de data „Următoarea proformă” se emite proforma perioadei următoare – cu un buton sau automat, dacă e activat în Setări facturare.",
                    "Spații publicitare: reclamele cu preț fără proformă apar ca sarcini în privirea de ansamblu – se emit cu un clic.",
                    "Drepturi: un pachet poate oferi un număr de anunțuri, anunțuri extra, site fără reclame (autentificat nu vede reclame), statistici detaliate, promovare. <b>Limita de anunțuri</b> se aplică doar cu comutatorul „Aplicarea taxelor” („Previzualizare” arată pe cine ar afecta).",
                    "Export: proformele și cheltuielile în CSV (Excel), pentru contabil. Important: în România factura fiscală se emite prin e-Factura (de ex. SmartBill, Oblio) – trece numărul ei la proformă."
                ] },
                { h: "Spații publicitare", ul: [
                    "15 locuri de reclamă, fiecare între conținut (niciodată peste el), cu eticheta „Reclamă”: pagina principală (sus și jos), Proprietăți (deasupra rezultatelor, între carduri cât un card și pe un rând întreg, unul vertical sub căutare care rămâne vizibil la derulare), sub hartă, pe pagina anunțului (dreapta și sub hartă), evaluare (sub formular și la rezultat), analiza pieței (sus și jos), agenții, cereri de căutare.",
                    "Admin → Parteneri și reclame → Spații publicitare: încarci <b>reclame</b> (imaginea clientului + imagine pentru telefon, unde duce clicul, pe ce locuri, de când până când, greutate, notă și preț proprii), copiere, pornire/oprire, statistici zilnice și pe locuri (afișări, clicuri, rata de clic – fără cookie-uri).",
                    "Tot acolo: locurile de reclamă pe pagini, cu mărimea lor și ce rulează acum; fiecare poate fi oprit sau i se poate ascunde mesajul „Spațiu publicitar de închiriat”; e-mailul pentru clienții interesați.",
                    "Editorul arată ce locuri se potrivesc proporțiilor imaginii și recomandă dimensiuni (dublul locului)."
                ] },
                { h: "Orașe, cartiere, limite", ul: [
                    "Cartierele au nume maghiar și românesc, plus nume folosite pe alte site-uri (aliasuri).",
                    "Desenarea limitei: clic pe hartă, punctele se pot trage; se lipesc de punctele cartierului vecin.",
                    "Butonul <b>Verificare</b>: listează anunțurile cu locație exactă al căror cartier diferă de hartă sau care sunt în afara oricărei limite.",
                    "<b>Reîmpărțire</b>: aliniază cartierele la limite (rulează automat și la pornire și la salvare)."
                ] },
                { h: "Capturi de piață și evaluare", ul: [
                    "Lunar se salvează automat o captură a pieței; manual pe fila Istoric.",
                    "Întreținere → „Precizia evaluării”: măsoară eroarea pe datele reale (fiecare anunț estimat din celelalte) cu prima, cu metoda anterioară și cu cea actuală, separat pentru locuințe existente și construcții noi, plus cât schimbă un metru pătrat €/m²."
                ] }
            ]
        },
        {
            id: "jogi", icon: "fa-solid fa-scale-balanced", title: "Confidențialitate și juridic",
            sections: [
                { h: "Documente", ul: [
                    "<a href=\"#jogi/aszf\">Termeni de utilizare</a>",
                    "<a href=\"#jogi/adatvedelem\">Politica de confidențialitate</a>",
                    "<a href=\"#jogi/sutik\">Cookie-uri</a>",
                    "<a href=\"#jogi/impresszum\">Date de identificare</a>",
                    "<a href=\"#jogi/bejelentes\">Raportare conținut</a>"
                ] }
            ]
        }
    ]

};
