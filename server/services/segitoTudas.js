// ============================================================
//  A segítő (segito.js) tudása: mit ismer fel, és mit mutat rá
//
//  SZANDEKOK – sorrendben az első illő nyer, ezért elöl a pontosabbak.
//    hu / ro / en : minta ÉKEZET NÉLKÜLI, kisbetűs szövegre
//    sugo         : [téma, szakasz, (kérdés)] a Súgóból (helpContent-v9.js) – ez lesz a válasz
//    szoveg       : vagy egy saját rövid szöveg kulcsa (TX)
//    gombok       : [felirat kulcsa (GOMB), hova] – "belepes" a belépő ablak
//    nem          : ha ez is illik, akkor mégsem ez az
//    eros         : akkor is ez, ha a mondatban keresési feltétel is van
//
//  Új kérdés megtanítása: egy új sor itt (vagy egy új rész a Súgóban).
// ============================================================

const SZANDEKOK = [

    // ---- udvariasság ----
    { szoveg: "szia", hu: /^(szia|sziasztok|hello|hali|helo|jo (napot|estet|reggelt)( kivanok)?|udv|csa|csao|udvozlom)$/, ro: /^(buna( ziua| seara| dimineata)?|salut|servus|noroc|hei)$/, en: /^(hi|hello|hey|good (morning|afternoon|evening))( there)?$/ },
    { szoveg: "koszi", hu: /^(nagyon )?(koszi|koszonom|kosz|koszonjuk|szuper|rendben|ok|oke|ertem)( szepen| szuper| a segitseget)?$/, ro: /^(multumesc|mersi|multam|ok|bine|super|perfect)( mult| frumos)?$/, en: /^(thanks|thank you|thx|ok|okay|great|perfect)( a lot| very much| so much)?$/ },
    { szoveg: "kivagy", gombok: [["sugo", "sugo"]], hu: /\b(ki vagy|mi vagy|robot vagy|mit tudsz|miben (tudsz )?segit|kerdezz gomb|mesterseges intelligencia)/, ro: /\b(cine esti|ce esti|esti robot|ce stii|cu ce ma poti ajuta|butonul intreaba|inteligenta artificiala)/, en: /\b(who are you|what are you|are you (a )?(robot|bot|ai)|what can you do|ask button)/ },
    { szoveg: "ember", gombok: [["kapcsolat", "jogi/impresszum"], ["sugo", "sugo"]], hu: /\b(ugyfelszolgalat|beszelni|beszelhet|eloben|emberrel|irjak nektek|irni nektek|felvenni veletek|elerhetosegetek|telefonszamotok|kapcsolatfelvetel|hivhatlak|erlek el|erhetlek el|erhetunk el|admin\w* (ir|uzen|eler))/, ro: /\b(serviciu clienti|operator|vorbesc cu cineva|cum va contactez|sa va contactez|datele de contact|va scriu|suport)/, en: /\b(customer (service|support)|human|contact you|contact us|reach you|talk to someone|support team)/ },

    // ---- fiók ----
    { szoveg: "jelszo", eros: true, gombok: [["belep", "belepes"], ["profil", "fiok/profil"]], hu: /\b(jelsz)/, ro: /\b(parol)/, en: /\b(password)/ },
    { szoveg: "torles", eros: true, gombok: [["profil", "fiok/profil"]], hu: /\b(fiok|regisztracio|profil)\w*\b.*\b(torol|torl|megszunt)|\b(torol|torl|megszuntet)\w*\b.*\b(fiok|regisztracio|profil)/, ro: /\b(sterg|inchid|anul)\w*\b.*\b(cont|profil)/, en: /\b(delete|remove|close|cancel)\b.*\b(account|profile)/ },
    { sugo: ["iroda", 0], eros: true, gombok: [["irodak", "irodak"]], hu: /\b(iroda|ceg|ugynokseg)\w*\b.*\b(regisztral|felven|letrehoz|csatlakoz|bejegyez|feltenn)|\b(regisztral|letrehoz)\w*\b.*\b(iroda|ceg|ugynokseg)/, ro: /\b(inregistr|adaug|creez)\w*\b.*\b(agenti)/, en: /\b(register|add|create|sign up)\b.*\b(agency)/ },
    { sugo: ["iroda", 4], eros: true, gombok: [["munkaterulet", "iroda"]], hu: /\b(ugynok|kollega|munkatars|csapat)\w*\b.*\b(hozzaad|felven|felvesz|meghiv|belepes|jog)|\b(hozzaad|felven|felvesz|meghiv)\w*\b.*\b(ugynok|kollega|munkatars)/, ro: /\b(adaug|invit)\w*\b.*\b(agent\b|agenti\b|coleg|echip)/, en: /\b(add|invite)\b.*\b(agent|colleague|team)/ },
    { szoveg: "belepes", eros: true, gombok: [["belep", "belepes"]], nem: /\b(uzenet|ertesites)/, hu: /\b(belep|bejelentkez|regisztral|regisztracio|fiokot (csinal|letrehoz|nyit))/, ro: /\b(autentific|loghez|logare|conectez|inregistr|creez (un )?cont|cont nou)/, en: /\b(log ?in|sign ?in|sign ?up|register|create an account)/ },

    // ---- bejelentés, hibás hirdetés ----
    { sugo: ["jo-tudni", 1, 2], eros: true, gombok: [["bejelent", "jogi/bejelentes"]], hu: /\b(csalo|csalas|atver|hamis|megteveszto|jogellenes|kamu)|\b(bejelent|jelent)\w*\b.*\bhirdetes|\bhirdetes\w*\b.*\b(bejelent|jelentek|hibas)/, ro: /\b(frauda|inselat|fals|inselator|teapa)|\b(semnal|raport|reclam)\w*\b.*\banunt/, en: /\b(scam|fraud|fake|misleading)|\breport\b.*\blisting/ },

    // ---- feladás ----
    { szoveg: "korkep", eros: true, gombok: [["feladas", "new"]], hu: /\b(360|korkep|korbejar|korbenez|panorama)/, ro: /\b(360|panoram|tur virtual)/, en: /\b(360|panoram|virtual tour)/ },
    { sugo: ["feladas", 2], eros: true, gombok: [["hirdeteseim", "fiok/hirdetesek"]], nem: /\b(elrejt|duplikalt)/, hu: /\bhirdetes\w*\b.*\b(szerkeszt|modosit|torol|torl|levesz|levenn|javit|atir|meghosszabb|kiemel)|\b(szerkeszt|modosit|torol|torl|levesz|levenn|atir|kiemel)\w*\b.*\bhirdetes|\bhol (van|vannak|latom)\b.*\bhirdetese(i)?m/, ro: /\b(modific|edit|sterg|retrag|promov|evident)\w*\b.*\banunt|\bunde\b.*\banunturile mele/, en: /\b(edit|change|modify|delete|remove|take down|promote|highlight)\b.*\b(listing|ad\b)|\bwhere\b.*\bmy listings/ },
    { sugo: ["feladas", 1], eros: true, gombok: [["feladas", "new"]], hu: /\b(hely|cim|jelolo)\w*\b.*\b(megad|bejelol|beallit)|\b(megad|bejelol|beallit)\w*\b.*\b(hely|jelolo|terkepen)/, ro: /\b(indic|setez|aleg|marchez)\w*\b.*\b(loc\w*|adres\w*|harta)\b/, en: /\b(set|mark|choose|pin)\b.*\b(location|address|on the map)/ },
    { sugo: ["csomagok", 0], eros: true, gombok: [["csomagok", "csomagok"], ["feladas", "new"]], hu: /\b(mennyi|mennyibe|ingyen|fizet|penzbe|dij)\w*\b.*\b(hirdetes|hirdetni|feladas|hasznalat|oldal|regisztracio|app)|\b(hirdetes|hirdetni|feladas|hasznalat|oldal|app)\w*\b.*\b(ingyen|fizet|mennyibe|penzbe|dij)|^(ingyenes|penzbe kerul|fizetos|ez ingyenes)( e)?$/, ro: /\b(cat costa|gratuit|gratis|platesc|taxa)\b.*\b(anunt|public|site|cont)|\b(anunt|public|site)\w*\b.*\b(gratuit|gratis|costa|platesc)|^(e|este) (gratuit|gratis)$|^costa ceva$/, en: /\b(cost|free|pay|fee)\b.*\b(post|listing|site|use|advertis)|\b(post|site|use|advertis)\w*\b.*\b(free|cost|pay)\b|^is it free$/ },
    { sugo: ["eladjuk", 0], eros: true, gombok: [["eladjuk", "eladjuk"]], hu: /\b(eladjuk helyetted|helyettem|megbizas|intezzetek|intezitek|jutalek|sikerdij)/, ro: /\b(vindem noi|vindeti voi|vindeti pentru|in locul meu|comision|mandat)/, en: /\b(sell it for (me|you)|sell for me|on my behalf|commission|mandate)/ },
    { szoveg: "eladnam", eros: true, gombok: [["feladas", "new"], ["eladjuk", "eladjuk"], ["ertek", "valuation"]], hu: /\b(eladom|eladnam|eladni|el akar\w* adni|elad\w* (a|az) (lakas|haz|telk)\w*m|kiadnam|kiadni|berbe adn\w*|ki akar\w* adni)\b/, ro: /\b(vreau sa (vand|inchiriez pe)|sa imi vand|imi vand|vand (casa|apartament|teren)|dau in chirie)/, en: /\b(sell|let out|rent out) (my|a|our)\b|\bwant to sell\b/ },
    { sugo: ["feladas", 0], eros: true, gombok: [["feladas", "new"]], nem: /\b(keresesi igeny|igenyt)/, hu: /\b(hirdetes|ingatlan|lakas|haz)\w*\b.*\b(felad|feltolt|feltenn|felten|feltesz|letrehoz|kozzetesz|meghirdet)|\b(felad|adok fel|adjak fel|adhatok fel|feltolt|feltenn|letrehoz|kozzetesz)\w*\b.*\b(hirdetes|ingatlan|lakas|haz)|\b(hirdetni|hirdethet|meghirdet|hirdetesfeladas|kepet feltolt|fenykepet)/, ro: /\b(public|adaug|postez|pun|incarc|dau)\w*\b.*\b(anunt|proprietat|poze|fotografi)/, en: /\b(post|publish|upload|add|place|create|advertise)\w*\b.*\b(listing|ad\b|advert|property|photo|flat|house)/ },

    // ---- megtekintés, ajánlat, üzenet ----
    { sugo: ["megtekintes", 4], eros: true, gombok: [["megtekintesek", "fiok/megtekintesek"]], hu: /\b(szabad ido|idosav|megtekintesi ido|foglalhato ido)\w*\b.*\b(beallit|megad)|\b(beallit|megad)\w*\b.*\b(idosav|megtekintesi ido|szabad ido|mikor johet)/, ro: /\b(setez|stabil)\w*\b.*\b(ore|vizion|interval)/, en: /\b(set|offer)\b.*\b(viewing (times|hours)|time slots)/ },
    { sugo: ["megtekintes", 2], eros: true, gombok: [["megtekintesek", "fiok/ajanlatok"]], hu: /\b(ajanlatot (te|kuld|ad)|ajanlattetel|alkud|alku\b|vetelart ajanl|ellenajanlat|nem tudok ajanlat)/, ro: /\b(ofert|negoci)/, en: /\b(offer|negotiat|bid)\b/ },
    { sugo: ["megtekintes", 3], eros: true, gombok: [["megtekintesek", "fiok/megtekintesek"]], hu: /\b(lemond|le (akar\w*|kell|szeretne\w*|tudo\w*|lehet) mond|hol (latom|van|talalom))\w*\b.*\b(foglalas|idopont|megtekintes)|\b(foglalas|idopont|megtekintes)\w*\b.*\b(lemond|torol|hol)/, ro: /\b(anul|unde)\w*\b.*\b(vizion|programar)/, en: /\b(cancel|where)\b.*\b(viewing|appointment|booking)/ },
    { sugo: ["megtekintes", 0], eros: true, gombok: [["ingatlanok", "properties"]], hu: /\b(idopont|megtekintes|megnezhet|megnezn|megnezem elo|lefoglal|foglal)/, ro: /\b(vizion|programar|programez|sa vad (casa|apartament))/, en: /\b(viewing|appointment|book a|visit the)/ },
    { sugo: ["fiok", 2], gombok: [["uzenetek", "fiok/uzenetek"]], hu: /\b(uzenet|irjak az elado|irni az elado|hirdetovel|hirdetonek)/, ro: /\b(mesaj|scriu (vanzator|proprietar))/, en: /\b(messag|write to the (seller|owner)|contact the (seller|owner|agent))/ },

    // ---- kedvencek, értesítés, mentett keresés, igény ----
    { sugo: ["fiok", 1], eros: true, gombok: [["ertesitesek", "fiok/ertesitesBeall"]], hu: /\b(ertesites|email|e mail|level)\w*\b.*\b(kikapcsol|leiratkoz|beallit|ne kap|tul sok|nem kerek|nem (jon|erkezik|jott))|\b(kikapcsol|kapcsol\w* ki|leiratkoz|ne kuld|nem kap\w*|nem (jon|erkezik|jott))\w*\b.*\b(ertesites|email|e mail|level)|\bleiratkoz/, ro: /\b(dezactiv|opresc|dezabon)\w*\b.*\b(notific|mail)|\bdezabon/, en: /\b(turn off|stop|unsubscribe|disable)\b.*\b(notification|email)|\bunsubscribe/ },
    { sugo: ["kedvencek", 1], eros: true, gombok: [["ingatlanok", "properties"], ["kereseseim", "fiok/keresesek"]], hu: /\b(kereses|szures)\w*\b.*\b(ment|elment)|\b(ment|elment)\w*\b.*\b(kereses|szures)|\bertesit\w*|\bszoljatok|\bszoljon/, ro: /\b(salv)\w*\b.*\b(cautar|filtr)|\bnotific|\banunta ma/, en: /\bsav(e|ed|ing)\b.*\bsearch|\b(notif|alert)/ },
    { sugo: ["kedvencek", 0], eros: true, gombok: [["kedvencek", "favorites"]], hu: /\b(kedvenc|csillag\w* (jelol|gomb)|megjelol)/, ro: /\b(favorit|stelut\w* de pe)/, en: /\b(favou?rit)/ },
    { sugo: ["kedvencek", 2], eros: true, gombok: [["kereseseim", "fiok/megnezett"]], hu: /\b(megnezett|megtekintett|elozmenyei?m)/, ro: /\b(vazute|vizualizate)/, en: /\b(viewed listings|history of listings|listings i (saw|viewed))/ },
    { sugo: ["keresek", 0], eros: true, gombok: [["igeny", "igenyek"]], hu: /\b(keresesi igeny|igeny\w* (felad|ad)|adok fel igeny|keresek oldal|vevoi igeny)/, ro: /\b(cerere|cereri)/, en: /\b(wanted ad|buyer request|post a request|what i am looking for)/ },

    // ---- számlák, csomagok ----
    { sugo: ["csomagok", 2], eros: true, gombok: [["szamla", "fiok/csomag"]], hu: /\b(szamla|szamlak|szamlam|szamlat|csomag\w* (lemond|megszuntet)|lemond\w* (a )?(csomag|elofizetes))/, ro: /\b(factur|anul\w* (pachet|abonament))/, en: /\b(invoice|billing|cancel (my )?(package|plan|subscription))/ },
    { sugo: ["csomagok", 1], eros: true, gombok: [["csomagok", "csomagok"]], hu: /\b(csomag|elofizet|megrendel)/, ro: /\b(pachet|abonament)/, en: /\b(package|plan\b|subscription|pricing)/ },

    // ---- statisztika, értékbecslő ----
    { szoveg: "pdf", eros: true, gombok: [["stat", "market"]], hu: /\bpdf/, ro: /\bpdf/, en: /\bpdf/ },
    { sugo: ["piac", 3, 0], eros: true, gombok: [["stat", "market"]], hu: /\bmi\w* (az? |jelent a(z)? )?median|\bmedian (mit|jelent)/, ro: /\bce (e|este|inseamna) median/, en: /\bwhat (is|does) (the |a )?median/ },
    { sugo: ["ertekbecslo", 1], eros: true, gombok: [["ertek", "valuation"]], hu: /\b(hogyan|hogy|mibol|mi alapjan)\b.*\b(szamol|becsul|ertekbecs)/, ro: /\b(cum)\b.*\b(calcul|evalu)/, en: /\bhow\b.*\b(calculat|estimat)/ },
    { sugo: ["ertekbecslo", 0], gombok: [["ertek", "valuation"]], hu: /\b(ertekbecsl)/, ro: /\b(evaluator|evaluare)/, en: /\b(valuation tool|valuation)/ },
    { sugo: ["piac", 2], eros: true, gombok: [["stat", "market"]], hu: /\b(artrend|arvaltozas|merre mennek az arak|emelkednek|csokkennek|dragulnak)/, ro: /\b(tendint|evolutia pret|cresc preturile|scad preturile)/, en: /\b(price trend|prices (going|rising|falling)|trend)/ },
    { sugo: ["piac", 0], gombok: [["stat", "market"]], hu: /\b(statisztik|piaci elemzes)/, ro: /\b(statistic|analiza pietei)/, en: /\b(statistic|market analysis)/ },

    // ---- hirdetések, forrás ----
    { sugo: ["jo-tudni", 0, 0], eros: true, gombok: [["ingatlanok", "properties"]], hu: /\bhonnan (van|jon|szarmaz|szerz|veszi)/, ro: /\bde unde (sunt|vin|luati)/, en: /\bwhere do (the|these|your) (listing|ad)/ },
    { sugo: ["jo-tudni", 0, 1], eros: true, hu: /\b(mennyire friss|milyen gyakran friss|naprakesz)/, ro: /\b(cat de (noi|actual)|actualizat)/, en: /\b(how fresh|up to date|how often)/ },
    { sugo: ["jo-tudni", 0, 2], eros: true, gombok: [["ingatlanok", "properties"]], hu: /\b(miert (nem|nincs)|nem) (talal|latom|latszik|latszodik|jelenik|fent)\w*\b.*\bhirdetes|\bhirdetes\w*\b.*\b(eltunt|nem (talal|latom|latszik|jelenik))/, ro: /\b(nu (gasesc|vad|apare)|a disparut)\b.*\banunt|\banunt\w*\b.*\b(nu apare|a disparut)/, en: /\b(can ?t|cannot|not) (find|see|show)\w*\b.*\blisting|\blisting\w*\b.*\b(disappeared|missing|not show)/ },
    { sugo: ["terkep", 1], eros: true, gombok: [["terkep", "map"]], hu: /\b(nincs|nem)\b.*\bterkepen|\bterkepen\b.*\b(nincs|nem)/, ro: /\bnu\b.*\bharta/, en: /\bnot\b.*\bmap/ },
    { sugo: ["terkep", 0], gombok: [["terkep", "map"]], hu: /\b(terkep)/, ro: /\b(harta|harti)/, en: /\b(map)\b/ },
    { sugo: ["iroda", 2], eros: true, gombok: [["munkaterulet", "iroda"]], hu: /\b(ugyfel\w* (felven|felvesz|kezel|hozzaad)|uj ugyfel|crm)/, ro: /\b(client nou|adaug\w* client|crm)/, en: /\b(add a client|new client|crm)/ },
    { sugo: ["iroda", 1], eros: true, gombok: [["munkaterulet", "iroda"]], hu: /\b(munkaterulet)/, ro: /\b(spatiul? de lucru)/, en: /\b(workspace)/ },
    { sugo: ["iroda", 0], gombok: [["irodak", "irodak"]], hu: /\b(ingatlaniroda|ingatlanos|ingatlanugynok)/, ro: /\b(agentii? imobiliar|agent imobiliar)/, en: /\b(real estate agen|estate agen|agencies|agency)/ },

    // ---- beállítások, jogi ----
    { sugo: ["kezdes", 2], eros: true, hu: /\b(nyelv|sotet mod|sotet tema|vilagos mod|magyarul|romanul|angolul)/, ro: /\b(limba|mod intunecat|tema intunecata|in romana|in maghiara)/, en: /\b(language|dark mode|in english|in romanian)/ },
    { sugo: ["jogi", 0], eros: true, hu: /\b(gdpr|adatvedel|adatkezel|aszf|felhasznalasi feltetel|suti\b|sutik|cookie|impresszum)/, ro: /\b(gdpr|confidential|termeni|cookie|date personale)/, en: /\b(gdpr|privacy|terms|cookie)/ },
    { sugo: ["kereses", 1], hu: /\b(szur|szurok|szukit)\w*\b/, ro: /\b(filtr)/, en: /\b(filter)/ },
    { sugo: ["kezdes", 0], gombok: [["ingatlanok", "properties"], ["sugo", "sugo"]], hu: /^(hogyan|hogy) (mukodik|hasznaljam|kell hasznalni|kezdjem)( ez)?( az?)?( oldal| app| ingatlanpro)?$|\b(segits|segitseg|utmutato)\b/, ro: /^cum functioneaza( site ?ul)?$|\b(ajutor|ghid)\b/, en: /^how does (it|this|the site) work$|\b(help me|guide)\b/ },
    { sugo: ["kereses", 0], gombok: [["ingatlanok", "properties"]], hu: /\b(hogyan|hogy|hol)\b.*\b(keres|talal)\w*/, ro: /\b(cum|unde)\b.*\b(caut|gasesc)/, en: /\b(how|where)\b.*\b(search|find|look for)/ }
];

const GOMB = {
    hu: { sugo: "Súgó", kapcsolat: "Írj nekünk", belep: "Belépés / regisztráció", profil: "Profil és jelszó", irodak: "Ingatlanirodák", munkaterulet: "Munkaterület", bejelent: "Hirdetés bejelentése", feladas: "Hirdetés feladása", hirdeteseim: "Hirdetéseim", csomagok: "Csomagok és árak", eladjuk: "Eladjuk helyetted", ertek: "Értékbecslő", megtekintesek: "Megtekintések és ajánlatok", ingatlanok: "Ingatlanok", uzenetek: "Üzeneteim", ertesitesek: "Értesítési beállítások", kereseseim: "Kereséseim", kedvencek: "Kedvenceim", igeny: "Keresési igény feladása", szamla: "Csomagom és számláim", stat: "Statisztikák", terkep: "Térkép" },
    ro: { sugo: "Ajutor", kapcsolat: "Scrie-ne", belep: "Autentificare / cont nou", profil: "Profil și parolă", irodak: "Agenții imobiliare", munkaterulet: "Spațiul de lucru", bejelent: "Semnalează un anunț", feladas: "Publică un anunț", hirdeteseim: "Anunțurile mele", csomagok: "Pachete și prețuri", eladjuk: "Vindem noi pentru tine", ertek: "Evaluare", megtekintesek: "Vizionări și oferte", ingatlanok: "Proprietăți", uzenetek: "Mesajele mele", ertesitesek: "Setări notificări", kereseseim: "Căutările mele", kedvencek: "Favoritele mele", igeny: "Publică o cerere", szamla: "Pachetul și facturile mele", stat: "Statistici", terkep: "Hartă" },
    en: { sugo: "Help", kapcsolat: "Contact us", belep: "Log in / sign up", profil: "Profile and password", irodak: "Agencies", munkaterulet: "Workspace", bejelent: "Report a listing", feladas: "Post a listing", hirdeteseim: "My listings", csomagok: "Packages and prices", eladjuk: "We sell it for you", ertek: "Valuation", megtekintesek: "Viewings and offers", ingatlanok: "Properties", uzenetek: "My messages", ertesitesek: "Notification settings", kereseseim: "My searches", kedvencek: "My favourites", igeny: "Post a wanted ad", szamla: "My package and invoices", stat: "Statistics", terkep: "Map" }
};

const TX = {
    hu: {
        szia: "Szia! Miben segíthetek? Kérdezhetsz az oldal használatáról, vagy írd le, milyen ingatlant keresel, például: 2 szobás lakás 80 ezerig.",
        koszi: "Szívesen! Ha még valami kell, csak írd le.",
        kivagy: "Az IngatlanPro segítője vagyok: egy automatikus program, nem ember, és nem is mesterséges intelligencia.\n\n- elmagyarázom, mi hogyan működik az oldalon, és odaviszlek\n- megkeresem a leírásodhoz illő hirdetéseket\n- megmondom, mennyibe kerülnek az ingatlanok a mi hirdetéseink alapján",
        ember: "A Kapcsolat oldalon megtalálod az elérhetőségünket. Ha egy hirdetésről kérdeznél, azt a hirdetőnek írd meg, a hirdetés oldalán.",
        jelszo: "**Elfelejtett jelszó**: a belépő ablakban nyomd meg az Elfelejtetted? linket, írd be az e-mail címed, és küldünk egy linket az új jelszóhoz. Ha nem jön meg, nézd meg a spam mappát is.\n\n**Jelszócsere**: belépve a Fiókom, Beállítások, Profil alatt.",
        torles: "Belépve a Fiókom, Beállítások, Profil oldal alján találod a fiók törlését. Vigyázz: a hirdetéseid, mentett kereséseid és üzeneteid is törlődnek, és ezt nem lehet visszavonni.",
        belepes: "Fent, a fiók ikonnal léphetsz be vagy regisztrálhatsz, e-mail címmel vagy Google-fiókkal. Böngészni fiók nélkül is lehet; a kedvencekhez, üzenethez, időpontfoglaláshoz, értékbecsléshez és hirdetésfeladáshoz kell belépni.",
        korkep: "**360°-os körbenézés**\n\nHirdetésfeladáskor a fényképeknél legfeljebb 4 körképet tölthetsz fel, és mindegyiket elnevezheted (például Nappali). 360 fokos kamera képe a legjobb, de a telefon panorámaképe is jó, ha legalább kétszer olyan széles, mint magas. Csak az itt, link nélkül feladott hirdetéseknél működik.",
        pdf: "A Statisztikák oldalon nyomd meg a **PDF** gombot: az éppen megnyitott nézetet menti el, a beállított szűréssel.",
        eladnam: "Két lehetőséged van:\n\n- **Magad hirdeted meg**: a Hirdetés feladása oldalon néhány perc alatt kész.\n- **Eladjuk helyetted**: mi intézzük a fotózást, a hirdetést és az érdeklődőket.\n\nHa nem tudod, mennyit kérj érte, az Értékbecslő segít.",
        kod: "Megnyithatod az IP-{n} kódú hirdetést.", gombKod: "IP-{n} megnyitása",
        talan: "Nem vagyok benne biztos, hogy jól értem. Talán ezek közül segít valamelyik:",
        nemTudom: "Erre sajnos nem tudok válaszolni. Próbáld meg más szavakkal, vagy írj nekünk, és segítünk.",
        gombKapcsolat: "Írj nekünk", gombSugo: "Súgó: {v}", gombMind: "Megnyitom a keresőben", gombIngatlanok: "Ingatlanok", gombIgeny: "Keresési igény feladása",
        gombStat: "Statisztikák", gombErtek: "Értékbecslő", gombBelep: "Belépés",
        talalat: "**{n} találat**:", talalat1: "**1 találat**:", legolcsobb: "A legolcsóbb **{v} €**.",
        nincsVaros: "{v}: itt most nincs hirdetésünk. Válassz másik várost az Ingatlanok oldalon.",
        nincs: "Ilyen most nincs: {mi} ({hely}).", deVan: "{mit} viszont **{n}** van:",
        nincsTipp: "Adj fel egy keresési igényt, és az eladók megtalálnak.",
        engedKerulet: "Az egész városban", engedAr: "{v} €-ig", engedNm: "Más alapterülettel", engedSzoba: "Más szobaszámmal", engedArMind: "Más áron",
        nincsAdat: "{v}: ehhez most nincs elég hirdetésünk.",
        piac: "**{hely}**, {mi}: átlagosan **{a} €/m²**, a medián {m} €/m². Egy tipikus ár {ar} €. ({n} hirdetés alapján)",
        legolcsobbReszek: "A legolcsóbb részek:", legdragabbReszek: "A legdrágább részek:", kertAr: "Ezek hirdetési árak, a tényleges vételár általában valamivel alacsonyabb.",
        becsMehet: "Az Értékbecslő megmondja, nagyjából mennyit ér egy ingatlan a hasonló hirdetések alapján. A város, a típus és az alapterület kell hozzá. Itt is megkérdezhetsz, például: mennyit ér egy 60 m²-es lakás Sepsiszentgyörgyön?",
        becsBelep: "A becsléshez be kell lépned (ingyenes). Utána itt is megmondom, vagy az Értékbecslőben részletesen is megnézheted.",
        becsNincs: "Ehhez most nincs elég hasonló hirdetésünk. Az Értékbecslőben több adattal is megpróbálhatod.",
        becs: "Nagyjából **{ar} €**, jellemzően {a} és {b} € között ({n} hasonló hirdetés alapján). Ez tájékoztató becslés, nem hivatalos értékbecslés. Az Értékbecslőben az állapotot és az emeletet is megadhatod.",
        tipus: { lakas: "lakás", haz: "ház", telek: "telek", kereskedelmi: "üzlethelyiség", iroda: "iroda" }, ugylet: { elado: "eladó", kiado: "kiadó" },
        szoba: "szoba", szoba1: "szoba", legfeljebb: "legfeljebb {v}", legalabb: "legalább {v}"
    },
    ro: {
        szia: "Bună! Cu ce te pot ajuta? Întreabă-mă cum funcționează site-ul sau scrie ce proprietate cauți, de exemplu: apartament cu 2 camere sub 80 de mii.",
        koszi: "Cu plăcere! Dacă mai ai nevoie de ceva, scrie-mi.",
        kivagy: "Sunt asistentul IngatlanPro: un program automat, nu un om și nici inteligență artificială.\n\n- îți explic cum funcționează site-ul și te duc unde trebuie\n- caut anunțurile care se potrivesc cu ce descrii\n- îți spun cât costă proprietățile, pe baza anunțurilor noastre",
        ember: "Pe pagina de contact găsești datele noastre. Dacă întrebarea este despre un anunț, scrie-i celui care l-a publicat, pe pagina anunțului.",
        jelszo: "**Ai uitat parola**: în fereastra de autentificare apasă linkul pentru parola uitată, scrie adresa de e-mail și îți trimitem un link pentru parola nouă. Dacă nu ajunge, verifică și folderul spam.\n\n**Schimbarea parolei**: după autentificare, în Contul meu, Setări, Profil.",
        torles: "După autentificare, în josul paginii Contul meu, Setări, Profil găsești ștergerea contului. Atenție: se șterg și anunțurile, căutările salvate și mesajele, iar asta nu se poate anula.",
        belepes: "Sus, cu pictograma contului, te poți autentifica sau îți poți face cont, cu e-mail sau Google. Poți răsfoi și fără cont; ai nevoie de el pentru favorite, mesaje, programări, evaluare și publicarea anunțurilor.",
        korkep: "**Vizualizare 360°**\n\nLa publicarea anunțului poți încărca la fotografii cel mult 4 imagini panoramice și le poți da un nume (de exemplu Living). Cea mai bună este imaginea unei camere 360, dar merge și panorama de pe telefon, dacă este de cel puțin două ori mai lată decât înaltă. Funcționează doar la anunțurile publicate direct aici, fără link.",
        pdf: "Pe pagina Statistici apasă butonul **PDF**: salvează pagina deschisă, cu filtrele alese.",
        eladnam: "Ai două variante:\n\n- **Publici singur anunțul**: durează câteva minute.\n- **Vindem noi pentru tine**: ne ocupăm de fotografii, anunț și cumpărători.\n\nDacă nu știi ce preț să ceri, te ajută pagina Evaluare.",
        kod: "Poți deschide anunțul cu codul IP-{n}.", gombKod: "Deschide IP-{n}",
        talan: "Nu sunt sigur că am înțeles bine. Poate te ajută una dintre acestea:",
        nemTudom: "Din păcate nu știu să răspund la asta. Încearcă cu alte cuvinte sau scrie-ne și te ajutăm.",
        gombKapcsolat: "Scrie-ne", gombSugo: "Ajutor: {v}", gombMind: "Deschide în căutare", gombIngatlanok: "Proprietăți", gombIgeny: "Publică o cerere",
        gombStat: "Statistici", gombErtek: "Evaluare", gombBelep: "Autentificare",
        talalat: "**{n} rezultate**:", talalat1: "**1 rezultat**:", legolcsobb: "Cel mai ieftin: **{v} €**.",
        nincsVaros: "{v}: aici nu avem anunțuri acum. Alege alt oraș pe pagina Proprietăți.",
        nincs: "Acum nu există: {mi} ({hely}).", deVan: "{mit} avem însă **{n}**:",
        nincsTipp: "Publică o cerere și te găsesc vânzătorii.",
        engedKerulet: "În tot orașul", engedAr: "Până la {v} €", engedNm: "Cu altă suprafață", engedSzoba: "Cu alt număr de camere", engedArMind: "La alt preț",
        nincsAdat: "{v}: nu avem destule anunțuri pentru asta acum.",
        piac: "**{hely}**, {mi}: în medie **{a} €/m²**, mediana {m} €/m². Un preț tipic este {ar} €. (din {n} anunțuri)",
        legolcsobbReszek: "Cele mai ieftine zone:", legdragabbReszek: "Cele mai scumpe zone:", kertAr: "Acestea sunt prețuri din anunțuri; prețul real de vânzare este de obicei puțin mai mic.",
        becsMehet: "Pagina Evaluare îți spune cât valorează aproximativ o proprietate, pe baza anunțurilor asemănătoare. Ai nevoie de oraș, tip și suprafață. Mă poți întreba și aici, de exemplu: cât valorează un apartament de 60 m² în Sfântu Gheorghe?",
        becsBelep: "Pentru evaluare trebuie să te autentifici (gratuit). Apoi îți spun și aici, sau vezi detaliile pe pagina Evaluare.",
        becsNincs: "Nu avem acum destule anunțuri asemănătoare. Pe pagina Evaluare poți încerca și cu mai multe date.",
        becs: "Aproximativ **{ar} €**, de obicei între {a} și {b} € (din {n} anunțuri asemănătoare). Este o estimare informativă, nu o evaluare oficială. Pe pagina Evaluare poți indica și starea și etajul.",
        tipus: { lakas: "apartament", haz: "casă", telek: "teren", kereskedelmi: "spațiu comercial", iroda: "birou" }, ugylet: { elado: "de vânzare", kiado: "de închiriat" },
        szoba: "camere", szoba1: "cameră", legfeljebb: "cel mult {v}", legalabb: "cel puțin {v}"
    },
    en: {
        szia: "Hi! How can I help? Ask me how the site works, or tell me what property you are looking for, for example: 2-room flat under 80k.",
        koszi: "You're welcome! Just write if you need anything else.",
        kivagy: "I am the IngatlanPro helper: an automatic program, not a person, and not artificial intelligence either.\n\n- I explain how things work here and take you there\n- I find listings that match your description\n- I tell you what properties cost, based on our listings",
        ember: "You can find our details on the contact page. If your question is about a listing, write to the advertiser on the listing's page.",
        jelszo: "**Forgotten password**: press the Forgot it? link in the login window, enter your e-mail address, and we send you a link to set a new one. If it does not arrive, check your spam folder too.\n\n**Changing it**: once logged in, under My account, Settings, Profile.",
        torles: "Once logged in, you can delete your account at the bottom of My account, Settings, Profile. Careful: your listings, saved searches and messages are deleted too, and this cannot be undone.",
        belepes: "Use the account icon at the top to log in or sign up, with an e-mail address or Google. You can browse without an account; you need one for favourites, messages, booking a viewing, valuation and posting a listing.",
        korkep: "**360° view**\n\nWhen posting a listing you can add up to 4 panoramas with the photos and name each one (for example Living room). A 360 camera image is best, but a phone panorama works too if it is at least twice as wide as it is tall. It only works for listings posted directly here, without a link.",
        pdf: "On the Statistics page press the **PDF** button: it saves the view you have open, with your filters.",
        eladnam: "You have two options:\n\n- **Post it yourself**: it takes a few minutes.\n- **We sell it for you**: we handle the photos, the listing and the buyers.\n\nIf you are not sure what to ask for it, the Valuation page helps.",
        kod: "You can open the listing with code IP-{n}.", gombKod: "Open IP-{n}",
        talan: "I am not sure I understood that. Maybe one of these helps:",
        nemTudom: "Sorry, I cannot answer that. Try other words, or write to us and we will help.",
        gombKapcsolat: "Contact us", gombSugo: "Help: {v}", gombMind: "Open in search", gombIngatlanok: "Properties", gombIgeny: "Post a wanted ad",
        gombStat: "Statistics", gombErtek: "Valuation", gombBelep: "Log in",
        talalat: "**{n} results**:", talalat1: "**1 result**:", legolcsobb: "The cheapest is **{v} €**.",
        nincsVaros: "{v}: we have no listings here right now. Choose another city on the Properties page.",
        nincs: "Nothing like this right now: {mi} ({hely}).", deVan: "{mit} there are **{n}**:",
        nincsTipp: "Post a wanted ad and sellers will find you.",
        engedKerulet: "In the whole city", engedAr: "Up to {v} €", engedNm: "With a different size", engedSzoba: "With a different number of rooms", engedArMind: "At a different price",
        nincsAdat: "{v}: we do not have enough listings for this right now.",
        piac: "**{hely}**, {mi}: **{a} €/m²** on average, median {m} €/m². A typical price is {ar} €. (from {n} listings)",
        legolcsobbReszek: "The cheapest areas:", legdragabbReszek: "The most expensive areas:", kertAr: "These are asking prices; the actual sale price is usually a little lower.",
        becsMehet: "The Valuation page tells you roughly what a property is worth, based on similar listings. It needs the city, the type and the size. You can also ask here, for example: what is a 60 m² flat worth in Sfântu Gheorghe?",
        becsBelep: "You need to log in for a valuation (it is free). After that I can tell you here, or see the details on the Valuation page.",
        becsNincs: "We do not have enough similar listings right now. You can try with more details on the Valuation page.",
        becs: "Roughly **{ar} €**, typically between {a} and {b} € (from {n} similar listings). This is an informative estimate, not an official valuation. On the Valuation page you can also set the condition and the floor.",
        tipus: { lakas: "flat", haz: "house", telek: "plot", kereskedelmi: "commercial space", iroda: "office" }, ugylet: { elado: "for sale", kiado: "for rent" },
        szoba: "rooms", szoba1: "room", legfeljebb: "up to {v}", legalabb: "at least {v}"
    }
};

// Szavak, amiket elgépelve is fel kell ismerni, de a Súgóban nem (vagy ritkán) szerepelnek
const SZINONIMAK = {
    hu: "hirdetes hirdetest hirdetesem feladni feladok feltoltes kedvenc kedvencek kedvenceim jelszo jelszavam elfelejtettem regisztracio regisztralni bejelentkezes belepes uzenet uzenetek ertesites ertesitesek statisztika statisztikak terkep csomag csomagok szamla idopont megtekintes ajanlat ertekbecslo ingatlan iroda ingatlaniroda torles torolni szerkeszteni modositani panorama korkep kapcsolat nyelv".split(" "),
    ro: "anunt anuntul public publicare favorite parola uitat cont autentificare inregistrare mesaje notificari statistici harta pachete factura vizionare oferta evaluare agentie sterge modifica panorama contact limba".split(" "),
    en: "listing post favourites favorites password forgot account register login message messages notifications statistics map package invoice viewing offer valuation agency delete edit panorama contact language".split(" ")
};

// Szavak, amelyek nem árulják el a témát
const STOP = new Set(("a az egy es vagy de ha hogy hogyan hol mi mit miert mikor milyen melyik ez ezt azt itt ott van vannak volt lesz lehet kell nem is meg csak mar mint en te nekem neked tudok tudom tudod szeretnek akarok csinal csinaljak ingatlanpro oldal oldalon oldalt " +
    "un o si sau de da nu la in pe cu din ce cum unde care cand cat este sunt pot vreau imi mi ma se sa le ai am fac face site site ului " +
    "the and or of to in on for is are was be can could would should how what where why when which who do does did my your you me it this that with from have has get want need site page").split(" "));

module.exports = { SZANDEKOK, GOMB, TX, SZINONIMAK, STOP };
