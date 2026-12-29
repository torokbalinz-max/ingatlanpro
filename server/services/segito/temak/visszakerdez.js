// ============================================================
//  A segítő visszakérdezései: ha a kérdés félkész („lemondani”, „hirdetés”),
//  nem találgatunk, hanem felkínáljuk, mire gondolhatott.
// ============================================================

module.exports = [

    {
        id: "?lemond", kerdez: true,
        cim: ["Lemondás", "Anulare", "Cancelling"],
        minta: "LEMOND | LEMOND HOGYAN | LEMOND HOL | VISSZAVON | VISSZAVON HOGYAN | VISSZAVON HOL | LEMOND NEM_MEGY | VISSZAVON NEM_MEGY",
        v: ["Mit szeretnél lemondani?", "Ce vrei să anulezi?", "What would you like to cancel?"],
        valaszok: ["elofizetes-lemond", "megtekintes-lemond", "ertesites-ki", "ajanlat-visszavon", "rendeles-visszavon"]
    },
    {
        id: "?torol", kerdez: true,
        cim: ["Törlés", "Ștergere", "Deleting"],
        minta: "TOROL | TOROL HOGYAN | TOROL HOL | TOROL NEM_MEGY",
        v: ["Mit szeretnél törölni?", "Ce vrei să ștergi?", "What would you like to delete?"],
        valaszok: ["hirdetes-torol", "fiok-torles", "kereses-torol", "megnezett", "igeny-kezel"]
    },
    {
        id: "?modosit", kerdez: true,
        cim: ["Módosítás", "Modificare", "Changing"],
        minta: "MODOSIT | MODOSIT HOGYAN | MODOSIT HOL | MODOSIT NEM_MEGY",
        v: ["Mit szeretnél módosítani?", "Ce vrei să modifici?", "What would you like to change?"],
        valaszok: ["hirdetes-szerkeszt", "adat-modositas", "jelszo-csere", "csomag-valtas", "ertesites-beallit"]
    },
    {
        id: "?csomag", kerdez: true,
        cim: ["Előfizetés", "Abonament", "Subscription"],
        minta: "CSOMAG | CSOMAG HOL | CSOMAG HOGYAN | CSOMAG LISTAZ",
        v: ["Mit szeretnél az előfizetéssel?", "Ce vrei să faci cu abonamentul?", "What would you like to do with your subscription?"],
        valaszok: ["elofizetes-lemond", "elofizetes-rendel", "arak", "csomag-lejart", "szamlak"]
    },
    {
        id: "?rendeles", kerdez: true,
        cim: ["Rendelésem", "Comanda mea", "My order"],
        minta: "RENDELES | RENDELES HOL | RENDELES HOGYAN | RENDELES NEM_MEGY | RENDELES NEM_LATSZIK | RENDELES KOVET",
        v: ["Mi a kérdésed a rendelésről?", "Ce vrei să știi despre comandă?", "What is your question about the order?"],
        valaszok: ["rendeles-visszavon", "fizetes", "fizettem-nem-aktiv", "szamlak"]
    },
    {
        id: "?hirdetes", kerdez: true,
        cim: ["Hirdetés", "Anunț", "Listing"],
        minta: "HIRDETES | HIRDETES HOGYAN",
        v: ["Mit szeretnél a hirdetéssel?", "Ce vrei să faci cu anunțul?", "What would you like to do with the listing?"],
        valaszok: ["feladas", "hirdetes-szerkeszt", "hirdetes-torol", "kiemeles", "kereses"]
    },
    {
        id: "?ingatlan", kerdez: true,
        cim: ["Ingatlan", "Proprietate", "Property"],
        minta: "INGATLAN | ENYEM | INGATLAN ENYEM | INGATLAN HOGYAN",
        v: ["Mit szeretnél?", "Ce dorești?", "What would you like to do?"],
        valaszok: ["kereses", "eladnam", "kiadnam", "mennyit-kerjek"]
    },
    {
        id: "?fiok", kerdez: true,
        cim: ["Fiók", "Cont", "Account"],
        minta: "FIOK | FIOK HOGYAN",
        v: ["Mi a kérdésed a fiókodról?", "Ce vrei să știi despre cont?", "What is your question about the account?"],
        valaszok: ["belepes-gond", "adat-modositas", "jelszo-csere", "fiok-torles", "regisztracio"]
    },
    {
        id: "?idopont", kerdez: true,
        cim: ["Megtekintés", "Vizionare", "Viewing"],
        minta: "MEGTEKINTES | MEGTEKINTES NEM_MEGY | MEGTEKINTES MODOSIT HOL",
        v: ["Mit szeretnél a megtekintéssel?", "Ce vrei să faci cu vizionarea?", "What would you like to do about the viewing?"],
        valaszok: ["megtekintes-foglal", "megtekintes-lemond", "megtekintes-athelyez", "idopontok-beallit"]
    },
    {
        id: "?email", kerdez: true,
        cim: ["E-mailek", "E-mailuri", "E-mails"],
        minta: "EMAIL | EMAIL HOGYAN | EMAIL KERES_BEJOVO",
        v: ["Mi a gond az e-mailekkel?", "Ce vrei să știi despre e-mailuri?", "What is your question about e-mails?"],
        valaszok: ["nem-jon-email", "ertesites-ki", "adat-modositas", "kapcsolat"]
    },
    {
        id: "?nemlatom", kerdez: true,
        cim: ["Nem találom", "Nu găsesc", "I can't find it"],
        minta: "NEM_LATSZIK | NEM_LATSZIK HOL | NEM_LATSZIK MIERT | NEM_LATSZIK HOGYAN",
        v: ["Mit nem találsz?", "Ce nu găsești?", "What can't you find?"],
        valaszok: ["hirdetes-allapot", "mar-nincs-meg", "szamlak", "uzenetek", "terkep-hianyzik"]
    },
    {
        id: "?beallit", kerdez: true,
        cim: ["Beállítások", "Setări", "Settings"],
        minta: "BEKAPCSOL | BEKAPCSOL HOL | BEKAPCSOL HOGYAN",
        pelda: { hu: "hol vannak a beallitasok", ro: "unde sunt setarile", en: "where are the settings" },
        v: ["Mit szeretnél beállítani?", "Ce vrei să setezi?", "What would you like to set up?"],
        valaszok: ["ertesites-beallit", "adat-modositas", "idopontok-beallit", "nyelv", "sotet"]
    },
    {
        id: "?iroda", kerdez: true,
        cim: ["Ingatlaniroda", "Agenție", "Agency"],
        minta: "IRODA | UGYNOK | IRODA NEM_MEGY | UGYNOK MI_AZ | IRODA ENYEM",
        pelda: { hu: "ingatlanos vagyok | irodam van", ro: "sunt agent imobiliar | am o agentie", en: "i am an estate agent | i have an agency" },
        v: ["Miben segíthetek az irodával kapcsolatban?", "Cu ce te pot ajuta legat de agenție?", "How can I help with the agency?"],
        valaszok: ["iroda-regisztral", "munkaterulet", "kollega-hozzaad", "arak", "iroda-keres"]
    },
    {
        id: "?feltolt", kerdez: true,
        cim: ["Feltöltés", "Încărcare", "Uploading"],
        minta: "FELTOLT | FELTOLT HOGYAN | FELTOLT HOL | FELTOLT NEM_MEGY",
        v: ["Mit szeretnél feltölteni?", "Ce vrei să încarci?", "What would you like to upload?"],
        valaszok: ["feladas", "kepek", "korkep", "iratok"]
    },
    {
        id: "?letolt", kerdez: true,
        cim: ["Letöltés", "Descărcare", "Downloading"],
        minta: "LETOLT | LETOLT HOGYAN | LETOLT HOL | LETOLT NEM_MEGY",
        v: ["Mit szeretnél letölteni vagy kinyomtatni?", "Ce vrei să descarci sau să tipărești?", "What would you like to download or print?"],
        valaszok: ["szamlak", "pdf", "adat-letoltes", "app"]
    },
    {
        id: "?ment", kerdez: true,
        cim: ["Mentés", "Salvare", "Saving"],
        minta: "MENT | MENT HOGYAN | MENT HOL",
        v: ["Mit szeretnél elmenteni?", "Ce vrei să salvezi?", "What would you like to save?"],
        valaszok: ["kedvencek", "kereses-ment", "feladas-gond", "pdf"]
    },
    {
        id: "?elfogad", kerdez: true,
        cim: ["Válasz, elfogadás", "Răspuns, acceptare", "Replying, accepting"],
        minta: "ELFOGAD | VALASZOL | ELUTASIT | ELFOGAD HOL | VALASZOL HOL | VALASZOL HOGYAN",
        v: ["Mire szeretnél válaszolni?", "La ce vrei să răspunzi?", "What would you like to respond to?"],
        valaszok: ["kerelmek", "ajanlat-valasz", "uzenetek", "igeny-valasz"]
    },
    {
        id: "?hol", kerdez: true,
        cim: ["Hol van?", "Unde este?", "Where is it?"],
        minta: "HOL | LISTAZ | HOL LISTAZ",
        v: ["Mit keresel?", "Ce cauți?", "What are you looking for?"],
        valaszok: ["hirdetes-szerkeszt", "uzenetek", "kedvencek", "szamlak", "kereses"]
    }

];
