// ============================================================
//  A segítő: kérdés az épp megnyitott hirdetésről
//  („hány szobás?”, „van erkélye?”, „jó áron van?”, „van hasonló olcsóbban?”)
//
//  Csak azt mondja, ami a hirdetés oldalán is nyilvános. Átvett hirdetés leírását
//  nem mutatjuk, ezért ott az eredeti hirdetéshez irányít. Amit a hirdetés nem ír,
//  azt nem találja ki: a hirdetőt ajánlja.
//    megnyitott(oldal)      a „#listing/123” hirdetése, ha nyilvános; „/kulso” a végén: az
//                           átvett hirdetés rövid lapja látszik (leírás és térkép nélkül)
//    kerdezettek(szoveg)    mire kíváncsi (ar, szobak, emelet…)
//    valaszol(h, mit, ny)   a kész válasz (a témák „lap” mezője is ide mutat: megtekintés,
//                           ajánlat, kapcsolat az épp megnyitott hirdetésnél)
// ============================================================

const db = require("../../db/database");
const allapotok = require("../allapotok");
const { _belso: adatok } = require("../chatbot");
const { szavakra, tav } = require("./nyelv");
const K = require("./kereso");

const { tolt, szam } = K;

const TX = {
    hu: {
        ar: "Az ára **{v} €**{ho}{nm}.", nmAr: ", ez {v} €/m²", ho: " havonta", csokkent: "Két hónapon belül {v} €-ról ment le.", nincsAr: "Az ára nincs megadva.", ugylet: "Ez **{v}**.",
        nm: "**{v} m²**-es.", telekNm: "A telek **{v} m²**.", szobak: "**{v} szobás**.", emelet: "Emelet: **{v}**.", foldszint: "földszint",
        allapot: "Az állapota: **{v}**.", becsult: "Ezt a hirdetés szövegéből következtettük ki, érdemes rákérdezni.", evszam: "Építés éve: **{v}**.",
        hely: "**{v}**.", pontos: "A pontos helyét lejjebb, a térképen látod.", utca: "Lejjebb, a térképen az utcát jelöljük.", kozelito: "Lejjebb, a térképen csak a környéket jelöljük, a pontos címet a hirdetőtől tudod meg.", nincsHely: "A pontos helye nincs megadva, a hirdetőtől tudod meg.", helyOtt: "Ha a hirdető pontos címet is adott, az az eredeti hirdetésnél van.",
        aktiv: "Igen, a hirdetés még aktív.", lattuk: "Az eredeti oldalon utoljára ekkor láttuk: {v}", eladva: "Ez az ingatlan már elkelt.", nemAktiv: "Ez a hirdetés már nem elérhető.",
        mikor: "Itt {v} óta van fent.", iroda: "**{v}** ingatlaniroda hirdeti.", magan: "Magánszemély hirdeti, nem iroda.", atvett: "Más oldalról vettük át{v}, a hirdető neve és elérhetősége az eredeti hirdetésnél van. A **{b}** gomb visz oda.",
        irjNeki: "Itt, a hirdetés oldalán, a **{b}** gombbal írhatsz neki.", irodaTel: "Az elérhetőségét itt, a hirdetés oldalán, az iroda neve alatt találod.", telNem: "A telefonszámát nem mutatjuk.", nincsHirdeto: "Ennél a hirdetésnél nincs megadva, hogyan érhető el a hirdető.",
        leirasban: "A leírásában ez áll:", nemIrja: "Ezt nem írja a hirdetés ({v}). Kérdezd meg a hirdetőt.", nemLatjuk: "Ezt itt nem látjuk ({v}): a leírás az eredeti hirdetésnél van{h}. A **{b}** gomb visz oda.",
        kep: "{v} fénykép van róla.", pano: "360°-ban is körbenézheted, a képek alatt.", nincsKep: "Itt nincs hozzá fénykép.",
        atlag: "Ez {a} €/m², az átlag itt ({hely}) {b} €/m².", olcsobb: "Vagyis nagyjából **{p}%-kal olcsóbb** az átlagnál.", dragabb: "Vagyis nagyjából **{p}%-kal drágább** az átlagnál.", atlagos: "Vagyis **átlagos áron** van.",
        szamit: "Az állapot és az emelet is sokat számít; az Értékbecslő ezeket is nézi.", gyanus: "Ez feltűnően olcsó: nézd meg alaposan, és megtekintés előtt ne fizess semmit.", nincsAtlag: "Ehhez most nincs elég hasonló hirdetésünk.",
        gombErtek: "Értékbecslő", hasonloChip: "Van hasonló?", joAr: "Jó áron van?", itt: "A hirdetőnek itt, a hirdetés oldalán írhatsz, a **{b}** gombbal.",
        megtekintes: "Itt, a hirdetés oldalán, belépve. Ha vannak szabad időpontok, válassz egyet, majd **{f}**. Ha nincsenek, a **{m}** gombbal javasolj 1-3 időpontot. A válaszról értesítést kapsz.",
        megtekintesOtt: "Ezt a hirdetést más oldalról vettük át{v}, az időpontot az eredeti hirdetésnél kell egyeztetni. A **{b}** gomb visz oda.",
        ajanlat: "Itt, a hirdetés oldalán, az **{a}** gombbal. Akkor jelenik meg, ha a hirdető elfogadta a megtekintésedet, válaszolt az üzenetedre, vagy meghívott. Addig üzenetben is alkudhatsz.",
        ajanlatOtt: "Ezt a hirdetést más oldalról vettük át{v}, az árról az eredeti hirdetés feladójával kell egyeztetned. A **{b}** gomb visz oda.",
        nevek: { nm: "alapterület", telekNm: "telek mérete", szobak: "szobák száma", emelet: "emelet", allapot: "állapot", evszam: "építés éve" }
    },
    ro: {
        ar: "Prețul este **{v} €**{ho}{nm}.", nmAr: ", adică {v} €/m²", ho: " pe lună", csokkent: "În ultimele două luni a scăzut de la {v} €.", nincsAr: "Prețul nu este indicat.", ugylet: "Este **{v}**.",
        nm: "Are **{v} m²**.", telekNm: "Terenul are **{v} m²**.", szobak: "Are **{v} camere**.", emelet: "Etaj: **{v}**.", foldszint: "parter",
        allapot: "Starea: **{v}**.", becsult: "Am dedus-o din textul anunțului, merită să întrebi.", evszam: "Anul construcției: **{v}**.",
        hely: "**{v}**.", pontos: "Locul exact îl vezi mai jos, pe hartă.", utca: "Pe harta de mai jos marcăm strada.", kozelito: "Pe harta de mai jos marcăm doar zona; adresa exactă o afli de la vânzător.", nincsHely: "Locul exact nu este indicat, îl afli de la vânzător.", helyOtt: "Dacă vânzătorul a dat și adresa exactă, o găsești la anunțul original.",
        aktiv: "Da, anunțul este încă activ.", lattuk: "Pe site-ul original l-am văzut ultima dată pe {v}.", eladva: "Proprietatea a fost deja vândută.", nemAktiv: "Anunțul nu mai este disponibil.",
        mikor: "Este publicat aici din {v}.", iroda: "Este anunțul agenției **{v}**.", magan: "Îl publică o persoană fizică, nu o agenție.", atvett: "L-am preluat de pe alt site{v}; numele și contactul vânzătorului sunt la anunțul original. Te duce acolo butonul **{b}**.",
        irjNeki: "Îi poți scrie aici, pe pagina anunțului, cu butonul **{b}**.", irodaTel: "Datele de contact le găsești aici, pe pagina anunțului, sub numele agenției.", telNem: "Numărul de telefon nu îl afișăm.", nincsHirdeto: "La acest anunț nu este indicat cum poate fi contactat vânzătorul.",
        leirasban: "În descriere scrie:", nemIrja: "Anunțul nu spune asta ({v}). Întreabă vânzătorul.", nemLatjuk: "Aici nu vedem asta ({v}): descrierea este la anunțul original{h}. Te duce acolo butonul **{b}**.",
        kep: "Are {v} fotografii.", pano: "O poți vedea și la 360°, sub poze.", nincsKep: "Nu are fotografii aici.",
        atlag: "Are {a} €/m², media aici ({hely}) este {b} €/m².", olcsobb: "Adică este cu aproximativ **{p}% mai ieftin** decât media.", dragabb: "Adică este cu aproximativ **{p}% mai scump** decât media.", atlagos: "Adică are un **preț mediu**.",
        szamit: "Contează mult și starea și etajul; pagina Evaluare ține cont și de ele.", gyanus: "Este neobișnuit de ieftin: verifică-l atent și nu plăti nimic înainte de vizionare.", nincsAtlag: "Nu avem acum destule anunțuri asemănătoare.",
        gombErtek: "Evaluare", hasonloChip: "Există ceva asemănător?", joAr: "Este un preț bun?", itt: "Vânzătorului îi poți scrie aici, pe pagina anunțului, cu butonul **{b}**.",
        megtekintes: "Aici, pe pagina anunțului, după autentificare. Dacă sunt ore libere, alege una, apoi **{f}**. Dacă nu, cu **{m}** propune 1-3 intervale. Primești o notificare despre răspuns.",
        megtekintesOtt: "Anunțul este preluat de pe alt site{v}, programarea se face la anunțul original. Te duce acolo butonul **{b}**.",
        ajanlat: "Aici, pe pagina anunțului, cu butonul **{a}**. Apare după ce vânzătorul ți-a acceptat vizionarea, ți-a răspuns la mesaj sau te-a invitat. Până atunci poți negocia și prin mesaje.",
        ajanlatOtt: "Anunțul este preluat de pe alt site{v}, prețul îl negociezi cu cel care a publicat anunțul original. Te duce acolo butonul **{b}**.",
        nevek: { nm: "suprafața", telekNm: "suprafața terenului", szobak: "numărul de camere", emelet: "etajul", allapot: "starea", evszam: "anul construcției" }
    },
    en: {
        ar: "The price is **{v} €**{ho}{nm}.", nmAr: ", that is {v} €/m²", ho: " a month", csokkent: "It came down from {v} € in the last two months.", nincsAr: "The price is not given.", ugylet: "It is **{v}**.",
        nm: "It is **{v} m²**.", telekNm: "The plot is **{v} m²**.", szobak: "It has **{v} rooms**.", emelet: "Floor: **{v}**.", foldszint: "ground floor",
        allapot: "Condition: **{v}**.", becsult: "We worked this out from the listing text, so it is worth asking.", evszam: "Year built: **{v}**.",
        hely: "**{v}**.", pontos: "You can see the exact place on the map below.", utca: "The map below marks the street.", kozelito: "The map below only marks the area; ask the seller for the exact address.", nincsHely: "The exact place is not given; ask the seller.", helyOtt: "If the seller gave an exact address, it is on the original listing.",
        aktiv: "Yes, the listing is still active.", lattuk: "We last saw it on the original site on {v}.", eladva: "This property has already been sold.", nemAktiv: "This listing is no longer available.",
        mikor: "It has been here since {v}.", iroda: "It is listed by the agency **{v}**.", magan: "It is listed by a private person, not an agency.", atvett: "We took it over from another site{v}; the seller's name and contact details are on the original listing. The **{b}** button takes you there.",
        irjNeki: "You can write to them here on the listing's page with the **{b}** button.", irodaTel: "You find their contact details here on the listing's page, under the agency's name.", telNem: "We do not show their phone number.", nincsHirdeto: "This listing does not say how to reach the seller.",
        leirasban: "The description says:", nemIrja: "The listing does not say ({v}). Ask the seller.", nemLatjuk: "We cannot see this here ({v}): the description is on the original listing{h}. The **{b}** button takes you there.",
        kep: "It has {v} photos.", pano: "You can also look around in 360°, below the photos.", nincsKep: "It has no photos here.",
        atlag: "This is {a} €/m², the average here ({hely}) is {b} €/m².", olcsobb: "So it is about **{p}% cheaper** than average.", dragabb: "So it is about **{p}% dearer** than average.", atlagos: "So the price is **about average**.",
        szamit: "Condition and floor matter a lot too; the Valuation page takes them into account.", gyanus: "This is unusually cheap: check it carefully and pay nothing before a viewing.", nincsAtlag: "We do not have enough similar listings for this right now.",
        gombErtek: "Valuation", hasonloChip: "Anything similar?", joAr: "Is it a good price?", itt: "You can write to the seller here on the listing's page with the **{b}** button.",
        megtekintes: "Here on the listing's page, once signed in. If there are free times, pick one, then **{f}**. If not, press **{m}** and suggest 1-3 times. You are notified of the answer.",
        megtekintesOtt: "This listing was taken over from another site{v}, so arrange the viewing on the original listing. The **{b}** button takes you there.",
        ajanlat: "Here on the listing's page with the **{a}** button. It appears once the seller accepted your viewing, replied to your message or invited you. Until then you can negotiate in messages.",
        ajanlatOtt: "This listing was taken over from another site{v}, so negotiate with the advertiser of the original listing. The **{b}** button takes you there.",
        nevek: { nm: "floor area", telekNm: "plot size", szobak: "number of rooms", emelet: "floor", allapot: "condition", evszam: "year built" }
    }
};

// ---------- mire kíváncsi ----------
//  Szókezdetek; ha több szó van együtt, mindnek szerepelnie kell a mondatban.
//  A végén „=”: a teljes szó. Az elgépelést a legalább 6 betűs szavaknál elnézi.

const KERDES = {
    draga: {
        hu: "drag|olcso|megeri|jo ar|jo aron|realis|tularaz|jo vetel|korrekt|sokall|mennyit er=|tul sok",
        ro: "scump|ieftin|merita|pret bun|pret corect|pret ok|cat valoreaza|supraevaluat",
        en: "expensive|cheap|worth|good price|fair price|good deal|overpriced|bargain"
    },
    ar: {
        hu: "mennyibe kerul|mennyi ar|mennyi az=|mi ara=|negyzetmeterar|m2 ar|nm ar|mennyit kern|mennyit ker=|mennyit keri|mennyiert|hany euro|ara=|vetelar|berleti dij|havi dij|mennyi berlet",
        ro: "cat cost|ce pret|pret|cat cer|chiri",
        en: "how much|price|cost|rent="
    },
    ugylet: { hu: "elado kiado", ro: "vanz inchiri", en: "sale rent" },
    telekNm: { hu: "mekkora telek|telek|hany ar=", ro: "teren", en: "plot|land=" },
    szobak: { hu: "szoba|szobas", ro: "camer|dormito", en: "room|bedroom" },
    emelet: { hu: "emelet|foldszint|hanyadik", ro: "etaj|parter", en: "floor|storey" },
    allapot: { hu: "allapot|felujit|ujit|ujepit|uj epit", ro: "stare=|starea|renov", en: "condition|renovat|refurb" },
    evszam: { hu: "epult|epitett|epitesi|hany eves|milyen regi=", ro: "constru|ce an=|anul=|cat vech", en: "built|how old|year" },
    elerheto: {
        hu: "meg elado|megvan meg|meg megvan|elkelt|aktualis|elerheto|elad mar|eladtak|meg szabad|kiadtak|meg kiado|foglalt=|ervenyes|meg el=",
        ro: "disponibil|valabil|vandut|mai este|mai e=", en: "available|sold|still"
    },
    mikor: { hu: "mikor rak|mikor tett|mikor kerul|mikor adt|mikori=|mikor tolt|miota|mennyi ideje|mennyire friss|milyen regi hirdet", ro: "cand pus|cand post|cand public|de cand|de cat timp", en: "when posted|when listed|how long|when added" },
    kapcsolat: { hu: "irok neki|irjak neki|irhatok neki|irni neki|beszelhetek vele|beszelni vele|uzenni neki|uzenek neki", ro: "scriu vanz|ii scriu|contactez|vorbesc cu el", en: "write to them|contact them|message them|reach them|contact seller" },
    elerhetoseg: { hu: "telefonszam|elerhetoseg|telefon|felhiv|hivhat", ro: "telefon|numar|contact", en: "phone|contact|call=" },
    ki: { hu: "ki= hirdet|ki= ad|ki= arul|ki= elado|kie=|maganszemely|tulajdonos|tulaj|kinel|iroda hirdet", ro: "cine|proprietar|al cui|agentie|persoana fizica", en: "who|owner|agency|agent" },
    kep: { hu: "kep|kepek|foto|korbenez|korbejar|360", ro: "poze|poza|foto|360", en: "photo|picture|360" },
    hely: {
        hu: "hol van|hol talal|merre|melyik utca|melyik negyed|melyik kerul|melyik resz|melyik varosresz|pontos cim|cime=|milyen utca|utcaban|messze|kozponttol|jo hely|milyen kornyek",
        ro: "unde|strada|ce cartier|adres|ce zona|departe|centru", en: "far from|centre|center|where|street|address|neighbo|which area|location"
    },
    nm: { hu: "negyzetmeter|alapterulet|hany nm=|hany m2=|mekkora|milyen nagy|hany negyzet", ro: "metri|suprafat|mp=|cat de mare", en: "square|sqm|how big|how large|size" }
};

// Amit csak a leírás mondhat meg:
//   [a dolog neve hu, ro, en], a szövegben így keressük (bármelyik nyelven; a szavak elejét),
//   a kérdés szavai nyelvenként
const JELLEMZO = [
    [["erkély", "balcon", "balcony"], "erkely|balkon|balcon|loggia", { hu: "erkely|balkon|loggia", ro: "balcon|loggia", en: "balcon|loggia" }],
    [["terasz", "terasă", "terrace"], "terasz|teras|terrace", { hu: "terasz", ro: "teras", en: "terrace|patio" }],
    [["garázs, parkoló", "garaj, parcare", "garage, parking"], "garaz|garaj|garage|parkol|parcar|parking|beallo", { hu: "garaz|parkol|kocsi|auto=|autot|autoval|beallo", ro: "garaj|parcar|parchez|masina", en: "garage|park|car=" }],
    [["lift", "lift", "lift"], "lift|ascensor|elevator", { hu: "lift|felvono", ro: "lift|ascensor", en: "lift|elevator" }],
    [["pince, tároló", "pivniță, boxă", "cellar, storage"], "pince|pivnit|boxa\\b|tarolo|cellar|storage|padlas|pod\\b", { hu: "pince|tarolo|kamra|padlas", ro: "pivnit|boxa|pod=|debara", en: "cellar|storage|attic|basement" }],
    [["bútor", "mobilă", "furniture"], "butor|mobilat|mobila\\b|mobilier|furnish|furniture", { hu: "butor", ro: "mobil", en: "furnish|furniture" }],
    [["fűtés", "încălzire", "heating"], "fut[eo]s|futott|incalz|centrala (termica|proprie|pe gaz)|termoficare|kazan|heating|boiler|kalyha|cserepkalyha|soba\\b", { hu: "fute|futik|futott|kazan|kalyha|gazkazan|cserepkalyha", ro: "incalz|centrala|soba=", en: "heat|boiler" }],
    [["rezsi, közös költség", "întreținere", "running costs"], "rezsi|kozos kolts|intretinere|cheltuieli|utilit|running cost|bills", { hu: "rezsi|kozos kolts|havi kolts|fenntart", ro: "intretiner|cheltuieli|facturi", en: "bills|running cost|maintenance|utilities" }],
    [["klíma", "aer condiționat", "air conditioning"], "klima|legkond|aer cond|air cond", { hu: "klima|legkond", ro: "aer cond|clima", en: "air cond|aircon|cooling" }],
    [["kert, udvar", "grădină, curte", "garden, yard"], "kert|udvar|gradin|curte|garden|yard", { hu: "kert|udvar", ro: "gradin|curte", en: "garden|yard" }],
    [["kisállat", "animale", "pets"], "allat|haziallat|kisallat|kutya|macska|animal|pets?\\b", { hu: "kisallat|haziallat|allat=|allatot|kutya|macska|cica", ro: "animal|caine|pisic", en: "pet=|pets|dog=|dogs|cat=|cats" }],
    [["internet", "internet", "internet"], "internet|wifi", { hu: "internet|wifi|net=", ro: "internet|wifi", en: "internet|wifi|broadband" }],
    [["konyha", "bucătărie", "kitchen"], "konyh|bucatar|kitchen", { hu: "konyh", ro: "bucatar", en: "kitchen" }],
    [["fürdő", "baie", "bathroom"], "furdo|baie\\b|bai\\b|bathroom|zuhany|dus\\b", { hu: "furdo|zuhany", ro: "baie|bai=|dus=", en: "bath|shower" }],
    [["gáz, víz, csatorna, villany", "gaz, apă, canalizare, curent", "gas, water, sewer, power"], "gaz\\b|gazzal|viz\\b|vezetekes|csatorna|villany|apa\\b|canaliz|curent|sewer|gas\\b|water", { hu: "gaz=|gazzal|viz=|vize=|csatorna|villany|aram=|kozmu", ro: "gaz=|gaze=|apa=|canaliz|curent=|utilitat", en: "gas=|water|sewer|electric" }],
    [["szigetelés, nyílászárók", "izolație, termopan", "insulation, windows"], "szigetel|izolat|termopan|nyilaszar|ablak|insulat", { hu: "szigetel|termopan|nyilaszar|ablak", ro: "izol|termopan|geam", en: "insulat|window|glazing" }],
    [["medence", "piscină", "pool"], "medence|piscin|pool\\b", { hu: "medence", ro: "piscin", en: "pool" }],
    [["telekkönyv, teher", "carte funciară, sarcini", "land registry"], "telekkonyv|teher|carte funciara|cadastr|sarcin|intabul|land regist", { hu: "telekkonyv|teher|tehermen|jelzalog", ro: "funciar|sarcin|intabul|cadastr", en: "registry|mortgage|encumbr" }],
    [["építőanyag", "material de construcție", "building material"], "tegla|panel|beton|bca\\b|szerkezet|caramid|brick|concrete", { hu: "tegla|panel|beton|szerkezet|mibol epul", ro: "caramid|beton|bca=|din ce e", en: "brick|concrete|built of" }],
    [["beköltözés", "mutare", "moving in"], "koltoz|bekoltoz|azonnal|liber\\b|move in", { hu: "koltoz|bekoltoz", ro: "muta=|mutare|mutat|ma mut", en: "move in|moving in" }],
    [["tájolás, kilátás", "orientare, vedere", "view, orientation"], "tajol|kilatas|napos|deli fekv|orientar|vedere|insorit|view\\b|sunny", { hu: "tajol|kilatas|napos|napfeny", ro: "orientar|vedere|insorit", en: "view|sunny|facing" }]
];

const KOLTOZES = JELLEMZO.findIndex(x => x[0][0] === "beköltözés");

const HASONLO = { hu: "hasonl|ilyen meg|meg ilyen|masik ilyen|helyette", ro: "asemanat|similar|la fel|altceva", en: "similar|like this|alternative" };

const egyezik = (w, k) => {
    if (k.endsWith("=")) return w === k.slice(0, -1);
    if (w.startsWith(k)) return true;
    return k.length >= 6 && w.length >= k.length && w[0] === k[0] && tav(w.slice(0, k.length), k) <= 1;
};
const illik = (sz, minta) => minta.split("|").some(m => m.split(" ").every(k => sz.some(w => egyezik(w, k))));

// ["ar", "szobak", …], { jell: [a JELLEMZO sorszámai], hasonlo }
function kerdezettek(szoveg, ny) {
    const sz = szavakra(szoveg);
    const mit = Object.keys(KERDES).filter(k => illik(sz, KERDES[k][ny]));
    const jell = JELLEMZO.map((x, i) => (illik(sz, x[2][ny]) ? i : -1)).filter(i => i >= 0);
    const ki = k => { const i = mit.indexOf(k); if (i >= 0) mit.splice(i, 1); };
    // „mekkora a rezsi / a telek”: nem a lakás mérete a kérdés; „jó áron van?”: nem maga az ár
    if (jell.length || mit.includes("telekNm")) { if (!sz.some(w => /^(negyzetm|alapter|metri|suprafat|sqm|square)/.test(w))) ki("nm"); ki("ar"); }
    if (mit.includes("draga")) ki("ar");
    if (sz.includes("mibol")) ki("evszam");
    if (sz.some(w => /^negyzetmeterar/.test(w))) ki("nm");
    if (sz.length === 1 && /^(mennyi|cat|price)$/.test(sz[0]) && !mit.length) mit.push("ar");
    if (mit.includes("mikor")) { ki("evszam"); ki("elerheto"); }
    if (mit.includes("elerhetoseg")) { ki("ki"); ki("kapcsolat"); }
    // „air conditioning”: nem az állapota
    if (sz.some(w => /^(air|aircon)/.test(w))) ki("allapot");
    return { mit, jell, hasonlo: illik(sz, HASONLO[ny]) };
}

// ---------- a megnyitott hirdetés ----------

async function megnyitott(oldal) {
    const m = String(oldal || "").match(/^#?listing\/(\d{1,9})(\/kulso)?$/);
    if (!m) return null;
    const r = await db.query(`
        SELECT i.id, i.ar, i.nm, i.szobak, i.emelet, i.allapot, i.allapot_forras, i.evszam, i.telek_nm, i.eladva, i.statusz, i.varos, i.kerulet, i.telepules,
               COALESCE(i.tipus, 'lakas') AS tipus, COALESCE(i.ugylet, 'elado') AS ugylet, i.hely_pontossag, i.x, i.created_at, i.utoljara_lattuk, i.owner_id,
               (i.iroda_id IS NULL AND i.megbizas_id IS NULL AND EXISTS (SELECT 1 FROM users u WHERE u.id = i.owner_id AND COALESCE(u.szerep, 'user') = 'user')) AS magan,
               i.link, i.forras_nev, i.kozvetito, i.forras_tipus = 'import' AS atvett,
               CASE WHEN i.forras_tipus = 'import' THEN NULL ELSE i.leiras END AS leiras,
               (SELECT ir.nev FROM irodak ir WHERE ir.id = i.iroda_id AND ir.statusz = 'jovahagyva') AS iroda_nev,
               (SELECT k.nev_ro FROM keruletek k WHERE k.varos = i.varos AND k.nev = i.kerulet LIMIT 1) AS kerulet_ro,
               (SELECT COUNT(*) FROM ingatlan_kepek k WHERE k.ingatlan_id = i.id)::int + COALESCE(jsonb_array_length(CASE WHEN jsonb_typeof(i.kulso_kepek) = 'array' THEN i.kulso_kepek END), 0) AS kepek,
               (SELECT COUNT(*) FROM ingatlan_panorama p WHERE p.ingatlan_id = i.id)::int AS panok,
               (SELECT p.ar FROM ar_elozmenyek p WHERE p.ingatlan_id = i.id AND p.datum > NOW() - INTERVAL '60 days' ORDER BY p.datum, p.id LIMIT 1) AS ar_regi
        FROM ingatlanok i WHERE i.id = $1 AND NOT COALESCE(i.teszt, false) AND i.statusz IN ('aktiv', 'nem_elerheto', 'archiv')`, [m[1]]).catch(() => ({ rows: [] }));
    return r.rows[0] ? { ...r.rows[0], kulso: !!m[2] } : null;
}

const NAP = { hu: "hu-HU", ro: "ro-RO", en: "en-GB" };
const kerek = v => { const n = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.ceil(v / n) * n; };
const datum = (d, ny) => new Date(d).toLocaleDateString(NAP[ny], { year: "numeric", month: "long", day: "numeric", timeZone: "Europe/Bucharest" });

// Az eredeti oldal neve: „imobiliare.ro”
function forras(h) {
    try { return new URL(h.link).hostname.replace(/^(www|m)\./, ""); } catch (e) { return h.forras_nev || ""; }
}

// A leírásnak az a mondata, amelyikben a szó szerepel
function idezet(leiras, re) {
    const mondat = String(leiras || "").replace(/\s+/g, " ").split(/(?<=[.!?;])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰĂÂÎȘȚŞŢ])|\s+[-•]\s+/).find(s => re.test(szavakra(s).join(" ")));
    if (!mondat) return null;
    const s = mondat.trim();
    if (s.length <= 160) return s;
    const szavak = s.split(" "), n = Math.max(0, szavak.findIndex(w => re.test(szavakra(w).join(" "))));
    const tol = Math.max(0, n - 9);
    return (tol ? "… " : "") + szavak.slice(tol, n + 10).join(" ") + (n + 10 < szavak.length ? " …" : "");
}

async function arSzint(h, ny, x) {
    if (!h.ar || !h.nm) return h.ar ? x.nincsAtlag : x.nincsAr;
    const p = await adatok.piaciAdatok({ varos: h.varos, tipus: h.tipus, ugylet: h.ugylet });
    if (p.hiba || !(p.hirdetesek >= 5)) return x.nincsAtlag;
    const resz = (p.varosreszek || []).find(k => k.kerulet === h.kerulet && k.db >= 5);
    const atlag = resz ? resz.atlag : p.atlag_eur_nm, sajat = h.ar / h.nm, e = Math.round((sajat / atlag - 1) * 100);
    const hely = resz ? (ny === "ro" && h.kerulet_ro) || h.kerulet : await K.varosCim(h.varos, ny);
    return [
        tolt(x.atlag, { a: szam(Math.round(sajat), ny), b: szam(atlag, ny), hely }),
        Math.abs(e) < 4 ? x.atlagos : tolt(e < 0 ? x.olcsobb : x.dragabb, { p: Math.abs(e) }),
        e <= -40 ? x.gyanus : x.szamit
    ].join(" ");
}

async function valaszol(h, q, ny, felirat) {

    const x = TX[ny], sorok = [], gombok = [];
    const b = { uzenet: felirat("lpContactBtn", ny), forras: h.kulso ? felirat("extOpen", ny).replace(/\s*\(.*$/, "") : felirat("srcOpen", ny) };
    const f = forras(h), honnan = f ? ` (${f})` : "", ott = h.atvett, senki = !ott && !h.owner_id && !h.iroda_nev;
    // akit el lehet érni: az iroda, más oldalon a hirdető, vagy itt az, aki feltöltötte
    const hirdeto = sajat => (h.iroda_nev ? `${tolt(x.iroda, { v: h.iroda_nev })} ${x.irodaTel}` : ott ? tolt(x.atvett, { v: honnan, b: b.forras }) : senki ? x.nincsHirdeto : `${sajat} ${tolt(x.irjNeki, { b: b.uzenet })}`.trim());

    // ---- „van hasonló, olcsóbban?” ----
    if (q.hasonlo) {
        const szuro = { tipus: h.tipus, ugylet: h.ugylet };
        if (h.nm) { szuro.min_nm = Math.floor(h.nm * 0.8 / 5) * 5; szuro.max_nm = Math.ceil(h.nm * 1.25 / 5) * 5; }
        if (h.ar) szuro.max_ar = q.mit.includes("draga") ? Math.round(h.ar) - 1 : kerek(h.ar * 1.1);
        const v = await K.keresValasz(szuro, h.varos, [], ny, { kihagy: h.id });
        return { tema: "*kereses", ...v };
    }

    const egy = {
        ar: () => {
            if (!h.ar) return x.nincsAr;
            const csokk = h.ar_regi && h.ar_regi > h.ar ? " " + tolt(x.csokkent, { v: szam(Math.round(h.ar_regi), ny) }) : "";
            return tolt(x.ar, { v: szam(Math.round(h.ar), ny), ho: h.ugylet === "kiado" ? x.ho : "", nm: h.nm ? tolt(x.nmAr, { v: szam(h.ugylet === "kiado" ? Math.round(h.ar / h.nm * 10) / 10 : Math.round(h.ar / h.nm), ny) }) : "" }) + csokk;
        },
        draga: async () => { if (h.ugylet !== "kiado") gombok.push({ cim: x.gombErtek, hova: "valuation" }); return arSzint(h, ny, x); },
        ugylet: () => tolt(x.ugylet, { v: K.TX[ny].ugylet[h.ugylet] || h.ugylet }),
        nm: () => h.nm && tolt(x.nm, { v: szam(h.nm, ny) }),
        telekNm: () => (h.telek_nm || (h.tipus === "telek" && h.nm)) && tolt(x.telekNm, { v: szam(h.telek_nm || h.nm, ny) }),
        szobak: () => h.szobak && tolt(x.szobak, { v: h.szobak }),
        emelet: () => h.emelet && tolt(x.emelet, { v: /^(0|parter|foldszint|földszint)/i.test(h.emelet) ? x.foldszint : h.emelet }),
        allapot: () => h.allapot && [tolt(x.allapot, { v: allapotok.cimke(h.allapot, ny) }), /\*/.test(h.allapot) || ["szoveg", "ev"].includes(h.allapot_forras) ? x.becsult : ""].filter(Boolean).join(" "),
        evszam: () => h.evszam && tolt(x.evszam, { v: h.evszam }),
        hely: async () => {
            const hol = [ny === "ro" ? h.kerulet_ro || h.kerulet : h.kerulet, h.telepules, await K.varosCim(h.varos, ny)].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
            return `${tolt(x.hely, { v: hol })} ${h.kulso ? x.helyOtt : !h.x ? x.nincsHely : h.hely_pontossag === "kozelito" ? x.kozelito : h.hely_pontossag === "utca" ? x.utca : x.pontos}`;
        },
        elerheto: () => (h.eladva ? x.eladva : h.statusz !== "aktiv" ? x.nemAktiv : x.aktiv + (h.atvett && h.utoljara_lattuk ? " " + tolt(x.lattuk, { v: datum(h.utoljara_lattuk, ny) }) : "")),
        mikor: () => tolt(x.mikor, { v: datum(h.created_at, ny) }),
        ki: () => hirdeto(h.magan ? x.magan : ""),
        elerhetoseg: () => hirdeto(x.telNem),
        kapcsolat: () => (h.iroda_nev || ott || senki ? hirdeto("") : tolt(x.itt, { b: b.uzenet })),
        megtekintes: () => (senki ? x.nincsHirdeto : ott ? tolt(x.megtekintesOtt, { v: honnan, b: b.forras }) : tolt(x.megtekintes, { f: felirat("isBook", ny), m: felirat("mkRequest", ny) })),
        ajanlat: () => (senki ? x.nincsHirdeto : ott ? tolt(x.ajanlatOtt, { v: honnan, b: b.forras }) : tolt(x.ajanlat, { a: felirat("ofMake", ny) })),
        kep: () => [h.kepek ? tolt(x.kep, { v: h.kepek }) : x.nincsKep, h.panok ? x.pano : ""].filter(Boolean).join(" ")
    };

    const hianyzik = [];
    for (const k of q.mit.slice(0, 4)) {
        const s = await egy[k]();
        if (s) sorok.push(s); else hianyzik.push(x.nevek[k] || k);
    }
    for (const n of q.jell.slice(0, 2)) {
        const [nev, minta] = JELLEMZO[n], i = idezet(h.leiras, new RegExp("(^| )(" + minta + ")"));
        if (i) sorok.push(`${x.leirasban} „${i}”`); else hianyzik.push(nev[["hu", "ro", "en"].indexOf(ny)]);
    }
    if (hianyzik.length) sorok.push(tolt(h.atvett ? x.nemLatjuk : x.nemIrja, { v: hianyzik.join(", "), h: honnan, b: b.forras }));

    // egy-egy adat egy mondat: egymás után, a hosszabbak külön bekezdésben
    const rovid = sorok.filter(s => s.length < 60), hosszu = sorok.filter(s => s.length >= 60);
    return { tema: "*hirdetes", valasz: [rovid.join(" "), ...hosszu].filter(Boolean).join("\n\n"), gombok };

}

// Az adatlapon felkínált kérdések (a hirdetésről szólnak, ezért nincs témájuk)
const nyito = ny => [TX[ny].joAr, TX[ny].hasonloChip].map(cim => ({ cim }));

// A felület feliratai, amelyeket a válaszok használnak (temak.js tölti be)
const FELIRATOK = ["lpContactBtn", "srcOpen", "extOpen", "isBook", "mkRequest", "ofMake"];

module.exports = { megnyitott, kerdezettek, valaszol, nyito, FELIRATOK, KOLTOZES };
