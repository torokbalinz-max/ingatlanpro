// ============================================================
//  A segítő rövid válaszai a visszakérdezésekre
//
//  „hogyan emelem ki a hirdetésem?” → „mennyibe kerül?” → „meddig tart?” → „kell hozzá fiók?”
//  Az ilyen kérdés magában semmit nem jelent, csak azzal együtt, amiről eddig szó volt.
//  Itt az van, hogy egy-egy témánál mi a válasz a leggyakoribb rövid kérdésekre.
//
//  SZEMPONT kulcsok (hogy mit kérdez, azt a fonal.js ismeri fel):
//    ar       mennyibe kerül, ingyenes-e         fiok     kell-e hozzá fiók
//    ido      meddig tart, mikor lesz kész       vissza   visszacsinálható, módosítható-e
//    utana    mi történik utána                  miert    miért, mire jó
//    hany     mennyit lehet, van-e korlát        kell     mi kell hozzá
//    ertesit  honnan tudom meg, szóltok-e        kilatja  ki látja
//    hol      hol látom, hol találom             nemmegy  nem sikerül, nem látom
//    telefon  telefonról is megy-e               segit    megcsinálod-e helyettem
//    biztos   pontos-e, biztonságos-e, kötelez-e   resz     részletesebben
//    tenyleg  biztos?, tényleg?                  fizmod   hogyan fizethetek
//
//    (arElol: az ár elé írt mondat, ha az árat egy másik téma mondja meg)
//
//  Az érték: [hu, ro, en] szöveg;  "@téma": az a téma válaszol, és onnantól arról van szó;
//  "=téma|szavak": annak a témának a válasza, de a beszélgetés tárgya nem változik.
//  ha: [[minta, érték]…]: csak ennél a témánál szokásos kérdések (ékezet nélküli szövegre).
// ============================================================

const ARAK_CSOMAG = "=arak|csomag";

// Ahol a fizetős dolgokról van szó; minden más ingyenes
const FIZETOS = new Set(["kiemeles", "elofizetes-lemond", "elofizetes-rendel", "arak", "ingyenes", "fizetes", "szamlak", "szamlazasi-adat", "rendeles-visszavon", "elallas",
    "fizettem-nem-aktiv", "csomag-lejart", "csomag-valtas", "reklam-ki", "reklam-berles", "eladjuk", "sikerdij", "szerzodes", "megbizas-felmond", "megbizas-kovet",
    "vasarlas-menete", "hitel", "iratok", "munkaterulet", "kollega-hozzaad", "iroda-regisztral", "iroda-jovahagyas", "hirdetes-allapot", "csalas", "fiok-kell"]);

const FIOK_KELL = new Set(["feladas", "feladas-link", "feladas-gond", "kepek", "korkep", "video", "hely-megad", "hirdetes-szerkeszt", "hirdetes-torol", "hirdetes-allapot", "kiemeles", "latogatottsag",
    "hirdetes-lejar", "eladnam", "kiadnam", "kereses-ment", "kereses-torol", "kedvencek", "megnezett", "igeny", "igeny-kezel", "igeny-valasz", "uzenetek", "nem-valaszol", "hirdeto-kapcsolat",
    "megtekintes-foglal", "megtekintes-lemond", "megtekintes-athelyez", "idopontok-beallit", "kerelmek", "ajanlat-tesz", "ajanlat-visszavon", "ajanlat-valasz", "ajanlat-kotelez", "naptar",
    "ertekbecslo", "mennyit-kerjek", "becsles-pontos", "ertesites-beallit", "elofizetes-rendel", "elofizetes-lemond", "csomag-valtas", "reklam-ki", "szamlak", "iroda-regisztral",
    "munkaterulet", "kollega-hozzaad", "varolista", "adat-letoltes"]);

const FIOK_NEM = new Set(["kereses", "szurok", "terkep", "terkep-hianyzik", "statisztika", "artrend", "elozmenyek", "median", "falvak", "nincs-varos", "nezet", "forras", "frissesseg", "duplikalt",
    "ip-kod", "megosztas", "iroda-keres", "bejelentes", "sugo", "nyelv", "sotet", "app", "arak", "jo-ar", "kert-ar", "mar-nincs-meg", "allapot-csillag", "gyorskereso", "*kereses", "*piac", "*hirdetes"]);

const ALAP = {
    ingyenes: ["Ez ingyenes, nem kell érte fizetni.", "Este gratuit, nu trebuie să plătești nimic.", "It is free, you do not have to pay for it."],
    fiokKell: ["Igen, ehhez be kell lépned. A regisztráció ingyenes, egy perc.", "Da, pentru asta trebuie să te autentifici. Înregistrarea este gratuită și durează un minut.", "Yes, you need to sign in for this. Signing up is free and takes a minute."],
    fiokVan: ["Igen, fiók kell hozzá, de te már be vagy lépve, úgyhogy ezzel nincs dolgod.", "Da, e nevoie de cont, dar ești deja autentificat, deci nu mai ai nimic de făcut.", "Yes, it needs an account, but you are already signed in, so you are all set."],
    fiokNem: ["Nem, ehhez nem kell fiók.", "Nu, pentru asta nu ai nevoie de cont.", "No, you do not need an account for this."],
    telefon: ["Igen, telefonon és tableten is ugyanúgy működik, a böngészőben.", "Da, merge la fel și pe telefon sau tabletă, în browser.", "Yes, it works the same way on a phone or tablet, in the browser."],
    segit: ["Helyetted nem tudom megcsinálni, de végigvezetlek rajta: menj sorban a lépéseken, és írd meg, hol akadsz el.", "Nu pot face asta în locul tău, dar te ghidez: urmează pașii pe rând și scrie-mi unde te blochezi.", "I cannot do it for you, but I can guide you: follow the steps one by one and tell me where you get stuck."],
    ertem: ["Rendben! Ha közben kérdésed lesz, írj nyugodtan.", "Perfect! Dacă mai ai întrebări, scrie-mi.", "Great! If you have more questions, just ask."],
    // tudjuk, miről van szó, de erre a kérdésre nincs válaszunk: {t} a téma neve
    nincs: ["Erről beszélünk: „{t}”, de erre a kérdésre nincs pontos válaszom. Kérdezd meg kicsit bővebben, vagy nézd meg ezeket:", "Vorbim despre: „{t}”, dar la întrebarea aceasta nu am un răspuns exact. Întreabă puțin mai pe larg sau vezi acestea:", "We are talking about: “{t}”, but I do not have an exact answer to that question. Ask it in a few more words, or see these:"],
    tenyleg: ["Igen, így működik. Ha te mást tapasztalsz, írd meg, mit látsz.", "Da, așa funcționează. Dacă la tine e altfel, scrie-mi ce vezi.", "Yes, that is how it works. If you see something else, tell me what you see."],
    lepes: ["**{n}. lépés:** {s}", "**Pasul {n}:** {s}", "**Step {n}:** {s}"],
    nincsLepes: ["Csak {n} lépés van, az utolsó ez: {s}", "Sunt doar {n} pași, ultimul este: {s}", "There are only {n} steps, the last one is: {s}"]
};


const V = {

    // ---------- hirdetés ----------

    feladas: {
        ido: ["Pár perc, ha kéznél vannak a képek és az adatok. Mentés után a hirdetés azonnal megjelenik.", "Câteva minute, dacă ai la îndemână pozele și datele. După salvare anunțul apare imediat.", "A few minutes if you have the photos and details at hand. It appears right after you save it."],
        vissza: ["Nem baj, később is mindent átírhatsz: **{#hirdetesek}**, a hirdetésednél **{detailEdit}**. Ha mégsem kell, ugyanott törölheted.", "Nu-i problemă, poți modifica totul și mai târziu: **{#hirdetesek}**, la anunț **{detailEdit}**. Dacă nu mai ai nevoie de el, îl ștergi tot acolo.", "No problem, you can change everything later: **{#hirdetesek}**, then **{detailEdit}**. If you no longer need it, you can delete it there."],
        utana: ["Mentés után azonnal megjelenik a keresőben. Az érdeklődők üzenetet írnak vagy megtekintést kérnek, erről értesítést kapsz. A látogatottságot itt: **{#hirdetesek}** követheted.", "După salvare apare imediat în căutare. Cei interesați îți scriu sau cer o vizionare și primești notificare. Vizualizările le urmărești aici: **{#hirdetesek}**.", "Once saved it appears in the search right away. People message you or ask for a viewing and you get a notification. You can follow the views here: **{#hirdetesek}**."],
        kell: ["A cím, az ár, az alapterület, a szobák száma, néhány mondat leírás és legalább egy fénykép. A regisztráció ingyenes.", "Adresa, prețul, suprafața, numărul de camere, câteva fraze de descriere și cel puțin o fotografie. Înregistrarea este gratuită.", "The address, price, floor area, number of rooms, a few sentences of description and at least one photo. Signing up is free."],
        kilatja: ["A hirdetést bárki láthatja, fiók nélkül is. A telefonszámod nem nyilvános: az érdeklődők az oldalon keresztül írnak.", "Anunțul poate fi văzut de oricine, și fără cont. Numărul tău de telefon nu este public: cei interesați îți scriu prin site.", "Anyone can see the listing, even without an account. Your phone number is not public: people write to you through the site."],
        ertesit: ["Igen, ha valaki ír vagy megtekintést kér, értesítést kapsz fent, a csengőnél.", "Da, când cineva îți scrie sau cere o vizionare, primești o notificare sus, la clopoțel.", "Yes, when someone writes or asks for a viewing you get a notification at the bell at the top."],
        hany: "=ingyenes|hirdetes", hol: "@hirdetes-allapot", nemmegy: "@feladas-gond", segit: "@eladjuk",
        lepesek: [
            ["Eladó vagy kiadó, milyen típus, és a cím. Ha máshol már hirdeted, itt a linkjét is beillesztheted, és kitöltjük belőle az adatokat.", "De vânzare sau de închiriat, tipul și adresa. Dacă îl ai deja publicat în altă parte, poți lipi linkul aici și completăm datele.", "For sale or to rent, the type and the address. If you already advertise it elsewhere, paste the link here and we fill in the details."],
            ["Az ár, az alapterület, a szobák száma, az emelet, az állapot és a leírás.", "Prețul, suprafața, numărul de camere, etajul, starea și descrierea.", "The price, floor area, rooms, floor, condition and description."],
            ["A fényképek, legfeljebb 15. Az első lesz a borító, de bármelyiket kijelölheted annak. Itt adhatsz hozzá 360°-os képet is.", "Fotografiile, cel mult 15. Prima este coperta, dar poți alege oricare. Tot aici poți adăuga și imagini la 360°.", "The photos, up to 15. The first one is the cover, but you can pick another. You can add 360° images here too."],
            ["A hely: kattints a térképen a házra, vagy írd be az utcát. Ha nem akarod megmutatni a pontos címet, jelölj közelítőt. Utána mentheted a hirdetést.", "Locul: dă clic pe hartă pe casă sau scrie strada. Dacă nu vrei să arăți adresa exactă, marchează aproximativ. Apoi salvezi anunțul.", "The location: click the house on the map or type the street. If you do not want to show the exact address, mark it as approximate. Then save the listing."]
        ],
        ha: [[/\b(rossz\w*|elir\w*|hibas\w*|olcsobb\w*|kevesebb\w*|mai ieftin|cheaper|atir\w*|modosit\w*|valtoztat\w*|gresit\w*|modific\w*|wrong|change|edit)\b/, "@hirdetes-szerkeszt"], [/\b(marad\w* fent|fent marad\w*|ramane|stay\w*|remain)\b/, "@hirdetes-lejar"], [/\b(kep|kepet|kepek|foto\w*|fenykep\w*|poz[ae]\w*|photos?|pictures?)\b/, "@kepek"]]
    },
    "feladas-link": {
        ido: ["Pár másodperc, amíg betölti az adatokat. Utána nézd át, és mentsd el.", "Câteva secunde până se încarcă datele. Apoi verifică și salvează.", "A few seconds to load the details. Then check them and save."],
        vissza: ["Igen, mentés előtt és utána is mindent átírhatsz.", "Da, poți modifica totul atât înainte, cât și după salvare.", "Yes, you can change everything both before and after saving."],
        utana: ["Mentés után a hirdetés megjelenik nálunk is. Naponta megnézzük, fent van-e még az eredeti: ha eltűnik, nálunk is lekerül.", "După salvare anunțul apare și la noi. Verificăm zilnic dacă originalul mai există: dacă dispare, îl scoatem și noi.", "After saving it appears here too. We check daily whether the original is still online: if it disappears, it is removed here as well."],
        nemmegy: ["Nem minden oldalról sikerül mindent átvenni. Ellenőrizd, hogy a hirdetés teljes linkjét illesztetted-e be, ne a kereső oldalét. Ha így sem megy, töltsd ki kézzel, pár perc az egész.", "Nu de pe toate site-urile putem prelua totul. Verifică dacă ai lipit linkul complet al anunțului, nu al paginii de căutare. Dacă tot nu merge, completează manual, durează câteva minute.", "We cannot read everything from every site. Check that you pasted the full link of the listing, not of a search page. If it still fails, fill it in by hand, it only takes a few minutes."]
    },
    kepek: {
        hany: ["Legfeljebb **15 képet** tehetsz fel egy hirdetéshez, és mellé négy 360°-osat.", "Cel mult **15 fotografii** la un anunț, plus patru imagini la 360°.", "Up to **15 photos** per listing, plus four 360° images."],
        vissza: ["Igen, a képeket később is cserélheted vagy törölheted: **{#hirdetesek}**, **{detailEdit}**.", "Da, poți schimba sau șterge fotografiile și mai târziu: **{#hirdetesek}**, **{detailEdit}**.", "Yes, you can replace or delete photos later: **{#hirdetesek}**, **{detailEdit}**."],
        nemmegy: ["Nézd meg, hogy a kép **JPG, PNG vagy WebP**-e, és nincs-e már fent 15. Gyenge internetnél próbáld kevesebbet egyszerre. Ha így sem megy, írd meg nekünk, mit ír ki.", "Verifică dacă poza este **JPG, PNG sau WebP** și dacă nu ai deja 15. Cu internet slab, încarcă mai puține odată. Dacă tot nu merge, scrie-ne ce mesaj apare.", "Check that the photo is **JPG, PNG or WebP** and that you do not already have 15. On a slow connection upload fewer at once. If it still fails, tell us what message you see."],
        ha: [[/^(es |az )*(mennyi|hany)( az)?$/, "=kepek~hany"], 
            [/\b(elso|borito\w*|sorrend\w*|elore|elol|prima|copert\w*|ordine\w*|first|cover|order)\b/, ["Az első kép a borító. Ha másikat szeretnél, annál nyomd meg a **{newPhotoMakeCover}** gombot.", "Prima poză este coperta. Dacă vrei alta, apasă la ea butonul **{newPhotoMakeCover}**.", "The first photo is the cover. To use another one, press **{newPhotoMakeCover}** on it."]],
            [/\b(nagy|meret\w*|mega\w*|mb|format\w*|mare|marime\w*|dimensiun\w*|size|big|large)\b/, ["A mérettel nem kell törődnöd, feltöltéskor automatikusan kicsinyítjük. JPG, PNG és WebP jó.", "Nu trebuie să-ți faci griji pentru mărime, le micșorăm automat. Sunt acceptate JPG, PNG și WebP.", "Do not worry about the size, we shrink them automatically. JPG, PNG and WebP are fine."]]
        ]
    },
    korkep: {
        ha: [[/\b(kamera\w*|telefon\w*|panorama\w*|camera|phone)\b/, "=korkep~kell"]],
        hany: ["Legfeljebb négy 360°-os képet egy hirdetéshez.", "Cel mult patru imagini la 360° la un anunț.", "Up to four 360° images per listing."],
        kell: ["Egy 360 fokos kamera képe a legjobb, de a telefon panorámaképe is jó, ha legalább kétszer olyan széles, mint amilyen magas.", "Cel mai bine e cu o cameră 360, dar merge și o panoramă făcută cu telefonul, dacă e de cel puțin două ori mai lată decât înaltă.", "A 360 camera is best, but a phone panorama works too if it is at least twice as wide as it is tall."],
        miert: ["Az érdeklődő körbenézhet a lakásban, mielőtt eljön, így komolyabb érdeklődők jelentkeznek.", "Cel interesat se poate uita prin locuință înainte să vină, așa că te contactează oameni mai hotărâți.", "People can look around before they come, so those who contact you are more serious."]
    },
    "hely-megad": {
        ha: [[/\b(lat\w*|vad|vede|see)\b.*\b(cim\w*|hely\w*|adres\w*|loc\w*|address|location)\b/, "=hely-megad~kilatja"]],
        kilatja: ["Mindenki látja a hirdetésen és a térképen. Ha nem szeretnéd megmutatni a pontos helyet, jelölj közelítőt: akkor csak egy kör látszik.", "O vede oricine, în anunț și pe hartă. Dacă nu vrei să arăți locul exact, marchează aproximativ: atunci apare doar un cerc.", "Everyone sees it on the listing and the map. If you do not want to show the exact place, mark it as approximate: then only a circle is shown."],
        vissza: ["Igen, később is áthelyezheted: **{#hirdetesek}**, **{detailEdit}**.", "Da, o poți muta și mai târziu: **{#hirdetesek}**, **{detailEdit}**.", "Yes, you can move it later: **{#hirdetesek}**, **{detailEdit}**."],
        miert: ["Mert sokan térképen keresnek: hely nélkül ott nem látszik a hirdetésed.", "Pentru că mulți caută pe hartă: fără loc, anunțul tău nu apare acolo.", "Because many people search on the map: without a location your listing does not show there."]
    },
    "hirdetes-szerkeszt": {
        kilatja: ["Az új adatot látják. Ha az ár változott, akik kedvencnek jelölték, értesítést is kapnak róla.", "Se vede informația nouă. Dacă s-a schimbat prețul, cei care l-au salvat la favorite sunt și anunțați.", "People see the new details. If the price changed, those who saved it as a favourite are also notified."],
        ido: ["Mentés után azonnal látszik.", "Se vede imediat după salvare.", "It is visible right after you save."],
        vissza: ["Igen, akárhányszor átírhatod. A korábbi változatot viszont nem őrizzük meg, azt neked kell újra beírni.", "Da, poți modifica de câte ori vrei. Versiunea anterioară însă nu se păstrează, trebuie scrisă din nou.", "Yes, you can change it as many times as you like. The earlier version is not kept, though, you would have to type it again."],
        hany: ["Akárhányszor módosíthatod.", "Poți modifica de câte ori vrei.", "You can edit it as many times as you like."],
        ertesit: ["Ha csökkented vagy emeled az árat, akik kedvencnek jelölték, értesítést kapnak róla.", "Dacă schimbi prețul, cei care l-au salvat la favorite primesc o notificare.", "If you change the price, people who saved it as a favourite are notified."]
    },
    "hirdetes-torol": {
        vissza: ["Nem, a törölt hirdetés nem állítható vissza. Újra feladni viszont bármikor lehet.", "Nu, un anunț șters nu poate fi recuperat. Îl poți însă publica din nou oricând.", "No, a deleted listing cannot be restored. You can post it again at any time, though."],
        ido: ["Azonnal eltűnik.", "Dispare imediat.", "It disappears immediately."],
        utana: ["A hirdetés azonnal eltűnik a keresőből és a térképről. Ha később mégis kell, újra fel kell adnod.", "Anunțul dispare imediat din căutare și de pe hartă. Dacă mai târziu ai totuși nevoie de el, trebuie publicat din nou.", "The listing disappears from the search and the map right away. If you need it later you have to post it again."],
        tenyleg: ["Igen, törlés után azonnal eltűnik, és nem lehet visszahozni.", "Da, după ștergere dispare imediat și nu mai poate fi recuperat.", "Yes, once deleted it disappears immediately and cannot be brought back."],
        ha: [[/\b(kep\w*|poz\w*|foto\w*|photos?|pictures?)\b/, ["Igen, a hirdetéssel együtt a képei is eltűnnek. Ha később is kellenek, előtte mentsd le őket.", "Da, odată cu anunțul dispar și pozele lui. Dacă mai ai nevoie de ele, salvează-le înainte.", "Yes, the photos disappear together with the listing. If you will need them later, save them first."]], [/\b(ujra|megint|din nou|iar|again)\b/, ["Igen, bármikor feladhatod újra a **{navPost}** gombbal. Az adatokat és a képeket viszont újra meg kell adni.", "Da, îl poți publica din nou oricând. Datele și pozele trebuie însă introduse din nou.", "Yes, you can post it again at any time. You will have to enter the details and photos again, though."]]]
    },
    "hirdetes-allapot": {
        miert: ["Az **{accStatusReview}** azt jelenti, hogy valami szokatlan az adatokban, például az ára nagyon eltér a hasonlókétól. Közben is látszik, és ha minden rendben, nincs vele teendőd.", "**{accStatusReview}** înseamnă că ceva e neobișnuit la date, de exemplu prețul diferă mult de cele similare. Între timp anunțul se vede, iar dacă totul e corect, nu ai nimic de făcut.", "**{accStatusReview}** means something is unusual in the details, for example the price differs a lot from similar ones. It stays visible meanwhile, and if everything is right there is nothing for you to do."],
        ha: [[/\b(addig|kozben|intre timp|meanwhile)\b/, ["Igen, az ellenőrzés alatt lévő hirdetés is látszik a keresőben. A **{accStatusPending}** állapotú még nem, azt előbb jóvá kell hagyni.", "Da, anunțul în verificare se vede în căutare. Cel cu starea **{accStatusPending}** încă nu, trebuie aprobat mai întâi.", "Yes, a listing being checked is still shown in the search. One that is **{accStatusPending}** is not, it has to be approved first."]], [/^(de |hat |igen )?(aktiv|aktivnak irja|azt irja( hogy)? aktiv|activ|e activ|it is active|active|it is live)$/, ["Akkor fent van, látszik a keresőben. Nézd meg, hogy a keresőben jó várost, típust és **eladó/kiadó** lehetőséget választottál-e, és nyomd meg a **{resetFiltersBtn}** gombot.", "Atunci este publicat și apare în căutare. Verifică dacă ai ales orașul, tipul și varianta potrivită (vânzare sau închiriere), apoi apasă **{resetFiltersBtn}**.", "Then it is online and shows in the search. Check that you picked the right city, type and for sale or for rent, and press **{resetFiltersBtn}**."]]],
        ido: ["A hirdetés mentés után azonnal látszik. Ha **{accStatusPending}** van, a jóváhagyás általában egy munkanap.", "Anunțul se vede imediat după salvare. Dacă este **{accStatusPending}**, aprobarea durează de obicei o zi lucrătoare.", "The listing is visible right after saving. If it is **{accStatusPending}**, approval usually takes one working day."],
        ar: "=ingyenes|hirdetes"
    },
    "hirdetes-lejar": {
        ar: ["Nem kell fizetni azért, hogy fent maradjon.", "Nu trebuie să plătești ca să rămână publicat.", "You do not have to pay to keep it online."],
        hany: ["Nincs időkorlát, addig marad fent, amíg le nem veszed.", "Nu există limită de timp, rămâne până îl scoți.", "There is no time limit, it stays until you remove it."]
    },
    kiemeles: {
        ar: "=arak|kiemeles", fizmod: "=fizetes|",
        ido: ["Annyi napig tart, amennyit a megrendelésnél választasz. Kártyás fizetésnél azonnal indul, átutalásnál akkor, amikor a pénz megérkezik.", "Durează atâtea zile câte alegi la comandă. Cu cardul pornește imediat, la transfer când ajung banii.", "It lasts as many days as you choose when ordering. With a card it starts immediately, with a transfer when the money arrives."],
        utana: ["Ha letelik, a hirdetésed nem tűnik el, csak visszakerül a rendes helyére a listában. Bármikor kiemelheted újra.", "Când expiră, anunțul nu dispare, doar revine la locul obișnuit în listă. Îl poți promova din nou oricând.", "When it ends your listing does not disappear, it just goes back to its normal place in the list. You can promote it again any time."],
        vissza: "@rendeles-visszavon",
        miert: ["A kiemelt hirdetés a találatok elején áll, és a kezdőlapon is megjelenik, így többen látják. Az eladást nem garantálja: a jó ár és a jó képek legalább ennyit számítanak.", "Anunțul promovat apare primul în rezultate și pe pagina principală, deci îl văd mai mulți. Nu garantează vânzarea: prețul bun și pozele bune contează cel puțin la fel.", "A promoted listing is at the top of the results and on the home page, so more people see it. It does not guarantee a sale: a good price and good photos matter at least as much."],
        hol: ["A találatok elején, „{featured}” jelöléssel, és a kezdőlapon.", "La începutul rezultatelor, cu marcajul „{featured}”, și pe pagina principală.", "At the top of the results, marked “{featured}”, and on the home page."],
        ha: [[/\b(mi (lesz|tortenik)|eltun\w*|megmarad\w*|lekerul\w*|ce se intampla|what happens)\b.*\b(hirdetes\w*|anunt\w*|listing)\b/, "=kiemeles~utana"], [/\b(tobbe kerul|costa mai mult|cost more)\b/, "=arak|kiemeles"], [/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]], [/\b(hosszabbit\w*|ujra|prelung\w*|din nou|extend|renew|again)\b/, ["Igen: rendelj egy újat, és a napok a futó kiemelés végéhez adódnak hozzá. Magától nem hosszabbodik meg.", "Da: comandă încă una, iar zilele se adaugă la sfârșitul celei active. Nu se prelungește singură.", "Yes: order another one and the days are added to the end of the current one. It does not renew by itself."]]]
    },
    latogatottsag: {
        miert: ["Látod belőle, érdekli-e az embereket a hirdetés. Ha sokan megnézik, de senki nem ír, általában az ár vagy a képek miatt van.", "Vezi dacă anunțul interesează. Dacă îl văd mulți, dar nu scrie nimeni, de obicei prețul sau pozele sunt cauza.", "It shows whether people are interested. If many look but nobody writes, it is usually the price or the photos."],
        ido: ["7, 30 vagy 90 napra visszamenőleg nézheted meg.", "Poți vedea ultimele 7, 30 sau 90 de zile.", "You can look back 7, 30 or 90 days."],
        kilatja: ["Csak te látod, a saját hirdetéseidnél.", "Doar tu o vezi, la anunțurile tale.", "Only you can see it, for your own listings."],
        ha: [[/\b(keves\w*|rossz|novel\w*|tobben|javit\w*|mit tegyek|mit csinaljak|putin\w*|cresc\w*|ce fac|few|low|increase|improve|more)\b/, "@gyorsabb-eladas"]]
    },
    eladnam: {
        ar: ["Magad hirdetni **ingyenes**. Ha mi adjuk el helyetted, csak akkor fizetsz, ha elkelt: ez a sikerdíj.", "Să-l publici singur este **gratuit**. Dacă îl vindem noi, plătești doar după vânzare: comisionul de succes.", "Advertising it yourself is **free**. If we sell it for you, you only pay once it is sold: a success fee."],
        ido: ["A hirdetés pár perc alatt fent van. Hogy mikor kel el, azt előre nem lehet megmondani: a reális ár és a jó képek számítanak a legtöbbet.", "Anunțul e online în câteva minute. Când se vinde nu se poate spune dinainte: contează cel mai mult prețul realist și pozele bune.", "The listing is online in a few minutes. Nobody can tell in advance when it sells: a realistic price and good photos matter most."],
        kell: "@iratok",
        ha: [[/\b(magam|en akarom|egyedul|sajat magam|singur|eu vreau|myself|on my own)\b/, "@feladas"], [/\b(ti|helyettem|veletek|voi|you do it|for me)\b/, "@eladjuk"]]
    },
    "gyorsabb-eladas": { ar: ["Ezek ingyenesek. Fizetni csak a **{ftButton}** miatt kell, ha azt is kéred.", "Acestea sunt gratuite. Plătești doar pentru **{ftButton}**, dacă vrei și asta.", "These are free. You only pay for **{ftButton}** if you want that too."], miert: ["Mert az érdeklődők a kép és az ár alapján döntik el, megnyitják-e a hirdetést.", "Pentru că oamenii decid după poze și preț dacă deschid anunțul.", "Because people decide by the photos and the price whether to open the listing."] },
    kiadnam: {
        ido: ["A hirdetés pár perc alatt fent van. Hogy mikor lesz bérlőd, az az ártól és a környéktől függ.", "Anunțul e online în câteva minute. Când găsești chiriaș depinde de preț și de zonă.", "The listing is online in a few minutes. How soon you find a tenant depends on the price and the area."],
        utana: ["Az érdeklődők írnak vagy megtekintést kérnek, és értesítést kapsz róla. Ha kiadtad, vedd le a hirdetést.", "Cei interesați îți scriu sau cer o vizionare și primești notificare. După ce l-ai închiriat, șterge anunțul.", "People write or ask for a viewing and you get notified. Once it is rented, remove the listing."]
    },
    "mennyit-kerjek": {
        biztos: "@becsles-pontos", hol: "@ertekbecslo",
        ido: ["Az értékbecslés pár másodperc. Hogy egy ingatlan mennyi idő alatt kel el, azt előre nem lehet megmondani: a reális ár számít a legtöbbet.", "Evaluarea durează câteva secunde. În cât timp se vinde o proprietate nu se poate spune dinainte: contează cel mai mult prețul realist.", "The valuation takes a few seconds. How long a property takes to sell cannot be told in advance: a realistic price matters most."],
        kell: ["A város, a típus és az alapterület. Ha a kerületet, a szobák számát és az állapotot is megadod, pontosabb lesz.", "Orașul, tipul și suprafața. Dacă adaugi cartierul, numărul de camere și starea, e mai precisă.", "The city, type and floor area. If you add the district, rooms and condition, it is more accurate."]
    },
    ertekbecslo: {
        miert: ["Megmutatja, nagyjából mennyit ér az ingatlan a mostani hirdetések alapján. Jó kiindulás ahhoz, mennyiért hirdesd, vagy hogy egy kinézett lakás nem túl drága-e.", "Îți arată cam cât valorează proprietatea pe baza anunțurilor actuale. E un bun punct de plecare pentru prețul cerut sau ca să vezi dacă o locuință nu e prea scumpă.", "It shows roughly what the property is worth based on current listings. It is a good starting point for your asking price, or for checking whether a place is overpriced."],
        ha: [[/\b(bank\w*|hitel\w*|hivatalos\w*|kozjegyzo\w*|hagyatek\w*|banc\w*|credit\w*|oficial\w*|notar\w*|official|mortgage|notary)\b/, ["Nem. Ez tájékoztató becslés, hitelhez vagy hagyatékhoz ANEVAR-értékbecslő szakvéleménye kell.", "Nu. Este o estimare orientativă; pentru credit sau succesiune e nevoie de raportul unui evaluator ANEVAR.", "No. It is an informative estimate; for a mortgage or an inheritance you need a report from an ANEVAR valuer."]]],
        biztos: "@becsles-pontos",
        ido: ["Pár másodperc, az eredményt rögtön látod.", "Câteva secunde, rezultatul apare imediat.", "A few seconds, you see the result right away."],
        hany: ["Akárhány ingatlant megnézhetsz vele.", "Poți verifica oricâte proprietăți.", "You can check as many properties as you like."],
        kell: ["A város, a típus és az alapterület. Ha a kerületet, a szobák számát, az emeletet és az állapotot is megadod, pontosabb lesz.", "Orașul, tipul și suprafața. Dacă adaugi cartierul, camerele, etajul și starea, e mai precisă.", "The city, type and floor area. Adding the district, rooms, floor and condition makes it more accurate."],
        utana: ["Megkapod a becsült értéket és a jellemző ársávot. Ha eladnád, ezután feladhatod a hirdetést.", "Primești valoarea estimată și intervalul tipic de preț. Dacă vrei să vinzi, poți publica apoi anunțul.", "You get the estimated value and the typical price range. If you want to sell, you can post the listing next."]
    },

    // ---------- kapcsolat, megtekintés, ajánlat ----------

    "hirdeto-kapcsolat": {
        kilatja: ["A hirdető a nevedet és az üzenetedet látja. A telefonszámod és az e-mail címed csak akkor, ha te beleírod.", "Cel care a publicat vede numele și mesajul tău. Telefonul și e-mailul doar dacă le scrii tu.", "The advertiser sees your name and your message. Your phone and e-mail only if you write them yourself."],
        ertesit: ["Igen, ha válaszol, értesítést kapsz fent, a csengőnél, és ott lesz az **{accTabMessages}** közt.", "Da, când răspunde primești o notificare sus, la clopoțel, și apare la **{accTabMessages}**.", "Yes, when they reply you get a notification at the bell and it appears under **{accTabMessages}**."],
        utana: "@nem-valaszol", hol: "@uzenetek", ido: "@nem-valaszol"
    },
    uzenetek: {
        hol: ["Itt: **{menuFiok} → {accTabMessages}**.", "Aici: **{menuFiok} → {accTabMessages}**.", "Here: **{menuFiok} → {accTabMessages}**."],
        ha: [[/\b(valaszol\w*|irok vissza|visszair\w*|raspund\w*|reply|answer)\b/, ["Nyisd meg a beszélgetést itt: **{menuFiok} → {accTabMessages}**, írd be alulra a választ, és küldd el.", "Deschide conversația aici: **{menuFiok} → {accTabMessages}**, scrie răspunsul jos și trimite-l.", "Open the conversation here: **{menuFiok} → {accTabMessages}**, type your answer at the bottom and send it."]]],
        kilatja: ["Csak te és az, akivel írtok egymásnak.", "Doar tu și persoana cu care vorbești.", "Only you and the person you are writing to."],
        vissza: ["Elküldött üzenetet törölni vagy visszavonni nem lehet.", "Un mesaj trimis nu poate fi șters sau retras.", "A sent message cannot be deleted or taken back."],
        ido: "@nem-valaszol"
    },
    "nem-valaszol": {
        hol: "@uzenetek", ha: [[/\bhol\b.*\bvalasz\w*/, "@uzenetek"]],
        ido: ["Egy-két napot érdemes várni. Ha addig nem jön válasz, írj még egyszer, vagy kérj időpontot a hirdetés oldalán.", "Merită să aștepți una-două zile. Dacă nu primești răspuns, scrie din nou sau cere o vizionare pe pagina anunțului.", "Wait a day or two. If there is no reply, write again or ask for a viewing on the listing page."]
    },
    "megtekintes-foglal": {
        ido: ["Hogy mennyi ideig tart, azt a hirdető állítja be. Ha azonnali visszaigazolás van, rögtön tiéd az időpont, különben a hirdető válaszára vársz.", "Durata o stabilește cel care a publicat. Dacă e activă confirmarea imediată, ora e a ta pe loc, altfel aștepți răspunsul lui.", "The advertiser sets how long it lasts. With instant confirmation the slot is yours right away, otherwise you wait for their answer."],
        vissza: "@megtekintes-lemond",
        utana: ["Értesítést kapsz, amint a hirdető válaszol. Az elfogadott időpontot naptárba is teheted, és ha közbejön valami, le tudod mondani.", "Primești o notificare când răspunde. Ora acceptată o poți pune în calendar, iar dacă intervine ceva, o poți anula.", "You are notified as soon as the advertiser answers. You can add the accepted time to your calendar, and cancel it if something comes up."],
        ertesit: ["Értesítést kapsz fent, a csengőnél, amint a hirdető válaszol.", "Primești o notificare sus, la clopoțel, imediat ce răspunde.", "You get a notification at the bell as soon as the advertiser answers."],
        hany: ["Egy kérésben 1-3 időpontot javasolhatsz, és több hirdetésnél is kérhetsz megtekintést.", "Într-o cerere poți propune 1-3 ore și poți cere vizionări la mai multe anunțuri.", "You can suggest 1 to 3 times in a request, and ask for viewings at several listings."],
        hol: "@megtekintes-lemond", kilatja: ["Csak te és a hirdető.", "Doar tu și cel care a publicat.", "Only you and the advertiser."],
        ha: [[/\b(javasolhat\w*|javasolni)\b/, "=megtekintes-foglal~hany"], [/\b(egyik se\w*|neki nem jo|nem jo neki)\b/, ["Akkor ő javasolhat másik időpontot, és te értesítést kapsz róla.", "Atunci poate propune el altă oră, iar tu primești o notificare.", "Then they can suggest another time, and you get a notification."]], [/\b(felhiv\w*|hivhat\w*|telefonal\w*|sun|suna|call)\b/, "@hirdeto-kapcsolat"], [/^(?!.*(jelsz|parol|password)).*\b(elfelejt\w*|emlekeztet\w*|uit|forget|remind)\b/, "@naptar"], [/\bhol\b.*\belfogad\w*/, "=megtekintes-lemond~hol"], [/\b(nem (er|jo)|mas(ik)? idopont\w*|alta ora|another time)\b/, "@megtekintes-athelyez"], [/\b(nem tud\w* (el)?menni|kozbejon\w*|nu pot (sa )?(veni|merg|ajung)|cannot make|cant make|can t make)\b/, "@megtekintes-lemond"]]
    },
    "megtekintes-lemond": {
        hol: ["Itt látod az összes foglalásodat: **{#ugyek}**.", "Aici vezi toate programările tale: **{#ugyek}**.", "You see all your bookings here: **{#ugyek}**."],
        ha: [[/\b((le )?kell mondan\w*|muszaj|harag\w*|trebuie sa anulez|do i have to)\b/, ["Csak akkor, ha nem tudsz menni. Ilyenkor illik minél előbb lemondani, a hirdető azonnal értesül, és indokolni nem kell.", "Doar dacă nu poți ajunge. Atunci e bine să anulezi cât mai repede; cel care a publicat este anunțat imediat și nu trebuie motivat.", "Only if you cannot make it. In that case cancel as early as you can; the advertiser is notified right away and you do not have to give a reason."]], [/\b(uj(at|abb\w*)?|masik\w*|mas (nap|idopont)\w*|megse jo|nem jo|alta (zi|ora|data)|altul|another|new (one|time)|other day)\b/, ["Igen, kérhetsz másikat: mondd le a mostanit, és a hirdetés oldalán válassz vagy javasolj új időpontot.", "Da, poți cere alta: anuleaz-o pe cea actuală și alege sau propune o oră nouă pe pagina anunțului.", "Yes, you can ask for another one: cancel the current one, then pick or suggest a new time on the listing page."]]],
        ar: ["Nem kerül semmibe, és indokolni sem kell.", "Nu costă nimic și nu trebuie motivat.", "It costs nothing and you do not have to give a reason."],
        ido: ["Bármikor lemondhatod, de minél előbb szólsz, annál jobb a hirdetőnek.", "Poți anula oricând, dar cu cât mai devreme, cu atât mai bine pentru cel care a publicat.", "You can cancel at any time, but the sooner the better for the advertiser."],
        utana: ["A hirdető értesítést kap, az időpont felszabadul. Később kérhetsz másikat.", "Cel care a publicat este anunțat și ora se eliberează. Poți cere alta mai târziu.", "The advertiser is notified and the slot becomes free. You can ask for another one later."],
        vissza: ["A lemondást nem lehet visszavonni, de a hirdetés oldalán kérhetsz új időpontot.", "Anularea nu poate fi retrasă, dar poți cere o altă oră pe pagina anunțului.", "You cannot undo the cancellation, but you can ask for a new time on the listing page."],
        ertesit: ["Igen, a hirdető azonnal értesítést kap róla.", "Da, cel care a publicat este anunțat imediat.", "Yes, the advertiser is notified immediately."]
    },
    "idopontok-beallit": {
        vissza: ["Igen, bármikor átállíthatod, vagy szüneteltetheted.", "Da, poți modifica sau suspenda oricând.", "Yes, you can change or pause it at any time."],
        ertesit: ["Igen, minden foglalásról értesítést kapsz.", "Da, primești notificare la fiecare programare.", "Yes, you are notified of every booking."],
        miert: ["Így az érdeklődő rögtön időpontot kap, és nem kell üzenetben egyeztetnetek.", "Astfel cel interesat primește pe loc o oră și nu mai trebuie să stabiliți prin mesaje.", "People can get a time right away and you do not need to arrange it in messages."]
    },
    kerelmek: {
        vissza: ["Igen, az elfogadott időpontot is lemondhatod, az érdeklődő értesítést kap.", "Da, poți anula și o oră acceptată, iar cel interesat este anunțat.", "Yes, you can cancel an accepted time too, the other person is notified."],
        utana: ["Az érdeklődő értesítést kap, és az időpont bekerül a naptáradba.", "Cel interesat este anunțat și ora apare în calendarul tău.", "The other person is notified and the time goes into your calendar."]
    },
    "ajanlat-tesz": {
        vissza: "@ajanlat-visszavon", biztos: "@ajanlat-kotelez",
        ertesit: ["Értesítést kapsz fent, a csengőnél, amint elfogadja, elutasítja vagy ellenajánlatot tesz. Az állapotát itt is látod: **{#ugyek}**.", "Primești o notificare la clopoțel când acceptă, refuză sau face o contraofertă. Starea o vezi și aici: **{#ugyek}**.", "You get a notification at the bell when they accept, decline or make a counter-offer. You can also see its status here: **{#ugyek}**."],
        ido: ["Hogy mikor válaszol, az a hirdetőn múlik. Amíg nem döntött, bármikor visszavonhatod.", "Când răspunde depinde de cel care a publicat. Până atunci o poți retrage oricând.", "When they answer is up to the advertiser. Until then you can withdraw it at any time."],
        utana: ["Ha elfogadja, egyeztettek a részletekről, és közjegyzőnél írjátok alá az adásvételt. Addig egyikőtöket sem köti semmi.", "Dacă acceptă, stabiliți detaliile și semnați vânzarea la notar. Până atunci nimeni nu este obligat.", "If they accept, you agree on the details and sign the sale at a notary. Until then neither of you is bound."],
        kilatja: ["Csak te és a hirdető látja.", "O vedeți doar tu și cel care a publicat.", "Only you and the advertiser can see it."],
        nemmegy: ["Az ajánlat gomb csak akkor jelenik meg, ha már kapcsolatban vagy a hirdetővel: válaszolt az üzenetedre, elfogadta a megtekintésedet, vagy meghívott. Írj neki előbb egy üzenetet.", "Butonul de ofertă apare doar după ce ai luat legătura cu cel care a publicat: ți-a răspuns la mesaj, ți-a acceptat vizionarea sau te-a invitat. Scrie-i mai întâi un mesaj.", "The offer button only appears once you are in contact with the advertiser: they replied to your message, accepted your viewing or invited you. Send them a message first."]
    },
    "ajanlat-kotelez": {
        vissza: "@ajanlat-visszavon",
        ha: [[/\b(tobbet|magasabb\w*|keves\w*|alkud\w*|mai mult|negoci\w*|more|higher|negotiate)\b/, ["Akkor az **{ofCounter}** gombot nyomd meg, és írd be, mennyiért adnád. A vevő értesítést kap, és elfogadhatja.", "Atunci apasă **{ofCounter}** și scrie suma dorită. Cumpărătorul primește o notificare și o poate accepta.", "Then press **{ofCounter}** and enter the amount you want. The buyer is notified and can accept it."]], [/\b(meggondol\w*|megis|razgand\w*|change my mind)\b/, "@ajanlat-visszavon"]]
    },
    "ajanlat-visszavon": {
        ha: [[/\b(elfogad\w*|valaszol\w*|accept\w*|raspund\w*|repl\w*)\b/, "=ajanlat-tesz~ertesit"]],
        ido: ["Amíg a hirdető el nem fogadta vagy el nem utasította. Azonnal érvényes.", "Până când este acceptată sau refuzată. Are efect imediat.", "Until it is accepted or declined. It takes effect immediately."],
        utana: ["A hirdető értesül róla, és bármikor tehetsz új ajánlatot.", "Cel care a publicat este anunțat și poți face oricând o ofertă nouă.", "The advertiser is notified and you can make a new offer at any time."],
        ertesit: ["Igen, a hirdető értesül róla.", "Da, cel care a publicat este anunțat.", "Yes, the advertiser is notified."]
    },
    "ajanlat-valasz": {
        ertesit: ["A vevő rögtön értesítést kap, bármit válaszolsz.", "Cumpărătorul primește imediat o notificare, orice ai răspunde.", "The buyer is notified right away, whatever you answer."],
        ha: [[/\b(ha nem kell|nem (akarom|kerem|fogadom)|elutasit\w*|refuz\w*|nu vreau|decline|dont want)\b/, ["Akkor nyomd meg az **{ofReject}** gombot. A vevő értesítést kap, neked ezzel nincs több dolgod.", "Atunci apasă **{ofReject}**. Cumpărătorul este anunțat, iar tu nu mai ai nimic de făcut.", "Then press **{ofReject}**. The buyer is notified and there is nothing else for you to do."]], [/^(es )?(elfogadhat\w*|elfogadom|accept|can i accept( it)?|pot (sa )?accept\w*)$/, ["Igen, az **{ofAccept}** gombbal: **{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**.", "Da, cu butonul **{ofAccept}**: **{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**.", "Yes, with the **{ofAccept}** button: **{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**."]], [/\b(tobbet|magasabb\w*|keves\w*|alkud\w*|mai mult|negoci\w*|more|higher|negotiate)\b/, ["Akkor az **{ofCounter}** gombot nyomd meg, és írd be, mennyiért adnád. A vevő értesítést kap, és elfogadhatja.", "Atunci apasă **{ofCounter}** și scrie suma dorită. Cumpărătorul primește o notificare și o poate accepta.", "Then press **{ofCounter}** and enter the amount you want. The buyer is notified and can accept it."]]],
        biztos: "@ajanlat-kotelez",
        utana: ["Ha elfogadod, egyeztettek a részletekről, és közjegyzőnél írjátok alá az adásvételt. Az elfogadás önmagában nem kötelez.", "Dacă accepți, stabiliți detaliile și semnați la notar. Acceptarea în sine nu te obligă.", "If you accept, you agree on the details and sign at a notary. Accepting does not bind you by itself."]
    },

    // ---------- keresés, kedvencek ----------

    kereses: { ertesit: "@kereses-ment", hol: ["Fent, az **{menuIngatlanok}** menüpontban.", "Sus, în meniul **{menuIngatlanok}**.", "At the top, under **{menuIngatlanok}**."] },
    szurok: { ertesit: "@kereses-ment", vissza: ["Igen, a **{resetFiltersBtn}** gombbal egy kattintás, és minden újra látszik.", "Da, cu un clic pe **{resetFiltersBtn}** vezi din nou tot.", "Yes, one click on **{resetFiltersBtn}** and you see everything again."] },
    "kereses-ment": {
        ido: ["Naponta legfeljebb egy e-mailt küldünk, és csak akkor, ha van új, a keresésedhez illő hirdetés.", "Trimitem cel mult un e-mail pe zi și doar dacă există un anunț nou care se potrivește.", "At most one e-mail a day, and only if there is a new listing that matches."],
        ertesit: ["Igen, ha új, illő hirdetés jön, értesítést kapsz. E-mailt naponta legfeljebb egyet.", "Da, primești notificare când apare un anunț nou potrivit. E-mail cel mult unul pe zi.", "Yes, you are notified when a new matching listing arrives. At most one e-mail a day."],
        hol: ["Itt: **{menuFiok} → {acNav_kereseseim} → {accTabSearches}**.", "Aici: **{menuFiok} → {acNav_kereseseim} → {accTabSearches}**.", "Here: **{menuFiok} → {acNav_kereseseim} → {accTabSearches}**."],
        vissza: "@kereses-torol",
        hany: ["Több keresést is elmenthetsz, például városonként egyet.", "Poți salva mai multe căutări, de exemplu câte una pentru fiecare oraș.", "You can save several searches, for example one per city."],
        ha: [[/\b(kikapcsol\w*|leallit\w*|ne (szoljatok|kuldjetek)|dezactiv\w*|opresc|opri|turn off|switch off|stop)\b/, "@kereses-torol"]]
    },
    "kereses-torol": {
        vissza: ["A törölt keresést nem lehet visszahozni, de pár kattintás újra elmenteni. Ha csak az értesítést kapcsolod ki a csengővel, a keresés megmarad.", "O căutare ștearsă nu poate fi recuperată, dar o salvezi din nou din câteva clicuri. Dacă oprești doar notificarea cu clopoțelul, căutarea rămâne.", "A deleted search cannot be restored, but saving it again takes a few clicks. If you only turn off the bell, the search stays."]
    },
    kedvencek: {
        ha: [[/\b(olcsobb\w*|ar(a)? (valtoz\w*|csokken\w*)|(valtoz\w*|csokken\w*) az ara?|mai ieftin|scade|cheaper|price drop\w*)\b/, "=kedvencek~ertesit"], [/\b((ki|le) (is )?(vehet\w*|vesz\w*)|kiveszem|scot|remove)\b/, "=kedvencek~vissza"], [/\b(torol\w*|leveszi\w*|lekerul\w*|elkel\w*|elad\w*|sters|dispar\w*|deleted|removed|sold)\b/, "=kedvencek~ertesit"]],
        hol: ["Fent, a **{menuKedvencek}** menüpontban, minden eszközödön, ahol be vagy lépve.", "Sus, la **{menuKedvencek}**, pe orice dispozitiv pe care ești autentificat.", "At the top under **{menuKedvencek}**, on every device where you are signed in."],
        ertesit: ["Igen, szólunk, ha egy kedvenced ára változik, vagy ha lekerül.", "Da, te anunțăm dacă se schimbă prețul unui favorit sau dacă este scos.", "Yes, we tell you when the price of a favourite changes or it is taken down."],
        kilatja: ["Csak te látod, hogy mit jelöltél meg. A hirdető csak annyit lát, hányan tették a kedvenceik közé.", "Doar tu vezi ce ai salvat. Cel care a publicat vede doar câți l-au adăugat la favorite.", "Only you see what you saved. The advertiser only sees how many people saved it."],
        vissza: ["Igen, kattints még egyszer a csillagra, és kikerül.", "Da, dă încă un clic pe steluță și dispare.", "Yes, click the star again and it is removed."]
    },
    megnezett: { kilatja: ["Csak te látod.", "Doar tu le vezi.", "Only you can see them."] },
    igeny: {
        ido: ["90 napig aktív, utána egy gombbal újraindíthatod.", "Este activă 90 de zile, apoi o repornești cu un buton.", "It is active for 90 days, then you can restart it with one button."],
        kilatja: ["Az igényt bárki láthatja, az elérhetőségeidet nem.", "Cererea poate fi văzută de oricine, datele tale de contact nu.", "Anyone can see the request, but not your contact details."],
        vissza: "@igeny-kezel", hol: "@igeny-kezel",
        ertesit: ["Igen, ha valaki válaszol, értesítést kapsz, és az **{accTabMessages}** közt olvashatod.", "Da, când răspunde cineva primești notificare și citești la **{accTabMessages}**.", "Yes, when someone answers you are notified and can read it under **{accTabMessages}**."],
        utana: ["Akinek van hozzá illő ingatlana, üzenetben megkeres. Te döntöd el, kinek válaszolsz.", "Cine are o proprietate potrivită îți scrie. Tu decizi cui răspunzi.", "People with a matching property write to you. You decide who to answer."]
    },
    terkep: {
        ha: [[/\b(kerulet\w*|cartier\w*|district\w*)\b/, ["A térkép fölött van egy kapcsoló a kerülethatárokhoz.", "Deasupra hărții este un comutator pentru limitele cartierelor.", "There is a switch above the map for the district borders."]], [/\b(kor|korok|pont|cerc\w*|punct|circle|dot)\b/, ["A kör közelítő helyet jelent: a hirdető nem adta meg a pontos címet, csak a környéket tudjuk. A pontot vagy árat mutató jelölő a megadott hely.", "Cercul înseamnă loc aproximativ: adresa exactă nu a fost dată, știm doar zona. Punctul sau prețul marchează locul indicat.", "A circle means an approximate place: the exact address was not given, we only know the area. A dot or a price marks the given location."]], [/\b(nagyit\w*|kozelit\w*|zoom\w*|mari\w*)\b/, ["Telefonon két ujjal, számítógépen a görgővel vagy a + és − gombbal.", "Pe telefon cu două degete, pe calculator cu rotița sau cu butoanele + și −.", "On a phone with two fingers, on a computer with the wheel or the + and − buttons."]], [/\b(nem lat\w*|nincs rajta|hianyzik|nu apare|nu vad|not on it|missing|dont see)\b/, "@terkep-hianyzik"], [/\b(tesz\w* (ra|fel)|rak\w* (ra|fel)|kerul\w* (ra|fel)|jelol\w* be|pun( o| il)? pe|put it)\b/, "@hely-megad"], [/\b(lat\w*|vad|vede|see)\b.*\b(cim\w*|hely\w*|adres\w*|loc\w*|address|location)\b/, "=hely-megad~kilatja"]], ertesit: "@kereses-ment", hol: ["Fent, a **{mapTitle}** menüpontban.", "Sus, la **{mapTitle}**.", "At the top, under **{mapTitle}**."], nemmegy: "@terkep-hianyzik" },
    megosztas: {
        ha: [[/\b(facebook\w*|messenger\w*|whatsapp\w*|insta\w*|viber\w*|email\w*)\b/, ["Igen, a linket bárhova beillesztheted: Facebookra, Messengerbe, WhatsAppra vagy e-mailbe.", "Da, poți pune linkul oriunde: pe Facebook, Messenger, WhatsApp sau în e-mail.", "Yes, you can paste the link anywhere: Facebook, Messenger, WhatsApp or e-mail."]], [/\b(fiok\w*|regisztr\w*|cont|account)\b/, ["Igen, a link bárkinél megnyílik, fiók nem kell hozzá.", "Da, linkul se deschide la oricine, nu e nevoie de cont.", "Yes, the link opens for anyone, no account needed."]]], ido: ["A link addig működik, amíg a hirdetés fent van.", "Linkul funcționează cât timp anunțul este publicat.", "The link works as long as the listing is online."] },
    bejelentes: { utana: ["Átnézzük, és ha tényleg gond van vele, lekerül. Ha adtál meg e-mail címet, válaszolunk.", "Verificăm și, dacă e într-adevăr o problemă, îl scoatem. Dacă ai lăsat un e-mail, îți răspundem.", "We check it, and if there is a real problem it is removed. If you left an e-mail address, we reply."] },

    // ---------- fiók ----------

    regisztracio: {
        ha: [[/\b(telefonszam\w*|telefon|numar\w* de telefon|phone( number)?)\b/, ["Nem kötelező. Később megadhatod a **{#profil}** oldalon, és akkor sem lesz nyilvános.", "Nu este obligatoriu. Îl poți adăuga mai târziu la **{#profil}** și nici atunci nu va fi public.", "It is not required. You can add it later under **{#profil}**, and even then it is not public."]], [/\b(torol\w*|megszuntet\w*|sterg\w*|delete)\b/, "@fiok-torles"]],
        biztos: "@adatvedelem",
        ido: ["Egy perc.", "Un minut.", "One minute."],
        kell: ["Egy e-mail cím és egy jelszó, legalább 8 karakter.", "O adresă de e-mail și o parolă de cel puțin 8 caractere.", "An e-mail address and a password of at least 8 characters."],
        miert: "@fiok-kell", vissza: "@fiok-torles", nemmegy: "@belepes-gond", kilatja: "@adatvedelem",
        utana: ["Kedvenceket és kereséseket menthetsz, írhatsz a hirdetőknek, megtekintést foglalhatsz, és ingyen feladhatsz hirdetést.", "Poți salva favorite și căutări, scrie celor care au publicat, programa vizionări și publica anunțuri gratuit.", "You can save favourites and searches, message advertisers, book viewings and post listings for free."]
    },
    "fiok-kell": {
        ha: [[/\b(torol\w*|megszuntet\w*|sterg\w*|delete)\b/, "@fiok-torles"]], biztos: "@adatvedelem", ar: ["A regisztráció ingyenes.", "Înregistrarea este gratuită.", "Signing up is free."], ido: ["A regisztráció egy perc.", "Înregistrarea durează un minut.", "Signing up takes a minute."], kell: ["Egy e-mail cím és egy jelszó, legalább 8 karakter.", "O adresă de e-mail și o parolă de cel puțin 8 caractere.", "An e-mail address and a password of at least 8 characters."] },
    belepes: {
        ha: [[/\b(nincs google|nu am (cont )?google|(dont|don t) have google|without google)\b/, ["Nem baj, e-mail címmel és jelszóval is regisztrálhatsz és beléphetsz.", "Nicio problemă, te poți înregistra și autentifica și cu e-mail și parolă.", "No problem, you can also sign up and sign in with an e-mail address and a password."]]],
        biztos: "@adatvedelem", nemmegy: "@belepes-gond", vissza: "@kilepes" },
    "jelszo-elfelejtett": {
        ha: [[/\b(kijelentkez\w*|kileptet\w*|kidob\w*|deconect\w*|logs? (me )?out)\b/, "=jelszo-csere~ido"], [/\blink\w*\b/, "=jelszo-elfelejtett~ido"]], ido: ["Az új jelszóhoz küldött link egy óráig érvényes.", "Linkul pentru parola nouă este valabil o oră.", "The link for the new password is valid for one hour."], nemmegy: "@nem-jon-email" },
    "jelszo-csere": {
        ha: [[/\b(kijelentkez\w*|kileptet\w*|kidob\w*|deconect\w*|logs? (me )?out)\b/, "=jelszo-csere~ido"]], ido: ["Azonnal érvényes. A többi eszközödön ilyenkor újra be kell lépni.", "Are efect imediat. Pe celelalte dispozitive trebuie să te autentifici din nou.", "It takes effect immediately. You have to sign in again on your other devices."], kell: ["A jelenlegi jelszavad és egy új, legalább 8 karakteres.", "Parola actuală și una nouă, de cel puțin 8 caractere.", "Your current password and a new one of at least 8 characters."] },
    "adat-modositas": { kilatja: "@adatvedelem", ido: ["Mentés után azonnal érvényes.", "Are efect imediat după salvare.", "It takes effect right after saving."], vissza: ["Igen, bármikor átírhatod újra.", "Da, poți modifica din nou oricând.", "Yes, you can change it again at any time."] },
    "fiok-torles": {
        vissza: ["Nem, a fiók törlése végleges. Ha később mégis kell, újra regisztrálhatsz, de a régi adataid nem jönnek vissza.", "Nu, ștergerea contului este definitivă. Te poți înregistra din nou mai târziu, dar datele vechi nu revin.", "No, deleting the account is final. You can sign up again later, but your old data will not come back."],
        ido: ["Azonnal törlődik.", "Se șterge imediat.", "It is deleted immediately."],
        utana: ["Törlődnek a hirdetéseid, a mentett kereséseid, a keresési igényeid és az üzeneteid. Előtte az **{legalAdatvedelem}** oldalon le is töltheted az adataidat.", "Se șterg anunțurile, căutările salvate, cererile și mesajele tale. Înainte îți poți descărca datele de pe pagina **{legalAdatvedelem}**.", "Your listings, saved searches, requests and messages are deleted. Before that you can download your data on the **{legalAdatvedelem}** page."],
        tenyleg: ["Igen, minden törlődik, és nem lehet visszahozni.", "Da, totul se șterge și nu poate fi recuperat.", "Yes, everything is deleted and cannot be restored."],
        ha: [[/\b(hirdetes\w*|uzenet\w*|kedvenc\w*|kereses\w*|adataim|minden|anunt\w*|mesaj\w*|favorit\w*|datele|tot|listings?|messages?|favou?rites|everything)\b.*|.*\b(eltun\w*|elvesz\w*|torlodn\w*|megmarad\w*)\b/, ["Igen, ezzel a hirdetéseid, a mentett kereséseid, a keresési igényeid és az üzeneteid is törlődnek, és nem lehet visszahozni őket.", "Da, se șterg și anunțurile, căutările salvate, cererile și mesajele tale și nu pot fi recuperate.", "Yes, your listings, saved searches, requests and messages are deleted too and cannot be restored."]]]
    },

    // ---------- csomag, fizetés ----------

    "elofizetes-lemond": {
        ar: ["A lemondás nem kerül semmibe.", "Anularea nu costă nimic.", "Cancelling costs nothing."],
        ido: ["A csomag a már kifizetett időszak végéig még működik. A pontos napot itt látod: **{#csomag}**.", "Pachetul funcționează până la sfârșitul perioadei plătite. Ziua exactă o vezi aici: **{#csomag}**.", "The plan works until the end of the period you paid for. You see the exact day here: **{#csomag}**."],
        utana: ["A csomag a kifizetett időszak végéig él, utána nem kell többet fizetned. A fiókod megmarad, és lejárat után annyi hirdetésed lehet fent, amennyi az ingyenes keretbe belefér.", "Pachetul rămâne activ până la sfârșitul perioadei plătite, apoi nu mai plătești. Contul rămâne, iar după expirare pot fi active atâtea anunțuri câte permite limita gratuită.", "The plan stays active until the end of the paid period, then you pay nothing more. Your account stays, and after it ends you can keep as many listings as the free limit allows."],
        vissza: ["Igen, bármikor rendelhetsz újat a **{menuCsomagok}** oldalon.", "Da, poți comanda din nou oricând pe pagina **{menuCsomagok}**.", "Yes, you can order again at any time on the **{menuCsomagok}** page."],
        nemmegy: ["A **{accCancelSub}** link csak aktív előfizetés mellett látszik: **{#csomag}**. Ha a rendelésed még fizetésre vár, ott a **{accCancelOrder}** kell. Ha egyiket sem látod, írj nekünk.", "Linkul de anulare apare doar lângă un abonament activ, aici: **{#csomag}**. Dacă comanda așteaptă încă plata, folosește acolo **{accCancelOrder}**. Dacă nu vezi niciuna, scrie-ne.", "The cancel link only shows next to an active subscription, here: **{#csomag}**. If your order is still waiting for payment, use **{accCancelOrder}** there instead. If you see neither, write to us."],
        ha: [[/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]], 
            [/\b(hirdetes\w*|anunt\w*|listings?)\b/, ["A csomag végéig minden hirdetésed fent marad. Utána egy ideig még mind látszik, majd csak az ingyenes keretbe férők; a többi archívumba kerül, nem törlődik. Ha újra előfizetsz, visszakerülnek.", "Până la sfârșitul pachetului toate anunțurile rămân. După aceea mai apar o vreme, apoi rămân doar cele din limita gratuită; restul se arhivează, nu se șterg. Dacă te abonezi din nou, revin.", "All your listings stay until the plan ends. They remain for a while after that, then only those within the free limit; the rest are archived, not deleted. If you subscribe again they come back."]],
            [/\b(penz\w*|visszakap\w*|visszaterit\w*|bani\w*|ramburs\w*|money|refund)\b/, "=elallas|"]
        ]
    },
    "elofizetes-rendel": {
        ar: ARAK_CSOMAG, fizmod: "=fizetes|", vissza: "@rendeles-visszavon",
        ido: ["Kártyás fizetésnél a csomag azonnal bekapcsol, átutalásnál 1-2 munkanap, amíg a pénz megérkezik.", "Cu cardul pachetul se activează imediat, la transfer în 1-2 zile lucrătoare, când ajung banii.", "With a card the plan starts immediately, with a transfer in 1 to 2 working days when the money arrives."],
        utana: ["A befizetés után a csomag magától bekapcsol, és e-mailben megkapod a számlát. Magától nem vonunk le pénzt: az időszak végén új díjbekérőt küldünk.", "După plată pachetul se activează singur și primești factura pe e-mail. Nu retragem bani automat: la sfârșitul perioadei trimitem o proformă nouă.", "After payment the plan starts by itself and you receive the invoice by e-mail. We never charge automatically: at the end of the period we send a new proforma."],
        kell: ["A számlázási adataid: magánszemélynél név és cím, cégnél elég az adószám (CUI), a többit kitöltjük.", "Datele de facturare: nume și adresă pentru persoane fizice, iar la firmă e suficient CUI-ul, restul completăm noi.", "Your billing details: name and address for a private person; for a company the tax number (CUI) is enough, we fill in the rest."],
        ha: [[/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]], [/\b(mit tud|mit ad|mi van benne|mit kapok|ce ofera|ce contine|ce primesc|what do i get|included)\b/, ["Hogy melyik csomag pontosan mit ad, azt a **{menuCsomagok}** oldalon látod egymás mellett.", "Ce oferă exact fiecare pachet vezi pe pagina **{menuCsomagok}**, unul lângă altul.", "You can see exactly what each plan includes side by side on the **{menuCsomagok}** page."]]]
    },
    arak: {
        fizmod: "=fizetes|", vissza: "@elofizetes-lemond", kell: "@elofizetes-rendel",
        ido: ["Az árak egy időszakra szólnak, ez az ár mellett ott van (például hó). Magától nem hosszabbodik: ha nem fizeted be a következőt, lejár.", "Prețurile sunt pentru o perioadă, scrisă lângă preț (de exemplu lună). Nu se prelungește singur: dacă nu plătești următoarea, expiră.", "Prices are for a period, shown next to the price (for example month). It does not renew by itself: if you do not pay the next one, it ends."],
        ha: [[/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]], [/\b(mit tud|mit ad|mi van benne|mit kapok|melyik mit|ce ofera|ce contine|ce primesc|what do i get|included)\b/, ["Hogy melyik csomag pontosan mit ad, azt a **{menuCsomagok}** oldalon látod egymás mellett.", "Ce oferă exact fiecare pachet vezi pe pagina **{menuCsomagok}**, unul lângă altul.", "You can see exactly what each plan includes side by side on the **{menuCsomagok}** page."]]]
    },
    ingyenes: { ar: ["Az alapfunkciók ingyenesek, fizetni csak az extrákért kell, például a kiemelésért.", "Funcțiile de bază sunt gratuite, plătești doar pentru extra, de exemplu promovare.", "The basic features are free, you only pay for extras such as promoting a listing."], miert: ["Mert akkor jó az oldal, ha sok hirdetés és sok kereső van rajta. A bevétel a csomagokból, a kiemelésekből és a reklámokból jön.", "Pentru că site-ul e bun dacă are multe anunțuri și mulți vizitatori. Veniturile vin din pachete, promovări și reclame.", "Because the site works best with many listings and many visitors. The income comes from plans, promoted listings and ads."] },
    fizetes: {
        ha: [[/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]]],
        ido: ["Kártyával azonnal, átutalásnál 1-2 munkanap, amíg a pénz megérkezik.", "Cu cardul imediat, la transfer 1-2 zile lucrătoare.", "Instantly by card, 1 to 2 working days by transfer."],
        utana: ["A csomag vagy a kiemelés a befizetés beérkezésekor magától bekapcsol, és elkészül a számla.", "Pachetul sau promovarea se activează singur când ajunge plata și se emite factura.", "The plan or promotion starts by itself when the payment arrives, and the invoice is issued."],
        vissza: "@elallas", nemmegy: ["Ha a kártyás fizetés nem sikerül, próbáld újra, vagy másik kártyával. Átutalással is fizethetsz, a számlaszám a díjbekérőn van. Ha így sem megy, írj nekünk.", "Dacă plata cu cardul nu reușește, încearcă din nou sau cu alt card. Poți plăti și prin transfer, contul e pe proformă. Dacă tot nu merge, scrie-ne.", "If the card payment fails, try again or use another card. You can also pay by transfer, the account number is on the proforma. If it still fails, write to us."],
        ar: ARAK_CSOMAG
    },
    "fizettem-nem-aktiv": {
        ido: ["Kártyánál egy percen belül, átutalásnál 1-2 munkanap. Ha ennél több telt el, írj nekünk a díjbekérő számával.", "Cu cardul într-un minut, la transfer 1-2 zile lucrătoare. Dacă a trecut mai mult, scrie-ne cu numărul proformei.", "Within a minute by card, 1 to 2 working days by transfer. If it has been longer, write to us with the proforma number."],
        utana: "@kapcsolat",
        ha: [[/\b(holnap|akkor se\w*|meg mindig|ha nem|tot nu|maine|daca nu|still|tomorrow|if not)\b/, "@kapcsolat"]]
    },
    "csomag-lejart": {
        ertesit: ["Igen, az időszak végén e-mailben új díjbekérőt kapsz. Ha nem fizeted be, a csomag magától lejár.", "Da, la sfârșitul perioadei primești pe e-mail o proformă nouă. Dacă nu o plătești, pachetul expiră singur.", "Yes, at the end of the period you get a new proforma by e-mail. If you do not pay it, the plan simply ends."],
        ha: [[/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]]], ar: ARAK_CSOMAG, fizmod: "=fizetes|", vissza: ["Igen, ha újra előfizetsz, az archívumba került hirdetéseid visszakerülnek.", "Da, dacă te abonezi din nou, anunțurile arhivate revin.", "Yes, if you subscribe again your archived listings come back."] },
    "csomag-valtas": { ar: ARAK_CSOMAG, fizmod: "=fizetes|" },
    "rendeles-visszavon": {
        ido: ["A fizetési határidő a díjbekérőn van. Amíg nem fizetted ki, bármikor visszavonhatod.", "Termenul de plată este pe proformă. Până nu ai plătit, o poți anula oricând.", "The payment deadline is on the proforma. Until you have paid, you can cancel it at any time."],
        ha: [[/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]], [/\b((ki )?kell (ki)?fizet\w*|trebuie (sa )?plat\w*|do i have to pay)\b/, ["Csak akkor, ha kéred a szolgáltatást. Ha mégsem, vond vissza a rendelést: **{#csomag}**, **{accCancelOrder}**, és nem kell fizetned.", "Doar dacă vrei serviciul. Dacă nu, anulează comanda: **{#csomag}**, **{accCancelOrder}**, și nu trebuie să plătești.", "Only if you want the service. If not, cancel the order: **{#csomag}**, **{accCancelOrder}**, and you do not have to pay."]]],
        ar: ["A visszavonás ingyenes, és a díjbekérőt sem kell kifizetned.", "Retragerea este gratuită și nu mai trebuie să plătești proforma.", "Withdrawing is free, and you do not have to pay the proforma."],
        utana: ["A díjbekérő érvénytelen lesz, és nincs több dolgod. Később bármikor rendelhetsz újat.", "Proforma devine nulă și nu mai ai nimic de făcut. Poți comanda din nou oricând.", "The proforma becomes void and there is nothing else to do. You can order again at any time."]
    },
    elallas: { ido: ["A megrendeléstől számított 14 napon belül jelezheted.", "Poți anunța în 14 zile de la comandă.", "You can do it within 14 days of ordering."] },
    szamlak: {
        ha: [[/\b(automatik\w*|levon\w*|levesz\w*|magatol|automat\w*|retrage\w*|automatically|charge\w*|auto renew\w*)\b/, ["Nem, magunktól sosem vonunk le pénzt. Az időszak végén új díjbekérőt küldünk, és te döntöd el, befizeted-e.", "Nu, nu retragem niciodată bani automat. La sfârșitul perioadei trimitem o proformă nouă și tu decizi dacă o plătești.", "No, we never charge automatically. At the end of the period we send a new proforma and you decide whether to pay it."]], [/\b(ha nem (fizet\w*|veszem)|nem kell kifizet\w*|muszaj|daca nu platesc|if i (dont|don t|do not) pay)\b/, ["Ha nem fizeted be a díjbekérőt, a csomag nem indul el, vagy a kifizetett időszak végén lejár. Ha nem kéred, a rendelést vissza is vonhatod: **{#csomag}**.", "Dacă nu plătești proforma, pachetul nu pornește sau expiră la sfârșitul perioadei plătite. Dacă nu îl mai vrei, poți anula comanda: **{#csomag}**.", "If you do not pay the proforma, the plan does not start, or it ends when the paid period is over. If you do not want it, you can cancel the order: **{#csomag}**."]], [/\b(letolt\w*|(le )?(is )?tolthet\w*|pdf|nyomtat\w*|kinyomtat\w*|descarc\w*|imprim\w*|tipar\w*|download|print)\b/, ["Igen: nyisd meg a számlát, és onnan kinyomtathatod, vagy elmentheted PDF-be.", "Da: deschide factura și de acolo o poți tipări sau salva ca PDF.", "Yes: open the invoice, and from there you can print it or save it as a PDF."]], [/\b(elir\w*|hibas\w*|rossz\w*|rosszul|gresit\w*|gresesc|greseal\w*|wrong|mistake|typo)\b/, ["Új megrendelésnél egyszerűen átírod. Ha egy már kiállított számlán hibás valami, írj nekünk, és javítjuk.", "La o comandă nouă pur și simplu le modifici. Dacă e greșit ceva pe o factură emisă, scrie-ne și corectăm.", "For a new order you simply change them. If something is wrong on an invoice already issued, write to us and we correct it."]]], ido: ["A számla a befizetés után készül el.", "Factura se emite după plată.", "The invoice is issued after payment."] },
    "reklam-ki": { ar: "=arak|reklammentes", fizmod: "=fizetes|", vissza: "@elofizetes-lemond", fiok: ["Igen, mert a fiókodhoz tartozik: belépve minden eszközödön eltűnnek a reklámok.", "Da, pentru că ține de contul tău: autentificat, reclamele dispar pe toate dispozitivele.", "Yes, because it belongs to your account: when signed in, ads disappear on all your devices."], ido: ["Amíg a csomag él. Kártyás fizetésnél azonnal indul.", "Cât timp pachetul este activ. Cu cardul pornește imediat.", "As long as the plan is active. With a card it starts immediately."] },
    "reklam-berles": { ar: ["Az ár a helytől és az időtartamtól függ, az érdeklődésed után e-mailben küldjük.", "Prețul depinde de loc și de durată, îl trimitem pe e-mail după cerere.", "The price depends on the spot and the duration, we send it by e-mail after your request."] },

    // ---------- „Eladjuk helyetted” ----------

    eladjuk: {
        ha: [[/\b(hivtok|hivnak|hivjatok|jottok|jonnek|sunati|suna|call)\b/, "=eladjuk~ido"]],
        ar: "=sikerdij|", biztos: ["Az űrlap nem kötelez semmire. Szerződést csak a megbeszélés után írunk alá, és minden ajánlatról te döntesz.", "Formularul nu te obligă la nimic. Contractul se semnează abia după discuție, iar tu decizi asupra fiecărei oferte.", "The form does not commit you to anything. We only sign a contract after talking it through, and you decide on every offer."],
        ido: ["Egy munkanapon belül hívunk. Hogy mikor kel el, azt előre nem lehet megmondani, az ártól és a környéktől függ.", "Te sunăm într-o zi lucrătoare. Când se vinde nu se poate spune dinainte, depinde de preț și de zonă.", "We call you within one working day. When it sells cannot be told in advance, it depends on the price and the area."],
        vissza: "@megbizas-felmond", kell: "@iratok", utana: "@megbizas-kovet", ertesit: "@megbizas-kovet",
        fiok: ["Igen, az űrlap elküldéséhez be kell lépned, mert utána a fiókodban követheted az eladást. A regisztráció ingyenes.", "Da, ca să trimiți formularul trebuie să te autentifici, pentru că apoi urmărești vânzarea în contul tău. Înregistrarea este gratuită.", "Yes, you need to sign in to send the form, because you follow the sale in your account afterwards. Signing up is free."]
    },
    sikerdij: {
        biztos: "=eladjuk~biztos", vissza: "@megbizas-felmond", ha: [[/\b((mikor|cand|when).*(fizet\w*|plat\w*|pay))\b/, "=sikerdij|"], [/\b(hivtok|hivnak|hivjatok|jottok|jonnek|sunati|suna|call)\b/, "=eladjuk~ido"], [/\b(ha nem (kel|sikerul|adjatok)|nem kel el|nu se vinde|not sold|does not sell)\b/, ["Akkor nem fizetsz sikerdíjat.", "Atunci nu plătești comision.", "Then you do not pay the success fee."]]] },
    szerzodes: { vissza: "@megbizas-felmond", biztos: ["Az online aláíráshoz az e-mailben kapott kód kell, így csak te írhatod alá. Ha jobban szeretnéd, személyesen is lehet.", "Pentru semnarea online e nevoie de codul primit pe e-mail, deci doar tu poți semna. Dacă preferi, se poate și personal.", "Signing online needs the code sent to your e-mail, so only you can sign. You can also do it in person if you prefer."] },

    // ---------- iroda ----------

    "iroda-regisztral": {
        ar: "=arak|iroda", arElol: ["Regisztrálni ingyenes. Ha több hirdetés vagy ügynök kell, ezek a csomagok vannak:", "Înregistrarea este gratuită. Dacă ai nevoie de mai multe anunțuri sau agenți, acestea sunt pachetele:", "Registering is free. If you need more listings or agents, these are the plans:"], ido: "@iroda-jovahagyas",
        utana: ["Jóváhagyás után megjelentek az **{agDirTitle}** között. Addig is használhatod a munkaterületet: felvehetsz ügynököket, ügyfeleket, és adhatsz fel hirdetést.", "După aprobare apăreți la **{agDirTitle}**. Până atunci poți folosi deja spațiul de lucru: adaugi agenți, clienți și anunțuri.", "After approval you appear under **{agDirTitle}**. Until then you can already use the workspace: add agents, clients and listings."],
        kell: ["Az adószám (CUI), egy telefonszám és egy e-mail cím. A hivatalos adatokat az ANAF-ból kitöltjük, logót is tehetsz fel.", "CUI-ul, un număr de telefon și un e-mail. Datele oficiale le completăm de la ANAF, poți adăuga și logo.", "The tax number (CUI), a phone number and an e-mail address. We fill in the official details from ANAF, and you can add a logo."],
        hany: "=kollega-hozzaad~hany", vissza: "@iroda-kilep",
        ha: [[/\b(hany|hanyan|cati|how many)\b/, "=kollega-hozzaad~hany"]]
    },
    "iroda-jovahagyas": {
        utana: "=iroda-regisztral~utana", ar: "=arak|iroda",
        ertesit: ["Igen, értesítést kapsz, amint jóváhagytuk.", "Da, primești o notificare imediat ce am aprobat.", "Yes, you are notified as soon as it is approved."],
        miert: ["Azért nézzük át, hogy a listában csak valódi irodák legyenek.", "Verificăm ca în listă să fie doar agenții reale.", "We check so that only real agencies are listed."]
    },
    munkaterulet: { ar: "=arak|iroda", kilatja: ["Csak az iroda tagjai látják.", "O văd doar membrii agenției.", "Only members of the agency can see it."] },
    "kollega-hozzaad": {
        ha: [[/\b(elmegy|kilep\w*|tavoz\w*|felmond\w*|elbocsat\w*|pleaca|leaves?)\b/, "@kollega-eltavolit"]],
        ar: "=arak|iroda", vissza: "@kollega-eltavolit",
        hany: ["Hány belépőtök lehet, az a csomagtól függ, a **{menuCsomagok}** oldalon látod. Belépés nélkül, csak kapcsolattartóként bárkit felvehetsz.", "Câți pot avea acces depinde de pachet, vezi pe pagina **{menuCsomagok}**. Fără acces, doar ca persoană de contact, poți adăuga oricâți.", "How many people can sign in depends on the plan, see the **{menuCsomagok}** page. Without sign-in, as contacts only, you can add anyone."],
        kilatja: ["Az ügynök csak a saját ügyfeleit látja, a vezető mindenkiét. A csapatot és a csomagot is csak a vezető kezeli.", "Agentul vede doar clienții lui, conducătorul pe ai tuturor. Echipa și pachetul le administrează tot conducătorul.", "An agent sees only their own clients, the manager sees everyone's. Only the manager handles the team and the plan."]
    },

    // ---------- értesítés, piac, egyéb ----------

    "ertesites-beallit": {
        ar: ALAP.ingyenes,
        ido: ["Te választod ki: azonnal, naponta vagy hetente.", "Tu alegi: imediat, zilnic sau săptămânal.", "You choose: instantly, daily or weekly."],
        vissza: ["Igen, bármikor átállíthatod.", "Da, poți modifica oricând.", "Yes, you can change it at any time."],
        ha: [[/\b(kikapcsol\w*|leiratkoz\w*|leallit\w*|dezactiv\w*|dezabon\w*|turn off|switch off|unsubscribe)\b/, "@ertesites-ki"]]
    },
    "ertesites-ki": {
        vissza: ["Igen, ugyanott bármikor visszakapcsolhatod: **{#ertesites}**.", "Da, le poți reactiva oricând în același loc, aici: **{#ertesites}**.", "Yes, you can turn them back on at any time in the same place, here: **{#ertesites}**."],
        ido: ["Azonnal érvényes.", "Are efect imediat.", "It takes effect immediately."],
        ha: [
            [/\b(vissza\w*kapcsol\w*|visszaallit\w*|reactiv\w*|turn (it |them )?back on|re enable)\b/, ["Igen, ugyanott bármikor visszakapcsolhatod: **{#ertesites}**.", "Da, le poți reactiva oricând în același loc, aici: **{#ertesites}**.", "Yes, you can turn them back on at any time in the same place, here: **{#ertesites}**."]],
            [/\b(csak (a|az)? ?(reklam\w*|hirlevel\w*)|doar (reclam\w*|newsletter\w*)|only (the )?(ads|marketing|promotional|newsletter)\w*)\b/, ["Igen, külön is lehet: **{#ertesites}**, és csak annál válaszd a **{ntfFreq_ki}** lehetőséget, ami nem kell. A többi megmarad.", "Da, se poate separat: aici: **{#ertesites}**, alege **{ntfFreq_ki}** doar la ce nu vrei. Restul rămân.", "Yes, you can do it separately: here: **{#ertesites}**, choose **{ntfFreq_ki}** only for what you do not want. The rest stay on."]]
        ]
    },
    median: { hol: "@statisztika" },
    statisztika: {
        ar: ["A jelenlegi piac ingyen nézhető. Egyes részletes nézetekhez csomag kellhet, ezt az oldal kiírja.", "Piața actuală se vede gratuit. Pentru unele vederi detaliate poate fi nevoie de un pachet, pagina îți spune.", "The current market is free to view. Some detailed views may need a plan, the page tells you."],
        ido: ["A jelenlegi piac mindig a most fent lévő hirdetésekből számol, az előzményeket havonta kétszer mentjük el.", "Piața actuală se calculează mereu din anunțurile active, iar istoricul se salvează de două ori pe lună.", "The current market is always calculated from active listings, and history is saved twice a month."],
        biztos: ["A nálunk fent lévő hirdetések áraiból számol. Ezek kért árak, a tényleges vételár általában valamivel alacsonyabb.", "Se calculează din prețurile anunțurilor active la noi. Sunt prețuri cerute, cel real de vânzare e de obicei puțin mai mic.", "It is calculated from the listings on our site. These are asking prices, the actual sale price is usually a bit lower."]
    },
    app: { fiok: ["Nem, a kezdőképernyőre fiók nélkül is kiteheted.", "Nu, o poți pune pe ecranul principal și fără cont.", "No, you can add it to your home screen without an account."], telefon: ["Igen, iPhone-on, iPaden és Androidon is. A lépések mindegyiknél ott vannak az előző válaszban.", "Da, pe iPhone, iPad și Android. Pașii pentru fiecare sunt în răspunsul de mai sus.", "Yes, on iPhone, iPad and Android. The steps for each are in the answer above."],
        ha: [[/\b(android\w*|samsung\w*|iphone\w*|ipad\w*|ios|apple)\b/, ["Igen, azon is. **iPhone, iPad**: Safariban a Megosztás gomb, majd „Hozzáadás a Főképernyőhöz”. **Android**: Chrome-ban a három pont, majd „Hozzáadás a kezdőképernyőhöz”.", "Da, merge și acolo. **iPhone, iPad**: în Safari butonul Distribuie, apoi „Adaugă pe ecranul principal”. **Android**: în Chrome cele trei puncte, apoi „Adaugă la ecranul de pornire”.", "Yes, that works too. **iPhone, iPad**: in Safari the Share button, then “Add to Home Screen”. **Android**: in Chrome the three dots, then “Add to Home screen”."]],
            [/\b(kitesz\w*|teszem ki|kepernyo\w*|ikon\w*|letolt\w*|telepit\w*|ecran\w*|instal\w*|descarc\w*|home screen|install|download)\b/, ["**iPhone, iPad**: Safariban a Megosztás gomb, majd „Hozzáadás a Főképernyőhöz”. **Android**: Chrome-ban a három pont, majd „Hozzáadás a kezdőképernyőhöz”. Letölteni nem kell semmit.", "**iPhone, iPad**: în Safari butonul Distribuie, apoi „Adaugă pe ecranul principal”. **Android**: în Chrome cele trei puncte, apoi „Adaugă la ecranul de pornire”. Nu trebuie descărcat nimic.", "**iPhone, iPad**: in Safari the Share button, then “Add to Home Screen”. **Android**: in Chrome the three dots, then “Add to Home screen”. Nothing to download."]]] },

    "terkep-hianyzik": { ha: [[/\b(tesz\w* (ra|fel)|rak\w* (ra|fel)|kerul\w* (ra|fel)|jelol\w* be|pun( o| il)? pe|put it)\b/, "@hely-megad"], [/\b(lat\w*|vad|vede|see)\b.*\b(cim\w*|hely\w*|adres\w*|loc\w*|address|location)\b/, "=hely-megad~kilatja"]] },

    "becsles-pontos": { miert: "=ertekbecslo~miert", kell: "=ertekbecslo~kell", ha: [[/\b(bank\w*|hitel\w*|hivatalos\w*|kozjegyzo\w*|hagyatek\w*|banc\w*|credit\w*|oficial\w*|notar\w*|official|mortgage|notary)\b/, ["Nem. Ez tájékoztató becslés, hitelhez vagy hagyatékhoz ANEVAR-értékbecslő szakvéleménye kell.", "Nu. Este o estimare orientativă; pentru credit sau succesiune e nevoie de raportul unui evaluator ANEVAR.", "No. It is an informative estimate; for a mortgage or an inheritance you need a report from an ANEVAR valuer."]]] },

    pdf: { ar: "=statisztika~ar" },

    artrend: { ar: "=statisztika~ar" },

    elozmenyek: { ar: "=statisztika~ar" },

    kapcsolat: {
        ido: ["Amint tudunk, válaszolunk, de pontos időt nem ígérhetek. Ha sürgős, írd bele az üzenetbe.", "Răspundem cât putem de repede, dar nu pot promite o oră exactă. Dacă e urgent, scrie asta în mesaj.", "We reply as soon as we can, but I cannot promise an exact time. If it is urgent, say so in the message."],
        fiok: ALAP.fiokNem, telefon: "=kapcsolat|"
    },

    "szamlazasi-adat": { ido: ["A számla a befizetés után készül el.", "Factura se emite după plată.", "The invoice is issued after payment."], ha: [[/\b(elir\w*|hibas\w*|rossz\w*|rosszul|gresit\w*|gresesc|greseal\w*|wrong|mistake|typo)\b/, ["Új megrendelésnél egyszerűen átírod. Ha egy már kiállított számlán hibás valami, írj nekünk, és javítjuk.", "La o comandă nouă pur și simplu le modifici. Dacă e greșit ceva pe o factură emisă, scrie-ne și corectăm.", "For a new order you simply change them. If something is wrong on an invoice already issued, write to us and we correct it."]]] },

    "nem-jon-email": {
        hol: ["Itt: **{#ertesites}**.", "Aici: **{#ertesites}**.", "Here: **{#ertesites}**."], ha: [[/\bspam\w*\b/, ["Akkor nézd meg, jó e-mail cím van-e a fiókodban (**{#profil}**), és nincs-e kikapcsolva a levél (**{#ertesites}**). Az értesítéseid e-mail nélkül is ott vannak fent, a csengőnél.", "Atunci verifică dacă ai adresa corectă în cont (**{#profil}**) și dacă e-mailul nu este oprit (**{#ertesites}**). Notificările le vezi și fără e-mail, sus la clopoțel.", "Then check that the e-mail address in your account is right (**{#profil}**) and that the e-mail is not turned off (**{#ertesites}**). You also see your notifications at the bell at the top."]]] },

    "duplikalt": { ha: [[/\b(kapcsol\w*|elrejt\w*|kiszur\w*|ascun\w*|opri\w*|hide|turn|filter)\b/, ["Igen, a keresőben, a szűrőknél a **{hideDuplicates}** kapcsolóval. Alapból be van kapcsolva, ha mégis látsz ilyet, azt nem ismertük fel.", "Da, în căutare, la filtre, cu comutatorul **{hideDuplicates}**. Este activ implicit; dacă totuși vezi unul, nu l-am recunoscut.", "Yes, in the search filters, with the **{hideDuplicates}** switch. It is on by default; if you still see one, we did not recognise it."]]] },

    "iroda-adatok": {
        kilatja: ["Bárki láthatja, az **{agDirTitle}** oldalon jelenik meg.", "Oricine, apare pe pagina **{agDirTitle}**.", "Anyone, it appears on the **{agDirTitle}** page."], ha: [[/\b(ki|cine|who)\b.*\b(modosit\w*|atir\w*|valtoztat\w*|modific\w*|change|edit)\b/, ["Csak az iroda vezetője.", "Doar conducătorul agenției.", "Only the manager of the agency."]], [/\b(jova\w*|aprob\w*|approv\w*)\b/, ["Csak akkor, ha a név vagy az adószám változik. A többi adat (telefon, logó, bemutatkozás) azonnal él.", "Doar dacă se schimbă numele sau CUI-ul. Celelalte date (telefon, logo, prezentare) sunt valabile imediat.", "Only if the name or the tax number changes. Other details (phone, logo, introduction) take effect immediately."]]] },

    "adat-letoltes": {
        ha: [[/\b(form\w*|fajl\w*|fisier\w*|excel|pdf|file)\b/, ["Egy JSON fájl: minden adatod benne van, szövegszerkesztővel vagy böngészővel is megnyitható.", "Un fișier JSON cu toate datele tale, îl poți deschide într-un editor de text sau în browser.", "A JSON file with all your data; you can open it in a text editor or a browser."]]], ido: ["Azonnal letöltődik.", "Se descarcă imediat.", "It downloads right away."] },

    // ---------- keresés, árak, egy hirdetés: ezeknek nincs témájuk ----------

    "*kereses": {
        ment: ["Ezt neked kell megnyomnod: az **{menuIngatlanok}** oldalon állítsd be ugyanezeket a szűrőket, és alul nyomd meg a **{saveSearchBtn}** gombot. Utána szólunk, ha új, illő hirdetés jön.", "Asta trebuie să o faci tu: pe pagina **{menuIngatlanok}** setează aceleași filtre și apasă jos **{saveSearchBtn}**. Apoi te anunțăm când apare un anunț nou potrivit.", "You need to press this yourself: set the same filters on the **{menuIngatlanok}** page and press **{saveSearchBtn}** at the bottom. Then we tell you when a new matching listing arrives."],
        ha: [[/\b(ments\w* (el|le)|elment\w*|salv\w*|save)\b/, "=*kereses~ment"], [/\b(honnan (tudjatok|tudod|vannak|van|szeditek|jon\w*|szarmaz\w*)|mi alapjan|de unde (stiti|stii|sunt|aveti|vin)|pe baza ce|where (do|does|are) (you|they|it|these) (get|come|know|from)\w*|based on what)\b/, "@forras"], [/\b((hogyan|hol|hova) (irok|irhatok|irjak|tudok irni|erem el|veszem fel|hivom)|cum (le scriu|ii contactez|iau legatura)|how do i (contact|write|reach))\b/, "@hirdeto-kapcsolat"]],
        ar: ["A böngészés és a keresés ingyenes, az ár a hirdetéseken van.", "Navigarea și căutarea sunt gratuite, prețul este pe anunțuri.", "Browsing and searching are free, the price is on each listing."],
        ertesit: ["Igen, ha elmented a keresést. Az **{menuIngatlanok}** oldalon állítsd be ugyanezeket a szűrőket, nyomd meg a **{saveSearchBtn}** gombot, és szólunk, ha új, illő hirdetés jön.", "Da, dacă salvezi căutarea. Pe pagina **{menuIngatlanok}** setează aceleași filtre, apasă butonul **{saveSearchBtn}** și te anunțăm când apare un anunț nou potrivit.", "Yes, if you save the search. Set the same filters on the **{menuIngatlanok}** page, press the **{saveSearchBtn}** button, and we will tell you when a new matching listing arrives."],
        biztos: "@frissesseg", hol: ["A fenti kártyákra kattintva megnyílnak. Mindet az **{menuIngatlanok}** oldalon látod, ha ugyanezeket a szűrőket állítod be.", "Dă clic pe cardurile de mai sus ca să le deschizi. Pe toate le vezi pe pagina **{menuIngatlanok}**, cu aceleași filtre.", "Click the cards above to open them. You see all of them on the **{menuIngatlanok}** page with the same filters."]
    },
    "*piac": {
        ha: [[/\b(honnan (tudjatok|tudod|vannak|van|szeditek|jon\w*|szarmaz\w*)|mi alapjan|de unde (stiti|stii|sunt|aveti|vin)|pe baza ce|where (do|does|are) (you|they|it|these) (get|come|know|from)\w*|based on what)\b/, "=statisztika~biztos"]], biztos: "@kert-ar", hol: "@statisztika" },
    "*becsles": {
        ha: [[/\b(honnan (tudjatok|tudod|vannak|van|szeditek|jon\w*|szarmaz\w*)|mi alapjan|de unde (stiti|stii|sunt|aveti|vin)|pe baza ce|where (do|does|are) (you|they|it|these) (get|come|know|from)\w*|based on what)\b/, "@becsles-pontos"]], biztos: "@becsles-pontos", hol: "@ertekbecslo", miert: "@becsles-pontos", ar: ["A becslés ingyenes.", "Evaluarea este gratuită.", "The valuation is free."] },
    "*hirdetes": { ertesit: "@kedvencek", biztos: "@csalas" }
};

module.exports = { V, ALAP, FIZETOS, FIOK_KELL, FIOK_NEM };
