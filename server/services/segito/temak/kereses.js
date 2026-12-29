// ============================================================
//  A segítő témái: keresés, szűrők, kedvencek, térkép, források
// ============================================================

module.exports = [

    {
        id: "kereses",
        cim: ["Ingatlan keresése", "Căutarea unei proprietăți", "Searching for a property"],
        minta: "KERES INGATLAN HOGYAN | KERES HOGYAN | KERES HOL | KERES INGATLAN HOL | KERES HIRDETES HOGYAN | KERES HIRDETES HOL | KERES INGATLAN | KERES HIRDETES",
        pelda: {
            hu: "hogyan keresek lakast | hol tudok keresni | lakast keresek | hogyan talalok hazat",
            ro: "cum caut un apartament | unde caut | caut casa | cum gasesc apartamente",
            en: "how do i search for a flat | where can i search | how do i find a house"
        },
        v: [
            "Az **{menuIngatlanok}** oldalon válaszd ki, hogy eladó vagy kiadó, melyik város (vagy egész megye) és milyen típus. Utána a szűrőkkel szűkíthetsz: kerület, ár, méret, szobák.\n\nItt is megkérdezhetsz, például: *2 szobás lakás 80 ezerig*.",
            "Pe pagina **{menuIngatlanok}** alege de vânzare sau de închiriat, orașul (sau tot județul) și tipul. Apoi restrânge cu filtrele: cartier, preț, suprafață, camere.\n\nMă poți întreba și aici, de exemplu: *apartament cu 2 camere sub 80 de mii*.",
            "On the **{menuIngatlanok}** page choose for sale or rent, the city (or a whole county) and the type. Then narrow it down with the filters: district, price, size, rooms.\n\nYou can also ask me here, for example: *2-room flat under 80k*."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["szurok", "kereses-ment", "igeny"]
    },

    {
        id: "szurok",
        cim: ["Szűrők", "Filtre", "Filters"],
        minta: "SZURO | SZURO HOL | SZURO HOGYAN | SZURO KERES | KERES KERULET | SZURO KERULET | SZURO AR | KERES KERULET HOGYAN | SZURO INGATLAN | SZURO TOROL | SZURO NEM_MEGY | SZURO KEP HIRDETES | SZURO KEP | BEKAPCSOL KERES KERULET | BEKAPCSOL KERES | SZURO JELLEMZO | KERES JELLEMZO | SZURO KEP INGATLAN | SZURO KERULET KERES",
        pelda: {
            hu: "hogyan szurok szobaszamra | csak kepes hirdeteseket mutass | egyszerre tobb kerulet | emelet szerint | miert ilyen keves a talalat | szurok torlese",
            ro: "cum filtrez dupa numarul de camere | doar anunturi cu poze | mai multe cartiere odata | dupa etaj | sterg filtrele",
            en: "how do i filter by rooms | only listings with photos | several districts at once | by floor | clear the filters"
        },
        v: [
            "Az **{menuIngatlanok}** oldalon szűrhetsz kerületre (többre is egyszerre), árra, alapterületre, szobaszámra, emeletre (a földszint 0) és állapotra. Kapcsolóval kérheted, hogy csak a fényképesek, vagy csak az olcsóbbá váltak látsszanak.\n\nHa kevés a találat, a **{resetFiltersBtn}** gombbal kezdheted elölről.",
            "Pe pagina **{menuIngatlanok}** poți filtra după cartier (și mai multe odată), preț, suprafață, camere, etaj (parterul este 0) și stare. Cu comutatoarele poți cere doar anunțuri cu poze sau doar cele ieftinite.\n\nDacă sunt prea puține rezultate, **{resetFiltersBtn}** te aduce la început.",
            "On the **{menuIngatlanok}** page you can filter by district (several at once), price, size, rooms, floor (ground floor is 0) and condition. Switches let you show only listings with photos, or only reduced ones.\n\nIf there are too few results, start over with **{resetFiltersBtn}**."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["kereses-ment", "nezet", "falvak"]
    },

    {
        id: "kereses-ment",
        cim: ["Értesítés új hirdetésekről", "Notificări despre anunțuri noi", "Alerts for new listings"],
        minta: "MENT KERESES | ERTESIT HIRDETES | ERTESIT INGATLAN | MENT KERES | MENT SZURO | ERTESIT KERES | ERTESIT KERESES | ERTESIT EMAIL HIRDETES | KERESES | KERESES HOL | ERTESIT HIRDETES EMAIL KERES | ERTESIT EMAIL INGATLAN | ERTESIT BEKAPCSOL HIRDETES | ERTESIT MEGJELEN | ERTESIT MEGJELEN INGATLAN | ERTESIT FRISS | ERTESIT MEGJELEN HIRDETES",
        pelda: {
            hu: "szoljatok ha jon uj lakas | ertesitest kerek az uj hirdetesekrol | el akarom menteni a keresest | emailt kapni ha van uj talalat | hol vannak a mentett kereseseim",
            ro: "anuntati ma cand apare un apartament nou | vreau notificare la anunturi noi | salvez cautarea | unde sunt cautarile salvate",
            en: "let me know when a new flat comes up | notify me about new listings | save my search | where are my saved searches"
        },
        v: [
            "Mentsd el a keresést, és szólunk:\n\n1. Az **{menuIngatlanok}** oldalon állítsd be a szűrőket.\n2. A kereső alján nyomd meg a **{saveSearchBtn}** gombot, és hagyd bekapcsolva az értesítést.\n\nNaponta legfeljebb egy e-mailt küldünk. A mentett keresések itt vannak: **{menuFiok} → {acNav_kereseseim}**.",
            "Salvează căutarea și te anunțăm:\n\n1. Pe pagina **{menuIngatlanok}** alege filtrele.\n2. În josul căutării apasă **{saveSearchBtn}** și lasă notificarea pornită.\n\nTrimitem cel mult un e-mail pe zi. Căutările salvate sunt aici: **{menuFiok} → {acNav_kereseseim}**.",
            "Save the search and we will let you know:\n\n1. On the **{menuIngatlanok}** page set the filters.\n2. Press **{saveSearchBtn}** at the bottom of the search and keep the alert switched on.\n\nWe send at most one e-mail a day. Your saved searches are here: **{menuFiok} → {acNav_kereseseim}**."
        ],
        gomb: [["{menuIngatlanok}", "properties"], ["{accTabSearches}", "fiok/keresesek"]],
        rokon: ["kereses-torol", "igeny", "ertesites-beallit"]
    },

    {
        id: "kereses-torol",
        cim: ["Mentett keresés törlése", "Ștergerea unei căutări salvate", "Deleting a saved search"],
        minta: "TOROL KERESES | KIKAPCSOL KERESES | TOROL SZURO KERESES | LEMOND KERESES | MODOSIT KERESES | TOROL KERES",
        pelda: {
            hu: "nem kerek tobb ertesitest a keresesemrol | mentett kereses torlese",
            ro: "sterg cautarea salvata | nu mai vreau alerte pentru cautare",
            en: "delete my saved search | stop alerts for my search"
        },
        v: [
            "**{menuFiok} → {acNav_kereseseim} → {accTabSearches}**: a kuka ikonnal törölheted, a csengővel pedig csak az értesítést kapcsolhatod ki, és a keresés megmarad.",
            "**{menuFiok} → {acNav_kereseseim} → {accTabSearches}**: cu pictograma coș o ștergi, iar cu clopoțelul oprești doar notificările și păstrezi căutarea.",
            "**{menuFiok} → {acNav_kereseseim} → {accTabSearches}**: the bin icon deletes it; the bell only switches off the alerts and keeps the search."
        ],
        gomb: [["{accTabSearches}", "fiok/keresesek"]],
        rokon: ["ertesites-ki", "kereses-ment"]
    },

    {
        id: "kedvencek",
        cim: ["Kedvencek", "Favorite", "Favourites"],
        minta: "KEDVENC | KEDVENC HOL | KEDVENC MENT | KEDVENC MENT HIRDETES | MENT HIRDETES | MENT INGATLAN | KEDVENC TOROL | KEDVENC HOGYAN | KEDVENC HIRDETES | KEDVENC NEM_LATSZIK | KEDVENC LISTAZ",
        pelda: {
            hu: "hol vannak a kedvenceim | hogyan jelolok meg egy hirdetest | elmentettem egy lakast hol talalom | kiveszem a kedvencekbol",
            ro: "unde sunt favoritele | cum salvez un anunt | scot de la favorite",
            en: "where are my favourites | how do i save a listing | remove from favourites"
        },
        v: [
            "A hirdetés kártyáján vagy oldalán kattints a **csillagra**. Az összes megjelöltet a **{menuKedvencek}** oldalon találod, minden eszközödön, ahol be vagy lépve. Ha még egyszer rákattintasz a csillagra, kikerül.\n\nSzólunk, ha egy kedvenced ára változik, vagy ha lekerül.",
            "Apasă **steluța** de pe cardul sau pagina anunțului. Pe toate le găsești la **{menuKedvencek}**, pe orice dispozitiv pe care ești autentificat. Dacă apeși din nou steluța, îl scoți din listă.\n\nTe anunțăm dacă se schimbă prețul unui favorit sau dacă dispare.",
            "Click the **star** on the listing's card or page. You find them all under **{menuKedvencek}**, on every device you are signed in on. Click the star again to remove one.\n\nWe let you know if a favourite's price changes or it is taken down."
        ],
        gomb: [["{menuKedvencek}", "favorites"]],
        rokon: ["megnezett", "ertesites-beallit", "mar-nincs-meg"]
    },

    {
        id: "megnezett",
        cim: ["Megnézett hirdetések", "Anunțuri văzute", "Viewed listings"],
        minta: "MEGNEZETT | MEGNEZETT HIRDETES | MEGNEZETT INGATLAN | ELOZMENY HIRDETES | ELOZMENY TOROL | MEGNEZETT TOROL | MEGNEZETT HOL | ELOZMENY KERES | MEGNEZETT KIKAPCSOL | MEGNEZETT NEM_LATSZIK | MEGNEZETT NEM_LATSZIK INGATLAN | MEGNEZETT NEM_LATSZIK HIRDETES | TOROL ELOZMENY",
        pelda: {
            hu: "tegnap neztem egy lakast nem talalom | amiket mar megneztem | bongeszesi elozmenyek torlese | elrejtem amit mar lattam",
            ro: "am vazut ieri un apartament si nu il mai gasesc | anunturile vazute | sterg istoricul",
            en: "i saw a flat yesterday and cant find it | listings i have viewed | clear my history | hide what i have already seen"
        },
        v: [
            "Belépve megjegyezzük, miket nyitottál meg: **{menuFiok} → {acNav_kereseseim} → {vwAccTab}**. Itt a **{vwClear}** gombbal törölheted is.\n\nA keresőben a szűrőknél elrejtheted, amit már megnéztél.",
            "Dacă ești autentificat, reținem ce ai deschis: **{menuFiok} → {acNav_kereseseim} → {vwAccTab}**. Tot aici poți șterge cu **{vwClear}**.\n\nÎn căutare, la filtre, poți ascunde ce ai văzut deja.",
            "When you are signed in we remember what you opened: **{menuFiok} → {acNav_kereseseim} → {vwAccTab}**. You can clear it there with **{vwClear}**.\n\nIn the search filters you can hide what you have already seen."
        ],
        gomb: [["{vwAccTab}", "fiok/megnezett"]],
        rokon: ["kedvencek", "szurok"]
    },

    {
        id: "igeny",
        cim: ["Keresési igény feladása", "Publicarea unei cereri", "Posting a wanted ad"],
        minta: "IGENY | KERES NEM_LATSZIK | KERES NEM_LATSZIK INGATLAN | IGENY FELAD | IGENY MI_AZ | IGENY HOGYAN | IGENY HOL | FELAD KERES INGATLAN | IGENY FELAD HOGYAN | IGENY IR | IGENY VEVO | IGENY VEVO IR | FELAD KERES",
        pelda: {
            hu: "nem talalok megfelelo lakast | leirom mit keresek es keressenek meg | mi az a keresek oldal | hogyan adok fel keresesi igenyt | vevokent hirdetek",
            ro: "nu gasesc ce caut | vreau sa scriu ce caut si sa ma contacteze | ce este pagina caut",
            en: "i cant find a suitable flat | describe what i am looking for and let sellers find me | what is the wanted page"
        },
        v: [
            "Ha nem találod, amit keresel, add fel, mit szeretnél, és az eladók megkeresnek: **{menuIgenyek}** oldal, **{reqNewBtn}**. Írd be a típust, a helyet, az árat, és pár mondatban, mi fontos.\n\nA válaszok az **{accTabMessages}** közé jönnek, az elérhetőségeid nem látszanak. Az igény 90 napig aktív.",
            "Dacă nu găsești ce cauți, scrie ce dorești și te contactează vânzătorii: pagina **{menuIgenyek}**, **{reqNewBtn}**. Completează tipul, locul, prețul și în câteva cuvinte ce este important.\n\nRăspunsurile ajung la **{accTabMessages}**, datele tale de contact nu se văd. Cererea este activă 90 de zile.",
            "If you cannot find what you want, describe it and sellers will find you: **{menuIgenyek}** page, **{reqNewBtn}**. Enter the type, place, price, and a few words about what matters.\n\nReplies arrive under **{accTabMessages}** and your contact details stay hidden. The ad is active for 90 days."
        ],
        gomb: [["{reqNewBtn}", "igenyek/uj"], ["{menuIgenyek}", "igenyek"]],
        rokon: ["igeny-kezel", "kereses-ment"]
    },

    {
        id: "igeny-kezel",
        cim: ["Igényem lezárása, módosítása", "Închiderea sau modificarea cererii", "Closing or editing my wanted ad"],
        minta: "TOROL IGENY | MODOSIT IGENY | LEJAR IGENY | LEMOND IGENY | IGENY LEJAR HOGYAN | VISSZAVON IGENY | IGENY ENYEM | MIKOR IGENY | LEZAR IGENY | LEZAR KERES | LEZAR KERESES | LEZAR IGENY INGATLAN | LEZAR KERES FELAD | LEZAR INGATLAN | LEZAR",
        pelda: {
            hu: "megtalaltam a lakast hogyan zarom le az igenyt | keresesi igeny torlese | lejart az igenyem | ujra aktivva teszem az igenyt",
            ro: "am gasit apartamentul cum inchid cererea | sterg cererea | mi a expirat cererea",
            en: "i found a flat how do i close my wanted ad | delete my request | my wanted ad expired"
        },
        v: [
            "**{menuFiok} → {acNav_kereseseim} → {accTabRequests}**. Itt szerkesztheted, törölheted, vagy ha már megvan az otthonod, a **{reqCloseBtn}** gombbal lezárhatod. A lejártat a **{reqReopenBtn}** gomb indítja el újra.",
            "**{menuFiok} → {acNav_kereseseim} → {accTabRequests}**. Aici o poți modifica, șterge sau, dacă ai găsit, închide cu **{reqCloseBtn}**. Una expirată pornește din nou cu **{reqReopenBtn}**.",
            "**{menuFiok} → {acNav_kereseseim} → {accTabRequests}**. You can edit or delete it here, or close it with **{reqCloseBtn}** once you have found a home. **{reqReopenBtn}** restarts an expired one."
        ],
        gomb: [["{accTabRequests}", "fiok/igenyek"]],
        rokon: ["igeny", "ertesites-ki"]
    },

    {
        id: "igeny-valasz",
        cim: ["Vevőt keresek az ingatlanomhoz", "Caut cumpărător pentru proprietatea mea", "Finding a buyer"],
        minta: "VALASZOL IGENY | KERES VEVO | VEVO INGATLAN ENYEM | AJANLAT IGENY | KERES VEVO ENYEM | KAPCSOLAT VEVO | VEVO HOL | KERES VEVO INGATLAN | IR IGENY KERES_BEJOVO | IR VEVO",
        pelda: {
            hu: "hol latom kik keresnek lakast | hogyan irok annak aki lakast keres | van e vevo a hazamra | felajanlom a lakasom egy keresonek",
            ro: "unde vad cine cauta apartament | cum raspund la o cerere | caut cumparator pentru casa",
            en: "where can i see who is looking for a flat | how do i reply to a wanted ad | find a buyer for my house"
        },
        v: [
            "A **{menuIgenyek}** oldalon látod, ki mit keres. Szűrd városra és típusra, nyisd meg, ami illik az ingatlanodhoz, és írj neki. A hirdetésedet is csatolhatod.",
            "Pe pagina **{menuIgenyek}** vezi cine ce caută. Filtrează după oraș și tip, deschide ce se potrivește cu proprietatea ta și scrie-i. Poți atașa și anunțul tău.",
            "The **{menuIgenyek}** page shows who is looking for what. Filter by city and type, open one that fits your property and write to them. You can attach your listing too."
        ],
        gomb: [["{menuIgenyek}", "igenyek"]],
        rokon: ["gyorsabb-eladas", "feladas"]
    },

    {
        id: "terkep",
        cim: ["Térkép", "Harta", "The map"],
        minta: "TERKEP | TERKEP HOGYAN | TERKEP HOL | TERKEP KERES | TERKEP KERULET | TERKEP HIRDETES | TERKEP MI_AZ | TERKEP NEM_MEGY | TERKEP INGATLAN",
        pelda: {
            hu: "hogyan nezem meg a hirdeteseket terkepen | mit jelentenek a karikak a terkepen | kerulethatarok bekapcsolasa | nem tudok nagyitani a terkepen",
            ro: "cum vad anunturile pe harta | ce inseamna cercurile de pe harta | limitele cartierelor | nu pot mari harta",
            en: "how do i see listings on the map | what do the circles mean | district borders | i cant zoom the map"
        },
        v: [
            "A **{mapTitle}** oldalon távolról minden hirdetés egy pont, közelebb nagyítva az ára látszik. Kattints rá a rövid adatlapért. A kör közelítő helyet jelent, a halványabb jelölőt már megnézted.\n\nA térkép fölött kapcsolhatod be a kerülethatárokat. Telefonon két ujjal nagyíthatsz.",
            "Pe pagina **{mapTitle}**, de la distanță fiecare anunț este un punct, iar de aproape vezi prețul. Apasă pentru detalii. Cercul înseamnă loc aproximativ, marcajul mai palid l-ai văzut deja.\n\nDeasupra hărții poți porni limitele cartierelor. Pe telefon mărești cu două degete.",
            "On the **{mapTitle}** page each listing is a dot from afar, and shows its price when you zoom in. Click it for a short summary. A circle means an approximate location, a paler marker is one you have already viewed.\n\nYou can switch on district borders above the map. On a phone, zoom with two fingers."
        ],
        gomb: [["{mapTitle}", "map"]],
        rokon: ["terkep-hianyzik", "hely-megad"]
    },

    {
        id: "terkep-hianyzik",
        cim: ["Miért nincs a térképen?", "De ce nu e pe hartă?", "Why is it not on the map?"],
        minta: "TERKEP NEM_LATSZIK | TERKEP NEM_LATSZIK HIRDETES | TERKEP NEM_LATSZIK MIERT | HELY NEM_LATSZIK HIRDETES | TERKEP NEM_LATSZIK HIRDETES ENYEM | HELY HIRDETES MEGBIZHATO | HELY MEGBIZHATO | HELY | TERKEP NEM_LATSZIK INGATLAN",
        pelda: {
            hu: "miert nincs fent a terkepen a haz | egy hirdetes hianyzik a terkeprol | nem pontos a hely a terkepen | nincs pontos cim",
            ro: "de ce nu apare casa pe harta | un anunt lipseste de pe harta | locatia nu este exacta",
            en: "why isnt the house on the map | a listing is missing from the map | the location is not exact"
        },
        v: [
            "Akkor nincs a térképen, ha a hirdető nem adta meg a helyét, és a szövegből sem derül ki. A térkép sarkában írjuk, hány ilyen van, és listában is megnézheted őket.\n\nHa csak a környéket tudjuk, közelítő helyként, körrel jelöljük. A pontos címet a hirdetőtől tudod meg.\n\nA saját hirdetésednél te is megadhatod: **{#hirdetesek}**, **{detailEdit}**.",
            "Lipsește de pe hartă dacă cel care l-a publicat nu a indicat locul și nu reiese nici din text. În colțul hărții scriem câte sunt așa și le poți vedea ca listă.\n\nDacă știm doar zona, o marcăm cu un cerc. Adresa exactă o afli de la vânzător.\n\nLa anunțul tău o poți seta: **{#hirdetesek}**, **{detailEdit}**.",
            "It is missing if the advertiser did not give a location and the text does not reveal it either. The corner of the map says how many there are, and you can see them as a list.\n\nIf we only know the area, we mark it with a circle. Ask the advertiser for the exact address.\n\nFor your own listing you can set it: **{#hirdetesek}**, **{detailEdit}**."
        ],
        gomb: [["{mapTitle}", "map"]],
        rokon: ["terkep", "hely-megad", "hirdeto-kapcsolat"]
    },

    {
        id: "forras",
        cim: ["Honnan vannak a hirdetések?", "De unde sunt anunțurile?", "Where do the listings come from?"],
        minta: "FORRAS | FORRAS HIRDETES | FORRAS MI_AZ | FORRAS HOL HIRDETES | FORRAS INGATLAN | FORRAS MIERT | FORRAS KERES | FORRAS SZURO | FORRAS HIRDETES MIERT",
        pelda: {
            hu: "honnan veszitek a hirdeteseket | miert nyilik meg mas oldal ha rakattintok | olx hirdetesek is vannak | csak az itt feladott hirdeteseket akarom latni",
            ro: "de unde luati anunturile | de ce se deschide alt site | sunt si anunturi de pe olx",
            en: "where do you get the listings | why does it open another site | do you have olx listings"
        },
        v: [
            "Kétfélék: a nálunk közvetlenül feladottak, és a nagyobb hirdetési oldalakról összegyűjtöttek. Ez utóbbiakra kattintva az eredeti hirdetés nyílik meg, ezért kerülsz másik oldalra.\n\nA forrás mindegyiken látszik, és a kereső szűrőinél ki is választhatod, melyik oldalról származókat lásd.",
            "Sunt de două feluri: publicate direct la noi și adunate de pe site-urile mari de anunțuri. La cele din urmă se deschide anunțul original, de aceea ajungi pe alt site.\n\nSursa apare la fiecare, iar la filtrele de căutare poți alege de pe ce site să fie.",
            "There are two kinds: posted directly here, and collected from the larger listing sites. Clicking one of the latter opens the original listing, which is why you land on another site.\n\nThe source is shown on each one, and in the search filters you can choose which sites to include."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["frissesseg", "duplikalt", "hirdeto-kapcsolat"]
    },

    {
        id: "frissesseg",
        cim: ["Mennyire frissek a hirdetések?", "Cât de actuale sunt anunțurile?", "How fresh are the listings?"],
        minta: "FRISS | FRISS HIRDETES | FRISS HIRDETES HOGYAN | MIKOR FRISS | FRISS INGATLAN | MIKOR MODOSIT HIRDETES | GYAKORISAG FRISS | FRISS HIRDETES NEM_LATSZIK",
        pelda: {
            hu: "milyen gyakran frissul az oldal | naprakesz adatok | regi hirdetesek is fent vannak | legfrissebb hirdetesek",
            ro: "cat de des se actualizeaza | sunt actuale anunturile | anunturi vechi",
            en: "how often is the site updated | are the listings up to date | old listings"
        },
        v: [
            "A hirdetési oldalakat rendszeresen átnézzük, a meglévő hirdetéseket pedig naponta ellenőrizzük, és ami az eredeti oldalról eltűnt, lekerül. Az „új” jelzés azt mutatja, ami az elmúlt 3 napban érkezett.\n\nA legfrissebbekhez a **{sortLabel}** választóban a **{sortNewest}** sort válaszd.",
            "Verificăm regulat site-urile de anunțuri, iar anunțurile existente zilnic; cele dispărute de pe site-ul original sunt scoase. Eticheta „nou” arată ce a apărut în ultimele 3 zile.\n\nPentru cele mai noi, la **{sortLabel}** alege **{sortNewest}**.",
            "We go through the listing sites regularly and check existing listings daily; those gone from the original site are removed. The “new” label marks what arrived in the last 3 days.\n\nFor the newest ones, choose **{sortNewest}** under **{sortLabel}**."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["mar-nincs-meg", "forras", "kereses-ment"]
    },

    {
        id: "mar-nincs-meg",
        cim: ["Már nem elérhető hirdetés", "Anunț indisponibil", "A listing that is gone"],
        minta: "ELKELT HIRDETES | ELKELT | ELKELT INGATLAN | NEM_LATSZIK HIRDETES FORRAS | BEJELENT ELKELT | HIRDETES NEM_MEGY LINK | NEM_LATSZIK HIRDETES | LINK NEM_MEGY | NEM_LATSZIK HIRDETES MIERT",
        pelda: {
            hu: "ez a lakas mar elkelt de meg fent van | nem nyilik meg az eredeti hirdetes | eltunt egy hirdetes | nem talalok egy hirdetest | tegnap meg fent volt",
            ro: "apartamentul s a vandut dar anuntul mai apare | nu se deschide anuntul original",
            en: "this flat is sold but still listed | the original listing doesnt open | a listing disappeared"
        },
        v: [
            "Ha egy hirdetés már nincs fent az eredeti oldalon, a megnyitása után nálunk megjelenik a **{vwReportLink}** gomb. Egy kattintás, és ellenőrizzük.\n\nHa te nem találsz egy hirdetést, lehet, hogy már lekerült, vagy összevontuk ugyanannak az ingatlannak egy másik hirdetésével.",
            "Dacă un anunț nu mai există pe site-ul original, după ce îl deschizi apare la noi butonul **{vwReportLink}**. Un clic și verificăm.\n\nDacă tu nu găsești un anunț, poate a fost scos sau l-am unit cu alt anunț al aceleiași proprietăți.",
            "If a listing is no longer on the original site, a **{vwReportLink}** button appears here after you open it. One click and we check it.\n\nIf you cannot find a listing, it may have been taken down, or merged with another listing of the same property."
        ],
        gomb: [["{vwAccTab}", "fiok/megnezett"], ["{menuIngatlanok}", "properties"]],
        rokon: ["duplikalt", "hirdetes-allapot", "bejelentes"]
    },

    {
        id: "duplikalt",
        cim: ["Duplikált hirdetések", "Anunțuri duplicate", "Duplicate listings"],
        minta: "DUPLIKALT | DUPLIKALT HIRDETES | DUPLIKALT INGATLAN | DUPLIKALT MIERT | DUPLIKALT KIKAPCSOL | DUPLIKALT SZURO",
        pelda: {
            hu: "miert van fent ketszer ugyanaz a lakas | ugyanaz a hirdetes tobbszor is megjelenik | duplikaltak elrejtese",
            ro: "de ce apare de doua ori acelasi apartament | ascund duplicatele",
            en: "why is the same flat listed twice | hide duplicates"
        },
        v: [
            "Ha ugyanazt az ingatlant több helyen is hirdetik, igyekszünk összevonni, és egyszer mutatni, minden eredeti linkkel. A képek és az adatok alapján ismerjük fel, de néha átcsúszik egy.\n\nA keresőben a **{hideDuplicates}** kapcsoló alapból be van kapcsolva.",
            "Dacă aceeași proprietate apare în mai multe locuri, încercăm să o unim și să o arătăm o singură dată, cu toate linkurile originale. O recunoaștem după poze și date, dar uneori mai scapă câte una.\n\nÎn căutare, comutatorul **{hideDuplicates}** este pornit din start.",
            "If the same property is advertised in several places, we try to merge it and show it once, with every original link. We recognise it from the photos and data, but one slips through now and then.\n\nIn the search, the **{hideDuplicates}** switch is on by default."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["forras", "szurok"]
    },

    {
        id: "allapot-csillag",
        cim: ["Csillag az állapot után", "Steluța de lângă stare", "The star after the condition"],
        minta: "KEDVENC MI_AZ KOVET | KEDVENC KOVET",
        pelda: {
            hu: "mit jelent a csillag az allapot mellett | mi az a kis csillag az allapotnal",
            ro: "ce inseamna steluta de langa stare",
            en: "what does the star next to the condition mean | asterisk after the condition"
        },
        v: [
            "Azt, hogy az állapotot a hirdetés szövegéből következtettük ki, nem a hirdető adta meg. Megtekintés előtt érdemes rákérdezni.",
            "Înseamnă că starea am dedus-o din textul anunțului, nu a fost indicată de cel care l-a publicat. Merită să întrebi înainte de vizionare.",
            "It means we worked out the condition from the listing's text; the advertiser did not state it. It is worth asking before a viewing."
        ],
        rokon: ["kedvencek", "forras"]
    },

    {
        id: "nezet",
        cim: ["Lista, táblázat, rendezés", "Listă, tabel, sortare", "List, table, sorting"],
        minta: "NEZET | NEZET HIRDETES | NEZET HOGYAN | NEZET AR | NEZET MODOSIT | NEZET INGATLAN | NEZET KERES",
        pelda: {
            hu: "hogyan rendezem ar szerint | tablazatban szeretnem latni | tobb kartya egy sorban | legolcsobb elore",
            ro: "cum sortez dupa pret | vreau sa vad ca tabel | mai multe carduri pe rand",
            en: "how do i sort by price | see it as a table | more cards per row | cheapest first"
        },
        v: [
            "Az **{menuIngatlanok}** oldalon a lista fölött a **{sortLabel}** választóval állíthatod a sorrendet (ár, méret, frissesség), és válthatsz **{viewCards}** és **{viewTable}** nézet között. Az **{cardColsLabel}** menüben azt is beállíthatod, hány kártya legyen egy sorban.",
            "Pe pagina **{menuIngatlanok}**, deasupra listei, din **{sortLabel}** alegi ordinea (preț, suprafață, dată) și poți trece între **{viewCards}** și **{viewTable}**. Din **{cardColsLabel}** alegi câte carduri să fie pe un rând.",
            "On the **{menuIngatlanok}** page, above the list, use **{sortLabel}** to set the order (price, size, date) and switch between **{viewCards}** and **{viewTable}**. Under **{cardColsLabel}** you can choose how many cards are in a row."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["szurok", "terkep"]
    },

    {
        id: "falvak",
        cim: ["Környező falvak", "Satele din jur", "Nearby villages"],
        minta: "FALU | FALU KERES | FALU INGATLAN | FALU SZURO | FALU HIRDETES | FALU VAROS | FALU KERES INGATLAN",
        pelda: {
            hu: "hogyan keresek hazat faluban | varos kornyeki telkek | hany kilometerre a varostol",
            ro: "cum caut casa la sat | terenuri in jurul orasului",
            en: "how do i search for a house in a village | plots around the city"
        },
        v: [
            "A városválasztóban a „város és környéke” sor mutatja a környező falvak hirdetéseit. Ott falura és a várostól mért távolságra is szűrhetsz.\n\nHa megyét választasz, a megye összes városa egyszerre látszik.",
            "În selectorul de oraș, rândul cu „și împrejurimi” arată anunțurile din satele din jur. Acolo poți filtra după sat și după distanța față de oraș.\n\nDacă alegi un județ, vezi toate orașele din el odată.",
            "In the city selector, the “& surroundings” entry shows listings from nearby villages. There you can filter by village and by distance from the city.\n\nIf you pick a county, you see all of its cities at once."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["szurok", "terkep"]
    },

    {
        id: "nincs-varos",
        cim: ["Mely városok vannak fent?", "Ce orașe sunt disponibile?", "Which cities are covered?"],
        minta: "VAROS | KERES VAROS | VAROS SZURO | VAROS NEM_LATSZIK | HANY VAROS | VAROS LISTAZ | VAROS HIRDETES | VAROS MODOSIT | VAROS FELVESZ",
        pelda: {
            hu: "mely varosok vannak fent | nincs ott a varosom | milyen varosokban lehet keresni | valtanek varost",
            ro: "ce orase aveti | orasul meu nu este in lista | schimb orasul",
            en: "which cities do you cover | my city is not in the list | change the city"
        },
        v: [
            "Romániai városok hirdetéseit gyűjtjük. A teljes lista a keresőben, a városválasztóban van: kezdd el beírni a nevét, románul is megtalálja, és megyét is választhatsz.",
            "Adunăm anunțuri din orașe din România. Lista completă este în selectorul de oraș din căutare: începe să scrii numele, poți alege și un județ.",
            "We collect listings from cities in Romania. The full list is in the city selector of the search: start typing a name, or pick a county."
        ],
        sajat: "varosok",
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["falvak", "szurok"]
    },

    {
        id: "ip-kod",
        cim: ["Az IP-kód", "Codul IP", "The IP code"],
        minta: "IPKOD | IPKOD MI_AZ | IPKOD KERES | IPKOD HOL | IPKOD HIRDETES",
        pelda: { hu: "mi az az ip kod a hirdetesen | kod alapjan keresek", ro: "ce este codul ip de pe anunt | caut dupa cod", en: "what is the ip code on the listing | search by code" },
        v: [
            "Minden hirdetés oldalán van egy rövid kód, például **IP-123**. Telefonáláskor ezt bemondva a hirdető rögtön tudja, melyik ingatlanról van szó.\n\nHa ide beírod, megnyitom neked a hirdetést.",
            "Pe pagina fiecărui anunț este un cod scurt, de exemplu **IP-123**. Dacă îl spui la telefon, vânzătorul știe imediat despre ce proprietate este vorba.\n\nDacă îl scrii aici, îți deschid anunțul.",
            "Every listing's page shows a short code, for example **IP-123**. Say it on the phone and the advertiser knows at once which property you mean.\n\nType it here and I will open the listing for you."
        ],
        rokon: ["hirdeto-kapcsolat"]
    },

    {
        id: "megosztas",
        cim: ["Hirdetés megosztása", "Distribuirea unui anunț", "Sharing a listing"],
        minta: "MEGOSZT | MEGOSZT HIRDETES | MEGOSZT INGATLAN | IR HIRDETES LINK | MEGOSZT LINK | MEGOSZT HIRDETES IR | MEGOSZT IR",
        pelda: { hu: "hogyan kuldom el egy ismerosomnek a hirdetest | megosztas facebookon", ro: "cum trimit anuntul unui prieten | distribui pe facebook", en: "how do i send a listing to a friend | share on facebook" },
        v: [
            "Nyisd meg a hirdetést, és másold ki a böngésző címsorából a linket, vagy telefonon használd a böngésző Megosztás gombját. A link bárkinél megnyílik, fiók sem kell hozzá.",
            "Deschide anunțul și copiază linkul din bara de adrese sau, pe telefon, folosește butonul de distribuire al browserului. Linkul se deschide la oricine, fără cont.",
            "Open the listing and copy the link from the address bar, or use the browser's Share button on a phone. Anyone can open the link, no account needed."
        ],
        rokon: ["kedvencek", "ip-kod"]
    }

];
