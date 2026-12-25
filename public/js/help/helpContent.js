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
            id: "admin", icon: "fa-solid fa-user-shield", title: "Adminnak", admin: true,
            sections: [
                { h: "Mi hol van?", ul: [
                    "<b>Ma</b>: a teendők, egy kattintásra.",
                    "<b>Hirdetések</b>: Ellenőrzésre vár, Hely-ellenőrzés, Állapot, Bejelentések, Duplikátumok, Nem elérhető, Források, Karbantartás.",
                    "<b>Értékesítés</b> (ha az Eladjuk helyetted be van kapcsolva): Megbízások, Naptár, Fotók, CRM, Beállítások.",
                    "<b>Pénzügy</b>: Áttekintés, Számlák, Vásárlások, Kiadások, e-Factura, Előfizetések, Ügyfelek, Kiemelések, Irattár.",
                    "<b>Partnerek</b>: Ingatlanirodák, Reklámfelületek.",
                    "<b>Beállítások</b>: Díjcsomagok, Számlázás, Állapotok, Városok, Környék, Webhely, Csapat, Látogatottság, Tesztelés.",
                    "A városválasztó a fülek sorában van, azokon az oldalakon, ahol városra lehet szűrni. A <b>Ctrl+K</b> bármelyik részre odavisz."
                ] },
                { h: "Ellenőrzésre vár", p: "A hiányos vagy gyanús adatú hirdetések, <b>városonként</b> (fent a városok fülei, darabszámmal). Billentyűkkel gyorsan végigmehetsz rajtuk; az AI-ellenőrzés (ha be van kapcsolva) javaslatot ad a javításra. " },
                { h: "Állapot beállítása", ul: [
                    "Az állapot nélküli (vagy csak becsült, *-os) hirdetések egymás után, nagy képekkel.",
                    "<b>1–9</b> billentyű = állapot (az Állapotok lista sorrendjében), és jön a következő. <b>←/→</b> a képek, <b>S</b> kihagyás, <b>Z</b> visszavonás, <b>Enter</b> = a szövegből adott javaslat elfogadása.",
                    "<b>Rács nézet</b>: sok hirdetés egyszerre; kijelölheted őket, és egy kattintással mindre ugyanazt állíthatod.",
                    "A hirdetések táblázatában is: jelöld ki a sorokat, és a felső sávban állíthatsz állapotot."
                ] },
                { h: "Források, elérhetőség, duplikátumok", ul: [
                    "<b>Források</b>: városonként és oldalanként, honnan olvasunk be. Egyenként is futtathatók, és időzítve maguktól is lefutnak. Itt adhatsz hozzá új linket is.",
                    "<b>Nem elérhető</b>: minden átvett hirdetést naponta megnézünk az eredeti oldalán, és ami eltűnt, lekerül. Városonként külön is elindíthatod, kikapcsolhatod, és menet közben leállíthatod. Látod, mi miért került le, és vissza is állíthatod.",
                    "<b>Duplikátumok</b>: ugyanaz az ingatlan több oldalon. Összevonhatod, vagy jelölheted, hogy nem ugyanaz."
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
                    "Admin → Beállítások → Csapat és jogosultságok: a munkatárs a saját fiókjával belépve csak a neki kiadott részeket látja.",
                    "A hirdetések ellenőrzése (ellenőrzésre vár, hely-ellenőrzés, állapot, nem elérhetők, bejelentések) <b>városra</b> is kiadható: a városi sorban pipáld be az „Ellenőrzés ebben a városban” jogot. Ilyenkor csak azoknak a városoknak a hirdetéseit látja és szerkesztheti; több városhoz adj több sort.",
                    "A duplikátumok és a tömeges műveletek csak az egész oldalra kapott ellenőrzési joggal érhetők el."
                ] },
                { h: "Pénzügy", ul: [
                    "Admin → Pénzügy: a weboldal bevételei és kiadásai rendszerezve. <b>Ügyfél</b> (iroda, magánszemély, reklámozó cég – regisztrált irodából / fiókból vagy az ANAF-ból kitölthető), <b>díjcsomag</b> (árlista és jogok), <b>előfizetés</b> (ki, mit, mennyiért, mikor esedékes), <b>díjbekérő</b> (tételes, sorszámozott: DB-2026-0001), <b>kiadás</b>.",
                    "Díjbekérő: nyomtatás / PDF, küldés e-mailben, Fizetve (dátum, fizetési mód, hivatalos számla száma), sztornó, másolat. A kiállítottat nem lehet törölni (folytonos sorszám), csak sztornózni.",
                    "Előfizetés: a „Következő díjbekérő” napja előtt pár nappal elkészül a következő időszak díjbekérője – gombbal, vagy ha a Számlázási beállításokban bekapcsolod, magától.",
                    "Reklámfelületek: az áras reklámokhoz, amelyeknek még nincs díjbekérője, az Áttekintés teendőként jelzi – egy kattintással elkészíthető.",
                    "Jogok: a csomag adhat hirdetésszámot, extra hirdetéseket, reklámmentes oldalt (belépve nem lát reklámot), részletes statisztikát, kiemelést. A <b>hirdetésszám-korlát</b> csak a „Díjak érvényesítése” kapcsolóval él (az „Előnézet” megmutatja, kiket érintene).",
                    "Export: a díjbekérők és a kiadások CSV-ben (Excel), a könyvelőnek. Fontos: a hivatalos számlát Romániában az e-Factura rendszeren kell kiállítani (pl. SmartBill, Oblio) – ennek számát írd a díjbekérőhöz."
                ] },
                { h: "Reklámfelületek", ul: [
                    "15 reklámhely, mindegyik a tartalom között (sosem fölötte), „Hirdetés” felirattal: kezdőlap (fent és lent), Ingatlanok (a találatok fölött, a kártyák között kártya méretben és egy teljes széles sorban, a kereső alatt álló formában, ami görgetéskor is látszik), térkép alatt, a hirdetés oldalán (jobb oldalt és a térkép alatt), értékbecslő (az űrlap alatt és az eredménynél), piaci elemzés (fent és lent), ingatlanirodák, keresési igények.",
                    "Admin → Partnerek → Reklámfelületek: <b>reklámok</b> feltöltése (a hirdető képe + telefonos kép, hova vigyen a kattintás, mely helyeken, mettől meddig, súly, saját jegyzet és ár), másolat, ki-be kapcsolás, napi és helyenkénti statisztika (megjelenés, kattintás, átkattintási arány – süti nélkül).",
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
            id: "admin", icon: "fa-solid fa-user-shield", title: "For the admin", admin: true,
            sections: [
                { h: "Where is what?", ul: [
                    "<b>Today</b>: your to-dos, one click away.",
                    "<b>Listings</b>: to review, location check, condition, reports, duplicates, unavailable, sources, maintenance.",
                    "<b>Sales</b> (when We sell it for you is on): mandates, calendar, photos, CRM, settings.",
                    "<b>Finance</b>: overview, invoices, purchases, expenses, e-Factura, subscriptions, customers, featured listings, archive.",
                    "<b>Partners</b>: agencies, ad spaces.",
                    "<b>Settings</b>: packages, billing, conditions, cities, surroundings, website, team, visitor statistics, testing.",
                    "The city selector is in the row of tabs, on pages that can be filtered by city. <b>Ctrl+K</b> takes you to any section."
                ] },
                { h: "Needs review", p: "Listings with missing or suspicious data, <b>city by city</b> (tabs with counts on top). Go through them quickly with the keyboard; the AI check (if enabled) suggests fixes. Not available listings can be filtered by city too." },
                { h: "Set condition", ul: [
                    "Listings without condition (or only estimated, with *) one after another, with large photos.",
                    "<b>1–9</b> keys = condition (in the order of the Conditions list), then the next one comes. <b>←/→</b> photos, <b>S</b> skip, <b>Z</b> undo, <b>Enter</b> = accept the suggestion from the text.",
                    "<b>Grid view</b>: many listings at once; select them and set the same condition for all with one click.",
                    "Also in the listings table: select rows and set the condition in the bar above."
                ] },
                { h: "Sources, availability, duplicates", ul: [
                    "<b>Sources</b>: where we import from, by city and by site. Each can be run on its own, and they also run on a schedule. New links are added here too.",
                    "<b>Unavailable</b>: every imported listing is checked on its original page once a day, and those that are gone are taken down. You can start it for one city, turn a city off, and stop a running check. You see why each was taken down and can restore it.",
                    "<b>Duplicates</b>: the same property on several sites. Merge them, or mark them as different."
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
                    "Admin → Settings → Team and permissions: a team member logging in with their own account sees only the parts you gave them.",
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
                    "Admin → Partners → Ad spaces: upload <b>ads</b> (the advertiser's image + a phone image, where a click goes, which places, from when to when, weight, your own note and price), duplicate, switch on/off, daily and per-place statistics (views, clicks, click-through rate – without cookies).",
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
            id: "admin", icon: "fa-solid fa-user-shield", title: "Pentru administrator", admin: true,
            sections: [
                { h: "Unde se află?", ul: [
                    "<b>Azi</b>: sarcinile, la un clic distanță.",
                    "<b>Anunțuri</b>: de verificat, verificarea locației, stare, sesizări, duplicate, indisponibile, surse, întreținere.",
                    "<b>Vânzări</b> (când Vindem noi pentru tine este activ): mandate, calendar, fotografii, CRM, setări.",
                    "<b>Finanțe</b>: prezentare, facturi, achiziții, cheltuieli, e-Factura, abonamente, clienți, promovări, arhivă.",
                    "<b>Parteneri</b>: agenții imobiliare, spații publicitare.",
                    "<b>Setări</b>: pachete, facturare, stări, orașe, împrejurimi, site, echipă, vizitatori, testare.",
                    "Selectorul de oraș este în rândul filelor, pe paginile care se pot filtra după oraș. <b>Ctrl+K</b> te duce la orice secțiune."
                ] },
                { h: "De verificat", p: "Anunțurile cu date lipsă sau suspecte, <b>pe orașe</b> (sus filele orașelor, cu număr). Le parcurgi rapid cu tastatura; verificarea AI (dacă e activă) propune corecturi. Și anunțurile indisponibile se pot filtra pe orașe." },
                { h: "Setarea stării", ul: [
                    "Anunțurile fără stare (sau doar estimată, cu *) unul după altul, cu fotografii mari.",
                    "Tastele <b>1–9</b> = starea (în ordinea listei de stări), apoi vine următorul. <b>←/→</b> fotografiile, <b>S</b> sari peste, <b>Z</b> anulare, <b>Enter</b> = acceptă sugestia din text.",
                    "<b>Vizualizare grilă</b>: multe anunțuri odată; le selectezi și setezi aceeași stare pentru toate cu un clic.",
                    "Și în tabelul anunțurilor: selectează rândurile și setează starea din bara de sus."
                ] },
                { h: "Surse, disponibilitate, duplicate", ul: [
                    "<b>Surse</b>: de unde importăm, pe orașe și pe site-uri. Fiecare se poate rula separat și rulează și programat. Tot aici adaugi linkuri noi.",
                    "<b>Indisponibile</b>: fiecare anunț preluat e verificat zilnic pe pagina originală, iar cele dispărute sunt scoase. Poți porni verificarea pentru un singur oraș, poți dezactiva un oraș și poți opri o verificare în curs. Vezi de ce a fost scos fiecare și îl poți restabili.",
                    "<b>Duplicate</b>: aceeași proprietate pe mai multe site-uri. Le poți uni sau marca drept diferite."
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
                    "Admin → Setări → Echipă și permisiuni: colegul care intră cu propriul cont vede doar părțile primite.",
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
