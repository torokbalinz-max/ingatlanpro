// ============================================================
//  A segítő témái: ingatlanirodák és a munkaterület
// ============================================================

module.exports = [

    {
        id: "iroda-regisztral",
        cim: ["Iroda regisztrálása", "Înregistrarea agenției", "Registering an agency"],
        minta: "REGISZTRAL IRODA | FELVESZ IRODA | FELAD IRODA | IRODA HOGYAN REGISZTRAL | REGISZTRAL UGYNOK | IRODA CSATLAKOZ | IRODA RENDEL | REGISZTRAL IRODA HOL | CEGADAT IRODA | REGISZTRAL IRODA CEGADAT",
        pelda: {
            hu: "hogyan regisztralom az irodamat | ingatlanos vagyok hogyan csatlakozom | ceget szeretnek letrehozni | ugynokkent szeretnek hirdetni",
            ro: "cum imi inregistrez agentia | sunt agent imobiliar cum ma alatur | vreau sa creez o agentie",
            en: "how do i register my agency | i am an estate agent how do i join | create a company profile"
        },
        v: [
            "Belépve nyisd meg az **{agDirTitle}** oldalt, és nyomd meg az **{agDirRegister}** gombot. Írd be az adószámot (CUI), a hivatalos adatokat az ANAF-ból kitöltjük, te csak a nevet, a telefont és a logót adod meg.\n\nJóváhagyás után jelenik meg a listában, általában egy napon belül. Addig is dolgozhatsz benne.",
            "Autentificat, deschide pagina **{agDirTitle}** și apasă **{agDirRegister}**. Scrie CUI-ul, datele oficiale le completăm din ANAF, tu adaugi doar numele, telefonul și logoul.\n\nApare în listă după aprobare, de obicei într-o zi. Până atunci poți deja lucra în ea.",
            "Sign in, open the **{agDirTitle}** page and press **{agDirRegister}**. Enter the tax number (CUI); we fill in the official data from ANAF, you only add the name, phone and logo.\n\nIt appears in the directory after approval, usually within a day. You can already work in it until then."
        ],
        gomb: [["{agDirRegister}", "iroda/uj"], ["{agDirTitle}", "irodak"]],
        rokon: ["munkaterulet", "kollega-hozzaad", "arak"]
    },

    {
        id: "iroda-jovahagyas",
        cim: ["Mikor hagyják jóvá az irodát?", "Când se aprobă agenția?", "When is my agency approved?"],
        minta: "ELFOGAD IRODA | MIKOR IRODA | IRODA NEM_LATSZIK | MIKOR ELFOGAD IRODA | IRODA KOVET | ELFOGAD IRODA NEM_JON | ELLENORIZ IRODA | MIKOR REGISZTRAL IRODA | REGISZTRAL IRODA MULT | REGISZTRAL MULT IRODA NEM_LATSZIK | LEJAR REGISZTRAL IRODA",
        pelda: { hu: "regisztraltam az irodat de nem latszik a listaban | mikor hagyjatok jova az irodamat", ro: "am inregistrat agentia dar nu apare in lista | cand aprobati agentia", en: "i registered my agency but its not in the list | when will you approve my agency" },
        v: [
            "Általában egy munkanapon belül átnézzük, és értesítést kapsz. Addig is dolgozhatsz a munkaterületen, és adhatsz fel hirdetést. Ha az iroda neve vagy adószáma később változik, újra jóvá kell hagynunk.\n\nHa két napnál tovább tart, írj nekünk.",
            "De obicei o verificăm într-o zi lucrătoare și primești o notificare. Până atunci poți lucra în spațiul de lucru și poți publica anunțuri. Dacă se schimbă ulterior numele sau CUI-ul, trebuie aprobată din nou.\n\nDacă durează mai mult de două zile, scrie-ne.",
            "We usually review it within a working day and notify you. You can already use the workspace and post listings until then. If the agency's name or tax number changes later, it has to be approved again.\n\nIf it takes longer than two days, write to us."
        ],
        kapcsolat: true,
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["iroda-regisztral", "munkaterulet"]
    },

    {
        id: "munkaterulet",
        cim: ["A munkaterület", "Spațiul de lucru", "The workspace"],
        minta: "IRODA MI_AZ | IRODA HOGYAN | IRODA HOL | IRODA OLDAL | UGYFEL MI_AZ",
        pelda: {
            hu: "mi az a munkaterulet | hogyan hasznaljam az irodai feluletet | hol a munkaterulet | mit tud a crm",
            ro: "ce este spatiul de lucru | cum folosesc interfata agentiei | ce poate crm ul",
            en: "what is the workspace | how do i use the agency area | what can the crm do"
        },
        v: [
            "Az irodák saját felülete, fent a **{wsEnter}** gombbal nyílik (csak irodatagoknak):\n\n- **{wsNav5_ma}**: ki vár válaszra, mi a mai program\n- **{wkBuyers}** és **{wkSellers}**: ki hol tart, mi a következő lépés\n- **{wkProps}**: érdeklődők és ajánlatok ingatlanonként\n- **{wsNav_naptar}**: időpontok és feladatok\n- **{wsGrp_agency}**: csapat, adatok, csomag",
            "Este interfața agențiilor, se deschide sus cu butonul **{wsEnter}** (doar pentru membrii unei agenții):\n\n- **{wsNav5_ma}**: cine așteaptă răspuns, programul de azi\n- **{wkBuyers}** și **{wkSellers}**: cine unde a ajuns, care e pasul următor\n- **{wkProps}**: interesați și oferte pentru fiecare proprietate\n- **{wsNav_naptar}**: programări și sarcini\n- **{wsGrp_agency}**: echipa, datele, pachetul",
            "The agencies' own area, opened with **{wsEnter}** at the top (for agency members only):\n\n- **{wsNav5_ma}**: who is waiting for a reply, today's schedule\n- **{wkBuyers}** and **{wkSellers}**: who is at which stage, what comes next\n- **{wkProps}**: interested people and offers for each property\n- **{wsNav_naptar}**: appointments and tasks\n- **{wsGrp_agency}**: team, details, plan"
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"], ["{agDirRegister}", "iroda/uj", "nemIroda"]],
        rokon: ["ugyfel-felvesz", "kollega-hozzaad", "iroda-hirdetesek"]
    },

    {
        id: "kollega-hozzaad",
        cim: ["Kolléga meghívása", "Invitarea unui coleg", "Inviting a colleague"],
        minta: "FELVESZ UGYNOK | FELVESZ UGYNOK IRODA | UGYNOK BELEP | FELVESZ UGYNOK HOGYAN | UGYNOK HANY | UGYNOK FELHASZNALO | REGISZTRAL UGYNOK IRODA | UGYNOK NEM_JON | UGYNOK MODOSIT",
        pelda: {
            hu: "hogyan adok hozza ugynokot | meghivom a kollegamat | nem kapta meg a meghivot a kollegam | hany ugynokom lehet",
            ro: "cum adaug un agent | invit un coleg | colegul nu a primit invitatia | cati agenti pot avea",
            en: "how do i add an agent | invite my colleague | my colleague didnt get the invitation | how many agents can i have"
        },
        v: [
            "**{wsEnter} → {wsGrp_agency} → {wsNav_csapat}**, majd **{agAddAgent}**: név, telefon, e-mail. Ha belépést is adsz neki, e-mailben meghívót kap. Ha még nincs fiókja, ezzel az e-mail címmel regisztráljon, és a meghívó belépés után ott várja.\n\nBelépés nélkül, csak kapcsolattartóként bárkit felvehetsz. Hány belépőtök lehet, az a csomagtól függ. Mindezt az iroda vezetője teheti meg.",
            "**{wsEnter} → {wsGrp_agency} → {wsNav_csapat}**, apoi **{agAddAgent}**: nume, telefon, e-mail. Dacă îi dai și acces, primește o invitație pe e-mail. Dacă nu are cont, să se înregistreze cu această adresă și găsește invitația după autentificare.\n\nCa simplă persoană de contact, fără acces, poți adăuga pe oricine. Numărul de accesuri depinde de pachet. Doar managerul agenției poate face asta.",
            "**{wsEnter} → {wsGrp_agency} → {wsNav_csapat}**, then **{agAddAgent}**: name, phone, e-mail. If you give them access, they get an invitation by e-mail. If they have no account yet, they should register with that address and will find the invitation after signing in.\n\nYou can add anyone as a contact without access. The number of logins depends on your plan. Only the agency's manager can do this."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["kollega-eltavolit", "munkaterulet"]
    },

    {
        id: "kollega-eltavolit",
        cim: ["Kolléga eltávolítása", "Eliminarea unui coleg", "Removing a colleague"],
        minta: "TOROL UGYNOK | TOROL UGYNOK IRODA | KIKAPCSOL UGYNOK | LEMOND UGYNOK | KILEP UGYNOK",
        pelda: { hu: "elment egy kollegam hogyan veszem ki | ugynok hozzaferesenek megvonasa", ro: "a plecat un coleg cum il scot | retrag accesul unui agent", en: "a colleague left how do i remove them | revoke an agents access" },
        v: [
            "**{wsEnter} → {wsGrp_agency} → {wsNav_csapat}**: a neve melletti három pontnál **{wsRevoke}** (a névjegye megmarad a hirdetéseken), vagy **{detailDelete}**. Az ügyfelei és a hirdetései az irodánál maradnak, utána oszd ki őket másnak.",
            "**{wsEnter} → {wsGrp_agency} → {wsNav_csapat}**: la cele trei puncte de lângă nume alege **{wsRevoke}** (datele de contact rămân pe anunțuri) sau **{detailDelete}**. Clienții și anunțurile rămân la agenție; repartizează-le apoi altcuiva.",
            "**{wsEnter} → {wsGrp_agency} → {wsNav_csapat}**: from the three dots next to the name choose **{wsRevoke}** (their contact card stays on the listings) or **{detailDelete}**. Their clients and listings stay with the agency; assign them to someone else afterwards."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["kollega-hozzaad", "iroda-hirdetesek"]
    },

    {
        id: "ugyfel-felvesz",
        cim: ["Új ügyfél felvétele", "Adăugarea unui client", "Adding a client"],
        minta: "FELVESZ UGYFEL | UGYFEL | UGYFEL HOGYAN | UGYFEL HOL | FELVESZ UGYFEL HOGYAN | REGISZTRAL UGYFEL | UGYFEL MODOSIT | UGYFEL TOROL | UGYFEL KERES | FELVESZ VEVO | UGYFEL KOVET",
        pelda: {
            hu: "hogyan veszek fel uj vevot | uj elado rogzitese | hol latom az ugyfeleimet | hogyan keresek meg egy ugyfelet telefonszam alapjan",
            ro: "cum adaug un cumparator nou | unde vad clientii mei | caut un client dupa telefon",
            en: "how do i add a new buyer | where are my clients | find a client by phone number"
        },
        v: [
            "A munkaterületen fent az **{wkNew}** gomb, majd **{wkNewBuyer}** vagy **{wkNewSeller}**. Elég egy név és egy telefonszám, a többit később is beírhatod.\n\nAz ügyfél lapján mindig felül van a következő lépés. Keresni a nagyítóval lehet, név, telefonszám, cím vagy IP-kód szerint.",
            "În spațiul de lucru, sus, butonul **{wkNew}**, apoi **{wkNewBuyer}** sau **{wkNewSeller}**. Ajung un nume și un telefon, restul completezi mai târziu.\n\nPe pagina clientului, pasul următor este mereu sus. Cauți cu lupa, după nume, telefon, adresă sau cod IP.",
            "In the workspace press **{wkNew}** at the top, then **{wkNewBuyer}** or **{wkNewSeller}**. A name and a phone number are enough, you can fill in the rest later.\n\nThe next step is always at the top of the client's page. Use the magnifier to search by name, phone, address or IP code."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["iratok", "ugyfel-export", "iroda-naptar"]
    },

    {
        id: "iratok",
        cim: ["Iratok bekérése az ügyféltől", "Cererea actelor de la client", "Requesting documents"],
        minta: "IRAT UGYFEL | IRAT | IRAT FELTOLT | IRAT IRODA | IRAT KERES | IRAT HOL | IRAT IR UGYFEL | IRAT HOGYAN | IRAT IR",
        pelda: { hu: "hogyan kerem be az iratokat az eladotol | milyen papirok kellenek az eladashoz | az ugyfelem hol toltheti fel a dokumentumokat", ro: "cum cer actele de la vanzator | ce acte sunt necesare la vanzare | unde incarca clientul documentele", en: "how do i request documents from the seller | what papers are needed for a sale | where can my client upload documents" },
        v: [
            c => c.iroda ? "Az ügyfél lapján indíts iratlistát, és küldd el neki a titkos linket. Ott látja, mi hiányzik, és fiók nélkül is feltöltheti. Amit beküld, a **{wsNav5_ma}** oldalon jelezzük." :
                "Eladáshoz általában ez kell: személyi, tulajdonjogi okirat, telekkönyvi kivonat, kataszteri dokumentáció, energetikai tanúsítvány, adóigazolás, társasháznál közös költség igazolás. A pontos listát a közjegyző mondja meg.\n\nHa mi adjuk el az ingatlanod, az **{el_menu}** oldalon töltheted fel őket.",
            c => c.iroda ? "Pe pagina clientului pornește o listă de acte și trimite-i linkul secret. Acolo vede ce lipsește și poate încărca fără cont. Ce trimite îți semnalăm la **{wsNav5_ma}**." :
                "Pentru vânzare ai nevoie de obicei de: act de identitate, act de proprietate, extras de carte funciară, documentație cadastrală, certificat energetic, certificat fiscal, iar la bloc adeverință de la asociație. Lista exactă o spune notarul.\n\nDacă vindem noi proprietatea, le încarci pe pagina **{el_menu}**.",
            c => c.iroda ? "On the client's page start a document list and send them the secret link. They see what is missing and can upload without an account. What they send shows up under **{wsNav5_ma}**." :
                "For a sale you usually need: ID, proof of ownership, a land register extract, cadastral documents, an energy certificate, a tax certificate, and for a flat a statement from the owners' association. The notary gives you the exact list.\n\nIf we are selling your property, upload them on the **{el_menu}** page."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["vasarlas-menete", "ugyfel-felvesz"]
    },

    {
        id: "iroda-hirdetesek",
        cim: ["Az iroda hirdetéseinek kezelése", "Gestionarea anunțurilor agenției", "Managing agency listings"],
        minta: "HIRDETES IRODA | MAPPA | MAPPA HIRDETES | ELKELT HIRDETES IRODA | HIRDETES IRODA HOL | MODOSIT HIRDETES IRODA | HIRDETES UGYNOK | ATHELYEZ HIRDETES UGYNOK | MAPPA IRODA | TOROL HIRDETES IRODA | ATHELYEZ MAPPA",
        pelda: { hu: "hogyan jelolom eladottnak a hirdetest | hirdetesek mappakba rendezese | hirdetes atadasa masik ugynoknek | archivalas", ro: "cum marchez un anunt ca vandut | organizez anunturile in dosare | dau anuntul altui agent | arhivare", en: "how do i mark a listing as sold | organise listings into folders | assign a listing to another agent | archive" },
        v: [
            "**{wsEnter} → {wkProps}**. Egy ingatlant megnyitva jelölheted, hogy **{wkMarkSold}**.\n\nA **{wkPropsManage}** fülön egyszerre több hirdetést is kijelölhetsz: mappába tenni, másik ügynöknek adni, archiválni vagy eladottnak jelölni.",
            "**{wsEnter} → {wkProps}**. Deschide o proprietate și o poți marca **{wkMarkSold}**.\n\nLa **{wkPropsManage}** poți selecta mai multe anunțuri odată: le muți în dosare, le dai altui agent, le arhivezi sau le marchezi vândute.",
            "**{wsEnter} → {wkProps}**. Open a property to mark it **{wkMarkSold}**.\n\nUnder **{wkPropsManage}** you can select several listings at once: put them in folders, assign them to another agent, archive them or mark them sold."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["hirdetes-atvisz", "munkaterulet"]
    },

    {
        id: "hirdetes-atvisz",
        cim: ["Hirdetéseim átvitele az irodához", "Mutarea anunțurilor la agenție", "Moving my listings to the agency"],
        minta: "ATHELYEZ HIRDETES IRODA | ATHELYEZ HIRDETES | FELVESZ HIRDETES IRODA",
        pelda: { hu: "maganszemelykent adtam fel de az irodahoz tartozik | a regi hirdeteseimet az irodahoz szeretnem tenni", ro: "am publicat ca persoana fizica dar apartine agentiei | mut anunturile vechi la agentie", en: "i posted it privately but it belongs to the agency | move my old listings to my agency" },
        v: [
            "Egy hirdetésnél: **{#hirdetesek}**, **{detailEdit}**, és a „{agPostedAs}” mezőnél válaszd az irodát.\n\nHa az irodának még egy hirdetése sincs, az összeset egyszerre is átviheted: **{wsEnter} → {wkProps} → {wkPropsManage}**, **{agTakeOver}**.",
            "Pentru un anunț: **{#hirdetesek}**, **{detailEdit}**, iar la „{agPostedAs}” alege agenția.\n\nDacă agenția nu are încă niciun anunț, le poți muta pe toate odată: **{wsEnter} → {wkProps} → {wkPropsManage}**, **{agTakeOver}**.",
            "For one listing: **{#hirdetesek}**, **{detailEdit}**, and choose the agency at “{agPostedAs}”\n\nIf the agency has no listings yet, you can move all of them at once: **{wsEnter} → {wkProps} → {wkPropsManage}**, **{agTakeOver}**."
        ],
        gomb: [["{accTabListings}", "fiok/hirdetesek"], ["{wsEnter}", "iroda", "iroda"]],
        rokon: ["iroda-hirdetesek"]
    },

    {
        id: "ugyfel-export",
        cim: ["Ügyfelek letöltése", "Descărcarea clienților", "Exporting clients"],
        minta: "LETOLT UGYFEL | LETOLT IRODA | LETOLT UGYFEL HOGYAN | FELTOLT UGYFEL",
        pelda: { hu: "ugyfeleim excelbe | exportalni szeretnem az ugyfeleket", ro: "clientii in excel | export clienti", en: "my clients in excel | export clients" },
        v: [
            "A munkaterületen a **{wkBuyers}** vagy a **{wkSellers}** oldalon, a három pontnál: **{wkExport}**. A fájl Excelben is megnyílik.",
            "În spațiul de lucru, la **{wkBuyers}** sau **{wkSellers}**, la cele trei puncte: **{wkExport}**. Fișierul se deschide și în Excel.",
            "In the workspace under **{wkBuyers}** or **{wkSellers}**, at the three dots: **{wkExport}**. The file opens in Excel too."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["ugyfel-felvesz", "adat-letoltes"]
    },

    {
        id: "iroda-naptar",
        cim: ["Az iroda naptára", "Calendarul agenției", "The agency calendar"],
        minta: "NAPTAR IRODA | NAPTAR UGYFEL | NAPTAR UGYNOK | MEGTEKINTES IRODA | FOGLAL MEGTEKINTES UGYFEL | FELVESZ MEGTEKINTES | NAPTAR MODOSIT",
        pelda: { hu: "hogyan irok be egy idopontot az ugyfelnek | feladat felvetele a naptarba | kozos naptar a kollegakkal", ro: "cum adaug o programare pentru client | calendar comun cu colegii", en: "how do i add an appointment for a client | shared calendar with colleagues" },
        v: [
            "**{wsEnter} → {wsNav_naptar}**: az iroda összes időpontja és feladata, hétről hétre. Újat az **{wkNew}** gombbal vagy az ügyfél lapjáról vehetsz fel.\n\nUgyanitt állíthatod be, mikor foglalhatnak maguktól megtekintést az érdeklődők.",
            "**{wsEnter} → {wsNav_naptar}**: toate programările și sarcinile agenției, pe săptămâni. Adaugi una nouă cu **{wkNew}** sau din pagina clientului.\n\nTot aici setezi când se pot programa singuri cei interesați.",
            "**{wsEnter} → {wsNav_naptar}**: all of the agency's appointments and tasks, week by week. Add one with **{wkNew}** or from the client's page.\n\nThis is also where you set when buyers can book viewings by themselves."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["idopontok-beallit", "ugyfel-felvesz"]
    },

    {
        id: "iroda-adatok",
        cim: ["Az iroda adatai, logója", "Datele și logoul agenției", "Agency details and logo"],
        minta: "MODOSIT IRODA | MODOSIT IRODA NEV | IRODA NEV | FELTOLT IRODA KEP | IRODA KEP | IRODA TELEFON | IRODA EMAIL | IRODA HELY | IRODA MODOSIT HOL | CEGADAT MODOSIT IRODA",
        pelda: { hu: "hogyan cserelem ki az iroda logojat | megvaltozott az irodank telefonszama | iroda neve modositasa", ro: "cum schimb logoul agentiei | s a schimbat telefonul agentiei", en: "how do i change the agency logo | our office phone number changed" },
        v: [
            "**{wsEnter} → {wsGrp_agency} → {wsNav_iroda}**: név, telefon, e-mail, weboldal, logó, bemutatkozás. Ez látszik rólatok a nyilvános oldalon. Csak az iroda vezetője módosíthatja; ha a név vagy az adószám változik, újra jóváhagyjuk.",
            "**{wsEnter} → {wsGrp_agency} → {wsNav_iroda}**: nume, telefon, e-mail, site, logo, descriere. Acestea apar pe pagina publică. Le poate modifica doar managerul; dacă se schimbă numele sau CUI-ul, aprobăm din nou.",
            "**{wsEnter} → {wsGrp_agency} → {wsNav_iroda}**: name, phone, e-mail, website, logo, description. This is what your public page shows. Only the manager can change it; if the name or tax number changes, we approve it again."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["iroda-kilep", "kollega-hozzaad"]
    },

    {
        id: "iroda-kilep",
        cim: ["Kilépés az irodából, iroda törlése", "Părăsirea sau ștergerea agenției", "Leaving or deleting an agency"],
        minta: "KILEP IRODA | TOROL IRODA | LEMOND IRODA | KILEP IRODA HOGYAN | TOROL IRODA HOGYAN",
        pelda: { hu: "nem dolgozom mar az irodanal | meg akarom szuntetni az irodat", ro: "nu mai lucrez la agentie | vreau sa inchid agentia", en: "i no longer work for the agency | close the agency" },
        v: [
            "**{wsEnter} → {wsGrp_agency}**: ügynökként itt a **{agLeave}** gomb, vezetőként az **{wsNav_iroda}** lapon az **{agDeleteBtn}**. A hirdetések nem vesznek el, annál maradnak, aki feladta őket.\n\nHa az irodának aktív csomagja van, előbb azt mondd le.",
            "**{wsEnter} → {wsGrp_agency}**: ca agent găsești aici **{agLeave}**, iar ca manager, la **{wsNav_iroda}**, **{agDeleteBtn}**. Anunțurile nu se pierd, rămân la cel care le-a publicat.\n\nDacă agenția are un pachet activ, anulează-l mai întâi.",
            "**{wsEnter} → {wsGrp_agency}**: agents find **{agLeave}** here, managers find **{agDeleteBtn}** under **{wsNav_iroda}**. Listings are not lost, they stay with whoever posted them.\n\nIf the agency has an active plan, cancel that first."
        ],
        gomb: [["{wsEnter}", "iroda", "iroda"]],
        rokon: ["elofizetes-lemond", "hirdetes-atvisz"]
    },

    {
        id: "iroda-keres",
        cim: ["Ingatlaniroda keresése", "Găsirea unei agenții", "Finding an agency"],
        minta: "KERES IRODA | KERES UGYNOK | KAPCSOLAT IRODA | IRODA LISTAZ | IRODA LISTAZ KERES | KERES IRODA HOL | UGYNOK HOL",
        pelda: { hu: "melyik ingatlanirodat ajanljatok | hol talalok ingatlanost | irodak listaja | jo ugynokot keresek", ro: "ce agentie recomandati | unde gasesc un agent | lista agentiilor", en: "which agency do you recommend | where can i find an estate agent | list of agencies" },
        v: [
            "Az **{agDirTitle}** oldalon a nálunk regisztrált, ellenőrzött irodákat látod, az elérhetőségeikkel és a hirdetéseikkel. Név szerint és városra is kereshetsz.",
            "Pe pagina **{agDirTitle}** vezi agențiile înregistrate și verificate la noi, cu datele de contact și anunțurile lor. Poți căuta după nume și oraș.",
            "The **{agDirTitle}** page lists the agencies registered and verified with us, with their contact details and listings. You can search by name and city."
        ],
        gomb: [["{agDirTitle}", "irodak"]],
        rokon: ["eladjuk", "hirdeto-kapcsolat"]
    }

];
