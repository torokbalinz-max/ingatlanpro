// ============================================================
//  Szövegek (31. változat, 2026-12-26): munkaterület 2
//  (Ma, Vevők, Eladók, Ingatlanok, Naptár – js/crm/*.js, js/agency/agencyPage.js)
//  Az utolsó szövegfájl: néhány korábbi felirat itt kap egyszerűbb nevet.
// ============================================================

(() => {

    const V31 = {
        hu: {
            // a vevő fázisai (korábban: Aktív, Tárgyalás, Nyert)
            crmSt_aktiv: "Keres", crmSt_targyalas: "Tárgyal", crmSt_nyert: "Sikeres",
            crmFollowUpTitle: "Újra keresni: {nev}", crmStatusSaved: "Átállítva: {st}", crmOpenListing: "A hirdetés megnyitása",
            wsNav_iroda: "Adatok és csomag", wsExit: "Vissza a böngészéshez",
            crmErr_text_required: "Írd le röviden, mi történt.",

            wkNow: "most", wkUndo: "Visszavonás", wkRetry: "Próbáld újra", wkLoading: "Betöltés…", wkYes: "Igen", wkSure: "Biztos?", wkMore: "További műveletek",
            wkBack: "Vissza", wkView: "Nézet", wkFilters: "Szűrés", wkShowMore: "Még {n} mutatása", wkNoHit: "Nincs találat", wkFill: "Kitöltöm", wkThousand: "ezer",

            wkBuyers: "Vevők", wkSellers: "Eladók", wkProps: "Ingatlanok", wkInbox: "Megkeresések", wkClients: "Ügyfelek", wkAssistant: "AI asszisztens",
            wkNew: "Új", wkNewBuyer: "Új vevő", wkNewSeller: "Új eladó", wkNewListing: "Új hirdetés", wkSearch: "Keresés", wkNWaiting: "{n} megkeresés vár válaszra",
            wkSub_vevok: "Ki mit keres, hol tart, és mi vele a következő lépés.",
            wkSub_eladok: "Melyik ingatlan eladása hol tart, és hányan érdeklődnek.",
            wkSub_hirdetesek: "Melyik ingatlanra ki érdeklődik, és mikor nézik meg.",
            wkSub_kezeles: "Mappák, ügynökök, állapot: több hirdetést egyszerre is.",
            wkSub_naptar: "Időpontok és feladatok, hétről hétre.",
            wkSub_feladatok: "Amit meg kell csinálni, határidő szerint.",
            wkSub_beerkezo: "Megtekintés-kérések, ajánlatok, üzenetek és hívások a hirdetéseitekre.",
            wkSub_ajanlatok: "Megtekintés-kérések, ajánlatok, üzenetek és hívások a hirdetéseitekre.",
            wkSub_csapat: "Ki dolgozik az irodában, és kinél mennyi ügyfél van.",
            wkSub_iroda: "Ez látszik rólatok a nyilvános oldalon, és itt kezelitek a csomagot.",
            wkSub_profil: "Ez a kártya látszik a hirdetéseid mellett.",

            wkSearchTitle: "Keresés", wkSearchPh: "Név, telefonszám, cím vagy IP-kód", wkSearchHelp: "Hív valaki? Írd be a számát, és látod, ki ő, mit keres, és melyik hirdetést nézte.",
            wkAddNamed: "„{nev}” felvétele ügyfélnek",

            // Ma
            wkWaiting: "Válaszra várnak", wkTheirTurn: "Az ő válaszukra vársz", wkEarlier: "Korábbiak", wkTodo: "Teendők", wkAllTasks: "Minden feladat",
            wkSuggest: "Ne essenek ki", wkSuggestHelp: "Náluk nincs betervezve semmi. Ezt érdemes tenni:",
            wkAllDone: "Mára minden kész", wkAllDoneHint: "Nincs megválaszolatlan megkeresés, és mindenkinél be van tervezve a következő lépés.",
            wkRecent: "Legutóbb történt", wkAgenda: "Program", wkNothingToday: "Mára nincs időpont.", wkStanding: "Hol tartanak", wkListingIssues: "Javítsd a hirdetéseken",
            wkStepsLeft: "Még hátravan", wkStartTitle: "Így indulj el",
            wkStart1: "Vedd fel az első eladódat vagy vevődet. Elég egy név és egy telefonszám.",
            wkStart2: "Add meg, mikor keresed legközelebb. Ez az oldal szólni fog.",
            wkStart3: "A hirdetéseidre jövő kérések, ajánlatok és üzenetek maguktól ide érkeznek.",

            // Megkeresések
            wkAsksViewing: "{nev} megnézné: {cim}", wkOtherSlot: "Más időpontot ajánlok", wkDecline: "Elutasítom", wkDeclineTitle: "Megtekintés elutasítása", wkBusyAt: "ekkor foglalt vagy: {ido} {cim}",
            wkOffers: "{nev} {ossz} ajánlatot tett: {cim}", wkHerOffer: "{nev} ajánlata: {ossz}", wkAsking: "Irányár: {ar} {kul}", wkValidUntil: "Érvényes: {d}", wkWrote: "{nev} üzenetet írt{cim}",
            wkMakeClient: "Felveszem ügyfélnek", wkSentDocs: "{nev} iratot küldött: {mi}", wkDo_look: "Megnézem", wkReply: "Válaszolok", wkTappedPhone: "{nev} a telefonszámodra koppintott: {cim}",
            wkLeadCreated: "Felvéve, holnapra beírtam a visszahívást", wkAccepted: "Visszaigazolva: {mikor}", wkHandled: "Elintézve", wkMessages: "Üzenetek", wkCalls: "Hívások", wkNoHandled: "Még nincs elintézett megkeresés",

            // hogy sikerült
            wkHowWas: "Hogy sikerült? {nev}: {cim}", wkHowWasShort: "Hogy sikerült?", wkR_nagyon: "Érdekli", wkR_talan: "Gondolkodik", wkR_nem: "Nem érdekli", wkR_megvolt: "Megvolt",
            wkWithNote: "Megjegyzéssel", wkPickResult: "Válaszd ki, hogy sikerült.", wkNoResult: "nincs beírva, hogy sikerült",

            // feladat, bejegyzés
            wkPostpone: "Elhalasztom", wkPostponed: "Elhalasztva: {mikor}", wkF_none: "Nem kell", wkF_1: "Holnap", wkF_2: "2 nap múlva", wkF_3: "3 nap múlva", wkF_7: "Egy hét múlva", wkF_30: "Egy hónap múlva", wkF_date: "Dátum",
            wkNoTasksHint: "Feladatot itt, az ügyfél oldalán vagy az „Új” gombbal adhatsz hozzá.", wkWhen: "Mikor?", wkPickClientOpt: "Név vagy telefonszám (nem kötelező)",
            wkLogTitle: "Mi történt?", wkLogShort: "Bejegyzés", wkLogPh: "Pár szó: miről beszéltetek, mi érdekli…", wkLogDone: "Ezzel ez is kész:", wkLogNext: "Mikor keresed újra?",
            wkLogEmpty: "Írj pár szót, vagy válaszd ki, mi lett a hívásból.", wkLogBook: "Időpontot egyeztettünk", wkLoggedNext: "Rögzítve. Újra keresed: {mikor}",
            wkK_beszelt: "Beszéltünk", wkK_nem_vette_fel: "Nem vette fel", wkK_visszahiv: "Visszahív", wkCallAgain: "Újra hívni: {nev}", wkCallClient: "Felhívni: {nev}",

            // következő lépés
            wkT_kesz: "Nincs teendő", wkT_irat: "Iratot küldött be, nézd át ({db})", wkT_eredmeny: "{mi}: hogy sikerült?", wkT_ajanlat_valasz: "Válaszolj az ajánlatára: {ossz}", wkT_hivd_uj: "Új ügyfél, még nem beszéltetek. Hívd fel!",
            wkT_adasvetel: "Elfogadott ajánlat: jöhetnek a papírok és a közjegyző", wkT_ellen_var: "Az ellenajánlatodra vársz: {ossz}", wkT_dontes: "Megnézte ({cim}). Kérdezd meg, hogy döntött",
            wkT_ajanlj: "{db} ingatlanotok illik hozzá. Ajánld neki!", wkT_igeny: "Kérdezd meg, pontosan mit keres", wkT_hideg: "{napja} napja nem beszéltetek", wkT_tervezz: "Nincs következő lépés",
            wkT_el_ajanlat_jott: "Ajánlat jött: {ossz}. Beszéld meg vele", wkT_lejart: "Lejárt a megbízás ({datum})", wkT_lejar: "{nap} nap múlva lejár a megbízás",
            wkT_el_megkereses: "Egyeztess vele egy találkozót", wkT_el_talalkozo: "Írd be, miben egyeztetek meg", wkT_el_megegyezes: "Egyeztess időpontot a felmérésre", wkT_el_felmeres: "Írjátok alá a megbízási szerződést",
            wkT_el_hirdetes: "Tedd fel a hirdetését", wkT_el_portalok: "Jelöld be, hol hirdeted", wkT_el_nincs_erdeklodo: "{napja} napja hirdeted, és még nincs érdeklődő",
            wkT_el_beszamolo: "{napja} napja nem beszéltetek. Számolj be neki, hogy állnak", wkT_el_ajanlat: "Egyeztesd vele az ajánlatot", wkT_el_adasvetel: "Foglalj időpontot a közjegyzőnél", wkT_rendben: "Rendben, most nincs teendő",
            wkDo_open: "Megnyitom", wkDo_book: "Időpontot egyeztetek", wkDo_offer: "Ajánlok neki", wkDo_wish: "Beírom, mit keres", wkDo_terms: "Beírom, miben egyeztünk meg", wkDo_signed: "Aláírtuk", wkDo_list: "Hirdetés feladása",
            wkDo_pick: "Már fent lévő hirdetés", wkDo_portals: "Bejelölöm, hol hirdetem", wkDo_extend: "Új lejárat", wkDo_whom: "Kinek ajánlhatom?", wkDo_offers: "Az ajánlatok",

            // listák
            wkFindBuyer: "Vevő neve, telefonja, címkéje", wkFindSeller: "Eladó neve, telefonja, címe", wkFindProp: "Cím, IP-kód vagy ügyfél neve",
            wkOpen: "Folyamatban", wkClosed: "Lezárt", wkEveryone: "Mind",
            wkSz_egyeztetes: "Egyeztetés", wkSz_elokeszites: "Előkészítés", wkSz_hirdetve: "Meghirdetve", wkSz_ajanlat: "Ajánlat", wkSz_adasvetel: "Adásvétel", wkSz_lezarva: "Lezárva", wkSz_vissza: "Visszalépett",
            wkFocus_most: "Most foglalkozz velük", wkFocus_lepes: "Nincs következő lépés", wkFocus_hideg: "14+ napja nem beszéltetek",
            wkBuyRent: "Vesz és bérel", wkBuys: "Vesz", wkRents: "Bérel", wkSellRent: "Elad és kiad", wkSells: "Elad", wkRentsOut: "Kiad",
            wkSort_teendo: "Teendő szerint", wkSort_kapcsolat: "Rég nem beszéltetek", wkSort_uj: "Legújabb elöl", wkSort_friss: "Legutóbb módosult", wkSort_nev: "Név szerint", wkSort_erdeklodok: "Legtöbb érdeklődő", wkSort_ar: "Legdrágább elöl", wkSort_cim: "Cím szerint",
            wkGr_most: "Most foglalkozz velük", wkGr_nincs: "Nincs betervezve semmi", wkGr_terv: "Be van ütemezve", wkGr_kesz: "Lezárva",
            wkCol_wants: "Mit keres", wkCol_stage: "Hol tart", wkCol_next: "Következő lépés", wkCol_last: "Utoljára", wkCol_seller: "Eladó",
            wkWishUnknown: "még nem tudjuk", wkNInterested: "{n} érdeklődő", wkNoInterested: "nincs érdeklődő", wkNViewed: "{n} megnézte", wkBestOffer: "ajánlat: {ossz}", wkNoProperty: "nincs ingatlan hozzákötve", wkNotYet: "még nem",
            wkAlsoSellers: "Az Eladók között is van {n} találat", wkAlsoBuyers: "A Vevők között is van {n} találat", wkNoHitHere: "Ezen a fülön nincs, a többin van: {n}.", wkShowAll: "Mindet mutasd ({n})",
            wkNoBuyers: "Még nincs vevő", wkNoBuyersHint: "Vedd fel az elsőt, vagy fogadj el egy megtekintés-kérést: abból magától ügyfél lesz.",
            wkNoSellers: "Még nincs eladó", wkNoSellersHint: "Vedd fel az első megbízódat, és végigvezetünk az eladás lépésein.",
            wkExport: "Ügyfelek letöltése (CSV, Excelhez)", wkBoardHelp: "Húzd a kártyát a megfelelő oszlopba, vagy használd rajta a nyilas gombot.", wkMoveTo: "Áthelyezés ide",
            wkKp_uj: "Érdeklődik", wkKp_kuldve: "Elküldve neki", wkKp_megtekintes: "Megnézte", wkKp_ajanlat: "Ajánlatot tett", wkKp_elvetve: "Nem érdekli", wkWhere: "Hol tart ennél az ingatlannál",

            // az ügyfél oldala
            wkAsBuyer: "Vevőként", wkLost: "Elvesztettük", wkPause: "Szüneteltetem", wkSellerGone: "Visszalépett", wkReopen: "Újranyitom", wkClientClosed: "Lezárt ügyfél: {st}", wkSellerClosed: "Az eladás áll: {st}",
            wkHisProps: "Szóba jött ingatlanok", wkHisPropsNone: "Még egy ingatlan sem került szóba.", wkAddProp: "Hozzáadás", wkNotWanted: "Elvetve ({n})", wkSawOn: "megnézte: {mikor}", wkHisOffer: "ajánlat: {ossz} ({st})", wkSold: "eladva", wkNotLive: "nincs kint",
            wkBookViewing: "Időpont egyeztetése", wkShare: "Elküldöm neki", wkUnlink: "Leveszem innen", wkListing: "Hirdetés",
            wkCanOffer: "Ezeket még ajánlhatod neki", wkCanOfferWish: "Ha tudjuk, mit keres (ár, szobák vagy kerület), itt jelennek meg a hozzá illő ingatlanok.", wkCanOfferNone: "Most nincs olyan ingatlanotok, ami illene hozzá.",
            wkStat_interested: "érdeklődő", wkStat_viewed: "megnézte", wkStat_offer: "legjobb ajánlat", wkStat_planned: "betervezett időpont",
            wkSellerNoProp: "Még nincs hozzákötve hirdetés.", wkNoInterestedYet: "Még nincs érdeklődő.", wkInterested: "Érdeklődők",
            wkMandateKind: "Megbízás", wkExclusive: "Kizárólagos", wkNonExclusive: "Nem kizárólagos", wkExpired: "lejárt", wkDaysLeft: "még {n} nap", wkNoPortals: "Még nincs bejelölve.", wkMonths: "hó",
            wkBudget: "Ár", wkMaxPrice: "legfeljebb {ar}", wkMinPrice: "legalább {ar}", wkSize: "Méret", wkConsent: "Adatkezelés", wkConsentYes: "hozzájárult ({d})", wkConsentNo: "nincs hozzájárulás",
            wkSchedule: "Időpontok és feladatok", wkNothingPlanned: "Nincs betervezve semmi.", wkAppointment: "Időpont", wkAppointments: "Időpontok", wkPastAppointments: "Korábbi időpontok ({n})", wkHistory: "Előzmények",
            wkSys_status: "Állapot: {a} → {b}", wkSys_step: "Az eladás lépése: {a} → {b}", wkSys_stepAuto: "Az eladás magától továbblépett: {a} → {b}", wkSys_owns: "Ingatlan hozzákötve", wkSys_prop: "Ingatlan: {mi}", wkSys_booked: "{mi} egyeztetve: {mikor}",
            wkPickOwned: "Melyik az ő ingatlana?", wkPickOwnedHelp: "Ha hozzákötöd, itt látod az érdeklődőket és az ajánlatokat.", wkPickInterested: "Melyik ingatlan jött szóba?", wkPickInterestedHelp: "Más hirdetése is lehet, azt az IP-kódjával találod meg.",
            wkPickListing: "Cím, kerület vagy IP-kód", wkPickClient: "Név vagy telefonszám", wkPickOther: "Másikat választok",

            // űrlapok
            wkWhoIs: "Mit szeretne?", wkW_vevo: "Venni", wkW_elado: "Eladni", wkW_berlo: "Bérelni", wkW_berbeado: "Kiadni", wkWishNote: "Egyéb kívánság", wkWishNotePh: "pl. erkély, lift, csendes utca", wkWishHelp: "Elég, amit tudsz. Az ár, a szobák vagy a kerület alapján mutatjuk a hozzá illő ingatlanokat.", wkAnyDistrict: "Mindegy",
            wkSellerPropHelp: "Ha még nincs fent a hirdetése, hagyd üresen.", wkFirstStep: "Mikor hívod fel?", wkFs_0: "Ma", wkFs_1: "Holnap", wkFs_3: "3 nap múlva", wkFs_7: "Egy hét múlva", wkFs_none: "Nem kell emlékeztető",
            wkMoreFields: "További adatok (forrás, cím, címkék, jegyzet)", wkAddClient: "Felveszem", wkWithWhom: "Kivel?", wkPickTime: "Válassz egy időpontot.", wkBusy: "Foglalt: {mi}", wkOtherTime: "Más időpont", wkOtherDay: "Más", wkBooked: "Időpont mentve: {mikor}", wkPlacePh: "pl. az irodában",
            wkShareTitle: "Elküldöm: {nev}", wkShareMsg: "Üzenet", wkShareMark: "Már elküldtem", wkShareLog: "Elküldve: {cim}",
            wkShareText: "Jó napot, {nev}!\n\nVan egy ingatlanunk, ami illik ahhoz, amit keres:\n\n{cim}\n{adat}\n{link}\n\nHa tetszik, szívesen megmutatom. Mikor lenne jó Önnek?\n\n{en}",

            // az ingatlan oldala
            wkAddBuyer: "Vevő hozzáadása", wkAddSeller: "Eladó hozzáadása", wkWhose: "Kié ez az ingatlan?", wkWhoseHelp: "Kösd hozzá az eladót, és itt követheted az eladás lépéseit.", wkNextWithSeller: "Következő lépés az eladóval ({nev})",
            wkWhoElse: "Kinek ajánlhatod még", wkWhoElseNone: "Most nincs olyan vevőtök, aki ilyet keres.", wkClosedOffers: "Lezárt ajánlatok", wkInternalNone: "Belső azonosító, mappa, megjegyzés: csak ti látjátok.",
            wkMarkSold: "Elkelt", wkMarkRented: "Kiadtuk", wkSoldConfirm: "„{cim}” elkelt? A hirdetés lekerül az élők közül, az eladó ügye lezárul, és akinek elfogadtátok az ajánlatát, „Sikeres” vevő lesz.",
            wkPf_ajanlat: "Ajánlat jött", wkPf_vevo: "Nincs érdeklődő", wkPf_elado: "Nincs hozzákötve eladó", wkNoViewing: "nincs időpont", wkPropsClients: "Ügyfelekkel", wkPropsManage: "Kezelés", wkBulk: "A kijelöltekkel", wkSelect: "Kijelölés", wkNoListingsHint: "Tedd fel az első hirdetést, és itt látod majd, ki érdeklődik iránta.",

            // naptár, csapat
            wkThisWeek: "Ez a hét", wkOnlyMine: "Csak az enyém", wkDays: "Napok", wkNothingThatDay: "Erre a napra nincs semmi.",
            agStatusText_elutasitva: "Javítsd az adatokat (Iroda, Adatok és csomag), és mentsd el: újra átnézzük az irodát.", wsErrSeat: "A csomagodban {m} belépés van, és mind foglalt. Bővítsd a csomagot (Iroda, Adatok és csomag), vagy vond meg valakinek a belépését.", wkTmListings: "Hirdetés", wkPlan: "Csomag", wkNoOwnerHelp: "Ezeket még senki nem kapta meg. Koppints a számra, és oszd ki őket.", wkTeamHelp: "A számra kattintva az ő ügyfelei nyílnak meg.", wkLateTasks: "Késő feladat", wkWeekEvents: "Időpont a héten", wkViews30: "Megtekintés 30 nap alatt", wkWon90: "Lezárt üzlet 90 nap alatt"
        },

        ro: {
            crmSt_aktiv: "Caută", crmSt_targyalas: "Negociază", crmSt_nyert: "Încheiat",
            crmFollowUpTitle: "De recontactat: {nev}", crmStatusSaved: "Setat: {st}", crmOpenListing: "Deschide anunțul",
            wsNav_iroda: "Date și pachet", wsExit: "Înapoi la navigare",
            crmErr_text_required: "Scrie pe scurt ce s-a întâmplat.",

            wkNow: "acum", wkUndo: "Anulează", wkRetry: "Încearcă din nou", wkLoading: "Se încarcă…", wkYes: "Da", wkSure: "Ești sigur?", wkMore: "Alte acțiuni",
            wkBack: "Înapoi", wkView: "Vizualizare", wkFilters: "Filtre", wkShowMore: "Arată încă {n}", wkNoHit: "Niciun rezultat", wkFill: "Completează", wkThousand: "mii",

            wkBuyers: "Cumpărători", wkSellers: "Vânzători", wkProps: "Proprietăți", wkInbox: "Solicitări", wkClients: "Clienți", wkAssistant: "Asistent AI",
            wkNew: "Adaugă", wkNewBuyer: "Cumpărător nou", wkNewSeller: "Vânzător nou", wkNewListing: "Anunț nou", wkSearch: "Căutare", wkNWaiting: "{n} solicitări așteaptă răspuns",
            wkSub_vevok: "Cine ce caută, unde a ajuns și care e pasul următor.",
            wkSub_eladok: "La ce pas e fiecare vânzare și câți sunt interesați.",
            wkSub_hirdetesek: "Cine e interesat de fiecare proprietate și când o vizionează.",
            wkSub_kezeles: "Dosare, agenți, stare: și mai multe anunțuri deodată.",
            wkSub_naptar: "Programări și sarcini, săptămână de săptămână.",
            wkSub_feladatok: "Ce e de făcut, după termen.",
            wkSub_beerkezo: "Cereri de vizionare, oferte, mesaje și apeluri la anunțurile voastre.",
            wkSub_ajanlatok: "Cereri de vizionare, oferte, mesaje și apeluri la anunțurile voastre.",
            wkSub_csapat: "Cine lucrează în agenție și câți clienți are fiecare.",
            wkSub_iroda: "Asta se vede despre voi pe pagina publică; tot aici gestionați pachetul.",
            wkSub_profil: "Acest card apare lângă anunțurile tale.",

            wkSearchTitle: "Căutare", wkSearchPh: "Nume, telefon, adresă sau cod IP", wkSearchHelp: "Te sună cineva? Scrie numărul și vezi cine e, ce caută și ce anunț a văzut.",
            wkAddNamed: "Adaugă „{nev}” ca client",

            wkWaiting: "Așteaptă răspuns", wkTheirTurn: "Aștepți răspunsul lor", wkEarlier: "Mai vechi", wkTodo: "De făcut", wkAllTasks: "Toate sarcinile",
            wkSuggest: "Să nu-i pierdem", wkSuggestHelp: "La ei nu e nimic programat. Merită făcut:",
            wkAllDone: "Pentru azi totul e gata", wkAllDoneHint: "Nu există solicitări fără răspuns și fiecare client are următorul pas programat.",
            wkRecent: "Ultimele activități", wkAgenda: "Program", wkNothingToday: "Azi nu ai programări.", wkStanding: "Unde au ajuns", wkListingIssues: "De corectat la anunțuri",
            wkStepsLeft: "Mai rămâne", wkStartTitle: "Începe așa",
            wkStart1: "Adaugă primul vânzător sau cumpărător. Ajung un nume și un număr de telefon.",
            wkStart2: "Alege când îl suni. Pagina aceasta îți va aminti.",
            wkStart3: "Cererile, ofertele și mesajele de la anunțurile tale ajung aici singure.",

            wkAsksViewing: "{nev} vrea să vadă: {cim}", wkOtherSlot: "Propun altă oră", wkDecline: "Refuz", wkDeclineTitle: "Refuzarea vizionării", wkBusyAt: "atunci ești ocupat: {ido} {cim}",
            wkOffers: "{nev} oferă {ossz}: {cim}", wkHerOffer: "Oferta de la {nev}: {ossz}", wkAsking: "Preț cerut: {ar} {kul}", wkValidUntil: "Valabilă până la {d}", wkWrote: "{nev} a scris un mesaj{cim}",
            wkMakeClient: "Adaugă ca client", wkSentDocs: "{nev} a trimis acte: {mi}", wkDo_look: "Vezi actele", wkReply: "Răspunde", wkTappedPhone: "{nev} a apăsat pe numărul tău de telefon: {cim}",
            wkLeadCreated: "Adăugat, cu apel programat mâine", wkAccepted: "Confirmat: {mikor}", wkHandled: "Rezolvate", wkMessages: "Mesaje", wkCalls: "Apeluri", wkNoHandled: "Încă nu există solicitări rezolvate",

            wkHowWas: "Cum a fost? {nev}: {cim}", wkHowWasShort: "Cum a fost?", wkR_nagyon: "Îl interesează", wkR_talan: "Se gândește", wkR_nem: "Nu îl interesează", wkR_megvolt: "A avut loc",
            wkWithNote: "Cu observații", wkPickResult: "Alege cum a fost.", wkNoResult: "rezultat necompletat",

            wkPostpone: "Amână", wkPostponed: "Amânat: {mikor}", wkF_none: "Nu e nevoie", wkF_1: "Mâine", wkF_2: "Peste 2 zile", wkF_3: "Peste 3 zile", wkF_7: "Peste o săptămână", wkF_30: "Peste o lună", wkF_date: "Dată",
            wkNoTasksHint: "Poți adăuga o sarcină aici, pe pagina clientului sau cu butonul „Adaugă”.", wkWhen: "Când?", wkPickClientOpt: "Nume sau telefon (opțional)",
            wkLogTitle: "Ce s-a întâmplat?", wkLogShort: "Notează", wkLogPh: "Câteva cuvinte: despre ce ați vorbit, ce îl interesează…", wkLogDone: "S-a rezolvat și:", wkLogNext: "Când îl recontactezi?",
            wkLogEmpty: "Scrie câteva cuvinte sau alege rezultatul apelului.", wkLogBook: "Am stabilit o întâlnire", wkLoggedNext: "Notat. Îl recontactezi: {mikor}",
            wkK_beszelt: "Am vorbit", wkK_nem_vette_fel: "Nu a răspuns", wkK_visszahiv: "Sună înapoi", wkCallAgain: "De sunat din nou: {nev}", wkCallClient: "De sunat: {nev}",

            wkT_kesz: "Nimic de făcut", wkT_irat: "A trimis acte, verifică-le ({db})", wkT_eredmeny: "{mi}: cum a fost?", wkT_ajanlat_valasz: "Răspunde la oferta lui: {ossz}", wkT_hivd_uj: "Client nou, încă nu ați vorbit. Sună-l!",
            wkT_adasvetel: "Ofertă acceptată: urmează actele și notarul", wkT_ellen_var: "Aștepți răspuns la contraoferta de {ossz}", wkT_dontes: "A vizionat ({cim}). Întreabă-l ce a decis",
            wkT_ajanlj: "{db} proprietăți i se potrivesc. Trimite-i-le!", wkT_igeny: "Întreabă-l ce caută exact", wkT_hideg: "Nu ați vorbit de {napja} zile", wkT_tervezz: "Niciun pas programat",
            wkT_el_ajanlat_jott: "Ofertă primită: {ossz}. Discută cu el", wkT_lejart: "Contractul a expirat ({datum})", wkT_lejar: "Contractul expiră în {nap} zile",
            wkT_el_megkereses: "Stabilește o întâlnire cu el", wkT_el_talalkozo: "Notează ce ați convenit", wkT_el_megegyezes: "Programează evaluarea la fața locului", wkT_el_felmeres: "Semnați contractul de intermediere",
            wkT_el_hirdetes: "Publică anunțul lui", wkT_el_portalok: "Bifează unde e publicat", wkT_el_nincs_erdeklodo: "Publicat de {napja} zile, încă fără interesați",
            wkT_el_beszamolo: "Nu ați vorbit de {napja} zile. Spune-i cum stau lucrurile", wkT_el_ajanlat: "Discută oferta cu el", wkT_el_adasvetel: "Programează notarul", wkT_rendben: "Totul e în regulă",
            wkDo_open: "Deschide", wkDo_book: "Stabilește o oră", wkDo_offer: "Trimite-i oferte", wkDo_wish: "Notează ce caută", wkDo_terms: "Notează ce ați convenit", wkDo_signed: "Am semnat", wkDo_list: "Publică anunțul",
            wkDo_pick: "Anunț deja publicat", wkDo_portals: "Bifează site-urile", wkDo_extend: "Termen nou", wkDo_whom: "Cui o pot propune?", wkDo_offers: "Ofertele",

            wkFindBuyer: "Nume, telefon sau etichetă", wkFindSeller: "Nume, telefon sau adresă", wkFindProp: "Adresă, cod IP sau nume client",
            wkOpen: "În lucru", wkClosed: "Închiși", wkEveryone: "Toți",
            wkSz_egyeztetes: "Discuții", wkSz_elokeszites: "Pregătire", wkSz_hirdetve: "Publicat", wkSz_ajanlat: "Ofertă", wkSz_adasvetel: "Vânzare", wkSz_lezarva: "Finalizat", wkSz_vissza: "S-a retras",
            wkFocus_most: "Ocupă-te acum de ei", wkFocus_lepes: "Fără pas următor", wkFocus_hideg: "Nu ați vorbit de 14+ zile",
            wkBuyRent: "Cumpără și închiriază", wkBuys: "Cumpără", wkRents: "Caută chirie", wkSellRent: "Vinde și închiriază", wkSells: "Vinde", wkRentsOut: "Dă în chirie",
            wkSort_teendo: "După ce e de făcut", wkSort_kapcsolat: "Necontactați de mult", wkSort_uj: "Cei mai noi", wkSort_friss: "Modificați recent", wkSort_nev: "După nume", wkSort_erdeklodok: "Cei mai mulți interesați", wkSort_ar: "Cele mai scumpe", wkSort_cim: "După adresă",
            wkGr_most: "Ocupă-te acum de ei", wkGr_nincs: "Nimic programat", wkGr_terv: "Programat", wkGr_kesz: "Închiși",
            wkCol_wants: "Ce caută", wkCol_stage: "Unde a ajuns", wkCol_next: "Pasul următor", wkCol_last: "Ultima dată", wkCol_seller: "Vânzător",
            wkWishUnknown: "încă nu știm", wkNInterested: "{n} interesați", wkNoInterested: "fără interesați", wkNViewed: "{n} au vizionat", wkBestOffer: "ofertă: {ossz}", wkNoProperty: "nicio proprietate legată", wkNotYet: "încă nu",
            wkAlsoSellers: "Și la Vânzători: {n} rezultate", wkAlsoBuyers: "Și la Cumpărători: {n} rezultate", wkNoHitHere: "Aici nu e nimic, în celelalte file: {n}.", wkShowAll: "Arată-i pe toți ({n})",
            wkNoBuyers: "Încă nu ai cumpărători", wkNoBuyersHint: "Adaugă primul sau acceptă o cerere de vizionare: devine client automat.",
            wkNoSellers: "Încă nu ai vânzători", wkNoSellersHint: "Adaugă primul client care vinde și te ghidăm prin pașii vânzării.",
            wkExport: "Descarcă clienții (CSV pentru Excel)", wkBoardHelp: "Trage cardul în coloana potrivită sau folosește butonul cu săgeți.", wkMoveTo: "Mută la",
            wkKp_uj: "Interesat", wkKp_kuldve: "Trimis lui", wkKp_megtekintes: "A vizionat", wkKp_ajanlat: "A făcut ofertă", wkKp_elvetve: "Nu îl interesează", wkWhere: "Unde a ajuns cu această proprietate",

            wkAsBuyer: "Ca cumpărător", wkLost: "L-am pierdut", wkPause: "Pun pe pauză", wkSellerGone: "S-a retras", wkReopen: "Redeschide", wkClientClosed: "Client închis: {st}", wkSellerClosed: "Vânzarea e oprită: {st}",
            wkHisProps: "Proprietăți discutate", wkHisPropsNone: "Încă nu ați discutat nicio proprietate.", wkAddProp: "Adaugă", wkNotWanted: "Respinse ({n})", wkSawOn: "a vizionat: {mikor}", wkHisOffer: "ofertă: {ossz} ({st})", wkSold: "vândută", wkNotLive: "nepublicată",
            wkBookViewing: "Programează", wkShare: "Trimite-i", wkUnlink: "Scoate de aici", wkListing: "Anunț",
            wkCanOffer: "Îi mai poți propune", wkCanOfferWish: "Dacă știm ce caută (preț, camere sau cartier), aici apar proprietățile potrivite.", wkCanOfferNone: "Acum nu aveți nimic potrivit pentru el.",
            wkStat_interested: "interesați", wkStat_viewed: "au vizionat", wkStat_offer: "cea mai bună ofertă", wkStat_planned: "programări",
            wkSellerNoProp: "Încă nu e legat niciun anunț.", wkNoInterestedYet: "Încă nu există interesați.", wkInterested: "Interesați",
            wkMandateKind: "Contract", wkExclusive: "Exclusiv", wkNonExclusive: "Neexclusiv", wkExpired: "expirat", wkDaysLeft: "încă {n} zile", wkNoPortals: "Încă nebifat.", wkMonths: "luni",
            wkBudget: "Preț", wkMaxPrice: "maximum {ar}", wkMinPrice: "minimum {ar}", wkSize: "Dimensiune", wkConsent: "Date personale", wkConsentYes: "acord dat ({d})", wkConsentNo: "fără acord",
            wkSchedule: "Programări și sarcini", wkNothingPlanned: "Nimic programat.", wkAppointment: "Programare", wkAppointments: "Programări", wkPastAppointments: "Programări anterioare ({n})", wkHistory: "Istoric",
            wkSys_status: "Stare: {a} → {b}", wkSys_step: "Pasul vânzării: {a} → {b}", wkSys_stepAuto: "Vânzarea a avansat automat: {a} → {b}", wkSys_owns: "Proprietate legată", wkSys_prop: "Proprietate: {mi}", wkSys_booked: "{mi}, programat: {mikor}",
            wkPickOwned: "Care e proprietatea lui?", wkPickOwnedHelp: "După ce o legi, vezi aici interesații și ofertele.", wkPickInterested: "Despre ce proprietate e vorba?", wkPickInterestedHelp: "Poate fi și anunțul altcuiva; îl găsești după codul IP.",
            wkPickListing: "Adresă, cartier sau cod IP", wkPickClient: "Nume sau telefon", wkPickOther: "Aleg altul",

            wkWhoIs: "Ce dorește?", wkW_vevo: "Să cumpere", wkW_elado: "Să vândă", wkW_berlo: "Să închirieze", wkW_berbeado: "Să dea în chirie", wkWishNote: "Alte dorințe", wkWishNotePh: "ex. balcon, lift, stradă liniștită", wkWishHelp: "Completează ce știi. După preț, camere sau cartier îți arătăm proprietățile potrivite.", wkAnyDistrict: "Oricare",
            wkSellerPropHelp: "Dacă anunțul nu e încă publicat, lasă gol.", wkFirstStep: "Când îl suni?", wkFs_0: "Azi", wkFs_1: "Mâine", wkFs_3: "Peste 3 zile", wkFs_7: "Peste o săptămână", wkFs_none: "Fără memento",
            wkMoreFields: "Alte date (sursă, adresă, etichete, notă)", wkAddClient: "Adaugă", wkWithWhom: "Cu cine?", wkPickTime: "Alege o oră.", wkBusy: "Ocupat: {mi}", wkOtherTime: "Altă oră", wkOtherDay: "Alta", wkBooked: "Programare salvată: {mikor}", wkPlacePh: "ex. la agenție",
            wkShareTitle: "Trimite: {nev}", wkShareMsg: "Mesaj", wkShareMark: "Am trimis deja", wkShareLog: "Trimis: {cim}",
            wkShareText: "Bună ziua, {nev}!\n\nAvem o proprietate potrivită cu ce căutați:\n\n{cim}\n{adat}\n{link}\n\nDacă vă place, v-o arăt cu drag. Când v-ar conveni?\n\n{en}",

            wkAddBuyer: "Adaugă cumpărător", wkAddSeller: "Adaugă vânzător", wkWhose: "A cui e proprietatea?", wkWhoseHelp: "Leagă vânzătorul și urmărești aici pașii vânzării.", wkNextWithSeller: "Pasul următor cu vânzătorul ({nev})",
            wkWhoElse: "Cui o mai poți propune", wkWhoElseNone: "Acum niciun cumpărător nu caută așa ceva.", wkClosedOffers: "Oferte închise", wkInternalNone: "Cod intern, dosar, observații: le vedeți doar voi.",
            wkMarkSold: "S-a vândut", wkMarkRented: "S-a închiriat", wkSoldConfirm: "„{cim}” s-a vândut? Anunțul iese din cele active, vânzarea se închide, iar cumpărătorul cu oferta acceptată devine „Încheiat”.",
            wkPf_ajanlat: "Cu ofertă", wkPf_vevo: "Fără interesați", wkPf_elado: "Fără vânzător legat", wkNoViewing: "fără programare", wkPropsClients: "Cu clienți", wkPropsManage: "Administrare", wkBulk: "Cu cele selectate", wkSelect: "Selectează", wkNoListingsHint: "Publică primul anunț și vezi aici cine e interesat.",

            wkThisWeek: "Săptămâna asta", wkOnlyMine: "Doar ale mele", wkDays: "Zile", wkNothingThatDay: "Nimic în această zi.",
            agStatusText_elutasitva: "Corectează datele (Agenție, Date și pachet) și salvează-le: verificăm din nou agenția.", wsErrSeat: "Pachetul tău include {m} accese și toate sunt folosite. Extinde pachetul (Agenție, Date și pachet) sau retrage accesul cuiva.", wkTmListings: "Anunțuri", wkPlan: "Pachet", wkNoOwnerHelp: "Încă nu le-a primit nimeni. Apasă pe cifră și repartizează-le.", wkTeamHelp: "Un clic pe cifră deschide clienții lui.", wkLateTasks: "Sarcini întârziate", wkWeekEvents: "Programări în săptămână", wkViews30: "Vizionări în 30 de zile", wkWon90: "Tranzacții în 90 de zile"
        },

        en: {
            crmSt_aktiv: "Searching", crmSt_targyalas: "Negotiating", crmSt_nyert: "Won",
            crmFollowUpTitle: "Follow up: {nev}", crmStatusSaved: "Set to {st}", crmOpenListing: "Open the listing",
            wsNav_iroda: "Details and plan", wsExit: "Back to browsing",
            crmErr_text_required: "Write briefly what happened.",

            wkNow: "now", wkUndo: "Undo", wkRetry: "Try again", wkLoading: "Loading…", wkYes: "Yes", wkSure: "Are you sure?", wkMore: "More actions",
            wkBack: "Back", wkView: "View", wkFilters: "Filters", wkShowMore: "Show {n} more", wkNoHit: "No results", wkFill: "Fill in", wkThousand: "k",

            wkBuyers: "Buyers", wkSellers: "Sellers", wkProps: "Properties", wkInbox: "Enquiries", wkClients: "Clients", wkAssistant: "AI assistant",
            wkNew: "New", wkNewBuyer: "New buyer", wkNewSeller: "New seller", wkNewListing: "New listing", wkSearch: "Search", wkNWaiting: "{n} enquiries waiting for a reply",
            wkSub_vevok: "What each buyer wants, where they stand and what comes next.",
            wkSub_eladok: "Where each sale stands and how many are interested.",
            wkSub_hirdetesek: "Who is interested in each property and when they will see it.",
            wkSub_kezeles: "Folders, agents, status: several listings at once.",
            wkSub_naptar: "Appointments and tasks, week by week.",
            wkSub_feladatok: "What needs doing, by due date.",
            wkSub_beerkezo: "Viewing requests, offers, messages and calls about your listings.",
            wkSub_ajanlatok: "Viewing requests, offers, messages and calls about your listings.",
            wkSub_csapat: "Who works at the agency and how many clients each one has.",
            wkSub_iroda: "What people see about you on the public page, and your plan.",
            wkSub_profil: "This card appears next to your listings.",

            wkSearchTitle: "Search", wkSearchPh: "Name, phone, address or IP code", wkSearchHelp: "Someone calling? Type the number to see who it is, what they want and which listing they saw.",
            wkAddNamed: "Add “{nev}” as a client",

            wkWaiting: "Waiting for a reply", wkTheirTurn: "You are waiting for them", wkEarlier: "Earlier", wkTodo: "To do", wkAllTasks: "All tasks",
            wkSuggest: "Don't lose them", wkSuggestHelp: "Nothing is planned with them. Worth doing:",
            wkAllDone: "All done for today", wkAllDoneHint: "No unanswered enquiries, and every client has a next step planned.",
            wkRecent: "Recent activity", wkAgenda: "Schedule", wkNothingToday: "No appointments today.", wkStanding: "Where they stand", wkListingIssues: "Fix on your listings",
            wkStepsLeft: "Still to do", wkStartTitle: "How to start",
            wkStart1: "Add your first seller or buyer. A name and a phone number are enough.",
            wkStart2: "Say when you will contact them next. This page will remind you.",
            wkStart3: "Requests, offers and messages about your listings arrive here by themselves.",

            wkAsksViewing: "{nev} would like to see {cim}", wkOtherSlot: "Suggest another time", wkDecline: "Decline", wkDeclineTitle: "Decline the viewing", wkBusyAt: "you are busy then: {ido} {cim}",
            wkOffers: "{nev} offered {ossz} for {cim}", wkHerOffer: "Offer from {nev}: {ossz}", wkAsking: "Asking price: {ar} {kul}", wkValidUntil: "Valid until {d}", wkWrote: "{nev} sent a message{cim}",
            wkMakeClient: "Add as client", wkSentDocs: "{nev} sent documents: {mi}", wkDo_look: "Take a look", wkReply: "Reply", wkTappedPhone: "{nev} tapped your phone number: {cim}",
            wkLeadCreated: "Added, with a call planned for tomorrow", wkAccepted: "Confirmed: {mikor}", wkHandled: "Handled", wkMessages: "Messages", wkCalls: "Calls", wkNoHandled: "No handled enquiries yet",

            wkHowWas: "How did it go? {nev}: {cim}", wkHowWasShort: "How did it go?", wkR_nagyon: "Interested", wkR_talan: "Thinking about it", wkR_nem: "Not interested", wkR_megvolt: "It took place",
            wkWithNote: "Add a note", wkPickResult: "Choose how it went.", wkNoResult: "result not recorded",

            wkPostpone: "Postpone", wkPostponed: "Postponed: {mikor}", wkF_none: "Not needed", wkF_1: "Tomorrow", wkF_2: "In 2 days", wkF_3: "In 3 days", wkF_7: "In a week", wkF_30: "In a month", wkF_date: "Date",
            wkNoTasksHint: "Add a task here, on the client's page or with the “New” button.", wkWhen: "When?", wkPickClientOpt: "Name or phone (optional)",
            wkLogTitle: "What happened?", wkLogShort: "Log entry", wkLogPh: "A few words: what you talked about, what interests them…", wkLogDone: "This is done too:", wkLogNext: "When will you follow up?",
            wkLogEmpty: "Write a few words or choose how the call went.", wkLogBook: "We agreed on a time", wkLoggedNext: "Logged. Follow up: {mikor}",
            wkK_beszelt: "We talked", wkK_nem_vette_fel: "No answer", wkK_visszahiv: "Will call back", wkCallAgain: "Call again: {nev}", wkCallClient: "Call {nev}",

            wkT_kesz: "Nothing to do", wkT_irat: "They sent documents, check them ({db})", wkT_eredmeny: "{mi}: how did it go?", wkT_ajanlat_valasz: "Reply to their offer: {ossz}", wkT_hivd_uj: "New client, you haven't talked yet. Call them!",
            wkT_adasvetel: "Offer accepted: time for the paperwork and the notary", wkT_ellen_var: "Waiting for a reply to your counter-offer: {ossz}", wkT_dontes: "They saw it ({cim}). Ask what they decided",
            wkT_ajanlj: "{db} of your properties match. Send them!", wkT_igeny: "Ask what exactly they are looking for", wkT_hideg: "You haven't talked for {napja} days", wkT_tervezz: "No next step",
            wkT_el_ajanlat_jott: "Offer received: {ossz}. Discuss it", wkT_lejart: "The mandate has expired ({datum})", wkT_lejar: "The mandate expires in {nap} days",
            wkT_el_megkereses: "Arrange a meeting", wkT_el_talalkozo: "Write down what you agreed", wkT_el_megegyezes: "Schedule the property survey", wkT_el_felmeres: "Sign the mandate",
            wkT_el_hirdetes: "Publish their listing", wkT_el_portalok: "Tick where it is advertised", wkT_el_nincs_erdeklodo: "Advertised for {napja} days, nobody interested yet",
            wkT_el_beszamolo: "You haven't talked for {napja} days. Tell them how it is going", wkT_el_ajanlat: "Discuss the offer with them", wkT_el_adasvetel: "Book the notary", wkT_rendben: "All good, nothing to do now",
            wkDo_open: "Open", wkDo_book: "Arrange a time", wkDo_offer: "Send offers", wkDo_wish: "Add what they want", wkDo_terms: "Write down the terms", wkDo_signed: "We signed", wkDo_list: "Publish the listing",
            wkDo_pick: "Existing listing", wkDo_portals: "Tick the portals", wkDo_extend: "New expiry date", wkDo_whom: "Who could I offer it to?", wkDo_offers: "The offers",

            wkFindBuyer: "Name, phone or tag", wkFindSeller: "Name, phone or address", wkFindProp: "Address, IP code or client name",
            wkOpen: "In progress", wkClosed: "Closed", wkEveryone: "All",
            wkSz_egyeztetes: "Talking", wkSz_elokeszites: "Preparing", wkSz_hirdetve: "Advertised", wkSz_ajanlat: "Offer", wkSz_adasvetel: "Closing", wkSz_lezarva: "Completed", wkSz_vissza: "Withdrew",
            wkFocus_most: "Deal with them now", wkFocus_lepes: "No next step", wkFocus_hideg: "Not talked for 14+ days",
            wkBuyRent: "Buying and renting", wkBuys: "Buying", wkRents: "Renting", wkSellRent: "Selling and letting", wkSells: "Selling", wkRentsOut: "Letting",
            wkSort_teendo: "By what needs doing", wkSort_kapcsolat: "Longest without contact", wkSort_uj: "Newest first", wkSort_friss: "Recently changed", wkSort_nev: "By name", wkSort_erdeklodok: "Most interested", wkSort_ar: "Most expensive first", wkSort_cim: "By address",
            wkGr_most: "Deal with them now", wkGr_nincs: "Nothing planned", wkGr_terv: "Scheduled", wkGr_kesz: "Closed",
            wkCol_wants: "Looking for", wkCol_stage: "Where they stand", wkCol_next: "Next step", wkCol_last: "Last contact", wkCol_seller: "Seller",
            wkWishUnknown: "not known yet", wkNInterested: "{n} interested", wkNoInterested: "nobody interested", wkNViewed: "{n} viewed it", wkBestOffer: "offer: {ossz}", wkNoProperty: "no property linked", wkNotYet: "not yet",
            wkAlsoSellers: "{n} more among Sellers", wkAlsoBuyers: "{n} more among Buyers", wkNoHitHere: "Nothing on this tab, but the others have {n}.", wkShowAll: "Show all ({n})",
            wkNoBuyers: "No buyers yet", wkNoBuyersHint: "Add the first one, or accept a viewing request: it becomes a client by itself.",
            wkNoSellers: "No sellers yet", wkNoSellersHint: "Add your first seller and we will guide you through the steps of the sale.",
            wkExport: "Download clients (CSV for Excel)", wkBoardHelp: "Drag the card to the right column, or use the arrows button on it.", wkMoveTo: "Move to",
            wkKp_uj: "Interested", wkKp_kuldve: "Sent to them", wkKp_megtekintes: "Viewed", wkKp_ajanlat: "Made an offer", wkKp_elvetve: "Not interested", wkWhere: "Where they stand with this property",

            wkAsBuyer: "As a buyer", wkLost: "Lost", wkPause: "Put on hold", wkSellerGone: "Withdrew", wkReopen: "Reopen", wkClientClosed: "Closed client: {st}", wkSellerClosed: "The sale is stopped: {st}",
            wkHisProps: "Properties discussed", wkHisPropsNone: "No property has come up yet.", wkAddProp: "Add", wkNotWanted: "Rejected ({n})", wkSawOn: "viewed: {mikor}", wkHisOffer: "offer: {ossz} ({st})", wkSold: "sold", wkNotLive: "not live",
            wkBookViewing: "Arrange a time", wkShare: "Send it", wkUnlink: "Remove from here", wkListing: "Listing",
            wkCanOffer: "You could also offer", wkCanOfferWish: "Once we know what they want (price, rooms or district), matching properties appear here.", wkCanOfferNone: "You have nothing matching right now.",
            wkStat_interested: "interested", wkStat_viewed: "viewed", wkStat_offer: "best offer", wkStat_planned: "appointments planned",
            wkSellerNoProp: "No listing linked yet.", wkNoInterestedYet: "Nobody interested yet.", wkInterested: "Interested",
            wkMandateKind: "Mandate", wkExclusive: "Exclusive", wkNonExclusive: "Non-exclusive", wkExpired: "expired", wkDaysLeft: "{n} days left", wkNoPortals: "Not ticked yet.", wkMonths: "mo.",
            wkBudget: "Price", wkMaxPrice: "up to {ar}", wkMinPrice: "from {ar}", wkSize: "Size", wkConsent: "Data consent", wkConsentYes: "given ({d})", wkConsentNo: "not given",
            wkSchedule: "Appointments and tasks", wkNothingPlanned: "Nothing planned.", wkAppointment: "Appointment", wkAppointments: "Appointments", wkPastAppointments: "Past appointments ({n})", wkHistory: "History",
            wkSys_status: "Status: {a} → {b}", wkSys_step: "Step of the sale: {a} → {b}", wkSys_stepAuto: "The sale moved on by itself: {a} → {b}", wkSys_owns: "Property linked", wkSys_prop: "Property: {mi}", wkSys_booked: "{mi} arranged: {mikor}",
            wkPickOwned: "Which property is theirs?", wkPickOwnedHelp: "Once linked, you see the interested buyers and offers here.", wkPickInterested: "Which property came up?", wkPickInterestedHelp: "It can be someone else's listing too; find it by its IP code.",
            wkPickListing: "Address, district or IP code", wkPickClient: "Name or phone number", wkPickOther: "Choose another",

            wkWhoIs: "What do they want?", wkW_vevo: "To buy", wkW_elado: "To sell", wkW_berlo: "To rent", wkW_berbeado: "To let", wkWishNote: "Other wishes", wkWishNotePh: "e.g. balcony, lift, quiet street", wkWishHelp: "Fill in what you know. We show matching properties by price, rooms or district.", wkAnyDistrict: "Any",
            wkSellerPropHelp: "Leave empty if the listing is not published yet.", wkFirstStep: "When will you call?", wkFs_0: "Today", wkFs_1: "Tomorrow", wkFs_3: "In 3 days", wkFs_7: "In a week", wkFs_none: "No reminder",
            wkMoreFields: "More details (source, address, tags, notes)", wkAddClient: "Add client", wkWithWhom: "With whom?", wkPickTime: "Choose a time.", wkBusy: "Busy: {mi}", wkOtherTime: "Other time", wkOtherDay: "Other", wkBooked: "Appointment saved: {mikor}", wkPlacePh: "e.g. at the office",
            wkShareTitle: "Send to {nev}", wkShareMsg: "Message", wkShareMark: "Already sent", wkShareLog: "Sent: {cim}",
            wkShareText: "Hello {nev},\n\nWe have a property that matches what you are looking for:\n\n{cim}\n{adat}\n{link}\n\nI would be happy to show it to you. When would suit you?\n\n{en}",

            wkAddBuyer: "Add a buyer", wkAddSeller: "Add the seller", wkWhose: "Whose property is this?", wkWhoseHelp: "Link the seller to follow the steps of the sale here.", wkNextWithSeller: "Next step with the seller ({nev})",
            wkWhoElse: "Who else could you offer it to", wkWhoElseNone: "None of your buyers is looking for this right now.", wkClosedOffers: "Closed offers", wkInternalNone: "Reference, folder, notes: only you can see these.",
            wkMarkSold: "Sold", wkMarkRented: "Rented out", wkSoldConfirm: "Has “{cim}” been sold? The listing leaves the live ones, the seller's case is closed, and the buyer with the accepted offer becomes “Won”.",
            wkPf_ajanlat: "Has an offer", wkPf_vevo: "Nobody interested", wkPf_elado: "No seller linked", wkNoViewing: "no appointment", wkPropsClients: "With clients", wkPropsManage: "Manage", wkBulk: "With the selected ones", wkSelect: "Select", wkNoListingsHint: "Publish your first listing and see here who is interested.",

            wkThisWeek: "This week", wkOnlyMine: "Only mine", wkDays: "Days", wkNothingThatDay: "Nothing on this day.",
            agStatusText_elutasitva: "Correct the details (Agency, Details and plan) and save them: we will review the agency again.", wsErrSeat: "Your plan has {m} logins and all are used. Add seats (Agency, Details and plan) or revoke someone's access.", wkTmListings: "Listings", wkPlan: "Plan", wkNoOwnerHelp: "Nobody has these yet. Click the number and assign them.", wkTeamHelp: "Click a number to open their clients.", wkLateTasks: "Late tasks", wkWeekEvents: "Appointments this week", wkViews30: "Viewings in 30 days", wkWon90: "Deals in 90 days"
        }
    };

    Object.keys(V31).forEach(nyelv => { I18N_STRINGS[nyelv] = Object.assign(I18N_STRINGS[nyelv] || {}, V31[nyelv]); });

})();
