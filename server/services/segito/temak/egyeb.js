// ============================================================
//  A segítő témái: beállítások, jogi, kapcsolat, vásárlás, beszélgetés
// ============================================================

module.exports = [

    {
        id: "nyelv",
        cim: ["Nyelv", "Limba", "Language"],
        minta: "NYELV | MODOSIT NYELV | NYELV HOL | NYELV HOGYAN | MODOSIT NYELV HOL | NYELV BEKAPCSOL",
        pelda: { hu: "hogyan valtok romanra | magyarul szeretnem hasznalni | at lehet allitani angolra", ro: "cum schimb limba | vreau in romana", en: "how do i change the language | i want it in english" },
        v: [
            "Fent az **EN HU RO** betűkkel válthatsz, telefonon a **{mobMenu}** alján találod.",
            "Sus, cu literele **EN HU RO**; pe telefon le găsești în josul meniului (**{mobMenu}**).",
            "Use the letters **EN HU RO** at the top; on a phone they are at the bottom of the **{mobMenu}**."
        ],
        rokon: ["sotet"]
    },

    {
        id: "sugo",
        cim: ["Hol van a Súgó?", "Unde este Ajutorul?", "Where is the Help?"],
        pelda: { hu: "hol van a sugo | hasznalati utmutato | gyakori kerdesek", ro: "unde este ajutorul | ghid de utilizare | intrebari frecvente", en: "where is the help | user guide | faq" },
        v: [
            "A **{menuSugo}** oldalon témánként, képekkel leírtuk, mi hogyan működik, és keresni is lehet benne. Ha most akadtál el, írd le nekem egy mondatban, mit szeretnél.",
            "Pe pagina **{menuSugo}** explicăm pe teme, cu imagini, cum funcționează fiecare lucru, și poți căuta în ea. Dacă te-ai blocat acum, scrie-mi într-o propoziție ce vrei să faci.",
            "The **{menuSugo}** page explains topic by topic, with pictures, how things work, and you can search it. If you are stuck right now, tell me in one sentence what you want to do."
        ],
        gomb: [["{menuSugo}", "sugo"]],
        rokon: ["kezdes", "kapcsolat"]
    },

    {
        id: "betumeret",
        cim: ["Nagyobb betűk", "Text mai mare", "Larger text"],
        pelda: { hu: "tul kicsik a betuk | nagyobb betuket szeretnek | hogyan nagyitom az oldalt", ro: "scrisul e prea mic | vreau litere mai mari | cum maresc pagina", en: "the text is too small | i want bigger letters | how do i zoom in" },
        v: [
            "Telefonon és tableten két ujjal széthúzva nagyíthatod az oldalt. Számítógépen a **Ctrl** és a **+** gombbal nagyobb, a **Ctrl** és a **−** gombbal kisebb lesz (Macen a ⌘ gombbal).",
            "Pe telefon și tabletă mărești pagina depărtând două degete pe ecran. Pe calculator apasă **Ctrl** și **+** pentru mai mare, **Ctrl** și **−** pentru mai mic (pe Mac cu ⌘).",
            "On a phone or tablet, spread two fingers on the screen to zoom in. On a computer press **Ctrl** and **+** for larger, **Ctrl** and **−** for smaller (⌘ on a Mac)."
        ],
        rokon: ["sotet", "app"]
    },

    {
        id: "sotet",
        cim: ["Sötét mód", "Mod întunecat", "Dark mode"],
        minta: "SOTET | SOTET BEKAPCSOL | SOTET KIKAPCSOL | SOTET HOGYAN | SOTET MODOSIT | SOTET HOL",
        pelda: { hu: "tul vilagos az oldal | hogyan kapcsolom be a sotet modot | feher hatteret szeretnek", ro: "site ul este prea luminos | cum pornesc modul intunecat", en: "the site is too bright | how do i turn on dark mode" },
        v: [
            "Fent a **hold** ikonnal kapcsolhatod be és ki. Telefonon a **{mobMenu}** alatt van.",
            "Cu pictograma **lună** de sus o pornești și o oprești. Pe telefon este în **{mobMenu}**.",
            "Switch it on and off with the **moon** icon at the top. On a phone it is under **{mobMenu}**."
        ],
        rokon: ["nyelv", "app"]
    },

    {
        id: "app",
        cim: ["Van telefonos alkalmazás?", "Există aplicație pentru telefon?", "Is there a mobile app?"],
        minta: "APP | OLDAL LETOLT | OLDAL LETOLT TELEFON | OLDAL TELEFON | APP LETOLT | APP HOL | APP FELVESZ | APP NEM_LATSZIK | APP HOGYAN | LETOLT TELEFON | APP TELEFON",
        pelda: { hu: "le lehet tolteni telefonra | van android app | iphone ra hogyan rakom fel | ikon a kezdokepernyore", ro: "exista aplicatie android | cum il pun pe ecranul telefonului", en: "is there an android app | how do i put it on my home screen" },
        v: [
            "Külön alkalmazás nincs, de az oldal telefonon is teljes. Ikonként is kiteheted a kezdőképernyőre:\n\n- **iPhone, iPad**: Safariban a Megosztás gomb, majd „Hozzáadás a Főképernyőhöz”\n- **Android**: Chrome-ban a három pont, majd „Hozzáadás a kezdőképernyőhöz”",
            "Nu avem aplicație separată, dar site-ul merge complet pe telefon. Îl poți pune ca pictogramă pe ecranul principal:\n\n- **iPhone, iPad**: în Safari butonul Partajare, apoi „Adăugați la ecranul principal”\n- **Android**: în Chrome cele trei puncte, apoi „Adaugă la ecranul de pornire”",
            "There is no separate app, but the site works fully on a phone. You can put it on your home screen as an icon:\n\n- **iPhone, iPad**: the Share button in Safari, then “Add to Home Screen”\n- **Android**: the three dots in Chrome, then “Add to Home screen”"
        ],
        rokon: ["ertesites-beallit", "sotet"]
    },

    {
        id: "adatvedelem",
        cim: ["Adatvédelem", "Protecția datelor", "Privacy"],
        minta: "ADATVEDELEM | ADATVEDELEM MI_AZ | ADATVEDELEM HOL | ADATVEDELEM NEV | ADATVEDELEM FIOK | CSALAS ADATVEDELEM | ADATVEDELEM IR",
        pelda: { hu: "mit csinaltok az adataimmal | ki latja a telefonszamom | biztonsagban vannak az adataim | milyen adatokat tarolok rolam", ro: "ce faceti cu datele mele | cine imi vede numarul de telefon | ce date pastrati", en: "what do you do with my data | who can see my phone number | what data do you store" },
        v: [
            "A telefonszámod és az e-mail címed nem nyilvános, a hirdetők az oldalon keresztül írnak neked. Hogy pontosan mit, miért és meddig tárolunk, azt az **{legalAdatvedelem}** oldalon írjuk le.\n\nOtt le is töltheted az adataidat; a fiókodat bármikor törölheted.",
            "Numărul de telefon și adresa ta de e-mail nu sunt publice, ceilalți îți scriu prin site. Ce păstrăm exact, de ce și cât timp scrie pe pagina **{legalAdatvedelem}**.\n\nAcolo îți poți descărca și datele; contul îl poți șterge oricând.",
            "Your phone number and e-mail address are not public; others write to you through the site. What exactly we store, why and for how long is described on the **{legalAdatvedelem}** page.\n\nYou can download your data there, and delete your account at any time."
        ],
        gomb: [["{legalAdatvedelem}", "jogi/adatvedelem"]],
        rokon: ["adat-letoltes", "fiok-torles", "sutik"]
    },

    {
        id: "sutik",
        cim: ["Sütik", "Cookie-uri", "Cookies"],
        minta: "SUTI | SUTI MODOSIT | SUTI KIKAPCSOL | SUTI TOROL | SUTI HOL | SUTI MI_AZ | SUTI ELFOGAD",
        pelda: { hu: "hol modositom a suti beallitasokat | veletlenul elfogadtam a sutiket", ro: "unde modific setarile cookie | am acceptat din greseala cookie urile", en: "where do i change the cookie settings | i accepted cookies by mistake" },
        v: [
            "Az oldal alján, a **{legalCookieSettings}** linkkel bármikor megváltoztathatod, amit elfogadtál. A **{legalSutik}** oldalon leírjuk, melyik mire való.",
            "În josul paginii, cu linkul **{legalCookieSettings}**, poți schimba oricând ce ai acceptat. Pe pagina **{legalSutik}** scrie la ce folosește fiecare.",
            "Use the **{legalCookieSettings}** link at the bottom of the page to change your choice at any time. The **{legalSutik}** page explains what each one is for."
        ],
        gomb: [["{legalSutik}", "jogi/sutik"]],
        rokon: ["adatvedelem"]
    },

    {
        id: "aszf",
        cim: ["Felhasználási feltételek", "Termeni și condiții", "Terms of use"],
        minta: "ASZF | ASZF HOL | ASZF HIRDETES | ASZF MI_AZ",
        pelda: { hu: "mik a szabalyok | mit nem szabad hirdetni", ro: "care sunt regulile | ce nu am voie sa public", en: "what are the rules | what am i not allowed to post" },
        v: [
            "A **{legalAszf}** oldalon olvashatod, a lábléc is oda visz. A lényeg: valós, a sajátodként vagy megbízásból hirdetett ingatlan, igaz adatokkal és saját képekkel.",
            "O citești pe pagina **{legalAszf}**, linkul este și în subsol. Esențialul: proprietate reală, a ta sau cu mandat, cu date corecte și poze proprii.",
            "Read them on the **{legalAszf}** page, also linked in the footer. In short: a real property that you own or are authorised to advertise, with true data and your own photos."
        ],
        gomb: [["{legalAszf}", "jogi/aszf"]],
        rokon: ["adatvedelem", "bejelentes"]
    },

    {
        id: "uzemelteto",
        cim: ["Ki üzemelteti az oldalt?", "Cine administrează site-ul?", "Who runs the site?"],
        minta: "UZEMELTETO | UZEMELTETO MI_AZ | UZEMELTETO HOL | UZEMELTETO OLDAL",
        pelda: { hu: "kie az ingatlanpro | kik vagytok | milyen ceg all mogotte", ro: "cine detine ingatlanpro | cine sunteti | ce firma este in spate", en: "who owns ingatlanpro | who are you guys | which company is behind this" },
        v: [
            "Az üzemeltető adatai az **{legalImpresszum}** oldalon vannak.",
            "Datele administratorului sunt pe pagina **{legalImpresszum}**.",
            "The operator's details are on the **{legalImpresszum}** page."
        ],
        sajat: "uzemelteto",
        gomb: [["{legalImpresszum}", "jogi/impresszum"]],
        rokon: ["kapcsolat", "adatvedelem"]
    },

    {
        id: "kapcsolat",
        cim: ["Írok nektek", "Vreau să vă scriu", "Contact you"],
        minta: "KAPCSOLAT | KAPCSOLAT HOGYAN | KAPCSOLAT HOL | KAPCSOLAT UZEMELTETO | IR | TELEFON | IR EMAIL | KAPCSOLAT EMAIL | KAPCSOLAT TELEFON | KAPCSOLAT OLDAL",
        pelda: {
            hu: "emberrel szeretnek beszelni | ugyfelszolgalat | mi az email cimetek | hogyan erlek el titeket | fel tudtok hivni",
            ro: "vreau sa vorbesc cu cineva | care este adresa voastra de email | cum va contactez",
            en: "i want to talk to a human | what is your email address | how can i reach you | customer support"
        },
        v: [
            "Írj nekünk, és ember fog válaszolni.",
            "Scrie-ne și îți răspunde un om.",
            "Write to us and a real person will answer."
        ],
        sajat: "kapcsolat",
        rokon: ["hiba", "hirdeto-kapcsolat"]
    },

    {
        id: "bejelentes",
        cim: ["Hirdetés bejelentése", "Semnalarea unui anunț", "Reporting a listing"],
        minta: "BEJELENT | BEJELENT HIRDETES | BEJELENT CSALAS | BEJELENT HIRDETES HOGYAN | BEJELENT HIRDETO | BEJELENT HOL | HIRDETES CSALAS BEJELENT | FELAD INGATLAN ENYEM KERES_BEJOVO | BEJELENT KERES_BEJOVO KEP | BEJELENT KEP | BEJELENT KEP ENYEM",
        pelda: {
            hu: "rossz adatok vannak egy hirdetesben | az en kepeimet hasznaljak | serto tartalom | valaki az en lakasomat hirdeti engedely nelkul",
            ro: "anuntul are date gresite | imi folosesc pozele | cineva imi vinde casa fara acordul meu",
            en: "a listing has wrong data | they are using my photos | someone advertises my flat without permission"
        },
        v: [
            "A hirdetés oldalának alján nyomd meg a **{rpListingBtn}** gombot, vagy használd a bejelentő oldalt. Írd meg röviden, mi a gond; fiók nem kell hozzá. Átnézzük, és ha adtál meg e-mail címet, válaszolunk.",
            "În josul paginii anunțului apasă **{rpListingBtn}** sau folosește pagina de semnalare. Scrie pe scurt care e problema; nu ai nevoie de cont. Verificăm și, dacă ne-ai lăsat adresa de e-mail, îți răspundem.",
            "Press **{rpListingBtn}** at the bottom of the listing's page, or use the report page. Briefly say what is wrong; no account is needed. We check it and reply if you left an e-mail address."
        ],
        gomb: [["{rpListingBtn}", "jogi/bejelentes"]],
        rokon: ["csalas", "mar-nincs-meg"]
    },

    {
        id: "csalas",
        cim: ["Hogyan kerüljem el a csalást?", "Cum evit înșelătoriile?", "How do I avoid scams?"],
        minta: "CSALAS | CSALAS HIRDETES | CSALAS HIRDETO | CSALAS KOVET | CSALAS PENZ | CSALAS FIZET | CSALAS MI_AZ | CSALAS INGATLAN | CSALAS FOGLAL | CSALAS MEGTEKINTES | CSALAS MEGTEKINTES KERES_BEJOVO | CSALAS KERES_BEJOVO",
        pelda: {
            hu: "eloleget kernek megtekintes elott | gyanus ez a hirdetes | megbizhato ez az elado | atvertek mit tegyek | elore kell utalni a penzt",
            ro: "imi cer avans inainte de vizionare | anuntul pare suspect | am fost inselat ce fac",
            en: "they ask for a deposit before the viewing | this listing looks suspicious | i was scammed what do i do"
        },
        v: [
            "Néhány szabály, ami szinte mindig megvéd:\n\n- megtekintés előtt **ne utalj pénzt**, foglalót se\n- ne küldj igazolványképet vagy bankkártyaadatot üzenetben\n- a gyanúsan olcsó ár intő jel\n- a tulajdonost ellenőrizd a telekkönyvben, és közjegyzőnél írjatok alá\n\nHa gyanús valami, jelentsd be. Ha már pénzt küldtél, azonnal szólj a bankodnak és a rendőrségnek.",
            "Câteva reguli care te protejează aproape mereu:\n\n- **nu trimite bani** înainte de vizionare, nici avans\n- nu trimite poza buletinului sau datele cardului în mesaje\n- un preț suspect de mic este un semnal de alarmă\n- verifică proprietarul în cartea funciară și semnează la notar\n\nDacă ceva pare suspect, semnalează. Dacă ai trimis deja bani, anunță imediat banca și poliția.",
            "A few rules protect you almost every time:\n\n- **never send money** before a viewing, not even a deposit\n- do not send photos of your ID or card details in messages\n- a suspiciously low price is a warning sign\n- check the owner in the land register and sign at a notary\n\nIf something looks suspicious, report it. If you have already sent money, tell your bank and the police immediately."
        ],
        gomb: [["{rpListingBtn}", "jogi/bejelentes"]],
        rokon: ["bejelentes", "vasarlas-menete"]
    },

    {
        id: "reklam-berles",
        cim: ["Reklám az oldalon", "Publicitate pe site", "Advertising on the site"],
        minta: "REKLAM | REKLAM AR | REKLAM RENDEL | REKLAM HOGYAN | REKLAM HOL | REKLAM FELAD | REKLAM IRODA | REKLAM BEREL",
        pelda: { hu: "szeretnek reklamozni az oldalatokon | mennyibe kerul egy banner | a cegemet szeretnem reklamozni", ro: "vreau sa imi fac reclama pe site | cat costa un banner", en: "i want to advertise my business on your site | how much is a banner" },
        v: [
            "Ahol üres reklámhelyet látsz, nyomd meg rajta az **{adContact}** gombot, és írd meg, hol és mettől szeretnél hirdetni. E-mailben küldjük az árat és a részleteket.\n\nHa most nem látsz ilyet, írj nekünk közvetlenül.",
            "Unde vezi un spațiu publicitar liber, apasă **{adContact}** și scrie unde și de când vrei reclama. Îți trimitem prețul și detaliile pe e-mail.\n\nDacă nu vezi niciunul, scrie-ne direct.",
            "Where you see an empty ad space, press **{adContact}** on it and tell us where and from when you want to advertise. We send the price and details by e-mail.\n\nIf you do not see one, write to us directly."
        ],
        kapcsolat: true,
        rokon: ["kiemeles", "reklam-ki"]
    },

    {
        id: "reklam-ki",
        cim: ["Oldal reklám nélkül", "Site fără reclame", "Using the site without ads"],
        minta: "REKLAM KIKAPCSOL | REKLAM TOROL | REKLAM NEM_MEGY | REKLAM CSOMAG | REKLAM LEMOND | REKLAM KIKAPCSOL OLDAL",
        pelda: { hu: "zavarnak a reklamok | hogyan tuntetem el a reklamokat", ro: "ma deranjeaza reclamele | cum scap de reclame", en: "the ads bother me | how do i get rid of the ads" },
        v: [
            "Van reklámmentes csomag: a **{menuCsomagok}** oldalon találod. Belépve ezután nem látsz hirdetéseket sehol az oldalon.",
            "Există un pachet fără reclame, îl găsești pe pagina **{menuCsomagok}**. După aceea, autentificat, nu mai vezi reclame nicăieri pe site.",
            "There is an ad-free plan on the **{menuCsomagok}** page. After that you see no ads anywhere on the site while signed in."
        ],
        gomb: [["{menuCsomagok}", "csomagok"]],
        rokon: ["arak", "sutik"]
    },

    {
        id: "gyorskereso",
        cim: ["Gyorskereső", "Căutare rapidă", "Quick search"],
        minta: "GYORSKERESO | GYORSKERESO MI_AZ | GYORSKERESO HOGYAN",
        pelda: { hu: "billentyuparancsok | hogyan ugrok gyorsan egy oldalra", ro: "scurtaturi de tastatura", en: "keyboard shortcuts | jump to a page quickly" },
        v: [
            "Számítógépen nyomd meg a **Ctrl+K** (Macen ⌘K) vagy a **/** billentyűt, és írd be, hova mennél. A munkaterületen ugyanez az ügyfelek és ingatlanok közt keres.",
            "Pe calculator apasă **Ctrl+K** (pe Mac ⌘K) sau **/** și scrie unde vrei să ajungi. În spațiul de lucru caută printre clienți și proprietăți.",
            "On a computer press **Ctrl+K** (⌘K on a Mac) or **/** and type where you want to go. In the workspace the same keys search your clients and properties."
        ],
        rokon: ["kezdes"]
    },

    {
        id: "hiba",
        gond: true,
        cim: ["Valami nem működik", "Ceva nu funcționează", "Something isn't working"],
        minta: "NEM_MEGY | HOGYAN NEM_MEGY | NEM_MEGY MIERT | BEJELENT NEM_MEGY | NEM_MEGY HOL | APP NEM_MEGY",
        pelda: { hu: "nem toltodik be az oldal | feher kepernyo | hibat ir ki | valami elromlott | lassu az oldal | semmi nem tortenik ha rakattintok", ro: "nu se incarca pagina | apare o eroare | site ul este lent | nu se intampla nimic cand apas", en: "the page wont load | it shows an error | the site is slow | nothing happens when i click" },
        v: [
            "Próbáld sorban:\n\n1. Frissítsd az oldalt.\n2. Lépj ki, és lépj be újra.\n3. Próbáld meg másik böngészőben.\n\nHa így sem jó, írd meg nekünk, melyik oldalon, mire kattintottál, és mit írt ki. Egy képernyőkép sokat segít.",
            "Încearcă pe rând:\n\n1. Reîncarcă pagina.\n2. Deconectează-te și autentifică-te din nou.\n3. Încearcă în alt browser.\n\nDacă tot nu merge, scrie-ne pe ce pagină, pe ce ai apăsat și ce mesaj a apărut. O captură de ecran ajută mult.",
            "Try these in order:\n\n1. Refresh the page.\n2. Sign out and sign in again.\n3. Try another browser.\n\nIf it still does not work, tell us which page you were on, what you clicked and what it said. A screenshot helps a lot."
        ],
        kapcsolat: true,
        rokon: ["belepes-gond", "feladas-gond", "nem-jon-email"]
    },

    {
        id: "kezdes",
        cim: ["Mire jó az IngatlanPro?", "La ce folosește IngatlanPro?", "What is IngatlanPro for?"],
        minta: "MI_AZ OLDAL | HOGYAN OLDAL | OLDAL | MI_AZ | HOGYAN | MI_AZ HOGYAN OLDAL",
        pelda: { hu: "mi ez az oldal | hogyan mukodik az oldal | hogyan kezdjem | hol kezdjem | mit lehet itt csinalni | uj vagyok itt", ro: "ce este acest site | cum functioneaza site ul | de unde incep | ce pot face aici", en: "what is this site | how does this site work | where do i start | what can i do here" },
        egesz: {
            hu: /^(hogyan|hogy) (mukodik|hasznaljam|hasznalhatom|kell hasznalni|kezdjem|kezdjek hozza)( ez| el| ezt)?( az?)?( oldal\w*| app\w*| weboldal\w*| ingatlanpro\w*)?$|^(hol kezdjem|segits\w*|segitseg|utmutato)$|\b(uj vagyok|eloszor (vagyok|jarok|jottem)|most jottem|mit lehet itt|mit lehet csinalni itt)\b/,
            ro: /^cum (functioneaza|folosesc)( acest| asta)?( site ?\w*| aplicati\w*| ingatlanpro)?$|^(sunt nou aici|ce pot face aici|de unde incep|ajutor|ghid)$/,
            en: /^how (does|do i use) (this|it|the)( site| website| app)?( work)?$|^(i am new here|im new here|what can i do here|where do i start|help|help me|guide)$/
        },
        v: [
            c => `Romániai ingatlanhirdetések egy helyen. Amit itt megtehetsz:\n\n- **Keresel**: hirdetések szűrőkkel és térképen, értesítés az újakról\n- **Eladsz vagy kiadsz**: hirdetésfeladás${c.ertekesites ? ", vagy mi eladjuk helyetted" : ""}\n- **Tájékozódsz**: értékbecslő és piaci árak\n\nÍrd le, mit szeretnél, és odaviszlek.`,
            c => `Anunțuri imobiliare din România într-un singur loc. Ce poți face aici:\n\n- **Cauți**: anunțuri cu filtre și pe hartă, notificări despre cele noi\n- **Vinzi sau închiriezi**: publici anunțul${c.ertekesites ? " sau vindem noi pentru tine" : ""}\n- **Te informezi**: evaluare și prețurile pieței\n\nSpune-mi ce dorești și te duc acolo.`,
            c => `Property listings from Romania in one place. What you can do here:\n\n- **Search**: listings with filters and on a map, alerts for new ones\n- **Sell or let**: post a listing${c.ertekesites ? ", or let us sell it for you" : ""}\n- **Get informed**: valuation and market prices\n\nTell me what you would like and I will take you there.`
        ],
        gomb: [["{menuIngatlanok}", "properties"], ["{navPost}", "new"], ["{menuSugo}", "sugo"]],
        rokon: ["fiok-kell", "ingyenes"]
    },

    {
        id: "hany-hirdetes",
        cim: ["Hány hirdetés van fent?", "Câte anunțuri sunt?", "How many listings are there?"],
        minta: "HANY HIRDETES | HANY INGATLAN | HANY HIRDETES VAROS",
        pelda: { hu: "mennyi hirdetesetek van | hany lakas van fent osszesen", ro: "cate anunturi aveti in total", en: "how many listings do you have in total" },
        v: ["", "", ""],
        sajat: "hanyHirdetes",
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["forras", "frissesseg"]
    },

    {
        id: "vasarlas-menete",
        cim: ["Hogyan zajlik a vásárlás?", "Cum decurge cumpărarea?", "How does buying work?"],
        minta: "VESZ HOGYAN | VESZ INGATLAN | VESZ INGATLAN HOGYAN | JOG | JOG VESZ | JOG ELAD | VESZ | JOG HOGYAN | JOG INGATLAN | VESZ LISTAZ | SZERZODES INGATLAN",
        pelda: { hu: "mik a lepesei egy lakas megvetelenek | mire figyeljek lakasvasarlasnal | mi kell a kozjegyzohoz | mikor kell foglalot adni", ro: "care sunt pasii la cumpararea unui apartament | la ce sa fiu atent cand cumpar | ce trebuie la notar", en: "what are the steps of buying a flat | what should i check when buying | what do i need at the notary" },
        v: [
            "Nagyjából így, Romániában:\n\n1. Megtekintés, majd ajánlat.\n2. **Ellenőrzés**: friss telekkönyvi kivonat (extras de carte funciară), tulajdonos, terhek, rezsitartozás.\n3. Előszerződés és foglaló, ha kell. Hitelnél ekkor jön a banki értékbecslés.\n4. **Adásvétel közjegyzőnél**, a bejegyzést ő intézi.\n\nEz általános tájékoztató, nem jogi tanács: a konkrét ügyben a közjegyző vagy egy ügyvéd segít.",
            "Pe scurt, în România:\n\n1. Vizionare, apoi ofertă.\n2. **Verificare**: extras de carte funciară recent, proprietar, sarcini, datorii la utilități.\n3. Antecontract și avans, dacă e cazul. La credit urmează evaluarea băncii.\n4. **Contractul la notar**, care se ocupă și de înscriere.\n\nAceasta este o informare generală, nu sfat juridic: în cazul concret te ajută notarul sau un avocat.",
            "Roughly like this in Romania:\n\n1. A viewing, then an offer.\n2. **Checks**: a recent land register extract (extras de carte funciară), the owner, encumbrances, unpaid utilities.\n3. A preliminary contract and deposit if needed. With a loan, the bank's valuation comes now.\n4. **The sale contract at a notary**, who also handles the registration.\n\nThis is general information, not legal advice: a notary or lawyer can help with your actual case."
        ],
        rokon: ["megtekintes-foglal", "ajanlat-tesz", "csalas"]
    },

    {
        id: "hitel",
        cim: ["Hitel, adó, jogi kérdés", "Credit, taxe, întrebări juridice", "Loans, taxes, legal questions"],
        minta: "HITEL | HITEL INGATLAN | ADO | ADO INGATLAN | ADO ELAD | HITEL HOGYAN | ADO KIAD | HITEL VESZ | FIZET ADO | AR ADO | AR FIZET ADO | FIZET KELL ADO | HANY ADO",
        pelda: { hu: "mennyi hitelt kapok | milyen adot kell fizetni eladaskor | mennyibe kerul a kozjegyzo", ro: "ce credit pot lua | ce impozit platesc la vanzare | cat costa notarul", en: "how much can i borrow | what tax do i pay when selling | how much does the notary cost" },
        v: [
            "Ebben nem tudok felelősen válaszolni, mert a te helyzetedtől függ, és a szabályok is változnak. Hitelhez a bankod vagy egy hitelközvetítő, adóhoz és szerződéshez a közjegyző vagy egy könyvelő ad pontos választ.\n\nAmiben én segíthetek: mennyit érhet az ingatlan, és milyenek a piaci árak.",
            "La asta nu pot răspunde responsabil, depinde de situația ta, iar regulile se schimbă. Pentru credit întreabă banca sau un broker, pentru taxe și contract notarul sau un contabil.\n\nEu te pot ajuta cu valoarea aproximativă a proprietății și cu prețurile pieței.",
            "I cannot answer this responsibly, because it depends on your situation and the rules change. For a loan ask your bank or a broker; for taxes and contracts ask a notary or an accountant.\n\nWhat I can help with is what the property may be worth and what market prices look like."
        ],
        gomb: [["{menuErtekbecslo}", "valuation"], ["{navStats}", "market"]],
        rokon: ["vasarlas-menete"]
    },

    {
        id: "velemeny",
        cim: ["Ötletem van, visszajelzés", "Am o sugestie", "Feedback and ideas"],
        minta: "VELEMENY | VELEMENY IR | VELEMENY KAPCSOLAT | VELEMENY HOL",
        pelda: { hu: "javasolnek valamit az oldalhoz | jo lenne ha lenne ilyen funkcio | van egy otletem", ro: "am o idee pentru site | ar fi bine sa aveti", en: "i have an idea for the site | it would be nice if you had" },
        v: [
            "Örülünk neki! Írd meg e-mailben, mit látnál szívesen, és átnézzük.",
            "Ne bucurăm! Scrie-ne pe e-mail ce ți-ar plăcea să vezi și analizăm.",
            "We would love to hear it! E-mail us what you would like to see and we will look at it."
        ],
        kapcsolat: true,
        rokon: ["hiba"]
    },

    // ===================== BESZÉLGETÉS =====================

    {
        id: "szia", beszelgetes: true,
        cim: ["Szia", "Bună", "Hi"],
        egesz: {
            hu: /^(szia|sziasztok|szevasz|szeva|hello|helo|hali|haliho|hey|hi|csa|csao|udv|udvozlom|jo (napot|estet|reggelt|ejszakat)( kivanok)?|szep napot)( (segito|ingatlanpro|mindenkinek))?$/,
            ro: /^(buna( ziua| seara| dimineata)?|salut|salutare|servus|noroc|hei|hey)$/,
            en: /^(hi|hello|helo|hey|good (morning|afternoon|evening)|hi there|hello there)$/
        },
        v: [
            "Szia! Kérdezz bátran az oldalról, vagy írd le, milyen ingatlant keresel.",
            "Bună! Întreabă-mă orice despre site sau scrie ce proprietate cauți.",
            "Hi! Ask me anything about the site, or tell me what property you are looking for."
        ],
        valaszok: ["kereses", "eladnam", "ertekbecslo", "kivagy"]
    },

    {
        id: "koszi", beszelgetes: true,
        cim: ["Köszönöm", "Mulțumesc", "Thank you"],
        egesz: {
            hu: /^(nagyon |jol van |rendben |szuper |oke |ok |ertem )?(koszi|koszonom|kosz|koszi szepen|koszonjuk|koszike|szuper|szuper vagy|ugyes vagy|rendben|ok|oke|okes|ertem|jo|jolvan|jol van|vilagos|tokeletes|remek|megvan|sikerult|hala)( szepen| koszi| koszonom| szuper| a segitseget| a valaszt| sikerult| megvan| igy jo| jo lesz| nagyon)*$/,
            ro: /^(ok |bine |super )?(multumesc|mersi|multam|merci|ok|bine|super|perfect|am inteles|am reusit|gata)( mult| frumos| pentru ajutor)*$/,
            en: /^(ok |great |perfect )?(thanks|thank you|thx|ty|ok|okay|great|perfect|got it|cool|nice|it worked|done)( a lot| so much| very much| for the help)*$/
        },
        v: ["Szívesen! Ha még valami kell, itt vagyok.", "Cu plăcere! Dacă mai ai nevoie de ceva, sunt aici.", "You're welcome! I am here if you need anything else."]
    },

    {
        id: "viszlat", beszelgetes: true,
        cim: ["Viszlát", "La revedere", "Goodbye"],
        egesz: {
            hu: /^(viszlat|viszontlatasra|szia szia|pa|jo ejt|jo ejszakat|minden jot|szep estet|szep napot|akkor szia)$/,
            ro: /^(la revedere|pa|pa pa|noapte buna|o zi buna|o seara buna)$/,
            en: /^(bye|goodbye|good night|see you|see ya|have a nice day)$/
        },
        v: ["Szia, további szép napot!", "La revedere, o zi frumoasă!", "Bye, have a nice day!"]
    },

    {
        id: "kivagy", beszelgetes: true,
        cim: ["Miben tudsz segíteni?", "Cu ce mă poți ajuta?", "What can you help with?"],
        egesz: {
            hu: /\b(ki vagy( te)?|mi vagy( te)?|robot vagy|ember vagy|te egy robot|te ember|mesterseges intelligencia|ai vagy|chatgpt|mit tudsz|miben (tudsz|tudnal) segit\w*|mi a neved|hogy hivnak|mire vagy jo|mit kerdezhetek|mire valo a kerdezz|kerdezz gomb)\b/,
            ro: /\b(cine esti|ce esti|esti robot|esti om|inteligenta artificiala|chatgpt|ce stii( sa faci)?|cu ce (ma )?poti ajuta|cum te cheama|ce te pot intreba|butonul intreaba)\b/,
            en: /\b(who are you|what are you|are you (a )?(robot|bot|human|person|real)|artificial intelligence|chatgpt|what can you do|what can you help|whats your name|what is your name|what can i ask)\b/
        },
        v: [
            "Az IngatlanPro segítője vagyok: egy program, amit ehhez az oldalhoz írtak, nem ember. Ebben tudok segíteni:\n\n- elmagyarázom, mi hogyan működik, és odaviszlek\n- megkeresem a leírásodhoz illő hirdetéseket\n- megmondom, mennyibe kerülnek az ingatlanok egy városban",
            "Sunt asistentul IngatlanPro: un program scris pentru acest site, nu un om. Te pot ajuta astfel:\n\n- îți explic cum funcționează totul și te duc acolo\n- găsesc anunțuri după descrierea ta\n- îți spun cât costă proprietățile într-un oraș",
            "I am the IngatlanPro helper: a program written for this site, not a person. Here is what I can do:\n\n- explain how things work and take you there\n- find listings that match your description\n- tell you what properties cost in a city"
        ],
        valaszok: ["kereses", "feladas", "ertekbecslo", "kapcsolat"]
    },

    {
        id: "hogyvagy", beszelgetes: true,
        cim: ["Hogy vagy?", "Ce mai faci?", "How are you?"],
        egesz: { hu: /^(es )?(hogy vagy|mizu|mi ujsag|mi a helyzet|hogy ityeg|jol vagy|mit csinalsz)( ma)?$/, ro: /^(ce mai faci|ce faci|cum esti)$/, en: /^(how are you|whats up|how is it going|hows it going)( today)?$/ },
        v: ["Köszönöm, minden rendben, készen állok! Miben segíthetek?", "Mulțumesc, totul e bine! Cu ce te pot ajuta?", "All good, thanks! How can I help?"],
        valaszok: ["kereses", "eladnam", "kivagy"]
    },

    {
        id: "sertes", beszelgetes: true,
        cim: ["Bosszankodás", "Nemulțumire", "Frustration"],
        egesz: {
            hu: /\b(hulye|hulyeseg|idiota|baromsag|barom|szar|szarsag|fos|kurva\w*|bazd\w*|basz\w*|francba|fenebe|pocsek|hasznalhatatlan|haszontalan|semmire se(m)? jo|nem ersz semmit|buta vagy|gagyi|vacak)\b/,
            ro: /\b(prost\w*|idiot\w*|rahat|cacat|pula|dracu\w*|naiba|inutil\w*|nu esti bun de nimic|jalnic)\b/,
            en: /\b(stupid|idiot|useless|shit\w*|crap|fuck\w*|damn|garbage|rubbish|terrible|dumb|sucks)\b/
        },
        v: [
            "Sajnálom, hogy bosszúságot okoztam. Írd le pár szóban, mit szeretnél elérni, például „hirdetés törlése”, vagy írj nekünk, és ember válaszol.",
            "Îmi pare rău pentru neplăcere. Scrie în câteva cuvinte ce vrei să faci, de exemplu „șterg anunțul”, sau scrie-ne și îți răspunde un om.",
            "I am sorry for the trouble. Tell me in a few words what you want to do, for example “delete my listing”, or write to us and a person will answer."
        ],
        kapcsolat: true
    },

    {
        id: "mas-tema", beszelgetes: true,
        cim: ["Más téma", "Alt subiect", "Something else"],
        egesz: {
            hu: /\b(idojaras|milyen ido (lesz|van)|esni fog|foci\w*|meccs\w*|vicc\w*|viccet|recept\w*|suss\w*|palacsinta|verset|vers irj|irj (egy )?(verset|dalt|mest|fogalmazast)|politik\w*|valasztas\w*|elnok\w*|miniszter\w*|horoszkop|lotto\w*|bitcoin|kripto\w*|tozsde|film\w*|sorozat\w*|zene\w*|orvos\w*|gyogyszer\w*|hazi feladat|matek\w*|szerelem|szeretsz|gyere hozzam|busz\w*|vonat\w*|taxi\w*|repulo\w*)\b/,
            ro: /\b(vremea|meteo|fotbal|meci\w*|banc\w* bun|gluma|glume|reteta|poezie|politic\w*|alegeri|presedinte\w*|horoscop|loto|bitcoin|bursa|film\w*|muzica|doctor\w*|medicament\w*|tema la)\b/,
            en: /\b(weather|football|soccer|joke\w*|recipe\w*|poem|write me a (poem|song|story|essay)|politic\w*|election\w*|president|horoscope|lottery|bitcoin|crypto|stock market|movie\w*|music|doctor|medicine|homework|love me|bus|train|taxi|flight)\b/
        },
        nem: /\b(bank\w*|hirdetes\w*|lakas\w*|haz\w*|ingatlan\w*|anunt\w*|apartament\w*|listing\w*|flat\w*|house\w*|property|iroda\w*)\b/,
        v: [
            "Ehhez nem értek, én csak az IngatlanProban és az ingatlankeresésben tudok segíteni.",
            "La asta nu mă pricep, eu te pot ajuta doar cu IngatlanPro și cu căutarea de proprietăți.",
            "That is outside what I know. I can only help with IngatlanPro and finding property."
        ],
        valaszok: ["kereses", "feladas", "kivagy"]
    }

];
