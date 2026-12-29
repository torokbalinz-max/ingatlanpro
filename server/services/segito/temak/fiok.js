// ============================================================
//  A segítő témái: belépés, regisztráció, jelszó, fiók
//  (a témák felépítése: ../temak.js fejléce)
// ============================================================

module.exports = [

    {
        id: "belepes",
        cim: ["Belépés", "Autentificare", "Signing in"],
        minta: "BELEP | BELEP HOL | BELEP HOGYAN | BELEP FIOK | BELEP EMAIL",
        pelda: {
            hu: "hol tudok belepni | belepes google fiokkal | hol a belepes gomb",
            ro: "cum ma autentific | autentificare cu google | unde ma loghez",
            en: "how do i log in | sign in with google | where is the login button"
        },
        v: [
            c => c.belepve ? "Most be vagy lépve. Kilépni fent, a fiók ikonra kattintva tudsz." : `Fent jobbra nyomd meg a **{authLoginBtn}** gombot, és add meg az e-mail címed vagy felhasználóneved és a jelszavad.${c.google ? " Google-fiókkal is beléphetsz." : ""}`,
            c => c.belepve ? "Ești deja autentificat. Te poți deconecta din pictograma contului, sus." : `Apasă sus, în dreapta, butonul **{authLoginBtn}** și scrie adresa de e-mail sau numele de utilizator și parola.${c.google ? " Te poți autentifica și cu contul Google." : ""}`,
            c => c.belepve ? "You are already signed in. To sign out, use the account icon at the top." : `Press **{authLoginBtn}** at the top right and enter your e-mail address or username and your password.${c.google ? " You can also use your Google account." : ""}`
        ],
        gomb: [["{authLoginBtn}", "belepes", "vendeg"], ["{menuFiok}", "fiok", "belepve"]],
        rokon: ["belepes-gond", "jelszo-elfelejtett", "regisztracio"]
    },

    {
        id: "regisztracio",
        cim: ["Regisztráció", "Creare cont", "Creating an account"],
        minta: "REGISZTRAL | REGISZTRAL FIOK | REGISZTRAL HOGYAN | REGISZTRAL HOL | REGISZTRAL INGYEN",
        pelda: {
            hu: "hogyan regisztralok | uj fiokot szeretnek | hogyan csinalok fiokot | nincs meg fiokom",
            ro: "cum imi fac cont | vreau cont nou | nu am cont",
            en: "how do i sign up | create an account | i dont have an account"
        },
        v: [
            c => c.belepve ? "Neked már van fiókod, most is be vagy lépve." : c.zartReg ? "Az új regisztráció most zárva van. Ha fiókra van szükséged, írj nekünk." :
                `Nyomd meg fent a **{authLoginBtn}** gombot, majd az ablakban a **{authRegisterLink}** linket. Név, e-mail cím és egy legalább 8 karakteres jelszó kell hozzá, és ingyenes.${c.google ? " Google-fiókkal még egyszerűbb: egy kattintás." : ""}${c.meghivo ? " Egyelőre meghívókód is szükséges." : ""}`,
            c => c.belepve ? "Ai deja cont și ești autentificat." : c.zartReg ? "Înregistrarea este închisă momentan. Dacă ai nevoie de cont, scrie-ne." :
                `Apasă sus **{authLoginBtn}**, apoi linkul **{authRegisterLink}** din fereastră. Ai nevoie de nume, adresă de e-mail și o parolă de cel puțin 8 caractere. Este gratuit.${c.google ? " Cu contul Google e și mai simplu: un singur clic." : ""}${c.meghivo ? " Deocamdată este nevoie și de un cod de invitație." : ""}`,
            c => c.belepve ? "You already have an account and you are signed in." : c.zartReg ? "New registrations are closed at the moment. If you need an account, write to us." :
                `Press **{authLoginBtn}** at the top, then the **{authRegisterLink}** link in the window. You need a name, an e-mail address and a password of at least 8 characters. It is free.${c.google ? " With a Google account it takes one click." : ""}${c.meghivo ? " For now you also need an invitation code." : ""}`
        ],
        gomb: [["{authRegisterBtn}", "belepes", "vendeg"], ["{menuFiok}", "fiok", "belepve"]],
        rokon: ["fiok-kell", "belepes-gond"]
    },

    {
        id: "fiok-kell",
        cim: ["Mihez kell fiók?", "Pentru ce am nevoie de cont?", "What do I need an account for?"],
        minta: "KOTELEZO REGISZTRAL | KOTELEZO FIOK | KOTELEZO BELEP | MIERT REGISZTRAL | MIERT BELEP | KELL REGISZTRAL | KELL BELEP | KELL FIOK | FIOK MI_AZ | MIERT FIOK | KOTELEZO REGISZTRAL OLDAL",
        pelda: {
            hu: "kell regisztralni | regisztracio nelkul is hasznalhatom | muszaj belepni | fiok nelkul mit tudok | mire jo a fiok",
            ro: "trebuie sa am cont | pot folosi fara cont | este obligatorie inregistrarea",
            en: "do i need an account | can i use it without registering | do i have to sign up"
        },
        v: [
            "Böngészni, keresni, térképet és statisztikát nézni fiók nélkül is lehet. Ingyenes fiók ehhez kell:\n\n- kedvencek és keresés mentése\n- üzenet, időpontfoglalás, ajánlat\n- értékbecslés\n- hirdetés feladása",
            "Poți căuta și poți vedea harta și statisticile și fără cont. Ai nevoie de un cont gratuit pentru:\n\n- favorite și căutări salvate\n- mesaje, programări, oferte\n- evaluare\n- publicarea unui anunț",
            "You can browse, search and use the map and statistics without an account. You need a free account for:\n\n- favourites and saved searches\n- messages, bookings and offers\n- valuation\n- posting a listing"
        ],
        gomb: [["{authRegisterBtn}", "belepes", "vendeg"]],
        rokon: ["regisztracio", "ingyenes"]
    },

    {
        id: "belepes-gond",
        gond: true,
        cim: ["Nem tudok belépni", "Nu mă pot autentifica", "I can't sign in"],
        minta: "BELEP NEM_MEGY | HIBAS JELSZO | HIBAS BELEP | BELEP NEM_MEGY FIOK | FIOK NEM_MEGY | JELSZO NEM_MEGY | JELSZO NEM_MEGY BELEP | REGISZTRAL NEM_MEGY | KILEP NEM_MEGY | KILEP NEM_MEGY FIOK | REGISZTRAL MULT NEM_MEGY | REGISZTRAL BELEP NEM_MEGY",
        pelda: {
            hu: "nem enged be | hibas jelszot ir | nem fogadja el a jelszavam | rossz jelszo vagy email | le vagyok tiltva | tul sok probalkozas",
            ro: "nu ma lasa sa intru | parola gresita | nu accepta parola | prea multe incercari",
            en: "wrong password | it wont let me in | my password is not accepted | too many attempts"
        },
        v: [
            c => `Nézd végig ezeket:\n\n1. Azt az e-mail címet írd be, amivel regisztráltál.${c.google ? " Ha Google-lel regisztráltál, a Google gombot használd, jelszó nélkül." : ""}\n2. Ha a jelszó nem jó, a belépő ablakban nyomd meg az **{authForgotLink}** linket, és kérj újat.\n3. Tíz hibás próbálkozás után negyedórát várni kell.\n\nHa így sem megy, írj nekünk.`,
            c => `Verifică pe rând:\n\n1. Folosește adresa de e-mail cu care te-ai înregistrat.${c.google ? " Dacă ai creat contul cu Google, apasă butonul Google, fără parolă." : ""}\n2. Dacă parola nu e bună, apasă linkul **{authForgotLink}** din fereastra de autentificare și cere una nouă.\n3. După zece încercări greșite trebuie să aștepți un sfert de oră.\n\nDacă tot nu merge, scrie-ne.`,
            c => `Check these one by one:\n\n1. Use the e-mail address you registered with.${c.google ? " If you signed up with Google, use the Google button, without a password." : ""}\n2. If the password is wrong, press the **{authForgotLink}** link in the sign-in window and set a new one.\n3. After ten wrong attempts you need to wait fifteen minutes.\n\nIf it still does not work, write to us.`
        ],
        gomb: [["{authLoginBtn}", "belepes", "vendeg"]],
        kapcsolat: true,
        rokon: ["jelszo-elfelejtett", "nem-jon-email"]
    },

    {
        id: "jelszo-elfelejtett",
        gond: true,
        cim: ["Elfelejtett jelszó", "Am uitat parola", "Forgotten password"],
        minta: "ELFELEJT JELSZO | ELFELEJT | VISSZAALLIT JELSZO | JELSZO ELFELEJT BELEP | JELSZO ELFELEJT HOGYAN | ELFELEJT NEV JELSZO",
        pelda: {
            hu: "elfelejtettem a jelszavam | uj jelszot kerek | elveszett a jelszavam | nem tudom a jelszavam | nem emlekszem a jelszavamra",
            ro: "am uitat parola | vreau parola noua | nu mai stiu parola | resetare parola",
            en: "i forgot my password | reset my password | lost password | dont remember my password"
        },
        v: [
            c => !c.mail ? "Az e-mailes jelszópótlás most nem elérhető. Írj nekünk arról az e-mail címről, amivel regisztráltál, és segítünk." :
                `1. A belépő ablakban nyomd meg az **{authForgotLink}** linket.\n2. Írd be az e-mail címed, és küldünk egy linket. Egy óráig érvényes.\n3. A linkre kattintva új jelszót adhatsz meg.\n\nHa pár perc után sincs meg, nézd meg a spam mappát.${c.belepve ? " (Most be vagy lépve, ehhez előbb lépj ki.)" : ""}`,
            c => !c.mail ? "Resetarea parolei prin e-mail nu este disponibilă acum. Scrie-ne de pe adresa cu care te-ai înregistrat și te ajutăm." :
                `1. În fereastra de autentificare apasă linkul **{authForgotLink}**\n2. Scrie adresa de e-mail și îți trimitem un link, valabil o oră.\n3. Deschide linkul și alege parola nouă.\n\nDacă nu ajunge în câteva minute, verifică folderul spam.${c.belepve ? " (Acum ești autentificat; deconectează-te mai întâi.)" : ""}`,
            c => !c.mail ? "Password reset by e-mail is not available right now. Write to us from the address you registered with and we will help." :
                `1. In the sign-in window press the **{authForgotLink}** link.\n2. Enter your e-mail address and we send you a link, valid for one hour.\n3. Open the link and set a new password.\n\nIf it does not arrive in a few minutes, check your spam folder.${c.belepve ? " (You are signed in now, so sign out first.)" : ""}`
        ],
        gomb: [["{authLoginBtn}", "belepes", "vendeg"], ["{acNav_profil}", "fiok/profil", "belepve"]],
        rokon: ["jelszo-csere", "nem-jon-email"]
    },

    {
        id: "jelszo-csere",
        cim: ["Jelszó módosítása", "Schimbarea parolei", "Changing your password"],
        minta: "MODOSIT JELSZO | JELSZO | JELSZO HOL | BEKAPCSOL JELSZO | MODOSIT JELSZO HOL | MODOSIT JELSZO HOGYAN",
        pelda: {
            hu: "hol tudok jelszot cserelni | uj jelszot szeretnek beallitani | google fiokhoz jelszo",
            ro: "vreau sa schimb parola | unde modific parola",
            en: "change my password | where do i set a new password"
        },
        v: [
            c => `**{#profil}**: a **{accPasswordTitle}** résznél írd be a jelenlegi és az új jelszót (legalább 8 karakter), majd nyomd meg a **{accPasswordBtn}** gombot. A többi eszközödön ilyenkor újra be kell lépni.${c.google ? "\n\nHa Google-lel lépsz be, itt állíthatsz be jelszót is." : ""}`,
            c => `**{#profil}**: la **{accPasswordTitle}** scrie parola actuală și cea nouă (cel puțin 8 caractere), apoi apasă **{accPasswordBtn}**. Pe celelalte dispozitive va trebui să te autentifici din nou.${c.google ? "\n\nDacă folosești Google, tot aici îți poți seta și o parolă." : ""}`,
            c => `**{#profil}**: under **{accPasswordTitle}** enter your current and new password (at least 8 characters), then press **{accPasswordBtn}**. You will need to sign in again on your other devices.${c.google ? "\n\nIf you sign in with Google, you can also set a password here." : ""}`
        ],
        gomb: [["{acNav_profil}", "fiok/profil"]],
        rokon: ["jelszo-elfelejtett", "adat-modositas"]
    },

    {
        id: "adat-modositas",
        cim: ["Név, telefon, e-mail módosítása", "Modificarea datelor mele", "Changing my details"],
        minta: "MODOSIT NEV | HIBAS NEV | HIBAS EMAIL | MODOSIT EMAIL | MODOSIT TELEFON | MODOSIT FIOK | MODOSIT NEV FIOK | TELEFON BEKAPCSOL | TELEFON FELVESZ | MODOSIT ADATVEDELEM | FIOK HOL",
        pelda: {
            hu: "hol tudom atirni a telefonszamom | mas email cimet szeretnek megadni | profil szerkesztese | rossz a nevem",
            ro: "vreau sa schimb numarul de telefon | alta adresa de email | editare profil",
            en: "change my phone number | update my email address | edit my profile"
        },
        v: [
            "**{#profil}**: az **{accProfileTitle}** résznél írhatod át a neved, a telefonszámod és az e-mail címed. A végén nyomd meg a **{save}** gombot.\n\nA telefonszámod nem nyilvános, a hirdetéseiden sem látszik.",
            "**{#profil}**: la **{accProfileTitle}** îți poți modifica numele, telefonul și adresa de e-mail. La final apasă **{save}**.\n\nNumărul tău de telefon nu este public, nici pe anunțurile tale.",
            "**{#profil}**: under **{accProfileTitle}** you can change your name, phone number and e-mail address. Press **{save}** when you are done.\n\nYour phone number is not public, not even on your listings."
        ],
        gomb: [["{acNav_profil}", "fiok/profil"]],
        rokon: ["jelszo-csere", "szamlazasi-adat", "hirdetes-szerkeszt"]
    },

    {
        id: "fiok-torles",
        cim: ["Fiók törlése", "Ștergerea contului", "Deleting my account"],
        minta: "TOROL FIOK | LEMOND FIOK | KIKAPCSOL FIOK | TOROL REGISZTRAL | TOROL NEV | TOROL ADATVEDELEM | TOROL FIOK HOGYAN | TOROL FIOK HOL | LEMOND REGISZTRAL | VISSZAALLIT FIOK | TOROL OLDAL | KIKAPCSOL FIOK OLDAL",
        pelda: {
            hu: "torolni szeretnem magam | toroljetek az adataimat | meg akarom szuntetni a regisztraciomat | nem akarok tobbe tag lenni",
            ro: "vreau sa imi sterg contul | stergeti datele mele | inchid contul",
            en: "delete my account | close my account | remove my data"
        },
        v: [
            "**{#profil}**, a lap legalján: **{accDeleteBtn}**. Megerősítésként a jelszavad kell.\n\nFigyelj rá: ezzel törlődnek a hirdetéseid, a mentett kereséseid, a keresési igényeid és az üzeneteid is, és ezt nem lehet visszavonni.",
            "**{#profil}**, în josul paginii: **{accDeleteBtn}**. Pentru confirmare îți trebuie parola.\n\nAtenție: se șterg și anunțurile, căutările salvate, cererile și mesajele tale, iar acest lucru nu se poate anula.",
            "**{#profil}**, at the very bottom: **{accDeleteBtn}**. You need your password to confirm.\n\nPlease note that your listings, saved searches, wanted ads and messages are deleted too, and this cannot be undone."
        ],
        sajat: "fiokTorles",
        gomb: [["{acNav_profil}", "fiok/profil"]],
        rokon: ["ertesites-ki", "adat-letoltes", "elofizetes-lemond"]
    },

    {
        id: "kilepes",
        cim: ["Kilépés a fiókból", "Deconectare", "Signing out"],
        minta: "KILEP | KILEP FIOK | KILEP HOGYAN | KILEP HOL",
        pelda: { hu: "hogyan jelentkezek ki | kilepes a fiokombol", ro: "cum ma deconectez | iesire din cont", en: "how do i log out | sign out" },
        v: [
            c => c.belepve ? "Kattints fent a fiók ikonra, és a menü legalján a **{authLogout}** gombra." : "Most nem vagy belépve. Belépés után fent, a fiók ikon menüjének legalján van a **{authLogout}** gomb.",
            c => c.belepve ? "Apasă sus pictograma contului, apoi **{authLogout}** în josul meniului." : "Acum nu ești autentificat. După autentificare, butonul **{authLogout}** este în josul meniului de la pictograma contului.",
            c => c.belepve ? "Click the account icon at the top, then **{authLogout}** at the bottom of the menu." : "You are not signed in now. Once you are, **{authLogout}** is at the bottom of the account icon's menu."
        ],
        rokon: ["iroda-kilep", "fiok-torles"]
    },

    {
        id: "adat-letoltes",
        cim: ["Adataim letöltése", "Descărcarea datelor mele", "Downloading my data"],
        minta: "LETOLT NEV | LETOLT ADATVEDELEM | LETOLT FIOK | LETOLT FIOK NEV",
        pelda: { hu: "le szeretnem tolteni az osszes adatomat | adataim masolata", ro: "vreau sa descarc datele mele personale | copie a datelor", en: "download my personal data | copy of my data" },
        v: [
            "Belépve nyisd meg az **{legalAdatvedelem}** oldalt, és nyomd meg az **{legalDataBtn}** gombot. Egy fájlban megkapod mindazt, amit a fiókodhoz tárolunk.",
            "După autentificare deschide pagina **{legalAdatvedelem}** și apasă **{legalDataBtn}**. Primești într-un fișier tot ce păstrăm despre contul tău.",
            "Once signed in, open the **{legalAdatvedelem}** page and press **{legalDataBtn}**. You get one file with everything we store about your account."
        ],
        gomb: [["{legalAdatvedelem}", "jogi/adatvedelem"]],
        rokon: ["adatvedelem", "fiok-torles"]
    }

];
