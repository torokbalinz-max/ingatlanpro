// ============================================================
//  A segítő témái: statisztika, értékbecslő, Eladjuk helyetted
// ============================================================

module.exports = [

    {
        id: "statisztika",
        cim: ["Piaci statisztikák", "Statistici de piață", "Market statistics"],
        minta: "STATISZTIKA | STATISZTIKA MI_AZ | STATISZTIKA HOGYAN | STATISZTIKA HOL | STATISZTIKA KERULET | STATISZTIKA OSSZEHASONLIT | OSSZEHASONLIT KERULET | STATISZTIKA INGATLAN | STATISZTIKA HANY | OSSZEHASONLIT VAROS",
        pelda: {
            hu: "hol latom a piaci adatokat | mit mutatnak a grafikonok | atlagarak keruletenkent | melyik negyed dragabb",
            ro: "unde vad datele de piata | ce arata graficele | preturi medii pe cartiere",
            en: "where do i see market data | what do the charts show | average prices by district"
        },
        v: [
            "A **{navStats}** oldalon három nézet van:\n\n- **{statsCurrent}**: mennyibe kerülnek most az ingatlanok, kerületenként, szobaszám és állapot szerint\n- **{statsHistory}**: a havonta kétszer elmentett korábbi állapotok\n- **{statsTrend2}**: hogyan változtak az árak\n\nVáros, típus és eladó vagy kiadó szerint is szűrhetsz.",
            "Pe pagina **{navStats}** sunt trei secțiuni:\n\n- **{statsCurrent}**: cât costă acum proprietățile, pe cartiere, camere și stare\n- **{statsHistory}**: situațiile anterioare, salvate de două ori pe lună\n- **{statsTrend2}**: cum s-au schimbat prețurile\n\nPoți filtra după oraș, tip și vânzare sau închiriere.",
            "The **{navStats}** page has three views:\n\n- **{statsCurrent}**: what properties cost now, by district, rooms and condition\n- **{statsHistory}**: earlier snapshots, saved twice a month\n- **{statsTrend2}**: how prices have changed\n\nYou can filter by city, type, and sale or rent."
        ],
        sajat: "statZarolt",
        gomb: [["{navStats}", "market"]],
        rokon: ["artrend", "median", "pdf"]
    },

    {
        id: "artrend",
        cim: ["Merre mennek az árak?", "Cum evoluează prețurile?", "Where are prices going?"],
        minta: "ARTREND | ARTREND INGATLAN | ARTREND AR | ARTREND STATISZTIKA | ARTREND HOL | ARTREND AR INGATLAN | ARTREND KERULET | AR ELOZMENY",
        pelda: {
            hu: "dragulnak vagy olcsobbodnak a lakasok | emelkednek az arak | hogyan valtoztak az arak tavaly ota",
            ro: "cresc sau scad preturile | cum s au schimbat preturile fata de anul trecut",
            en: "are prices going up or down | how have prices changed since last year"
        },
        v: [
            "A **{navStats}** oldal **{statsTrend2}** nézete mutatja meg: válaszd ki a várost, a típust és az időszakot. Lejjebb két időszakot is összevethetsz, és azt is látod, ugyanazoknak a hirdetéseknek mennyit változott az ára.",
            "Îți arată pagina **{navStats}**, secțiunea **{statsTrend2}**: alege orașul, tipul și perioada. Mai jos poți compara două perioade și vezi și cât s-a schimbat prețul acelorași anunțuri.",
            "See the **{statsTrend2}** view of the **{navStats}** page: choose the city, type and period. Further down you can compare two periods and see how the prices of the same listings changed."
        ],
        gomb: [["{navStats}", "market"]],
        rokon: ["elozmenyek", "statisztika", "median"]
    },

    {
        id: "elozmenyek",
        cim: ["Korábbi piaci adatok", "Date de piață anterioare", "Earlier market data"],
        minta: "ELOZMENY STATISZTIKA | ELOZMENY | ELOZMENY STATISZTIKA HOL | MENT STATISZTIKA | ELOZMENY OSSZEHASONLIT | MIKOR STATISZTIKA | MIKOR MENT STATISZTIKA | FRISS STATISZTIKA",
        pelda: { hu: "regi statisztikak megnezese | mikor mentitek el a piaci adatokat | ket honap osszehasonlitasa", ro: "statistici mai vechi | cand se salveaza datele | compar doua luni", en: "see older statistics | when do you save market data | compare two months" },
        v: [
            "A **{navStats}** oldal **{statsHistory}** nézetében. A piac állapotát minden hónap 1-jén és 16-án elmentjük. Kattints a görbe egy pontjára, és megnyílik az a nap; két mentést össze is hasonlíthatsz.",
            "Pe pagina **{navStats}**, la **{statsHistory}**. Salvăm situația pieței în fiecare lună pe 1 și pe 16. Apasă pe un punct al graficului și se deschide ziua respectivă; poți compara și două salvări.",
            "In the **{statsHistory}** view of the **{navStats}** page. We save the state of the market on the 1st and 16th of every month. Click a point on the curve to open that day; you can also compare two snapshots."
        ],
        gomb: [["{navStats}", "market"]],
        rokon: ["artrend", "statisztika"]
    },

    {
        id: "median",
        cim: ["Mi az a medián?", "Ce este mediana?", "What is the median?"],
        minta: "MEDIAN | MEDIAN MI_AZ | MEDIAN AR | MEDIAN MIERT | MEDIAN STATISZTIKA",
        pelda: { hu: "mit jelent a median ar | miben mas az atlag es a median", ro: "ce inseamna pret median | diferenta dintre medie si mediana", en: "what does median price mean | difference between average and median" },
        v: [
            "A középső érték: a hirdetések fele ennél olcsóbb, a fele drágább. Az átlagot egy-két kiugróan drága ingatlan felhúzza, a mediánt nem, ezért jobban mutatja, mennyi egy tipikus ár.",
            "Este valoarea din mijloc: jumătate dintre anunțuri sunt mai ieftine, jumătate mai scumpe. Media este ridicată de una-două proprietăți foarte scumpe, mediana nu, de aceea arată mai bine prețul tipic.",
            "It is the middle value: half of the listings are cheaper, half are more expensive. One or two very expensive properties push the average up but not the median, so it shows a typical price better."
        ],
        tobb: [
            "Egy példa: öt lakás ára 50, 55, 60, 65 és 200 ezer euró. Sorba rakva a középső a **60 ezer**, ez a medián. Az átlag viszont **86 ezer**, mert az egyetlen drága lakás felhúzza, pedig ennyiért szinte egyik sem kapható.",
            "Un exemplu: cinci apartamente costă 50, 55, 60, 65 și 200 de mii de euro. Puse în ordine, cel din mijloc este **60 de mii**, aceasta este mediana. Media este însă **86 de mii**, pentru că o ridică singurul apartament scump, deși aproape niciunul nu costă atât.",
            "An example: five flats cost 50, 55, 60, 65 and 200 thousand euros. In order, the middle one is **60 thousand**, that is the median. The average is **86 thousand**, because the single expensive flat pushes it up, although hardly any of them costs that much."
        ],
        gomb: [["{navStats}", "market"]],
        rokon: ["statisztika", "kert-ar"]
    },

    {
        id: "pdf",
        cim: ["Statisztika PDF-ben", "Statistici în PDF", "Statistics as a PDF"],
        minta: "PDF | PDF STATISZTIKA | LETOLT STATISZTIKA | PDF LETOLT | PDF NEM_MEGY | PDF HOGYAN | LETOLT ARTREND | PDF MENT | MENT PDF STATISZTIKA",
        pelda: { hu: "hogyan mentem el pdf be a statisztikat | nem mukodik a pdf gomb | ki szeretnem nyomtatni a piaci elemzest", ro: "cum salvez statisticile ca pdf | nu merge butonul pdf | vreau sa tiparesc analiza", en: "how do i save the statistics as a pdf | the pdf button doesnt work | print the market report" },
        v: [
            "A **{navStats}** oldalon nyomd meg a **PDF** gombot: az éppen megnyitott nézetet menti el, a beállított szűréssel. Pár másodperc, amíg elkészül.\n\nSzámítógépen letöltődik; telefonon és tableten alul megjelenik egy sáv, ahonnan letöltheted vagy megoszthatod.",
            "Pe pagina **{navStats}** apasă butonul **PDF**: salvează secțiunea deschisă, cu filtrele alese. Durează câteva secunde.\n\nPe calculator se descarcă; pe telefon și tabletă apare jos o bară de unde îl descarci sau îl trimiți mai departe.",
            "On the **{navStats}** page press the **PDF** button: it saves the view you have open, with your filters. It takes a few seconds.\n\nOn a computer it downloads; on a phone or tablet a bar appears at the bottom where you can download or share it."
        ],
        gomb: [["{navStats}", "market"]],
        rokon: ["statisztika", "szamlak"]
    },

    {
        id: "ertekbecslo",
        cim: ["Értékbecslés", "Evaluare", "Valuation"],
        minta: "ERTEKBECSLES | ERTEKBECSLES HOGYAN | ERTEKBECSLES HOL | ERTEKBECSLES INGATLAN | ERTEKBECSLES MI_AZ | ERTEKBECSLES NEM_MEGY | ERTEKBECSLES INGATLAN HOGYAN",
        pelda: {
            hu: "hogyan mukodik az ertekbecslo | mennyit er egy lakas | hol tudom felbecsultetni a hazam",
            ro: "cum functioneaza evaluarea | cat valoreaza un apartament | unde pot evalua casa",
            en: "how does the valuation work | what is a flat worth | where can i get my house valued"
        },
        v: [
            "Az **{menuErtekbecslo}** oldalon add meg a várost, a típust és az alapterületet (ha tudod, a kerületet, a szobákat, az emeletet és az állapotot is), majd nyomd meg a **{valBtn}** gombot. Ingyenes, de be kell lépned.\n\nItt is megkérdezheted, például: *mennyit ér egy 60 m²-es lakás Sepsiszentgyörgyön?*",
            "Pe pagina **{menuErtekbecslo}** completează orașul, tipul și suprafața (dacă știi, și cartierul, camerele, etajul și starea), apoi apasă **{valBtn}**. Este gratuit, dar trebuie să fii autentificat.\n\nMă poți întreba și aici, de exemplu: *cât valorează un apartament de 60 m² în Sfântu Gheorghe?*",
            "On the **{menuErtekbecslo}** page enter the city, type and size (and the district, rooms, floor and condition if you know them), then press **{valBtn}**. It is free, but you need to be signed in.\n\nYou can also ask me here, for example: *what is a 60 m² flat worth in Sfântu Gheorghe?*"
        ],
        gomb: [["{menuErtekbecslo}", "valuation"]],
        rokon: ["becsles-pontos", "mennyit-kerjek"]
    },

    {
        id: "jo-ar",
        cim: ["Jó áron van egy hirdetés?", "Are un preț bun un anunț?", "Is a listing a good price?"],
        lap: "draga",
        pelda: {
            hu: "draga ez a lakas | jo aron van ez a haz | honnan tudom hogy nem tul draga",
            ro: "e scump apartamentul asta | are pret bun casa asta | cum stiu ca nu e prea scump",
            en: "is this flat expensive | is this house a good price | how do i know it is not overpriced"
        },
        v: [
            "Nyisd meg a hirdetést, és kérdezd meg ott: *jó áron van?* Összevetem a környék átlagos négyzetméterárával.\n\nPontosabban az **{menuErtekbecslo}** mondja meg, mert az állapotot és az emeletet is nézi: írd be a tervezett árat is, és látod, drága-e.",
            "Deschide anunțul și întreabă-mă acolo: *este un preț bun?* Îl compar cu prețul mediu pe metru pătrat din zonă.\n\nMai exact îți spune pagina **{menuErtekbecslo}**, pentru că ține cont și de stare și etaj: scrie și prețul cerut și vezi dacă e scump.",
            "Open the listing and ask me there: *is it a good price?* I compare it with the average price per square metre in the area.\n\nThe **{menuErtekbecslo}** page is more precise, because it also looks at condition and floor: enter the asking price too and you see whether it is expensive."
        ],
        gomb: [["{menuErtekbecslo}", "valuation"], ["{menuIngatlanok}", "properties"]],
        rokon: ["kert-ar", "ertekbecslo", "ajanlat-tesz"]
    },

    {
        id: "becsles-pontos",
        cim: ["Mennyire pontos a becslés?", "Cât de exactă este evaluarea?", "How accurate is the valuation?"],
        minta: "ERTEKBECSLES MEGBIZHATO | MEGBIZHATO | ERTEKBECSLES MEGBIZHATO HOGYAN | MEGBIZHATO STATISZTIKA | ERTEKBECSLES MIERT | MEGBIZHATO AR",
        pelda: { hu: "mi alapjan szamol az ertekbecslo | mennyire pontos a becsles | miert ennyit ir ki | hivatalos ez az ertekbecsles", ro: "pe ce baza calculeaza evaluarea | cat de exacta este | este o evaluare oficiala", en: "how is the valuation calculated | how accurate is it | is it an official valuation" },
        v: [
            "Megkeresi a leghasonlóbb hirdetéseket (méret, szobák, állapot, kerület, emelet), és ezek négyzetméterárából számol; amelyik jobban hasonlít, többet számít. Az eredmény mellett kiírja a jellemző ársávot és azt is, mennyire megbízható.\n\nTájékoztató becslés, nem hivatalos szakvélemény. Hitelhez vagy hagyatékhoz ANEVAR-értékbecslő kell.",
            "Caută anunțurile cele mai asemănătoare (suprafață, camere, stare, cartier, etaj) și calculează din prețul lor pe metru pătrat; cu cât seamănă mai mult, cu atât contează mai mult. Lângă rezultat apare și intervalul tipic și cât de sigur este.\n\nEste o estimare informativă, nu o evaluare oficială. Pentru credit sau succesiune ai nevoie de un evaluator ANEVAR.",
            "It finds the most similar listings (size, rooms, condition, district, floor) and calculates from their price per square metre; the more similar one is, the more it counts. Next to the result you see the typical range and how reliable it is.\n\nIt is an informative estimate, not an official appraisal. For a loan or an inheritance you need an ANEVAR valuer."
        ],
        gomb: [["{menuErtekbecslo}", "valuation"]],
        rokon: ["kert-ar", "ertekbecslo"]
    },

    {
        id: "kert-ar",
        cim: ["Ezek valódi eladási árak?", "Sunt prețuri reale de vânzare?", "Are these real sale prices?"],
        minta: "KERT_AR | KERT_AR STATISZTIKA | KERT_AR MI_AZ | KERT_AR ERTEKBECSLES | AJANLAT KERT_AR",
        pelda: { hu: "eladasi arak ezek vagy hirdetesi arak | mennyit lehet alkudni altalaban", ro: "sunt preturi de vanzare sau din anunturi | cat se negociaza de obicei", en: "are these sale prices or asking prices | how much can you usually negotiate" },
        v: [
            "Nem, hirdetési árak: amennyit az eladók kérnek. A tényleges vételár általában néhány százalékkal alacsonyabb.",
            "Nu, sunt prețuri din anunțuri: cât cer vânzătorii. Prețul real de vânzare este de obicei cu câteva procente mai mic.",
            "No, they are asking prices: what sellers ask for. The actual sale price is usually a few per cent lower."
        ],
        gomb: [["{navStats}", "market"]],
        rokon: ["median", "becsles-pontos"]
    },

    // ===================== Eladjuk helyetted =====================

    {
        id: "eladjuk",
        ertekesites: true,
        cim: ["Eladjuk helyetted", "Vindem noi pentru tine", "We sell it for you"],
        minta: "MEGBIZAS | MEGBIZAS MI_AZ | MEGBIZAS HOGYAN | MEGBIZAS ELAD | MEGBIZAS INGATLAN | MEGBIZAS KIAD | MEGBIZAS ENYEM | MEGBIZAS RENDEL | MEGBIZAS ELAD ENYEM | MEGBIZAS IR",
        pelda: {
            hu: "adjatok el helyettem a lakast | nincs idom foglalkozni az eladassal | intezzetek ti az eladast | mit csinaltok ha megbizlak titeket",
            ro: "vindeti voi apartamentul meu | nu am timp sa ma ocup de vanzare | ce faceti daca va dau mandat",
            en: "can you sell my flat for me | i have no time to deal with selling | what do you do if i hire you"
        },
        v: [
            "Mi intézzük az eladást: profi fotók, hirdetés, reklám, a megtekintések és az iratok. Te döntesz az árról és minden ajánlatról.\n\n1. Az **{menuEladjuk}** oldalon töltsd ki a rövid űrlapot. Ez még nem kötelez semmire.\n2. Egy munkanapon belül hívunk, és megbeszéljük a részleteket.\n3. A szerződést online vagy személyesen írjuk alá, utána indulunk.",
            "Noi ne ocupăm de vânzare: poze profesionale, anunț, reclamă, vizionări și acte. Tu decizi prețul și fiecare ofertă.\n\n1. Pe pagina **{menuEladjuk}** completează formularul scurt. Nu te obligă la nimic.\n2. Te sunăm într-o zi lucrătoare și discutăm detaliile.\n3. Semnăm contractul online sau personal, apoi începem.",
            "We handle the sale: professional photos, the listing, advertising, viewings and paperwork. You decide on the price and on every offer.\n\n1. Fill in the short form on the **{menuEladjuk}** page. It does not commit you to anything.\n2. We call you within one working day to discuss the details.\n3. We sign the contract online or in person, then start."
        ],
        gomb: [["{menuEladjuk}", "eladjuk"]],
        rokon: ["sikerdij", "szerzodes", "eladnam"]
    },

    {
        id: "sikerdij",
        ertekesites: true,
        cim: ["Mennyi a sikerdíj?", "Cât este comisionul?", "What is the success fee?"],
        minta: "SIKERDIJ | SIKERDIJ AR | AR MEGBIZAS | SIKERDIJ MEGBIZAS | AR MEGBIZAS ELAD | FIZET MEGBIZAS | FIZET SIKERDIJ | SIKERDIJ MIKOR | MIKOR FIZET MEGBIZAS | INGYEN MEGBIZAS",
        pelda: {
            hu: "mennyit kertek ha eladjatok | hany szazalek a jutalek | mikor kell kifizetni a jutalekot",
            ro: "cat luati daca vindeti voi | cate procente este comisionul | cand se plateste comisionul",
            en: "how much do you charge for selling | what percentage is the commission | when do i pay the commission"
        },
        v: [
            "Csak akkor fizetsz, ha elkel: a sikerdíj az adásvételi szerződés aláírásakor esedékes. A pontos mértéke az **{menuEladjuk}** oldalon van, ott a várható összeget is kiszámolja.",
            "Plătești doar dacă se vinde: comisionul se achită la semnarea contractului de vânzare. Procentul exact este pe pagina **{menuEladjuk}**, unde se calculează și suma estimată.",
            "You only pay if it sells: the fee is due when the sale contract is signed. The exact rate is on the **{menuEladjuk}** page, which also calculates the expected amount."
        ],
        sajat: "sikerdij",
        gomb: [["{menuEladjuk}", "eladjuk"]],
        rokon: ["eladjuk", "megbizas-felmond"]
    },

    {
        id: "megbizas-kovet",
        ertekesites: true,
        cim: ["Hol tart az eladásom?", "În ce stadiu este vânzarea mea?", "How is my sale going?"],
        minta: "KOVET MEGBIZAS | KOVET ELAD | KOVET MEGBIZAS HOL | MEGBIZAS HOL | KOVET ELAD ENYEM | KOVET ENYEM | MEGBIZAS NEM_JON KAPCSOLAT | MI_LESZ MEGBIZAS | MI_LESZ ELAD | KOVET MEGBIZAS MULT | MEGBIZAS MULT",
        pelda: { hu: "hol latom hogy all az eladas | mi tortenik a megbizasommal | kitoltottem az urlapot es nem hivtak", ro: "unde vad stadiul vanzarii | am completat formularul si nu m a sunat nimeni", en: "where do i see how my sale is going | i filled in the form and nobody called" },
        v: [
            "Az **{el_menu}** oldalon (a fiók ikon menüjében) minden ott van: mi vár rád, a megtekintések, az ajánlatok, az iratok és az üzenetek. Ha tőled kell valami, e-mailt is küldünk.",
            "Pe pagina **{el_menu}** (în meniul de la pictograma contului) găsești tot: ce ai de făcut, vizionările, ofertele, actele și mesajele. Dacă avem nevoie de ceva de la tine, primești și e-mail.",
            "Everything is on the **{el_menu}** page (in the account icon's menu): what is waiting for you, viewings, offers, documents and messages. If we need something from you, we also send an e-mail."
        ],
        kapcsolat: true,
        gomb: [["{el_menu}", "eladas"]],
        rokon: ["szerzodes", "eladjuk"]
    },

    {
        id: "szerzodes",
        ertekesites: true,
        cim: ["A megbízási szerződés aláírása", "Semnarea contractului de mandat", "Signing the contract"],
        minta: "SZERZODES | SZERZODES MEGBIZAS | SZERZODES HOGYAN | SZERZODES HOL | SZERZODES NEM_JON | SZERZODES LETOLT | SZERZODES MEGBIZAS HOGYAN | SZERZODES EMAIL",
        pelda: { hu: "hogyan irom ala a szerzodest | nem jott meg a 6 jegyu kod | szemelyesen szeretnem alairni", ro: "cum semnez contractul | nu a venit codul de 6 cifre | vreau sa semnez personal", en: "how do i sign the contract | the 6 digit code hasnt arrived | i want to sign in person" },
        v: [
            "Az **{el_menu}** oldalon nyisd meg a szerződést, olvasd el, és kérj kódot. A hatjegyű kódot e-mailben küldjük; beírod, és nyomod az **{el_alairom}** gombot. Ha nem jön meg, nézd meg a spam mappát, vagy kérj új kódot.\n\nHa inkább személyesen írnád alá, ugyanott ezt is kérheted. Az aláírt szerződést onnan le is töltheted.",
            "Pe pagina **{el_menu}** deschide contractul, citește-l și cere codul. Îți trimitem codul de 6 cifre pe e-mail; îl scrii și apeși **{el_alairom}**. Dacă nu ajunge, verifică folderul spam sau cere alt cod.\n\nDacă preferi să semnezi personal, poți cere asta tot acolo. Contractul semnat îl poți descărca de acolo.",
            "On the **{el_menu}** page open the contract, read it and request a code. We e-mail you a six-digit code; enter it and press **{el_alairom}**. If it does not arrive, check your spam folder or request a new code.\n\nIf you would rather sign in person, you can ask for that there too. The signed contract can be downloaded from the same place."
        ],
        gomb: [["{el_menu}", "eladas"]],
        rokon: ["megbizas-felmond", "sikerdij"]
    },

    {
        id: "megbizas-felmond",
        ertekesites: true,
        cim: ["A megbízás felmondása", "Rezilierea mandatului", "Ending the contract with you"],
        minta: "LEMOND MEGBIZAS | VISSZAVON MEGBIZAS | TOROL MEGBIZAS | LEMOND SZERZODES MEGBIZAS | LEJAR MEGBIZAS | MIKOR MEGBIZAS | LEMOND ELAD MEGBIZAS | VISSZAVON ELAD",
        pelda: { hu: "megsem akarom hogy ti adjatok el | felmondom a szerzodest veletek | mennyi idore szol a megbizas", ro: "nu mai vreau sa vindeti voi | reziliez contractul cu voi | pe ce perioada este mandatul", en: "i no longer want you to sell it | terminate the contract with you | how long is the mandate" },
        v: [
            "Amíg nincs aláírt szerződés, a kérésedet bármikor visszavonhatod: írj nekünk, vagy tedd meg az **{el_menu}** oldalon.\n\nAláírás után bármelyik fél 15 napos írásbeli felmondással kiléphet, elég egy e-mail. A részletek a szerződésedben vannak.",
            "Cât timp nu există contract semnat, îți poți retrage cererea oricând: scrie-ne sau fă-o pe pagina **{el_menu}**.\n\nDupă semnare, oricare parte poate rezilia cu un preaviz scris de 15 zile, este suficient un e-mail. Detaliile sunt în contract.",
            "As long as nothing is signed, you can withdraw your request at any time: write to us or do it on the **{el_menu}** page.\n\nAfter signing, either party can end it with 15 days' written notice; an e-mail is enough. The details are in your contract."
        ],
        kapcsolat: true,
        gomb: [["{el_menu}", "eladas"]],
        rokon: ["szerzodes", "sikerdij"]
    },

    {
        id: "varolista",
        ertekesites: true,
        cim: ["Várólista", "Lista de așteptare", "Waiting list"],
        minta: "VAROLISTA | VAROLISTA MEGTEKINTES | VAROLISTA HOGYAN | VAROLISTA MI_AZ | VAROLISTA KILEP | VAROLISTA LEMOND | VAROLISTA MI_LESZ",
        pelda: { hu: "minden idopont betelt | felirtak a varolistara mi tortenik", ro: "toate orele sunt ocupate | sunt pe lista de asteptare ce urmeaza", en: "all time slots are full | im on the waiting list what happens now" },
        v: [
            "Az „{menuEladjuk}” hirdetéseinél, ha minden időpont foglalt, jelentkezhetsz a várólistára: írd meg, mikor érnél rá. Ha nyílik időpont, szólunk. Leiratkozni a hirdetés oldalán vagy az **{by_cim}** oldalon tudsz.",
            "La anunțurile „{menuEladjuk}”, dacă toate orele sunt ocupate, te poți înscrie pe lista de așteptare: scrie când ai putea veni. Te anunțăm când se eliberează o oră. Te poți retrage de pe pagina anunțului sau din pagina **{by_cim}**.",
            "For “{menuEladjuk}” listings, if every time is taken you can join the waiting list: tell us when you could come. We let you know when a slot opens. You can leave the list on the listing's page or on the **{by_cim}** page."
        ],
        gomb: [["{by_cim}", "erdeklodes"], ["{menuIngatlanok}", "properties"]],
        rokon: ["megtekintes-foglal"]
    }

];
