// ============================================================
//  A segítő témái: hirdetés feladása és kezelése
// ============================================================

module.exports = [

    {
        id: "feladas",
        cim: ["Hirdetés feladása", "Publicarea unui anunț", "Posting a listing"],
        minta: "FELAD HIRDETES | FELAD | FELAD INGATLAN | FELTOLT HIRDETES | FELTOLT INGATLAN | FELAD HIRDETES HOL | FELAD HIRDETES HOGYAN | FELAD HIRDETES INGATLAN | FELAD INGATLAN ENYEM | FELVESZ HIRDETES | REGISZTRAL HIRDETES | FELAD KIADO INGATLAN | FELAD ELADO INGATLAN | FELVESZ INGATLAN | BEKAPCSOL HIRDETES | FELAD ELADO INGATLAN ENYEM | FELAD OLDAL | FELAD INGATLAN OLDAL",
        pelda: {
            hu: "hogyan adok fel hirdetest | szeretnem meghirdetni a lakasom | hol tudok hirdetni | uj hirdetes | ingatlan feltoltese",
            ro: "cum public un anunt | vreau sa pun un anunt | unde pot publica apartamentul | anunt nou",
            en: "how do i post a listing | i want to advertise my flat | where can i list my property | new listing"
        },
        v: [
            "Nyomd meg fent a **{navPost}** gombot (telefonon alul a **{mobPost}**), és menj végig a négy lépésen:\n\n1. Eladó vagy kiadó, típus, cím. Ha máshol már fent van, a linkjéből kitöltjük.\n2. Ár, méret, szobák, leírás.\n3. Fényképek, legfeljebb 15.\n4. Kattints a térképen a házra.\n\nA végén **{newSaveBtn}**. Az oldal alján végig látod, mi hiányzik még.",
            "Apasă sus **{navPost}** (pe telefon jos, **{mobPost}**) și parcurge cei patru pași:\n\n1. De vânzare sau de închiriat, tip, titlu. Dacă anunțul există deja în altă parte, completăm datele din link.\n2. Preț, suprafață, camere, descriere.\n3. Poze, cel mult 15.\n4. Apasă pe hartă locul casei.\n\nLa final **{newSaveBtn}**. În josul paginii vezi mereu ce mai lipsește.",
            "Press **{navPost}** at the top (**{mobPost}** at the bottom on a phone) and go through the four steps:\n\n1. For sale or rent, type, title. If it is already listed elsewhere, we fill in the data from its link.\n2. Price, size, rooms, description.\n3. Photos, up to 15.\n4. Click the building on the map.\n\nFinish with **{newSaveBtn}**. The bar at the bottom always shows what is still missing."
        ],
        gomb: [["{navPost}", "new"]],
        rokon: ["feladas-link", "kepek", "ingyenes", "eladjuk"]
    },

    {
        id: "feladas-link",
        cim: ["Hirdetés átvétele linkből", "Preluarea unui anunț din link", "Importing from a link"],
        minta: "LINK HIRDETES | LINK FELAD HIRDETES | LINK FELTOLT HIRDETES | LINK FELTOLT | FORRAS FELAD HIRDETES | FORRAS ATHELYEZ HIRDETES | LINK FELAD | FORRAS FELTOLT HIRDETES | FORRAS FELTOLT",
        pelda: {
            hu: "olx en mar fent van a hirdetesem | at lehet hozni a hirdetesem mas oldalrol | link beillesztese | mar meghirdettem mashol",
            ro: "am deja anuntul pe olx | pot importa anuntul dintr un link | am publicat deja pe storia",
            en: "my listing is already on olx | import my listing from another site | paste a link"
        },
        v: [
            "Igen. A hirdetésfeladás első lépésénél kattints a **{newImportTitle}** sorra, illeszd be a linket, és nyomd meg az **{newScrapeBtn}** gombot. Kitöltjük, amit találunk; mentés előtt nézd át.\n\nIlyenkor saját fényképet sem kell feltöltened.",
            "Da. La primul pas al publicării apasă **{newImportTitle}**, lipește linkul și apasă **{newScrapeBtn}**. Completăm ce găsim; verifică datele înainte de salvare.\n\nÎn acest caz nu este nevoie să încarci poze.",
            "Yes. In the first step of posting click **{newImportTitle}**, paste the link and press **{newScrapeBtn}**. We fill in what we find; check it before saving.\n\nIn this case you do not need to upload photos either."
        ],
        gomb: [["{navPost}", "new"]],
        rokon: ["feladas", "kepek"]
    },

    {
        id: "feladas-gond",
        gond: true,
        cim: ["Nem sikerül feladni", "Nu reușesc să public", "I can't post my listing"],
        minta: "FELAD NEM_MEGY | FELAD HIRDETES NEM_MEGY | MENT HIRDETES NEM_MEGY | FELTOLT HIRDETES NEM_MEGY | MENT NEM_MEGY | HIRDETES NEM_MEGY",
        pelda: {
            hu: "nem tudom elmenteni a hirdetest | nem enged feladni | a mentes gomb nem mukodik | mi hianyzik meg a hirdetesembol | nem sikerult a feladas",
            ro: "nu pot salva anuntul | nu ma lasa sa public | butonul de salvare nu merge | ce lipseste din anunt",
            en: "i cant save my listing | it wont let me post | the save button doesnt work | what is missing from my listing"
        },
        v: [
            "Nézd meg az oldal alján a sávot: ott írjuk, mi hiányzik még. Általában ezek közül valami:\n\n- egy csillaggal jelölt mező (ár, alapterület, kerület…)\n- legalább egy fénykép, ha a hirdetés csak nálunk van fent\n- a hely a térképen\n\nHa minden kész, és mégsem menti, írd meg nekünk, mit ír ki.",
            "Uită-te la bara din josul paginii: acolo scriem ce mai lipsește. De obicei este una dintre acestea:\n\n- un câmp marcat cu steluță (preț, suprafață, cartier…)\n- cel puțin o poză, dacă anunțul este publicat doar la noi\n- locul pe hartă\n\nDacă totul este completat și tot nu salvează, scrie-ne ce mesaj apare.",
            "Look at the bar at the bottom of the page: it says what is still missing. It is usually one of these:\n\n- a field marked with a star (price, size, district…)\n- at least one photo, if the listing is only on our site\n- the location on the map\n\nIf everything is filled in and it still does not save, write to us with the message you see."
        ],
        kapcsolat: true,
        gomb: [["{navPost}", "new"]],
        rokon: ["kepek", "hely-megad", "feladas"]
    },

    {
        id: "kepek",
        cim: ["Fényképek feltöltése", "Încărcarea pozelor", "Uploading photos"],
        minta: "KEP | FELTOLT KEP | FELAD KEP | KEP HANY | KEP MODOSIT | KEP TOROL | KEP NEM_MEGY | KEP HOGYAN | KEP HIRDETES | FELTOLT KEP HIRDETES | KEP NEZET | FELTOLT KEP NEM_MEGY | FELVESZ KEP | KEP MODOSIT HIRDETES | KEP TOROL HIRDETES",
        pelda: {
            hu: "hany kepet tolthetek fel | hogyan cserelem ki a boritokepet | kepek sorrendje | nem toltodik fel a kep | milyen meretu kep kell",
            ro: "cate poze pot incarca | cum schimb poza de coperta | ordinea pozelor | nu se incarca poza",
            en: "how many photos can i upload | change the cover photo | order of the photos | my photo wont upload"
        },
        v: [
            "Legfeljebb **15 kép** tölthető fel (JPG, PNG vagy WebP), egyszerre több is. A méretükkel nem kell törődnöd, automatikusan kicsinyítjük őket.\n\nAz első kép a borító: másiknál nyomd meg a **{newPhotoMakeCover}** gombot. Kész hirdetésnél a képeket itt cserélheted: **{#hirdetesek}**, majd **{detailEdit}**.",
            "Poți încărca cel mult **15 poze** (JPG, PNG sau WebP), mai multe odată. Nu te preocupa de dimensiune, le micșorăm automat.\n\nPrima poză este coperta: la alta apasă **{newPhotoMakeCover}**. La un anunț publicat schimbi pozele aici: **{#hirdetesek}**, apoi **{detailEdit}**.",
            "You can upload up to **15 photos** (JPG, PNG or WebP), several at once. Do not worry about their size, we shrink them automatically.\n\nThe first one is the cover: press **{newPhotoMakeCover}** on another to change it. For a published listing go to **{#hirdetesek}**, then **{detailEdit}**."
        ],
        gomb: [["{accTabListings}", "fiok/hirdetesek"], ["{navPost}", "new"]],
        rokon: ["korkep", "feladas-gond", "hirdetes-szerkeszt"]
    },

    {
        id: "video",
        cim: ["Videó a hirdetéshez", "Video la anunț", "Video for a listing"],
        minta: "VIDEO | VIDEO FELTOLT | VIDEO HIRDETES | VIDEO KEP | FELAD VIDEO | VIDEO FELTOLT HIRDETES",
        pelda: { hu: "tudok videot is feltenni", ro: "pot pune si video", en: "can i add a video" },
        v: [
            "Videót egyelőre nem lehet feltölteni. Helyette tehetsz fel legfeljebb 15 fényképet, és 360°-os képeket, amelyeken szobáról szobára körbe lehet nézni. A videó linkjét beírhatod a leírásba.",
            "Deocamdată nu se pot încărca videoclipuri. Poți adăuga în schimb cel mult 15 poze și imagini 360°, în care se poate privi în jur din cameră în cameră. Linkul videoclipului îl poți scrie în descriere.",
            "Videos cannot be uploaded yet. Instead you can add up to 15 photos, and 360° images that let people look around room by room. You can put a link to your video in the description."
        ],
        gomb: [["{navPost}", "new"]],
        rokon: ["korkep", "kepek"]
    },

    {
        id: "korkep",
        cim: ["360°-os körbenézés", "Vizualizare 360°", "360° view"],
        minta: "KORKEP | KORKEP KEP | KORKEP FELTOLT | KORKEP HOGYAN | KORKEP HIRDETES | KORKEP NEM_LATSZIK | KORKEP MI_AZ | KORKEP FELTOLT KEP",
        pelda: {
            hu: "hogyan toltok fel 360 fokos kepet | virtualis bejaras | korbejarhato lakas | panorama kep telefonnal",
            ro: "cum incarc poza 360 | tur virtual | panorama cu telefonul",
            en: "how do i add a 360 photo | virtual tour | panorama from my phone"
        },
        v: [
            "Hirdetésfeladáskor a fényképeknél nyomd meg a **{panoAdd}** gombot. Legfeljebb négyet tehetsz fel, és mindegyiket elnevezheted, például Nappali. A hirdetésen aztán körbe lehet nézni, és szobáról szobára lépni.\n\nLegjobb a 360 fokos kamera képe, de a telefon panorámaképe is jó, ha legalább kétszer olyan széles, mint amilyen magas. Ez csak a nálunk feladott hirdetéseknél van, a linkkel átvetteknél nem.",
            "La publicarea anunțului, la poze apasă **{panoAdd}**. Poți adăuga cel mult patru și le poți da nume, de exemplu Living. Pe anunț vizitatorii pot privi în jur și pot trece dintr-o cameră în alta.\n\nCea mai bună este imaginea unei camere 360, dar merge și panorama făcută cu telefonul, dacă este de cel puțin două ori mai lată decât înaltă. Funcționează doar la anunțurile publicate la noi, nu la cele preluate cu link.",
            "When posting a listing press **{panoAdd}** at the photos. You can add up to four and name each one, for example Living room. Visitors can then look around and move from room to room.\n\nA 360 camera image is best, but a phone panorama works too if it is at least twice as wide as it is tall. This is only for listings posted here, not for those imported with a link."
        ],
        gomb: [["{navPost}", "new"]],
        rokon: ["kepek", "feladas"]
    },

    {
        id: "hely-megad",
        cim: ["A hely megadása a térképen", "Locația pe hartă", "Setting the location"],
        minta: "HELY HIRDETES | HIBAS HELY | HIBAS HELY TERKEP | HIBAS TERKEP | HELY BEKAPCSOL | HELY TERKEP | HELY MODOSIT | HELY FELAD | HELY TERKEP BEKAPCSOL | HELY HIRDETES MODOSIT | HELY NEM_MEGY | HELY TERKEP NEM_MEGY | HELY HOGYAN | HELY FELAD HIRDETES | KIKAPCSOL HELY | HELY ENYEM",
        pelda: {
            hu: "rossz helyen van a hazam a terkepen | hogyan jelolom be a helyet | nem akarom a pontos cimet megadni | latszik a pontos cimem",
            ro: "locatia de pe harta este gresita | cum marchez locatia | nu vreau sa arat adresa exacta",
            en: "my house is in the wrong place on the map | how do i set the location | i dont want to show the exact address"
        },
        v: [
            "A hirdetés utolsó lépésénél kattints a térképen a házra, vagy írd be az utcát a címkeresőbe. **{locFromText}** gombbal a leírásban szereplő utca vagy kerület alapján kerül a helyére a jelölő.\n\nHa nem akarod megmutatni a pontos helyet, jelölj közelítőt. Kész hirdetésnél: **{#hirdetesek}**, majd **{detailEdit}**.",
            "La ultimul pas al anunțului apasă pe hartă locul casei sau scrie strada în căutarea de adrese. Butonul **{locFromText}** pune marcajul după strada sau cartierul din text.\n\nDacă nu vrei să arăți locul exact, alege unul aproximativ. La un anunț publicat: **{#hirdetesek}**, apoi **{detailEdit}**.",
            "In the last step of the listing click the building on the map, or type the street into the address search. The **{locFromText}** button places the marker based on the street or district in your text.\n\nIf you do not want to show the exact place, choose an approximate one. For a published listing go to **{#hirdetesek}**, then **{detailEdit}**."
        ],
        gomb: [["{accTabListings}", "fiok/hirdetesek"], ["{navPost}", "new"]],
        rokon: ["hirdetes-szerkeszt", "feladas-gond"]
    },

    {
        id: "hirdetes-szerkeszt",
        cim: ["Hirdetés szerkesztése", "Editarea anunțului", "Editing a listing"],
        minta: "MODOSIT HIRDETES | MODOSIT AR HIRDETES | MODOSIT AR | MODOSIT HIRDETES HOL | MODOSIT HIRDETES HOGYAN | MODOSIT INGATLAN | HIRDETES ENYEM | HIRDETES ENYEM HOL | HIRDETES ENYEM LISTAZ | HIBAS HIRDETES ENYEM | HIBAS AR | HIRDETES HOL | HIRDETES LISTAZ | MODOSIT AR INGATLAN | MODOSIT HIRDETES NEM_MEGY | MODOSIT JELLEMZO | HIBAS JELLEMZO | MODOSIT JELLEMZO HIRDETES",
        pelda: {
            hu: "at akarom irni az arat | hol vannak a hirdeteseim | hibat vettem eszre a hirdetesemben | leviszem az arat | leiras modositasa",
            ro: "vreau sa schimb pretul | unde sunt anunturile mele | am gresit in anunt | modific descrierea",
            en: "change the price | where are my listings | i made a mistake in my listing | edit the description"
        },
        v: [
            "**{#hirdetesek}**: a hirdetésed mellett **{detailEdit}**. Írd át, amit szeretnél (az árat, a leírást, a képeket is), majd nyomd meg alul a mentést. A változás azonnal látszik.",
            "**{#hirdetesek}**: lângă anunț apasă **{detailEdit}**. Modifică ce dorești (prețul, descrierea, și pozele), apoi salvează jos. Schimbarea apare imediat.",
            "**{#hirdetesek}**: press **{detailEdit}** next to your listing. Change what you like (price, description, photos too), then save at the bottom. The change shows immediately."
        ],
        gomb: [["{accTabListings}", "fiok/hirdetesek"]],
        rokon: ["hirdetes-torol", "kepek", "kiemeles"]
    },

    {
        id: "hirdetes-torol",
        cim: ["Hirdetés törlése", "Ștergerea anunțului", "Deleting a listing"],
        minta: "TOROL HIRDETES | TOROL HIRDETES ENYEM | ELADTAM | ELADTAM HIRDETES | ELADTAM INGATLAN | ELADTAM ENYEM | TOROL INGATLAN | ELKELT TOROL HIRDETES | ELKELT HIRDETES ENYEM | TOROL HIRDETES HOL | TOROL HIRDETES HOGYAN | LEMOND HIRDETES | ELKELT ENYEM | TOROL FELAD | VISSZAVON HIRDETES | KIKAPCSOL HIRDETES | TOROL ENYEM | ELKELT ELADO ENYEM | TOROL ELADO INGATLAN ENYEM | ELKELT ELADO INGATLAN ENYEM | TOROL ELKELT INGATLAN ENYEM | TOROL INGATLAN ENYEM",
        pelda: {
            hu: "eladtam a lakast mit csinaljak a hirdetessel | le akarom venni a hirdetesem | elkelt a hazam | mar kiadtam a lakast | szuneteltetni szeretnem a hirdetest",
            ro: "am vandut apartamentul ce fac cu anuntul | vreau sa retrag anuntul | am inchiriat deja casa",
            en: "i sold my flat what now | take down my listing"
        },
        v: [
            c => `**{#hirdetesek}**: a hirdetésed mellett a kuka ikonnal törölheted. Ezt nem lehet visszavonni.${c.iroda ? "\n\nIrodaként inkább jelöld elkeltnek vagy archiváld: **{wsEnter} → {wkProps}**. Így az adatai megmaradnak." : ""}`,
            c => `**{#hirdetesek}**: îl poți șterge cu pictograma coș de lângă anunț. Acest lucru nu se poate anula.${c.iroda ? "\n\nCa agenție este mai bine să îl marchezi vândut sau să îl arhivezi: **{wsEnter} → {wkProps}**. Astfel datele rămân." : ""}`,
            c => `**{#hirdetesek}**: delete it with the bin icon next to your listing. This cannot be undone.${c.iroda ? "\n\nAs an agency it is better to mark it sold or archive it: **{wsEnter} → {wkProps}**. That way its data is kept." : ""}`
        ],
        tobb: [
            c => `A **{#hirdetesek}** listában minden hirdetés alatt ott van: ceruza (szerkesztés), csillag (kiemelés) és a piros **kuka** (törlés).\n\n${c.iroda ? "Átmenetileg az **{agArchive}** rejti el, és az **{agActivate}** hozza vissza: **{wsEnter} → {wkProps} → {wkPropsManage}**." : "Átmenetileg elrejteni nem lehet: ha később újra kell, add fel megint."}`,
            c => `În lista **{#hirdetesek}**, sub fiecare anunț sunt: creionul (editare), steaua (promovare) și **coșul** roșu (ștergere).\n\n${c.iroda ? "Temporar îl ascunzi cu **{agArchive}** și îl readuci cu **{agActivate}**: **{wsEnter} → {wkProps} → {wkPropsManage}**." : "Nu se poate ascunde temporar: dacă îți trebuie din nou, publică-l încă o dată."}`,
            c => `In **{#hirdetesek}** every listing has a pencil (edit), a star (promote) and the red **bin** (delete).\n\n${c.iroda ? "To hide it for a while use **{agArchive}**, and **{agActivate}** to bring it back: **{wsEnter} → {wkProps} → {wkPropsManage}**." : "You cannot hide it for a while: if you need it again, post it once more."}`
        ],
        gomb: [["{accTabListings}", "fiok/hirdetesek"]],
        rokon: ["hirdetes-szerkeszt", "fiok-torles"]
    },

    {
        id: "hirdetes-allapot",
        gond: true,
        cim: ["Nem látszik a hirdetésem", "Anunțul meu nu apare", "My listing isn't showing"],
        minta: "NEM_LATSZIK HIRDETES ENYEM | NEM_LATSZIK HIRDETES FELAD | HIRDETES KOVET | HIRDETES ELLENORIZ | HIRDETES MIKOR ELFOGAD | MIKOR HIRDETES FELAD | HIRDETES ELFOGAD | MIKOR FELAD | HIRDETES NEM_LATSZIK MIERT FELAD | MIERT NEM_LATSZIK HIRDETES ENYEM | MEGJELEN HIRDETES | MIKOR MEGJELEN HIRDETES | MIKOR MEGJELEN | MEGJELEN | ELLENORIZ | ELLENORIZ MI_AZ | MEGJELEN HIRDETES ENYEM | FELAD MULT NEM_LATSZIK | FELAD NEM_LATSZIK | FELAD MULT | FELAD MULT HIRDETES NEM_LATSZIK | FELAD MULT MIKOR | FELAD MULT HIRDETES",
        pelda: {
            hu: "feladtam a hirdetest de nem latszik | miert nem jelenik meg a hirdetesem | ellenorzes alatt van a hirdetesem | mikor jelenik meg a hirdetesem | fuggoben van | mennyi ido alatt kerul fel | eltunt a hirdetesem",
            ro: "am publicat anuntul dar nu apare | de ce nu se vede anuntul meu | anuntul este in verificare | cand apare anuntul | mi a disparut anuntul",
            en: "i posted a listing but it doesnt show | why isnt my listing visible | my listing is being checked | when will my listing appear | my listing disappeared"
        },
        v: [
            "A hirdetés mentés után azonnal megjelenik. Az állapotát itt látod: **{#hirdetesek}**.\n\n- **{accStatusLive}**: látszik a keresőben\n- **{accStatusReview}**: látszik, de az adatait még átnézzük, például mert az ára nagyon eltér a hasonlókétól\n- **{accStatusPending}**: jóváhagyásra vár\n- **{accStatusUnavailable}**: az eredeti oldalon, ahonnan átvettük, már nincs fent\n\nHa aktív, és mégsem találod, nézd meg, jó várost és típust választottál-e a keresőben.",
            "Anunțul apare imediat după salvare. Starea lui o vezi aici: **{#hirdetesek}**.\n\n- **{accStatusLive}**: apare în căutare\n- **{accStatusReview}**: apare, dar încă îi verificăm datele, de exemplu pentru că prețul diferă mult de cele asemănătoare\n- **{accStatusPending}**: așteaptă aprobare\n- **{accStatusUnavailable}**: nu mai există pe site-ul de unde l-am preluat\n\nDacă este activ și tot nu îl găsești, verifică orașul și tipul alese în căutare.",
            "A listing appears as soon as you save it. You can see its status here: **{#hirdetesek}**.\n\n- **{accStatusLive}**: visible in search\n- **{accStatusReview}**: visible, but we are still checking its data, for example because the price is very different from similar ones\n- **{accStatusPending}**: waiting for approval\n- **{accStatusUnavailable}**: no longer on the site we imported it from\n\nIf it is active and you still cannot find it, check the city and type chosen in the search."
        ],
        sajat: "hirdeteseim",
        gomb: [["{accTabListings}", "fiok/hirdetesek"]],
        rokon: ["duplikalt", "hirdetes-szerkeszt", "latogatottsag"]
    },

    {
        id: "kiemeles",
        cim: ["Hirdetés kiemelése", "Promovarea anunțului", "Promoting a listing"],
        minta: "KIEMEL | KIEMEL HIRDETES | KIEMEL HOGYAN | KIEMEL HOL | KIEMEL RENDEL | KIEMEL MI_AZ | KIEMEL HIRDETES HOGYAN | KIEMEL MIKOR | FELAD KIEMEL",
        pelda: {
            hu: "hogyan emelhetem ki a hirdetesem | legyen elol a hirdetesem | meddig tart a kiemeles",
            ro: "cum promovez anuntul | vreau sa fie primul in lista | cat dureaza promovarea",
            en: "how do i promote my listing | i want my ad at the top | how long does a promotion last"
        },
        v: [
            "**{#hirdetesek}**: a hirdetésed mellett **{ftButton}**. Válaszd ki, hány napra, és fizesd ki. Kártyával azonnal indul, átutalásnál a pénz megérkezésekor.\n\nA kiemelt hirdetés a találatok elején áll „{featured}” jelöléssel, és a kezdőlapon is megjelenik. Ha már fut egy, az új annak a végéhez adódik hozzá.",
            "**{#hirdetesek}**: lângă anunț apasă **{ftButton}**. Alege numărul de zile și plătește. Cu cardul începe imediat, la transfer când ajung banii.\n\nAnunțul promovat este la începutul rezultatelor, marcat „{featured}”, și apare și pe pagina principală. Dacă ai deja una activă, cea nouă se adaugă la final.",
            "**{#hirdetesek}**: press **{ftButton}** next to your listing. Choose the number of days and pay. With a card it starts immediately, with a transfer when the money arrives.\n\nA promoted listing is at the top of the results with a “{featured}” label, and also appears on the home page. If one is already running, the new one is added to its end."
        ],
        sajat: "kiemelesAr",
        gomb: [["{accTabListings}", "fiok/hirdetesek"], ["{menuCsomagok}", "csomagok"]],
        rokon: ["arak", "latogatottsag", "gyorsabb-eladas"]
    },

    {
        id: "latogatottsag",
        cim: ["Hányan nézték meg a hirdetésem?", "Câți au văzut anunțul?", "How many people saw my listing?"],
        minta: "LATOGATOTTSAG | LATOGATOTTSAG HIRDETES | LATOGATOTTSAG HOL | HANY MEGNEZETT HIRDETES | STATISZTIKA HIRDETES ENYEM | LATOGATOTTSAG HIRDETES ENYEM | LATOGATOTTSAG STATISZTIKA | LATOGATOTTSAG INGATLAN ENYEM | LATOGATOTTSAG INGATLAN",
        pelda: {
            hu: "hanyan lattak a hirdetesem | hany megtekintese van a hirdetesemnek | mennyien kattintottak ra",
            ro: "cati au vazut anuntul meu | cate vizualizari are anuntul",
            en: "how many views does my listing have | how many people saw my ad"
        },
        v: [
            "**{menuFiok} → {accTabListings} → {lsTab}**: hirdetésenként látod a megtekintéseket, a kedvencnek jelöléseket és az érdeklődőket, 7, 30 vagy 90 napra.",
            "**{menuFiok} → {accTabListings} → {lsTab}**: pentru fiecare anunț vezi vizualizările, salvările la favorite și persoanele interesate, pe 7, 30 sau 90 de zile.",
            "**{menuFiok} → {accTabListings} → {lsTab}**: for each listing you see views, favourites and enquiries for 7, 30 or 90 days."
        ],
        gomb: [["{lsTab}", "fiok/statisztika"]],
        rokon: ["kiemeles", "gyorsabb-eladas"]
    },

    {
        id: "hirdetes-lejar",
        cim: ["Meddig van fent a hirdetésem?", "Cât timp rămâne anunțul?", "How long does my listing stay up?"],
        minta: "LEJAR HIRDETES | MIKOR LEJAR HIRDETES | LEJAR HIRDETES HOGYAN | LEJAR FELAD | MIKOR LEJAR | LEJAR HIRDETES RENDEL | LEJAR ENYEM | LEJAR MIKOR ENYEM",
        pelda: {
            hu: "meddig marad fent a hirdetes | lejar a hirdetesem | meg kell ujitani a hirdetest | hany napig aktiv",
            ro: "cat timp ramane activ anuntul | expira anuntul | trebuie reinnoit anuntul",
            en: "how long does a listing stay online | does my listing expire | do i have to renew my listing"
        },
        v: [
            "A nálunk feladott hirdetés addig marad fent, amíg le nem veszed, nem kell megújítani. Ha elkelt, töröld, hogy ne keressenek feleslegesen.\n\nA linkkel átvett hirdetést naponta ellenőrizzük: ha az eredeti oldalról eltűnik, nálunk is lekerül.",
            "Anunțul publicat la noi rămâne activ până îl ștergi, nu trebuie reînnoit. Dacă s-a vândut, șterge-l, ca să nu mai fii contactat degeaba.\n\nAnunțurile preluate cu link le verificăm zilnic: dacă dispar de pe site-ul original, dispar și de la noi.",
            "A listing posted here stays online until you delete it, there is nothing to renew. If it is sold, delete it so that people do not contact you for nothing.\n\nListings imported with a link are checked daily: if they disappear from the original site, they are removed here too."
        ],
        gomb: [["{accTabListings}", "fiok/hirdetesek"]],
        rokon: ["hirdetes-torol", "csomag-lejart"]
    },

    {
        id: "eladnam",
        cim: ["Eladnám az ingatlanomat", "Vreau să vând", "I want to sell"],
        minta: "ELAD ENYEM | ELAD INGATLAN | ELAD | ELAD HOGYAN | ELAD INGATLAN ENYEM | ELAD INGATLAN HOGYAN | ELAD HOL | ELADO ENYEM | ELADO INGATLAN ENYEM",
        pelda: {
            hu: "el akarom adni a lakasom | szeretnem eladni a hazamat | hogyan adjam el a telkem | eladnam a lakast",
            ro: "vreau sa imi vand apartamentul | cum vand casa | vand teren",
            en: "i want to sell my flat | how do i sell my house"
        },
        v: [
            c => `${c.ertekesites ? "Két lehetőséged van:\n\n- **{navPost}**: magad hirdeted, pár perc alatt kész.\n- **{menuEladjuk}**: mi fotózunk, hirdetünk és intézzük a vevőket.\n\n" : "Add fel a hirdetést a **{navPost}** gombbal, pár perc alatt kész.\n\n"}Ha nem tudod, mennyit kérj érte, az **{menuErtekbecslo}** segít.`,
            c => `${c.ertekesites ? "Ai două variante:\n\n- **{navPost}**: îl publici singur, în câteva minute.\n- **{menuEladjuk}**: noi facem pozele și anunțul și ne ocupăm de cumpărători.\n\n" : "Publică anunțul cu butonul **{navPost}**, durează câteva minute.\n\n"}Dacă nu știi ce preț să ceri, te ajută pagina **{menuErtekbecslo}**.`,
            c => `${c.ertekesites ? "You have two options:\n\n- **{navPost}**: post it yourself in a few minutes.\n- **{menuEladjuk}**: we take the photos, advertise and handle the buyers.\n\n" : "Post it with the **{navPost}** button, it takes a few minutes.\n\n"}If you are not sure what to ask for it, the **{menuErtekbecslo}** page helps.`
        ],
        gomb: [["{navPost}", "new"], ["{menuEladjuk}", "eladjuk"], ["{menuErtekbecslo}", "valuation"]],
        rokon: ["mennyit-kerjek", "sikerdij", "ingyenes"]
    },

    {
        id: "kiadnam",
        cim: ["Kiadnám az ingatlanomat", "Vreau să închiriez (ca proprietar)", "I want to let my property"],
        minta: "KIAD ENYEM | KIAD INGATLAN | KIAD | KIAD HOGYAN | KIAD INGATLAN ENYEM | KIAD HIRDETES | KIAD HOL | KIADO ENYEM | KIADO INGATLAN ENYEM | KERES KIAD",
        pelda: {
            hu: "ki akarom adni a lakasom | berbe adnam a hazat | alberlobe keresek berlot | berlot keresek a lakasomba",
            ro: "vreau sa dau in chirie apartamentul | caut chirias pentru apartamentul meu",
            en: "i want to rent out my flat | looking for a tenant | let my house"
        },
        v: [
            "Add fel a hirdetést a **{navPost}** gombbal, és az első lépésnél válaszd azt, hogy **{ugyletKiado}**. Az ár a havi bérleti díj, euróban.\n\nHogy mennyit kérj, abban segít az **{menuErtekbecslo}** (ott is a **{ugyletKiado}** lehetőséget válaszd).",
            "Publică anunțul cu butonul **{navPost}** și la primul pas alege **{ugyletKiado}**. Prețul este chiria lunară, în euro.\n\nCa să știi cât să ceri, folosește pagina **{menuErtekbecslo}** (alege și acolo **{ugyletKiado}**).",
            "Post it with the **{navPost}** button and choose **{ugyletKiado}** in the first step. The price is the monthly rent, in euros.\n\nTo see what to ask for, use the **{menuErtekbecslo}** page (choose **{ugyletKiado}** there too)."
        ],
        gomb: [["{navPost}", "new"], ["{menuErtekbecslo}", "valuation"]],
        rokon: ["feladas", "ingyenes"]
    },

    {
        id: "mennyit-kerjek",
        cim: ["Mennyit kérjek az ingatlanomért?", "Cât să cer pe proprietatea mea?", "What price should I ask for my property?"],
        minta: "AR ENYEM | AR ENYEM ELAD | ERTEKBECSLES ENYEM | AR ELAD INGATLAN | AR ELAD | ERTEKBECSLES ELAD ENYEM | AR INGATLAN ENYEM | ERTEKBECSLES AR ENYEM | AR MEGBIZHATO ENYEM | AR FELAD ENYEM",
        pelda: {
            hu: "mennyit kerjek a lakasomert | mennyit er a lakasom | mennyiert tudnam eladni a hazam | jo arat kerek erte",
            ro: "ce pret sa cer pentru apartament | cat valoreaza casa mea | cu cat as putea vinde",
            en: "what is my flat worth | how much should i ask for my house | is my price right"
        },
        v: [
            "Az **{menuErtekbecslo}** a hasonló hirdetések alapján megmondja, nagyjából mennyit ér. Kell hozzá a város, a típus és az alapterület, és ha tudod, a kerület meg az állapot is. Ha beírod a tervezett árat, azt is látod, drága-e.\n\nHirdetési árakból számol, a tényleges eladási ár általában valamivel alacsonyabb.",
            "Pagina **{menuErtekbecslo}** îți spune cât valorează aproximativ, pe baza anunțurilor asemănătoare. Ai nevoie de oraș, tip și suprafață, iar dacă știi, și de cartier și stare. Dacă scrii prețul dorit, vezi și dacă e prea mare.\n\nCalculează din prețurile din anunțuri; prețul real de vânzare este de obicei puțin mai mic.",
            "The **{menuErtekbecslo}** page tells you roughly what it is worth, based on similar listings. It needs the city, type and size, and if you know them, the district and condition. If you enter your planned price, you also see whether it is too high.\n\nIt uses asking prices; the actual sale price is usually a little lower."
        ],
        gomb: [["{menuErtekbecslo}", "valuation"]],
        rokon: ["becsles-pontos", "eladnam"]
    },

    {
        id: "gyorsabb-eladas",
        cim: ["Hogyan keljen el hamarabb?", "Cum vând mai repede?", "How do I sell faster?"],
        minta: "GYORSAN ELAD | GYORSAN KIAD | GYORSAN HIRDETES | GYORSAN ELAD ENYEM | GYORSAN ELAD INGATLAN | NEM_JON UGYFEL | NEM_JON UGYFEL HIRDETES | NEM_JON FELAD | NEM_JON HIRDETES ENYEM | NEM_JON KAPCSOLAT | NEM_JON FELAD KAPCSOLAT | NEM_VALASZOL FELAD | NEM_JON ELAD",
        pelda: {
            hu: "hogyan adjam el gyorsabban | senki nem erdeklodik a hirdetesem irant | nem jon erdeklodo | tippek a jo hirdeteshez | mitol lesz jo a hirdetes",
            ro: "cum vand mai repede | nimeni nu este interesat de anuntul meu | sfaturi pentru un anunt bun",
            en: "how do i sell faster | nobody is interested in my listing | tips for a good listing"
        },
        v: [
            "Ami a legtöbbet számít:\n\n- **Reális ár**: hasonlítsd össze az **{menuErtekbecslo}** oldalon.\n- **Sok világos kép**, elöl a legjobb szobával.\n- **Részletes leírás**: emelet, fűtés, felújítás, rezsi.\n- **Pontos hely** a térképen.\n- **Foglalható időpontok**, így az érdeklődő rögtön időpontot kap.\n\nHa gyorsan kell, a **{ftButton}** a találatok elejére teszi.",
            "Ce contează cel mai mult:\n\n- **Preț realist**: compară pe pagina **{menuErtekbecslo}**.\n- **Multe poze luminoase**, cu cea mai bună cameră prima.\n- **Descriere detaliată**: etaj, încălzire, renovare, întreținere.\n- **Loc exact** pe hartă.\n- **Ore de vizionare rezervabile**, ca cel interesat să primească imediat o programare.\n\nDacă e urgent, **{ftButton}** îl pune la începutul rezultatelor.",
            "What matters most:\n\n- **A realistic price**: compare on the **{menuErtekbecslo}** page.\n- **Plenty of bright photos**, starting with the best room.\n- **A detailed description**: floor, heating, renovation, running costs.\n- **An exact location** on the map.\n- **Bookable viewing times**, so that interested people get an appointment right away.\n\nIf you are in a hurry, **{ftButton}** puts it at the top of the results."
        ],
        gomb: [["{accTabListings}", "fiok/hirdetesek"], ["{menuErtekbecslo}", "valuation"]],
        rokon: ["kiemeles", "idopontok-beallit", "latogatottsag"]
    }

];
