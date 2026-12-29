// ============================================================
//  A segítő témái: csomagok, fizetés, számlák, lemondás
// ============================================================

module.exports = [

    {
        id: "elofizetes-lemond",
        cim: ["Előfizetés lemondása", "Anularea abonamentului", "Cancelling a subscription"],
        minta: "LEMOND CSOMAG | TOROL CSOMAG | KIKAPCSOL CSOMAG | VISSZAVON CSOMAG | LEMOND CSOMAG HOL | LEMOND CSOMAG HOGYAN | LEJAR KIKAPCSOL CSOMAG | KIKAPCSOL FIZET | LEMOND FIZET | KILEP CSOMAG | LEMOND FIZET KIKAPCSOL | LEMOND FIZET MIKOR | KIKAPCSOL RENDEL | LEMOND KIKAPCSOL CSOMAG | KIKAPCSOL RENDEL CSOMAG | KIKAPCSOL FIZET OLDAL | LEMOND KIKAPCSOL FIZET",
        pelda: {
            hu: "nem akarok tobbet fizetni | ne ujuljon meg automatikusan | nem kell mar a csomag | meg akarom szuntetni az elofizetesem | nem kerem tovabb az elofizetest",
            ro: "nu mai vreau sa platesc | sa nu se mai reinnoiasca | vreau sa renunt la abonament | nu mai am nevoie de pachet",
            en: "stop paying | i dont want it to renew | end my subscription | i no longer need the plan"
        },
        v: [
            "1. Nyisd meg: **{#csomag}**.\n2. Az **{accSubscriptions}** résznél, az aktív csomag mellett kattints a **{accCancelSub}** linkre, és erősítsd meg.\n\nA csomag a már kifizetett időszak végéig még működik. Pénzt magunktól sosem vonunk le: ha a következő díjbekérőt nem fizeted be, a csomag akkor is lejár.",
            "1. Deschide: **{#csomag}**.\n2. La **{accSubscriptions}**, lângă pachetul activ, apasă linkul **{accCancelSub}** și confirmă.\n\nPachetul rămâne activ până la sfârșitul perioadei plătite. Nu luăm niciodată bani automat: dacă nu plătești următoarea proformă, pachetul expiră oricum.",
            "1. Open **{#csomag}**.\n2. Under **{accSubscriptions}**, click the **{accCancelSub}** link next to your active plan and confirm.\n\nThe plan keeps working until the end of the period you paid for. We never charge you automatically: if you do not pay the next proforma, the plan expires anyway."
        ],
        tobb: [
            "Lépésről lépésre: fent kattints a fiók ikonra, majd a **{acGrp_settings}** pontnál a **{accTabBilling}** sorra. Görgess az **{accSubscriptions}** részhez: az aktív csomag mellett ott a **{accCancelSub}** link. Ha a rendelést még nem fizetted ki, akkor a **{accPendingOrders}** résznél a **{accCancelOrder}** gombot keresd.\n\nHa egyiket sem látod, akkor nincs aktív csomagod és kifizetetlen rendelésed sem. Ha mégis gond van, írj nekünk:",
            "Pas cu pas: apasă sus pictograma contului, apoi la **{acGrp_settings}** alege **{accTabBilling}**. Derulează la **{accSubscriptions}**: lângă pachetul activ este linkul **{accCancelSub}**. Dacă încă nu ai plătit comanda, caută la **{accPendingOrders}** butonul **{accCancelOrder}**.\n\nDacă nu vezi niciunul, nu ai niciun pachet activ și nicio comandă neplătită. Dacă totuși e o problemă, scrie-ne:",
            "Step by step: click the account icon at the top, then under **{acGrp_settings}** choose **{accTabBilling}**. Scroll to **{accSubscriptions}**: the **{accCancelSub}** link is next to your active plan. If you have not paid the order yet, look for **{accCancelOrder}** under **{accPendingOrders}**.\n\nIf you see neither, you have no active plan and no unpaid order. If something still seems wrong, write to us:"
        ],
        sajat: "elofizetesLemond",
        gomb: [["{accTabBilling}", "fiok/csomag"]],
        rokon: ["elallas", "rendeles-visszavon", "csomag-lejart"]
    },

    {
        id: "elofizetes-rendel",
        cim: ["Csomag megrendelése", "Comandarea unui pachet", "Ordering a plan"],
        minta: "RENDEL CSOMAG | RENDEL | RENDEL CSOMAG HOL | RENDEL CSOMAG HOGYAN | BEKAPCSOL CSOMAG | VESZ CSOMAG | FELVESZ CSOMAG | CSOMAG HIRDETES",
        pelda: {
            hu: "szeretnek elofizetni | hogyan vasarolok csomagot | melyik csomagot valasszam | elofizetek a pro csomagra",
            ro: "vreau sa ma abonez | cum cumpar un pachet | ce pachet sa aleg",
            en: "i want to subscribe | how do i buy a plan | which plan should i choose"
        },
        v: [
            "1. A **{menuCsomagok}** oldalon válassz csomagot, és nyomd meg a **{prOrder}** gombot. Irodáknak külön lista van, fent lehet váltani.\n2. Add meg a számlázási adatokat. Cégnél az adószám (CUI) alapján kitöltjük.\n3. Fizess a felajánlott módon.\n\nA csomag a befizetés beérkezésekor magától bekapcsol.",
            "1. Pe pagina **{menuCsomagok}** alege un pachet și apasă **{prOrder}**. Agențiile au o listă separată, o alegi sus.\n2. Completează datele de facturare. La firme le completăm noi după CUI.\n3. Plătește în modul propus.\n\nPachetul se activează singur când ajunge plata.",
            "1. On the **{menuCsomagok}** page pick a plan and press **{prOrder}**. Agencies have a separate list you can switch to at the top.\n2. Enter your billing details. For companies we fill them in from the tax number (CUI).\n3. Pay with one of the offered methods.\n\nThe plan switches on by itself when the payment arrives."
        ],
        gomb: [["{menuCsomagok}", "csomagok"]],
        rokon: ["arak", "fizetes", "elofizetes-lemond"]
    },

    {
        id: "arak",
        cim: ["Mennyibe kerülnek a csomagok?", "Cât costă pachetele?", "How much do plans cost?"],
        minta: "AR CSOMAG | AR CSOMAG HOL | AR KIEMEL | AR RENDEL | AR | AR IRODA | AR CSOMAG IRODA | MI_AZ CSOMAG | MI_AZ CSOMAG AR | AR REKLAM KIKAPCSOL",
        pelda: {
            hu: "mennyi egy elofizetes havonta | mennyibe kerul a kiemeles | milyen csomagok vannak | mi van a pro csomagban | arlista",
            ro: "cat costa un abonament pe luna | ce pachete aveti | ce contine pachetul pro | lista de preturi",
            en: "how much is a subscription per month | what plans do you have | what is included in the pro plan | price list"
        },
        v: [
            "Az aktuális árakat és a csomagok tartalmát a **{menuCsomagok}** oldalon látod, magánszemélyeknek és irodáknak külön.",
            "Prețurile actuale și conținutul pachetelor sunt pe pagina **{menuCsomagok}**, separat pentru persoane fizice și agenții.",
            "Current prices and what each plan includes are on the **{menuCsomagok}** page, separately for private sellers and agencies."
        ],
        sajat: "arak",
        gomb: [["{menuCsomagok}", "csomagok"]],
        rokon: ["ingyenes", "elofizetes-rendel", "fizetes"]
    },

    {
        id: "ingyenes",
        cim: ["Mi ingyenes?", "Ce este gratuit?", "What is free?"],
        minta: "INGYEN | INGYEN OLDAL | AR OLDAL | FIZET OLDAL | INGYEN HIRDETES | INGYEN FELAD | INGYEN HIRDETES FELAD | AR HIRDETES FELAD | AR HIRDETES | AR FELAD | HANY HIRDETES FELAD | HANY HIRDETES INGYEN | INGYEN KERES | INGYEN ERTEKBECSLES | HANY HIRDETES FELTOLT",
        pelda: {
            hu: "ingyenes az oldal | penzbe kerul a hirdetes | kell fizetni a hasznalatert | hany hirdetest tehetek fel ingyen | mennyi a hirdetes ara",
            ro: "este gratuit site ul | cat costa sa public un anunt | trebuie sa platesc | cate anunturi pot publica gratuit",
            en: "is it free | does it cost anything | do i have to pay to post | how many free listings"
        },
        v: [
            "Ingyenes a keresés, a térkép, a kedvencek, az üzenetek, az értékbecslő és a hirdetésfeladás is.",
            "Sunt gratuite căutarea, harta, favoritele, mesajele, evaluarea și publicarea anunțurilor.",
            "Searching, the map, favourites, messages, valuation and posting listings are all free."
        ],
        sajat: "ingyenes",
        gomb: [["{navPost}", "new"], ["{menuCsomagok}", "csomagok"]],
        rokon: ["arak", "feladas", "sikerdij"]
    },

    {
        id: "fizetes",
        cim: ["Hogyan lehet fizetni?", "Cum pot plăti?", "How can I pay?"],
        minta: "FIZET | FIZET HOGYAN | FIZET CSOMAG | FIZET HOL | FIZET SZAMLA | FIZET RENDELES | FIZET CSOMAG HOGYAN | ELFOGAD FIZET",
        pelda: {
            hu: "lehet kartyaval fizetni | hova utaljam a penzt | mi a bankszamlaszam | revoluttal fizethetek | fizetesi modok",
            ro: "pot plati cu cardul | unde virez banii | care este contul bancar | modalitati de plata",
            en: "can i pay by card | where do i transfer the money | bank account number | payment methods"
        },
        v: [
            "A megrendelés után a díjbekérőn látod, hogyan fizethetsz. A díjbekérőt e-mailben is elküldjük, és ott van itt: **{#csomag}**.",
            "După comandă vezi pe proformă cum poți plăti. O trimitem și pe e-mail și o găsești aici: **{#csomag}**.",
            "After ordering, the proforma shows how you can pay. We also send it by e-mail, and you can find it here: **{#csomag}**."
        ],
        sajat: "fizetes",
        gomb: [["{accTabBilling}", "fiok/csomag"], ["{menuCsomagok}", "csomagok"]],
        rokon: ["fizettem-nem-aktiv", "szamlak", "elallas"]
    },

    {
        id: "szamlak",
        cim: ["Számláim", "Facturile mele", "My invoices"],
        minta: "SZAMLA | SZAMLA HOL | SZAMLA LETOLT | SZAMLA NEM_JON | SZAMLA NEM_LATSZIK | SZAMLA CSOMAG | SZAMLA LISTAZ | SZAMLA PDF | IR SZAMLA | KERES SZAMLA | KELL SZAMLA",
        pelda: {
            hu: "hol talalom a szamlaimat | kerek szamlat | nem kaptam szamlat | szamla letoltese pdf ben | dijbekero ujrakuldese",
            ro: "unde gasesc facturile | vreau factura | nu am primit factura | descarc factura",
            en: "where are my invoices | i need an invoice | i didnt get an invoice | download invoice"
        },
        v: [
            "**{#csomag}**, a **{accInvoices}** résznél. Egyet megnyitva kinyomtathatod, vagy elmentheted PDF-be. A számla a befizetés után készül el, és e-mailben is elküldjük.",
            "**{#csomag}**, la **{accInvoices}**. Deschide documentul ca să îl tipărești sau să îl salvezi ca PDF. Factura se emite după plată și o trimitem și pe e-mail.",
            "**{#csomag}**, under **{accInvoices}**. Open one to print it or save it as a PDF. The invoice is issued after payment, and we also send it by e-mail."
        ],
        sajat: "szamlak",
        gomb: [["{accTabBilling}", "fiok/csomag"]],
        rokon: ["fizetes", "szamlazasi-adat", "fizettem-nem-aktiv"]
    },

    {
        id: "szamlazasi-adat",
        cim: ["Számlázási adatok", "Date de facturare", "Billing details"],
        minta: "MODOSIT SZAMLA | HIBAS SZAMLA | HIBAS SZAMLA HELY | SZAMLA NEV | SZAMLA IRODA | MODOSIT SZAMLA NEV | SZAMLA HELY | MODOSIT SZAMLA IRODA | CEGADAT | CEGADAT MODOSIT | CEGADAT SZAMLA | HIBAS CEGADAT | HIBAS CEGADAT RENDELES | CEGADAT HOL | CEGADAT BEKAPCSOL",
        pelda: {
            hu: "cegre kerem a szamlat | rossz cim van a szamlan | hol adom meg az adoszamot | szamlazasi cim modositasa",
            ro: "vreau factura pe firma | adresa gresita pe factura | unde scriu cui ul",
            en: "invoice to my company | wrong address on the invoice | where do i enter the tax number"
        },
        v: [
            "A számlázási adatokat minden megrendelésnél megadhatod vagy átírhatod: magánszemély, PFA vagy cég. Cégnél az adószám (CUI) beírása után a nevet és a címet az ANAF adataiból kitöltjük.\n\nHa egy már kiállított számlán hibás valami, írj nekünk, és javítjuk.",
            "Datele de facturare le poți completa sau modifica la fiecare comandă: persoană fizică, PFA sau firmă. La firme, după CUI, completăm noi numele și adresa din datele ANAF.\n\nDacă o factură deja emisă conține o greșeală, scrie-ne și o corectăm.",
            "You can enter or change your billing details with every order: private person, sole trader (PFA) or company. For companies we fill in the name and address from ANAF once you enter the tax number (CUI).\n\nIf an invoice that has already been issued is wrong, write to us and we will correct it."
        ],
        kapcsolat: true,
        gomb: [["{accTabBilling}", "fiok/csomag"]],
        rokon: ["szamlak", "elofizetes-rendel"]
    },

    {
        id: "rendeles-visszavon",
        cim: ["Rendelés visszavonása", "Anularea comenzii", "Cancelling an order"],
        minta: "VISSZAVON RENDELES | HIBAS RENDEL | HIBAS RENDELES | HIBAS RENDEL CSOMAG | HIBAS CSOMAG | LEMOND RENDELES | TOROL RENDELES | VISSZAVON RENDEL | VISSZAVON FIZET | LEMOND SZAMLA | TOROL SZAMLA | MODOSIT RENDELES | LEMOND RENDEL | LEMOND RENDEL CSOMAG | LEMOND RENDEL CSOMAG MULT | VISSZAVON RENDEL CSOMAG | KIKAPCSOL RENDEL CSOMAG MULT",
        pelda: {
            hu: "veletlenul rendeltem meg | rossz csomagot rendeltem | nem akarom kifizetni a dijbekerot | meggondoltam magam a rendelessel | tevedesbol rendeltem",
            ro: "am comandat din greseala | am comandat pachetul gresit | nu vreau sa platesc proforma",
            en: "i ordered by mistake | i ordered the wrong plan | i changed my mind about the order"
        },
        v: [
            "Amíg nem fizetted ki, egy kattintás: **{#csomag}**, a **{accPendingOrders}** résznél **{accCancelOrder}**. A díjbekérő ezzel érvénytelen lesz, nem kell fizetned.\n\nHa már fizettél, magánszemélyként 14 napon belül elállhatsz a szerződéstől.",
            "Cât timp nu ai plătit, este un singur clic: **{#csomag}**, la **{accPendingOrders}** apasă **{accCancelOrder}**. Proforma își pierde valabilitatea și nu ai nimic de plătit.\n\nDacă ai plătit deja, ca persoană fizică te poți retrage din contract în 14 zile.",
            "As long as you have not paid, it takes one click: **{#csomag}**, under **{accPendingOrders}** press **{accCancelOrder}**. The proforma becomes void and you owe nothing.\n\nIf you have already paid, as a private person you can withdraw from the contract within 14 days."
        ],
        sajat: "rendelesVisszavon",
        gomb: [["{accTabBilling}", "fiok/csomag"]],
        rokon: ["elallas", "elofizetes-lemond"]
    },

    {
        id: "elallas",
        cim: ["Visszakapom a pénzem?", "Îmi primesc banii înapoi?", "Can I get my money back?"],
        minta: "VISSZATERIT | VISSZATERIT CSOMAG | VISSZATERIT FIZET | VISSZATERIT PENZ | LEMOND PENZ VISSZATERIT | VISSZATERIT SZERZODES | VISSZATERIT LEMOND | VISSZATERIT RENDELES",
        pelda: {
            hu: "vissza akarom kapni a penzem | penzvisszafizetes | elallas a szerzodestol | 14 napos elallas | ha lemondom visszakapom a penzt",
            ro: "vreau banii inapoi | ramburs | retragere din contract | drept de retragere 14 zile",
            en: "i want a refund | money back | withdraw from the contract | 14 day withdrawal"
        },
        v: [
            "Magánszemélyként a megrendeléstől számított **14 napon belül** indoklás nélkül elállhatsz: **{#csomag}**, a rendelésed mellett **{abWdBtn}**. Visszaigazolást küldünk e-mailben.\n\nHa kérted, hogy a csomag azonnal induljon, az addig eltelt napok arányos díját levonjuk. 14 nap után a lemondással a csomag a kifizetett időszak végéig él, visszatérítés nem jár.",
            "Ca persoană fizică te poți retrage **în 14 zile** de la comandă, fără motiv: **{#csomag}**, lângă comandă **{abWdBtn}**. Îți trimitem confirmarea pe e-mail.\n\nDacă ai cerut ca pachetul să înceapă imediat, se reține suma proporțională pentru zilele folosite. După 14 zile, dacă anulezi, pachetul rămâne activ până la sfârșitul perioadei plătite, fără rambursare.",
            "As a private person you can withdraw **within 14 days** of ordering, without giving a reason: **{#csomag}**, **{abWdBtn}** next to your order. We confirm it by e-mail.\n\nIf you asked for the plan to start immediately, the days already used are charged proportionally. After 14 days, cancelling keeps the plan active until the end of the paid period, without a refund."
        ],
        sajat: "elallas",
        gomb: [["{accTabBilling}", "fiok/csomag"]],
        rokon: ["elofizetes-lemond", "rendeles-visszavon"]
    },

    {
        id: "fizettem-nem-aktiv",
        gond: true,
        cim: ["Fizettem, de nem aktív", "Am plătit, dar nu e activ", "I paid but it's not active"],
        minta: "FIZET NEM_MEGY | FIZET CSOMAG NEM_LATSZIK | FIZET NEM_LATSZIK | FIZET MIKOR CSOMAG | FIZET CSOMAG NEM_MEGY | CSOMAG NEM_MEGY | FIZET NEM_JON | MIKOR BEKAPCSOL CSOMAG | NEM_MEGY BEKAPCSOL CSOMAG | FIZET MULT NEM_MEGY | FIZET MULT NEM_MEGY CSOMAG | FIZET MULT | FIZET MULT CSOMAG | FIZET MULT NEM_JON | FIZET MULT MIKOR | FIZET NEM_MEGY CSOMAG | FIZET MULT NEM_LATSZIK CSOMAG BEKAPCSOL | FIZET MULT NEM_LATSZIK CSOMAG",
        pelda: {
            hu: "kifizettem es megsem aktiv | elutaltam a penzt de nem tortent semmi | nem kapcsolt be a csomag | mikor aktivalodik a csomagom | levonta a penzt de nincs csomag",
            ro: "am platit dar pachetul nu este activ | am facut transferul si nu s a intamplat nimic | cand se activeaza pachetul",
            en: "i paid but my plan is not active | i transferred the money but nothing happened | when will my plan be activated"
        },
        v: [
            "Kártyás fizetésnél a csomag általában egy percen belül bekapcsol: frissítsd az oldalt. Banki átutalásnál akkor indul, amikor a pénz megérkezik, ez 1-2 munkanap is lehet.\n\nHa a rendelésed azután is a **{accPendingOrders}** résznél áll, írj nekünk a díjbekérő számával, és utánanézünk.",
            "La plata cu cardul pachetul se activează de obicei într-un minut: reîncarcă pagina. La transfer bancar pornește când ajung banii, ceea ce poate dura 1-2 zile lucrătoare.\n\nDacă și după aceea comanda apare la **{accPendingOrders}**, scrie-ne numărul proformei și verificăm.",
            "With card payment the plan usually switches on within a minute: refresh the page. With a bank transfer it starts when the money arrives, which can take 1-2 working days.\n\nIf your order still shows under **{accPendingOrders}** after that, write to us with the proforma number and we will look into it."
        ],
        kapcsolat: true,
        gomb: [["{accTabBilling}", "fiok/csomag"]],
        rokon: ["fizetes", "szamlak"]
    },

    {
        id: "csomag-lejart",
        cim: ["Lejárat és megújítás", "Expirare și reînnoire", "Expiry and renewal"],
        minta: "LEJAR CSOMAG | LEJAR CSOMAG HIRDETES | MIKOR LEJAR CSOMAG | LEJAR CSOMAG HOGYAN | MIKOR CSOMAG | LEJAR RENDEL | MI_LESZ LEJAR CSOMAG | MI_LESZ FIZET NEM_MEGY | MI_LESZ HIRDETES FIZET NEM_MEGY | MI_LESZ CSOMAG | MI_LESZ FIZET | LEJAR | GYAKORISAG FIZET | MI_LESZ LEJAR",
        pelda: {
            hu: "mi tortenik ha lejar a csomagom | automatikusan megujul az elofizetes | meddig ervenyes a csomagom | hogyan hosszabbitom meg az elofizetest | meddig el a csomagom",
            ro: "ce se intampla cand expira pachetul | se reinnoieste automat | pana cand este valabil pachetul",
            en: "what happens when my plan expires | does it renew automatically | until when is my plan valid"
        },
        v: [
            "A csomagod időszaka végén e-mailben kapsz egy új díjbekérőt. Magától nem vonunk le pénzt: ha befizeted, folytatódik, ha nem, a csomag lejár.\n\nLejárat után a hirdetéseid egy ideig még mind fent maradnak, utána csak az ingyenes keretbe férők, a többi archívumba kerül. Ha újra előfizetsz, visszakerülnek.",
            "La sfârșitul perioadei primești pe e-mail o proformă nouă. Nu luăm bani automat: dacă o plătești, pachetul continuă, dacă nu, expiră.\n\nDupă expirare toate anunțurile rămân un timp online, apoi doar cele din limita gratuită, restul se arhivează. Dacă te abonezi din nou, revin.",
            "At the end of the period you get a new proforma by e-mail. We do not take money automatically: if you pay it, the plan continues, if not, it expires.\n\nAfter expiry all your listings stay online for a while, then only those within the free limit; the rest are archived and come back if you subscribe again."
        ],
        sajat: "csomagVege",
        gomb: [["{accTabBilling}", "fiok/csomag"]],
        rokon: ["elofizetes-lemond", "fizetes"]
    },

    {
        id: "csomag-valtas",
        cim: ["Csomagváltás", "Schimbarea pachetului", "Changing plans"],
        minta: "MODOSIT CSOMAG | MODOSIT CSOMAG HOGYAN | MODOSIT CSOMAG RENDEL",
        pelda: {
            hu: "nagyobb csomagra valtanek | kisebb csomagot szeretnek | at akarok terni a pro csomagra | csomag bovitese",
            ro: "vreau un pachet mai mare | trec la pachetul pro | schimb abonamentul",
            en: "upgrade my plan | downgrade | switch to the pro plan"
        },
        v: [
            "Rendeld meg az új csomagot a **{menuCsomagok}** oldalon, a régit pedig mondd le itt: **{#csomag}**. A régi a kifizetett időszak végéig még él, ezért érdemes a lejárat körül váltani.\n\nHa menet közben váltanál, és kérdésed van az elszámolásról, írj nekünk.",
            "Comandă noul pachet pe pagina **{menuCsomagok}** și anulează-l pe cel vechi aici: **{#csomag}**. Cel vechi rămâne activ până la sfârșitul perioadei plătite, așa că merită să schimbi aproape de expirare.\n\nDacă vrei să schimbi pe parcurs și ai întrebări despre plată, scrie-ne.",
            "Order the new plan on the **{menuCsomagok}** page and cancel the old one here: **{#csomag}**. The old plan stays active until the end of the paid period, so it is best to switch around the expiry date.\n\nIf you want to switch mid-period and have a question about the cost, write to us."
        ],
        kapcsolat: true,
        gomb: [["{menuCsomagok}", "csomagok"], ["{accTabBilling}", "fiok/csomag"]],
        rokon: ["arak", "elofizetes-lemond"]
    }

];
