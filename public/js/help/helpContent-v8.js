// ============================================================
//  Súgó – az Adminnak téma kiegészítése: Vásárlások, Megbízások, duplikátum (saját feltöltés)
//  A helpContent.js után töltődik, és kiegészíti a HELP_CONTENT-et.
// ============================================================

(() => {

    const UJ = {
        hu: {
            admin: [
                { h: "Pénzügy → Vásárlások", p: "A Csomagok és árak oldalról érkező rendelések: ki, mit, mennyiért; csomagonként hányan vették meg (magánszemély / iroda), mennyi folyt be, ki fizetett. A „Fizetve” gomb kifizetettnek jelöli a díjbekérőt – a csomag ekkor bekapcsol, a vevő e-mailt kap. A csomagok szövegeit, célcsoportját, „Legnépszerűbb” jelölését a Díjcsomagok, árak részen állítod." },
                { h: "Értékesítés → Megbízások", p: "Fent a „Ma teendő” lista, alatta a megbízások 7 szakaszban (Igénylés → Adásvétel). A megbízás magától lép tovább, ha a feltétel teljesül; mindegyiknél látszik a következő lépés és egy gomb hozzá. Egy megbízás fülei: Vevők és ajánlatok, Megtekintések, Szerződés és iratok, Csomag és hirdetés, Üzenetek. A díjakat, az ajánlatok szabályait, az alap naptárt és az automatizmusokat a Megbízás beállításai részen állítod." },
                { h: "Értékesítés → Megtekintési naptár", p: "Heti nézet az összes ingatlan megtekintéseiről: szabad, foglalt, lezárandó, lezárt. Egy elemre kattintva lezárhatod (megtörtént / elmaradt), áthelyezheted, lemondhatod; a várólistásoknak időpontot adhatsz." },
                { h: "Csapat és jogosultságok", p: "A munkatárs ugyanazt az admin felületet látja, de csak azokat a menüpontokat, amelyekre jogot adtál – és ott ugyanazt tudja, mint te. Az értékesítési jogok egy városra, megbízásra vagy hirdetésre is szűkíthetők." },
                { h: "Duplikátumok – saját feltöltés", p: "Ha egy felhasználó feltölt egy ingatlant, ami más oldalon is fent van, ugyanúgy összevonhatod: az ő hirdetése marad (adatai, elérhetősége, üzenetei), a másik oldal linkje „Hol van meghirdetve?” alatt jelenik meg. Két különböző felhasználó hirdetése nem vonható össze." }
            ]
        },
        en: {
            admin: [
                { h: "Finance → Purchases", p: "Orders from the Packages page: who bought what, sales per package (private / agency), revenue, who paid. \"Paid\" marks the proforma as paid – the package switches on and the customer gets an e-mail." },
                { h: "Sales → Mandates", p: "\"We sell it for you\" requests in status columns, each with its own sales workspace: property, services, listing, interested buyers, viewings, offers (send to seller), timeline, contract draft and a proforma for the fee." },
                { h: "Duplicates – own uploads", p: "If a user uploads a property that's also on another site, merging keeps the user's listing (data, contact, messages) and adds the other site as a link." }
            ]
        },
        ro: {
            admin: [
                { h: "Finanțe → Achiziții", p: "Comenzile de pe pagina Pachete: cine ce a cumpărat, vânzări pe pachet, încasări. „Achitat” activează pachetul." },
                { h: "Vânzări → Mandate", p: "Cererile „Vindem noi pentru tine” pe stări, fiecare cu zona proprie de vânzare: proprietate, anunț, interesați, vizionări, oferte, istoric, contract, proformă." }
            ]
        }
    };

    if (typeof HELP_CONTENT === "undefined") return;

    Object.entries(UJ).forEach(([ny, u]) => {
        const lista = HELP_CONTENT[ny];
        if (!Array.isArray(lista)) return;
        const admin = lista.find(t => t.id === "admin");
        if (admin) admin.sections = [...(admin.sections || []), ...u.admin];
    });

})();
