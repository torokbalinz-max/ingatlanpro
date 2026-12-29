// ============================================================
//  A segítő témái: üzenet, megtekintés, ajánlat, értesítések
// ============================================================

module.exports = [

    {
        id: "hirdeto-kapcsolat",
        lap: "kapcsolat",
        cim: ["Kapcsolat a hirdetővel", "Contactarea vânzătorului", "Contacting the advertiser"],
        minta: "KAPCSOLAT HIRDETO | IR HIRDETO | UZENET HIRDETO | TELEFON HIRDETO | TELEFON HIRDETES | TELEFON NEM_LATSZIK | KAPCSOLAT HIRDETES | IR HIRDETES | HIRDETO | HIRDETO NEV | KAPCSOLAT INGATLAN | KAPCSOLAT UGYNOK | IR UZENET HIRDETO | TELEFON HIRDETO NEM_LATSZIK | TELEFON UGYNOK | UZENET HIRDETES IR",
        pelda: {
            hu: "hogyan irok a hirdetonek | hol latom a telefonszamat | erdekel ez a lakas kit hivjak | miert nem latszik a telefonszam | hogy erem el a tulajdonost",
            ro: "cum contactez vanzatorul | unde vad numarul de telefon | ma intereseaza apartamentul pe cine sun",
            en: "how do i contact the seller | where is the phone number | im interested in this flat who do i call"
        },
        v: [
            "Attól függ, hol adták fel a hirdetést:\n\n- **Nálunk, magánszemély**: a hirdetés oldalán az **{lpContactBtn}** gombbal írhatsz. A telefonszáma nem nyilvános.\n- **Nálunk, iroda**: az ügynök telefonját és e-mailjét is látod.\n- **Más oldalról átvett**: a hirdetés az eredeti oldalon nyílik meg, ott találod az elérhetőséget.",
            "Depinde unde a fost publicat anunțul:\n\n- **La noi, persoană fizică**: pe pagina anunțului folosește **{lpContactBtn}**. Numărul de telefon nu este public.\n- **La noi, agenție**: vezi telefonul și e-mailul agentului.\n- **Preluat de pe alt site**: anunțul se deschide pe site-ul original, acolo găsești contactul.",
            "It depends on where the listing was posted:\n\n- **Here, by a private person**: use **{lpContactBtn}** on the listing's page. Their phone number is not public.\n- **Here, by an agency**: you can see the agent's phone and e-mail.\n- **Imported from another site**: it opens on the original site, where you find the contact details."
        ],
        gomb: [["{menuIngatlanok}", "properties"]],
        rokon: ["uzenetek", "megtekintes-foglal", "nem-valaszol"]
    },

    {
        id: "uzenetek",
        cim: ["Üzeneteim", "Mesajele mele", "My messages"],
        minta: "UZENET | UZENET HOL | UZENET LISTAZ | UZENET KERES | UZENET IR | UZENET TOROL | UZENET VALASZOL | UZENET NEM_LATSZIK | UZENET VALASZOL HOL | UZENET KERES_BEJOVO | UZENET ERTESIT | UZENET KERES_BEJOVO HOL | IR KERES_BEJOVO",
        pelda: {
            hu: "hol latom az uzeneteimet | valaszoltak nekem hol olvasom el | jott egy uzenetem | uzenet torlese",
            ro: "unde vad mesajele | mi a raspuns cineva unde citesc | sterg un mesaj",
            en: "where are my messages | someone replied to me where do i read it | delete a message"
        },
        v: [
            "**{menuFiok} → {accTabMessages}**. Minden beszélgetés egy hirdetéshez vagy keresési igényhez tartozik, így látod, miről szól. Az új üzenetről e-mailt is küldünk, ha nem kapcsoltad ki.\n\nÜzenetet törölni nem lehet.",
            "**{menuFiok} → {accTabMessages}**. Fiecare conversație ține de un anunț sau de o cerere, deci vezi despre ce este vorba. Pentru mesajele noi primești și e-mail, dacă nu l-ai oprit.\n\nMesajele nu se pot șterge.",
            "**{menuFiok} → {accTabMessages}**. Every conversation belongs to a listing or a wanted ad, so you can see what it is about. We also e-mail you about new messages unless you switched that off.\n\nMessages cannot be deleted."
        ],
        sajat: "uzenetek",
        gomb: [["{accTabMessages}", "fiok/uzenetek"]],
        rokon: ["hirdeto-kapcsolat", "nem-valaszol", "ertesites-beallit"]
    },

    {
        id: "nem-valaszol",
        cim: ["Nem válaszol a hirdető", "Vânzătorul nu răspunde", "The advertiser isn't replying"],
        minta: "NEM_VALASZOL | NEM_VALASZOL HIRDETO | NEM_VALASZOL MEGTEKINTES | NEM_VALASZOL UZENET | NEM_VALASZOL AJANLAT | NEM_VALASZOL MIERT | MIKOR VALASZOL | NEM_JON VALASZOL | MIKOR ELFOGAD MEGTEKINTES | IR MULT NEM_MEGY | IR MULT | IR MULT NEM_JON | IR MULT MIKOR | IR MULT NEM_VALASZOL HIRDETO | IR MULT NEM_VALASZOL",
        pelda: {
            hu: "irtam a hirdetonek es nem valaszol | napok ota nem reagal | mikor kapok valaszt | nem igazoltak vissza a megtekintest",
            ro: "am scris vanzatorului si nu raspunde | cand primesc raspuns | nu mi au confirmat vizionarea",
            en: "i wrote to the seller and got no reply | when will i get an answer | my viewing hasnt been confirmed"
        },
        v: [
            "A hirdető értesítést és e-mailt is kap a kérésedről, de a válasz rajta múlik. Egy-két nap után ezt teheted:\n\n- írj neki még egyszer: **{menuFiok} → {accTabMessages}**\n- kérj időpontot a hirdetés oldalán, arra egy kattintással tud válaszolni\n- ha iroda hirdeti, hívd fel az ügynököt, és mondd be az IP-kódot\n- nézz meg hasonló hirdetéseket is",
            "Vânzătorul primește notificare și e-mail despre cererea ta, dar răspunsul depinde de el. După o zi-două poți:\n\n- să îi mai scrii o dată: **{menuFiok} → {accTabMessages}**\n- să ceri o vizionare pe pagina anunțului, la care poate răspunde cu un clic\n- dacă este agenție, să suni agentul și să îi spui codul IP\n- să te uiți și la anunțuri asemănătoare",
            "The advertiser gets a notification and an e-mail about your request, but replying is up to them. After a day or two you can:\n\n- write to them again: **{menuFiok} → {accTabMessages}**\n- request a viewing on the listing's page, which they can answer with one click\n- if it is an agency, call the agent and quote the IP code\n- look at similar listings too"
        ],
        gomb: [["{accTabMessages}", "fiok/uzenetek"], ["{acNav_ugyek}", "fiok/megtekintesek"]],
        rokon: ["megtekintes-foglal", "hirdeto-kapcsolat"]
    },

    {
        id: "megtekintes-foglal",
        lap: "megtekintes",
        cim: ["Megtekintés foglalása", "Programarea unei vizionări", "Booking a viewing"],
        minta: "FOGLAL | FOGLAL MEGTEKINTES | FOGLAL INGATLAN | MEGTEKINTES INGATLAN | MEGTEKINTES HOGYAN | FOGLAL HOGYAN | MEGTEKINTES KERES | FOGLAL MEGTEKINTES HOGYAN | FOGLAL NEM_MEGY | FOGLAL MEGTEKINTES NEM_MEGY | FOGLAL HOL",
        pelda: {
            hu: "szeretnem megnezni a lakast | hogyan foglalok idopontot | mikor nezhetem meg a hazat | elo megtekintes | nincs szabad idopont",
            ro: "vreau sa vad apartamentul | cum programez o vizionare | cand pot vedea casa | nu este nicio ora libera",
            en: "i want to see the flat | how do i book a viewing | when can i visit the house | no free time slots"
        },
        v: [
            "Belépve nyisd meg a hirdetést:\n\n1. Ha vannak szabad időpontok, kattints az egyikre, majd **{isBook}**.\n2. Ha nincsenek, a **{mkRequest}** gombbal javasolj 1-3 időpontot.\n\nHa a hirdető azonnali visszaigazolást állított be, rögtön a tiéd, különben megvárod a válaszát. Értesítést kapsz.\n\nA más oldalról átvett hirdetéseknél az eredeti oldalon kell egyeztetni.",
            "Autentificat, deschide anunțul:\n\n1. Dacă sunt ore libere, apasă pe una, apoi **{isBook}**.\n2. Dacă nu, cu **{mkRequest}** propune 1-3 intervale.\n\nDacă vânzătorul a setat confirmare imediată, ora este a ta pe loc, altfel aștepți răspunsul lui. Primești o notificare.\n\nLa anunțurile preluate de pe alte site-uri programarea se face pe site-ul original.",
            "Sign in and open the listing:\n\n1. If there are free times, click one, then **{isBook}**.\n2. If not, press **{mkRequest}** and suggest 1-3 times.\n\nIf the advertiser switched on instant confirmation it is yours at once, otherwise wait for their answer. You get a notification.\n\nFor listings imported from other sites, arrange it on the original site."
        ],
        gomb: [["{menuIngatlanok}", "properties"], ["{acNav_ugyek}", "fiok/megtekintesek"]],
        rokon: ["megtekintes-lemond", "megtekintes-athelyez", "nem-valaszol"]
    },

    {
        id: "megtekintes-lemond",
        cim: ["Megtekintés lemondása", "Anularea unei vizionări", "Cancelling a viewing"],
        minta: "LEMOND MEGTEKINTES | TOROL MEGTEKINTES | VISSZAVON MEGTEKINTES | LEMOND FOGLAL | LEMOND MEGTEKINTES HOL | LEMOND MEGTEKINTES HOGYAN | TOROL FOGLAL | VISSZAVON FOGLAL | MEGTEKINTES HOL | MEGTEKINTES LISTAZ",
        pelda: {
            hu: "nem tudok elmenni a megtekintesre | megsem erek ra | hol latom a foglalasaimat | lemondom az idopontot",
            ro: "nu pot ajunge la vizionare | unde vad programarile mele | anulez programarea",
            en: "i cant make it to the viewing | where do i see my bookings | cancel my appointment"
        },
        v: [
            "**{#ugyek}**: az időpontnál nyomd meg a **{mkCancel}** gombot. A hirdető azonnal értesítést kap.\n\nItt látod az összes foglalásodat és kérésedet is.",
            "**{#ugyek}**: la programare apasă **{mkCancel}**. Vânzătorul este anunțat imediat.\n\nTot aici vezi toate programările și cererile tale.",
            "**{#ugyek}**: press **{mkCancel}** at the appointment. The advertiser is notified right away.\n\nYou can see all of your bookings and requests here too."
        ],
        sajat: "megtekintesek",
        gomb: [["{acNav_ugyek}", "fiok/megtekintesek"]],
        rokon: ["megtekintes-athelyez", "naptar"]
    },

    {
        id: "megtekintes-athelyez",
        cim: ["Megtekintés áttétele", "Mutarea unei vizionări", "Moving a viewing"],
        minta: "ATHELYEZ MEGTEKINTES | MODOSIT MEGTEKINTES | ATHELYEZ | ATHELYEZ FOGLAL | MODOSIT FOGLAL | ATHELYEZ MEGTEKINTES HOGYAN",
        pelda: {
            hu: "mas idopontra szeretnem tenni a megtekintest | at tudom rakni kesobbre | mas nap lenne jo",
            ro: "vreau alta ora pentru vizionare | pot muta programarea | as putea in alta zi",
            en: "i need a different time for the viewing | can i move my appointment | another day would be better"
        },
        v: [
            "Mondd le a mostanit, és foglalj másikat a hirdetés oldalán: **{#ugyek}**, **{mkCancel}**, utána a hirdetésnél válassz új időpontot.\n\nAz „{menuEladjuk}” hirdetéseinél egy lépésben át is teheted: nyisd meg a hirdetést, és kattints egy másik szabad időpontra.",
            "Anulează programarea actuală și alege alta pe pagina anunțului: **{#ugyek}**, **{mkCancel}**, apoi alege o oră nouă la anunț.\n\nLa anunțurile „{menuEladjuk}” o poți muta dintr-un pas: deschide anunțul și apasă pe altă oră liberă.",
            "Cancel the current one and book another on the listing's page: **{#ugyek}**, **{mkCancel}**, then choose a new time at the listing.\n\nFor “{menuEladjuk}” listings you can move it in one step: open the listing and click another free time."
        ],
        gomb: [["{acNav_ugyek}", "fiok/megtekintesek"]],
        rokon: ["megtekintes-lemond", "megtekintes-foglal"]
    },

    {
        id: "idopontok-beallit",
        cim: ["Megtekintési idők beállítása", "Setarea orelor de vizionare", "Setting viewing hours"],
        minta: "IDOSAV | IDOSAV BEKAPCSOL | IDOSAV FELVESZ | IDOSAV MODOSIT | IDOSAV HIRDETES | BEKAPCSOL MEGTEKINTES | BEKAPCSOL FOGLAL | IDOSAV KIKAPCSOL | IDOSAV HOL | KIKAPCSOL FOGLAL | BEKAPCSOL MEGTEKINTES HIRDETES | IDOSAV INGATLAN | IDOSAV BEKAPCSOL INGATLAN | IDOSAV INGATLAN ENYEM",
        pelda: {
            hu: "hol adom meg mikor johetnek megnezni | az erdeklodok maguk foglaljanak | csak hetvegen erek ra megmutatni | szabadsagon vagyok ne foglaljanak",
            ro: "unde setez cand pot veni la vizionare | sa rezerve singuri cei interesati | sunt in concediu sa nu se programeze",
            en: "where do i set when people can come | let buyers book by themselves | im on holiday stop bookings"
        },
        v: [
            c => c.iroda ? "**{wsEnter} → {wsNav_naptar}**: itt állíthatod be a foglalható idősávokat. Megadhatod a napokat, egy megtekintés hosszát, a szünetet, és hogy azonnal visszaigazoljuk-e a foglalást." :
                "**{#ugyek}**, a lap tetején: **{isBarTitle}** Itt adhatod meg naponként, mikor jöhetnek, mennyi ideig tart egy megtekintés, és hogy azonnal visszaigazoljuk-e, vagy te hagyod jóvá.\n\nSzabadság idejére egy kapcsolóval szüneteltetheted.",
            c => c.iroda ? "**{wsEnter} → {wsNav_naptar}**: aici setezi intervalele rezervabile: zilele, durata unei vizionări, pauza și dacă rezervarea se confirmă imediat." :
                "**{#ugyek}**, în partea de sus: **{isBarTitle}** Aici setezi pe zile când se poate veni, cât durează o vizionare și dacă se confirmă imediat sau o aprobi tu.\n\nPe perioada concediului le poți opri cu un comutator.",
            c => c.iroda ? "**{wsEnter} → {wsNav_naptar}**: set the bookable time slots here: days, length of a viewing, the gap between two, and whether bookings are confirmed instantly." :
                "**{#ugyek}**, at the top of the page: **{isBarTitle}** Set for each day when people can come, how long a viewing takes, and whether it is confirmed instantly or you approve it.\n\nYou can pause bookings with a switch while you are away."
        ],
        gomb: [["{acNav_ugyek}", "fiok/megtekintesek", "nemIroda"], ["{wsNav_naptar}", "iroda", "iroda"]],
        rokon: ["kerelmek", "gyorsabb-eladas"]
    },

    {
        id: "kerelmek",
        cim: ["Megtekintés-kérés jött", "Am primit o cerere de vizionare", "I got a viewing request"],
        minta: "ELFOGAD MEGTEKINTES | ELUTASIT MEGTEKINTES | VALASZOL MEGTEKINTES | KERES_BEJOVO | KERES_BEJOVO MEGTEKINTES | ELFOGAD FOGLAL | ELUTASIT FOGLAL | KERES_BEJOVO HOL | VALASZOL KERES_BEJOVO | KERES_BEJOVO HIRDETES | VALASZOL UGYFEL | ELFOGAD MEGTEKINTES KERES_BEJOVO | ELFOGAD KERES_BEJOVO",
        pelda: {
            hu: "valaki meg akarja nezni a lakasom | hol fogadom el a megtekintest | mas idopontot javasolnek az erdeklodonek | jott egy keres a hirdetesemre",
            ro: "cineva vrea sa vada apartamentul meu | unde accept vizionarea | vreau sa propun alta ora",
            en: "someone wants to see my flat | where do i accept a viewing | suggest another time to the buyer"
        },
        v: [
            c => `${c.iroda ? "**{wsEnter} → {wsNav5_ma}** (vagy a Megkeresések)" : "**{#ugyek}**"}: a kérésnél kattints a neked jó időpontra, és kész, be is kerül a naptárba. Ha egyik sem jó: **{mkPropose}**. Ha nem szeretnéd fogadni, el is utasíthatod.\n\nAz érdeklődő minden lépésről értesítést kap.`,
            c => `${c.iroda ? "**{wsEnter} → {wsNav5_ma}** (sau Solicitări)" : "**{#ugyek}**"}: la cerere apasă pe ora care îți convine și gata, intră și în calendar. Dacă niciuna nu e bună: **{mkPropose}**. O poți și refuza.\n\nCel interesat este anunțat la fiecare pas.`,
            c => `${c.iroda ? "**{wsEnter} → {wsNav5_ma}** (or Enquiries)" : "**{#ugyek}**"}: click the time that suits you and it goes straight into the calendar. If none is good: **{mkPropose}**. You can also decline.\n\nThe interested person is notified at every step.`
        ],
        gomb: [["{acNav_ugyek}", "fiok/megtekintesek", "nemIroda"], ["{wsEnter}", "iroda", "iroda"]],
        rokon: ["idopontok-beallit", "ajanlat-valasz"]
    },

    {
        id: "ajanlat-tesz",
        lap: "ajanlat",
        cim: ["Ajánlattétel", "Trimiterea unei oferte", "Making an offer"],
        minta: "AJANLAT | AJANLAT VESZ | AJANLAT IR | AJANLAT HOGYAN | AJANLAT INGATLAN | AJANLAT NEM_MEGY | AJANLAT HIRDETO | AJANLAT HOL | AJANLAT AR | AJANLAT FELAD | AJANLAT RENDEL | AJANLAT MIERT NEM_MEGY",
        pelda: {
            hu: "hogyan teszek ajanlatot | alkudni szeretnek | miert nem tudok ajanlatot tenni | olcsobban venném meg | hogyan licitalok",
            ro: "cum fac o oferta | vreau sa negociez pretul | de ce nu pot face oferta",
            en: "how do i make an offer | i want to negotiate | why cant i make an offer"
        },
        v: [
            "A hirdetés oldalán az **{ofMake}** gombbal. Akkor jelenik meg, ha már kapcsolatban vagy a hirdetővel: elfogadta a megtekintésedet, válaszolt az üzenetedre, vagy meghívott.\n\nEzután elfogadja, elutasítja, vagy ellenajánlatot tesz, és te mindenről értesítést kapsz. Az ajánlat nem kötelező érvényű.",
            "Pe pagina anunțului, cu butonul **{ofMake}**. Apare după ce ai luat legătura cu vânzătorul: ți-a acceptat vizionarea, ți-a răspuns la mesaj sau te-a invitat.\n\nApoi el acceptă, refuză sau face o contraofertă, iar tu ești anunțat de fiecare dată. Oferta nu este obligatorie juridic.",
            "On the listing's page with the **{ofMake}** button. It appears once you are in contact with the advertiser: they accepted your viewing, replied to your message, or invited you.\n\nThey then accept, decline or make a counter-offer, and you are notified every time. The offer is not binding."
        ],
        gomb: [["{acNav_ajanlatok}", "fiok/ajanlatok"], ["{menuIngatlanok}", "properties"]],
        rokon: ["ajanlat-kotelez", "ajanlat-visszavon", "megtekintes-foglal"]
    },

    {
        id: "ajanlat-visszavon",
        cim: ["Ajánlat visszavonása", "Retragerea ofertei", "Withdrawing an offer"],
        minta: "VISSZAVON AJANLAT | LEMOND AJANLAT | TOROL AJANLAT | MODOSIT AJANLAT | VISSZAVON AJANLAT HOL",
        pelda: { hu: "meggondoltam magam az ajanlattal | rossz osszeget irtam az ajanlatba", ro: "m am razgandit cu oferta | am scris suma gresita in oferta", en: "i changed my mind about my offer | i entered the wrong amount in the offer" },
        v: [
            "**{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**: az ajánlatodnál **{ofWithdraw}**. Addig teheted meg, amíg el nem fogadták, és következménye nincs. Ha más összeget adnál, vond vissza, és tegyél újat.",
            "**{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**: la oferta ta **{ofWithdraw}**. O poți face până este acceptată, fără consecințe. Dacă vrei altă sumă, retrage-o și fă una nouă.",
            "**{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**: press **{ofWithdraw}** at your offer. You can do this until it is accepted, without consequences. To change the amount, withdraw it and make a new one."
        ],
        gomb: [["{acNav_ajanlatok}", "fiok/ajanlatok"]],
        rokon: ["ajanlat-tesz", "ajanlat-kotelez"]
    },

    {
        id: "ajanlat-valasz",
        cim: ["Ajánlat jött a hirdetésemre", "Am primit o ofertă", "I received an offer"],
        minta: "ELFOGAD AJANLAT | ELLENAJANLAT | ELLENAJANLAT HOGYAN | ELLENAJANLAT ELFOGAD | ELLENAJANLAT KERES_BEJOVO | ELUTASIT AJANLAT | VALASZOL AJANLAT | AJANLAT KERES_BEJOVO | AJANLAT KERES_BEJOVO HOL | AJANLAT LISTAZ | AJANLAT VEVO | AJANLAT HIRDETES ENYEM | AJANLAT KERES_BEJOVO INGATLAN ENYEM | AJANLAT KERES_BEJOVO MI_LESZ | MI_LESZ ELFOGAD AJANLAT",
        pelda: {
            hu: "ajanlatot kaptam a lakasomra | hogyan teszek ellenajanlatot | hol latom ki mennyit ajanlott",
            ro: "am primit oferta pentru casa mea | cum fac contraoferta | unde vad ofertele",
            en: "i received an offer for my flat | how do i make a counter offer | where do i see the offers"
        },
        v: [
            c => `${c.iroda ? "**{wsEnter}**, a Megkeresések között" : "**{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**"}: itt **{ofAccept}**, **{ofCounter}** vagy **{ofReject}**. A vevő rögtön értesítést kap.\n\nAz elfogadás sem kötelez az eladásra: az adásvétel csak a közjegyzői szerződéssel jön létre.`,
            c => `${c.iroda ? "**{wsEnter}**, la Solicitări" : "**{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**"}: aici **{ofAccept}**, **{ofCounter}** sau **{ofReject}**. Cumpărătorul este anunțat imediat.\n\nNici acceptarea nu te obligă să vinzi: vânzarea se încheie doar prin contract la notar.`,
            c => `${c.iroda ? "**{wsEnter}**, under Enquiries" : "**{menuFiok} → {acNav_ugyek} → {acNav_ajanlatok}**"}: choose **{ofAccept}**, **{ofCounter}** or **{ofReject}**. The buyer is notified at once.\n\nEven accepting does not oblige you to sell: a sale only happens with a contract at the notary.`
        ],
        gomb: [["{acNav_ajanlatok}", "fiok/ajanlatok", "nemIroda"], ["{wsEnter}", "iroda", "iroda"]],
        rokon: ["ajanlat-kotelez", "vasarlas-menete"]
    },

    {
        id: "ajanlat-kotelez",
        cim: ["Kötelez valamire az ajánlat?", "Oferta mă obligă la ceva?", "Is an offer binding?"],
        minta: "KOTELEZO AJANLAT | KELL AJANLAT VESZ | KELL AJANLAT | KOTELEZO AJANLAT ELFOGAD | KOTELEZO FOGLAL | KOTELEZO MEGTEKINTES | KOTELEZO AJANLAT VESZ | ELFOGAD AJANLAT ELAD KELL | ELFOGAD AJANLAT KELL | ELFOGAD AJANLAT ELAD | KOTELEZO ELFOGAD AJANLAT ELAD",
        pelda: { hu: "ha ajanlatot teszek meg kell vennem | kotelezo ervenyu az ajanlat", ro: "daca fac oferta trebuie sa cumpar | oferta este obligatorie", en: "do i have to buy if i make an offer | is the offer legally binding" },
        v: [
            "Nem. Az ajánlat csak szándéknyilatkozat, amíg el nem fogadták, visszavonhatod, és az elfogadása sem kötelez senkit. Az adásvétel csak a közjegyzőnél kötött szerződéssel jön létre.",
            "Nu. Oferta este doar o declarație de intenție, o poți retrage până este acceptată, iar acceptarea ei nu obligă pe nimeni. Vânzarea se încheie doar prin contract la notar.",
            "No. An offer only states your intention, you can withdraw it until it is accepted, and even accepting it binds nobody. A sale only happens with a contract signed at the notary."
        ],
        rokon: ["ajanlat-tesz", "vasarlas-menete"]
    },

    {
        id: "naptar",
        cim: ["Megtekintés a naptáramban", "Vizionarea în calendarul meu", "Adding a viewing to my calendar"],
        minta: "NAPTAR | NAPTAR MEGTEKINTES | NAPTAR FELVESZ MEGTEKINTES | NAPTAR HOGYAN | NAPTAR FELVESZ | NAPTAR HOL | NAPTAR FELTOLT",
        pelda: { hu: "hogyan teszem be a google naptaramba az idopontot", ro: "cum adaug programarea in calendarul google", en: "add the appointment to my google calendar" },
        v: [
            c => `**{#ugyek}**: az elfogadott időpontnál **{mkAddCal}**. Letöltődik egy kis fájl, amit a telefonod vagy a géped naptára megnyit.${c.iroda ? "\n\nAz iroda közös naptára itt van: **{wsEnter} → {wsNav_naptar}**." : ""}`,
            c => `**{#ugyek}**: la programarea acceptată **{mkAddCal}**. Se descarcă un fișier mic pe care calendarul telefonului sau al calculatorului îl deschide.${c.iroda ? "\n\nCalendarul comun al agenției este aici: **{wsEnter} → {wsNav_naptar}**." : ""}`,
            c => `**{#ugyek}**: press **{mkAddCal}** at the accepted appointment. It downloads a small file that your phone's or computer's calendar opens.${c.iroda ? "\n\nThe agency's shared calendar is here: **{wsEnter} → {wsNav_naptar}**." : ""}`
        ],
        gomb: [["{acNav_ugyek}", "fiok/megtekintesek"], ["{wsNav_naptar}", "iroda", "iroda"]],
        rokon: ["megtekintes-lemond", "idopontok-beallit"]
    },

    {
        id: "ertesites-beallit",
        cim: ["Értesítések beállítása", "Setarea notificărilor", "Notification settings"],
        minta: "ERTESIT | ERTESIT BEKAPCSOL | ERTESIT MODOSIT | ERTESIT HOL | ERTESIT EMAIL | ERTESIT EMAIL BEKAPCSOL | ERTESIT HOGYAN | ERTESIT KEDVENC | ERTESIT AR | ERTESIT KEDVENC AR | EMAIL BEKAPCSOL | ERTESIT ELOZMENY | GYAKORISAG EMAIL | GYAKORISAG ERTESIT | GYAKORISAG EMAIL ERTESIT | MODOSIT ERTESIT EMAIL",
        pelda: {
            hu: "milyen gyakran kapjak emailt | hol allitom be mirol kapjak levelet | szoljatok ha csokken az ara egy kedvencemnek | naponta egyszer kerem az emaileket",
            ro: "unde setez ce notificari primesc | anuntati ma cand scade pretul | vreau email o data pe zi",
            en: "where do i choose what i am notified about | tell me when the price drops | i want one email a day"
        },
        v: [
            "**{#ertesites}**: külön beállíthatod, miről szóljunk (mentett keresések, kedvencek ára, üzenetek…), hogy az oldalon vagy e-mailben, és hogy azonnal, naponta vagy hetente.\n\nAz értesítéseket fent a csengőnél találod.",
            "**{#ertesites}**: alegi separat despre ce te anunțăm (căutări salvate, prețul favoritelor, mesaje…), pe site sau prin e-mail, imediat, zilnic sau săptămânal.\n\nNotificările le găsești sus, la clopoțel.",
            "**{#ertesites}**: choose separately what we notify you about (saved searches, favourites' prices, messages…), on the site or by e-mail, instantly, daily or weekly.\n\nYou find your notifications under the bell at the top."
        ],
        gomb: [["{acNav_ertesitesBeall}", "fiok/ertesitesBeall"]],
        rokon: ["ertesites-ki", "kereses-ment", "nem-jon-email"]
    },

    {
        id: "ertesites-ki",
        cim: ["Leiratkozás az e-mailekről", "Dezabonare de la e-mailuri", "Unsubscribing from e-mails"],
        minta: "KIKAPCSOL ERTESIT | KIKAPCSOL EMAIL | LEMOND ERTESIT | LEMOND EMAIL | KIKAPCSOL ERTESIT EMAIL | TOROL ERTESIT | TOROL EMAIL | KIKAPCSOL UZENET | KIKAPCSOL ERTESIT HOL | KIKAPCSOL EMAIL HOGYAN | KIKAPCSOL | KIKAPCSOL AJANLAT | KIKAPCSOL KERES | KIKAPCSOL GYAKORISAG EMAIL | LEMOND KIKAPCSOL",
        pelda: {
            hu: "tul sok emailt kuldtok | nem kerek tobb levelet | leiratkozom a hirlevelrol | ne kuldjetek tobb ertesitest | zavarnak az emailek",
            ro: "primesc prea multe emailuri | nu mai vreau emailuri | ma dezabonez",
            en: "i get too many emails | stop sending me emails | unsubscribe me"
        },
        v: [
            "A leggyorsabb: bármelyik levelünk alján kattints a leiratkozó linkre.\n\nHa csak egy részét nem kéred: **{#ertesites}**, és ami nem kell, ott válaszd ezt: **{ntfFreq_ki}**. Az oldalon belüli értesítések ettől megmaradhatnak.",
            "Cel mai rapid: apasă linkul de dezabonare din josul oricărui e-mail de la noi.\n\nDacă vrei să oprești doar o parte: **{#ertesites}**, iar la ce nu dorești alege **{ntfFreq_ki}**. Notificările de pe site pot rămâne pornite.",
            "The quickest way: click the unsubscribe link at the bottom of any of our e-mails.\n\nTo stop only some of them: **{#ertesites}**, and choose **{ntfFreq_ki}** for what you do not need. Notifications on the site can stay on."
        ],
        gomb: [["{acNav_ertesitesBeall}", "fiok/ertesitesBeall"]],
        rokon: ["kereses-torol", "ertesites-beallit"]
    },

    {
        id: "nem-jon-email",
        gond: true,
        cim: ["Nem jön meg az e-mail", "Nu primesc e-mailul", "E-mails aren't arriving"],
        minta: "NEM_JON EMAIL | NEM_JON ERTESIT | EMAIL NEM_MEGY | NEM_JON | EMAIL NEM_LATSZIK | NEM_JON EMAIL JELSZO | NEM_JON EMAIL REGISZTRAL | ERTESIT NEM_MEGY",
        pelda: {
            hu: "nem kaptam meg az emailt | nem jott meg a visszaigazolo level | nem kapok ertesitest | nem kuldtetek emailt",
            ro: "nu am primit emailul | nu ajung notificarile | nu mi ati trimis email",
            en: "i did not get the email | the confirmation email hasnt arrived | im not getting notifications"
        },
        v: [
            c => !c.mail ? "Az e-mail-küldés most szünetel, ezért nem jött meg. Az értesítéseket addig is látod fent, a csengőnél." :
                "Nézd meg ezeket:\n\n1. A **spam** és a promóciók mappa. Ha ott van, jelöld „nem spam”-nek.\n2. Jó e-mail cím van-e a fiókodban: **{#profil}**.\n3. Nincs-e kikapcsolva az adott levél: **{#ertesites}**.\n\nAz értesítések e-mail nélkül is ott vannak fent, a csengőnél.",
            c => !c.mail ? "Trimiterea e-mailurilor este oprită momentan, de aceea nu a ajuns. Până atunci vezi notificările sus, la clopoțel." :
                "Verifică:\n\n1. Folderele **spam** și promoții. Dacă e acolo, marchează-l ca „nu este spam”.\n2. Dacă adresa de e-mail din cont este corectă: **{#profil}**.\n3. Dacă nu cumva este oprit tipul respectiv de mesaj: **{#ertesites}**.\n\nNotificările le vezi și fără e-mail, sus, la clopoțel.",
            c => !c.mail ? "Sending e-mails is paused at the moment, which is why it did not arrive. Until then you can see notifications at the top, under the bell." :
                "Check these:\n\n1. Your **spam** and promotions folders. If it is there, mark it as “not spam”.\n2. The e-mail address in your account: **{#profil}**.\n3. That this type of e-mail is not switched off: **{#ertesites}**.\n\nNotifications are also there without e-mail, under the bell at the top."
        ],
        gomb: [["{acNav_profil}", "fiok/profil"], ["{acNav_ertesitesBeall}", "fiok/ertesitesBeall"]],
        kapcsolat: true,
        rokon: ["jelszo-elfelejtett", "ertesites-beallit"]
    }

];
