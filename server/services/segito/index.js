// ============================================================
//  IngatlanPro segítő – a „Kérdezz” ablak saját válaszolója
//
//  Nincs mögötte külső szolgáltatás, kulcs vagy előfizetés: minden itt fut.
//    nyelv.js      mondatból fogalmak (elgépelve, ragozva, „leakarom mondani” alakban is)
//    fogalmak.js   a szótár: mely szavak jelentik ugyanazt magyarul, románul, angolul
//    temak/*.js    amit tud: témák és válaszok
//    mondatok/*.js ahogy az emberek kérdezni szokták (ebből tanul)
//    tanul.js      a betanult rész: melyik témáról szólhat egy sosem látott mondat
//    kereso.js     hirdetéskeresés, piaci árak, becslés a saját adatbázisból
//    hirdetes.js   kérdés az épp megnyitott hirdetésről („hány szobás?”)
//    oldalak.js    a menüpontok a saját nevükön („hol van a Súgó?”)
//    fonal.js      a beszélgetés fonala: miről van szó, és mit kérdez a „meddig tart?”
//    visszakerdesek.js  rövid válaszok témánként a rövid visszakérdezésekre
//    sajat.js      a belépett felhasználó saját adatai, élő árak, elérhetőség
//
//  Egy kérdés útja (kerdesre):
//    1. a felkínált gombot nyomta meg        -> az a téma
//    2. köszönés, „nem erre gondoltam”, IP-kód
//    3. rövid visszakérdezés arra, amiről eddig szó volt („és mennyibe kerül?”) -> fonal.js;
//       a megnyitott hirdetésről kérdez -> hirdetes.js; hirdetést keres, árat vagy
//       becslést kér -> kereso.js
//    4. a legvalószínűbb téma; ha a mondat félkész, az előző témával kiegészítve
//       („De le akarom mondani” az előfizetésről szóló válasz után); ha nincs benne, miről
//       szól, a beszélgetéshez közeli témák előnyt kapnak
//    5. ha nem egészen biztos, a válasz alatt a többi lehetőséget is felkínálja; ha
//       bizonytalan, visszakérdez; ha nem érti, megmondja
//    Amiben bizonytalan volt vagy tévedett, azt név nélkül felírja az adminnak, azzal
//    együtt, hogy a kérdező végül mit választott: ebből lehet továbbtanítani.
// ============================================================

const db = require("../../db/database");
const ny = require("./nyelv");
const T = require("./temak");
const tanul = require("./tanul");
const K = require("./kereso");
const H = require("./hirdetes");
const O = require("./oldalak");
const F = require("./fonal");
const { sajat, elerhetoseg } = require("./sajat");

const NYELVEK = ny.NYELVEK;
const sorszam = { hu: 0, ro: 1, en: 2 };

const TX = {
    hu: {
        talan: "Nem vagyok benne biztos, mire gondolsz. Valamelyik ezek közül?", vagy: "Vagy erre gondoltál?", olcsok: "A legolcsóbbak elöl",
        nemTudom: "Ezt nem értettem pontosan. Próbáld pár szóban, például: „hirdetés törlése” vagy „2 szobás lakás 80 ezerig”.",
        nemEz: "Értem, akkor másra gondoltál. Talán ezek közül valamelyik?",
        nemEzSemmi: "Sajnálom, erre nincs jobb válaszom. Írd le más szavakkal, vagy írj nekünk, és ember válaszol.",
        ismet: "A lenti **{g}** gomb egyenesen odavisz. Ha ott elakadsz, írd le, mit látsz, és pontosabban segítek. Ha gyorsabb, írj nekünk:",
        ismetFiok: "Fent, a fiók ikonra kattintva nyílik a menü, ott találod. A lenti **{g}** gomb egyenesen odavisz. Ha elakadsz, írd le, mit látsz, és pontosabban segítek. Ha gyorsabb, írj nekünk:",
        ismetBelep: "Ehhez előbb be kell lépned: fent a **{authLoginBtn}** gomb. Utána a lenti **{g}** gomb egyenesen odavisz. Ha elakadsz, írd le, mit látsz, vagy írj nekünk:",
        ismetGond: "Ha ezeket már végignézted, és még mindig nem jó, írj nekünk, és megnézzük. Sokat segít, ha megírod, milyen e-mail címmel regisztráltál, és mit látsz a képernyőn:",
        ismetInfo: "Erről annyit tudok, amit az előbb írtam. Kérdezd meg másképp, vagy írj nekünk, és ember válaszol:",
        irjNekunk: "Írj nekünk:",
        sugoban: "A Súgóban erről itt olvashatsz:", gombSugo: "Súgó: {v}", kapcsolat: "Kapcsolat"
    },
    ro: {
        talan: "Nu sunt sigur la ce te referi. Poate la una dintre acestea?", vagy: "Sau te refereai la asta?", olcsok: "Cele mai ieftine primele",
        nemTudom: "Nu am înțeles exact. Încearcă în câteva cuvinte, de exemplu: „șterg anunțul” sau „apartament cu 2 camere sub 80 de mii”.",
        nemEz: "Am înțeles, te refereai la altceva. Poate la una dintre acestea?",
        nemEzSemmi: "Îmi pare rău, nu am un răspuns mai bun. Scrie cu alte cuvinte sau scrie-ne și îți răspunde un om.",
        ismet: "Butonul **{g}** de mai jos te duce direct acolo. Dacă te blochezi, scrie ce vezi și te ajut mai exact. Dacă e mai rapid, scrie-ne:",
        ismetFiok: "Sus, din pictograma contului se deschide meniul, acolo îl găsești. Butonul **{g}** de mai jos te duce direct acolo. Dacă te blochezi, scrie ce vezi și te ajut mai exact. Dacă e mai rapid, scrie-ne:",
        ismetBelep: "Pentru asta trebuie mai întâi să te autentifici: sus, butonul **{authLoginBtn}**. Apoi butonul **{g}** de mai jos te duce direct acolo. Dacă te blochezi, scrie ce vezi sau scrie-ne:",
        ismetGond: "Dacă ai verificat deja toate acestea și tot nu merge, scrie-ne și ne uităm noi. Ne ajută mult dacă ne spui cu ce adresă de e-mail te-ai înregistrat și ce vezi pe ecran:",
        ismetInfo: "Despre asta știu doar ce am scris mai sus. Întreabă altfel sau scrie-ne și îți răspunde un om:",
        irjNekunk: "Scrie-ne:",
        sugoban: "Poți citi despre asta în Ajutor:", gombSugo: "Ajutor: {v}", kapcsolat: "Contact"
    },
    en: {
        talan: "I am not sure what you mean. Is it one of these?", vagy: "Or did you mean this?", olcsok: "Cheapest first",
        nemTudom: "I did not quite get that. Try a few words, for example: “delete my listing” or “2-room flat under 80k”.",
        nemEz: "I see, you meant something else. Maybe one of these?",
        nemEzSemmi: "Sorry, I have no better answer. Try other words, or write to us and a person will answer.",
        ismet: "The **{g}** button below takes you straight there. If you get stuck, tell me what you see and I can be more precise. If it is quicker, write to us:",
        ismetFiok: "The account icon at the top opens the menu, you find it there. The **{g}** button below takes you straight there. If you get stuck, tell me what you see and I can be more precise. If it is quicker, write to us:",
        ismetBelep: "You need to sign in first: the **{authLoginBtn}** button at the top. Then the **{g}** button below takes you straight there. If you get stuck, tell me what you see or write to us:",
        ismetGond: "If you have checked all of this and it still does not work, write to us and we will look into it. It helps a lot if you say which e-mail address you signed up with and what you see on the screen:",
        ismetInfo: "What I wrote above is all I know about this. Ask it another way, or write to us and a person will answer:",
        irjNekunk: "Write to us:",
        sugoban: "You can read about this in Help:", gombSugo: "Help: {v}", kapcsolat: "Contact"
    }
};

// ===================== NYELV =====================

// Milyen nyelven kérdezett: hány szavát ismerjük fel; kétség esetén a beszélgetésé
// kozben: egy beszélgetés közepén egy-két szó („pdf-ben?”) ne váltson nyelvet
function nyelvKeres(szoveg, alap, kozben) {
    const sz = ny.szavakra(szoveg).slice(0, 40).filter(w => !/^\d+$/.test(w));
    const p = {};
    NYELVEK.forEach(n => {
        const S = ny.SZOTAR[n];
        p[n] = n === alap ? (kozben && sz.length <= 3 ? 1.3 : 0.7) : 0;
        const e = ny.elemez(szoveg, n);
        e.f.forEach((v, k) => { if (ny.FAJTA[k] && v === 1) p[n] += 1; });
        sz.forEach(w => { const a = ny.alak(w, n); if (S.toltelek.has(a)) p[n] += 0.8; else if (S.ismert.has(a)) p[n] += 0.35; });
    });
    if (/[őűŐŰ]/.test(szoveg)) p.hu += 3;
    else if (/[áéóöüúÁÉÓÖÜÚ]/.test(szoveg)) p.hu += 1.5;
    if (/[ăâîșțşţĂÂÎȘȚŞŢ]/.test(szoveg)) p.ro += 3;
    return NYELVEK.reduce((a, b) => (p[b] > p[a] + 1e-9 ? b : a), alap);
}

// ===================== KÉRDÉS A BESZÉLGETÉSBEN =====================

// A téma lényege: az első mintájának fogalmai („LEMOND CSOMAG”)
const mag = t => {
    if (!t || !t.minta) return null;
    const l = T.lista(t.minta).map(ny.mintabol);
    return l.find(e => e.muv.size && e.targy.size) || l[0];
};

// Önmagukban is teljes műveletek: ezekhez nem kell az előző téma
const ONALLO = new Set(["BELEP", "REGISZTRAL", "KILEP", "FELAD", "KERES", "FOGLAL", "ELAD", "KIAD", "BEJELENT", "KAPCSOLAT", "ELFELEJT", "VESZ", "BEREL", "MEGOSZT", "RENDEL"]);

// Amit a hirdetéskeresés szavai között megengedünk
const KERESO_SZO = new Set(["INGATLAN", "ELADO", "KIADO", "KERES", "BEREL", "VESZ", "AR", "KERULET", "VAROS", "FALU", "HOL", "HANY", "KEP", "SZURO", "FRISS", "LISTAZ", "NEM_LATSZIK", "MIKOR", "GYORSAN", "KORKEP", "PENZ", "OLDAL", "JELLEMZO", "HELYNEV", "SZEMELY"]);

const NEM_EZ = {
    hu: /\b(nem (ezt|erre|ez|erről|errol|arra) (kerdez\w*|gondol\w*|kerestem|kellett|akartam|volt a kerdes\w*|a kerdes\w*|a valasz\w*|jo|segit\w*)|nem segit\w*|rossz valasz|nem jo valasz|nem jo a valasz|felreert\w*|mast kerdez\w*|masra gondol\w*|nem is ezt|nem (erre|arra) (valaszol\w*|felel\w*)|nem valaszolt\w* a kerdes\w*|nem (igy|ugy) (gondol\w*|ertett\w*)|maskepp? (gondol\w*|ertett\w*)|rosszul ertett\w*|nem (jol )?ertett(el|ed|etek|etek) ?(meg)?|mellebeszel\w*)\b/,
    ro: /\b(nu asta (am intrebat|vreau|voiam|era|am vrut)|nu asa (am vrut|m am gandit)|(m )?ai inteles gresit|nu despre asta|altceva (voiam|vreau|am vrut)|nu la asta m am referit|nu (m a|ma) ajut\w*|raspuns gresit|nu ai inteles|altceva am intrebat|nu asta)\b/,
    en: /\b(not what i (asked|meant|want\w*)|that s not it|thats not it|wrong answer|not helpful|didnt help|doesnt help|didn t help|doesn t help|you misunderstood|you got (it|me) wrong|i (didnt|didn t) mean (that|this|it)|i meant something else)\b/
};

const OLDAL_TEMA = {
    market: "statisztika", valuation: "ertekbecslo", map: "terkep", new: "feladas", igenyek: "igeny", csomagok: "arak", eladjuk: "eladjuk", irodak: "iroda-keres",
    iroda: "munkaterulet", properties: "kereses", favorites: "kedvencek", eladas: "megbizas-kovet", "fiok/csomag": "?csomag", "fiok/hirdetesek": "?hirdetes",
    "fiok/uzenetek": "uzenetek", "fiok/megtekintesek": "?idopont", "fiok/ajanlatok": "ajanlat-tesz", "fiok/profil": "adat-modositas", "fiok/ertesitesBeall": "ertesites-beallit", "fiok/statisztika": "latogatottsag"
};
const oldalTema = o => { const h = String(o || "").replace(/^#/, ""); return OLDAL_TEMA[h] || OLDAL_TEMA[h.split("/")[0]] || null; };

// Amivel az ablak nyit: az oldalhoz illő kérdések
const JAVASLAT = {
    alap: ["kereses", "feladas", "mennyit-kerjek", "ingyenes"],
    properties: ["kereses-ment", "szurok", "forras", "megtekintes-foglal"], listing: ["hirdeto-kapcsolat", "megtekintes-foglal", "ajanlat-tesz", "bejelentes"],
    market: ["median", "artrend", "pdf", "kert-ar"], valuation: ["becsles-pontos", "mennyit-kerjek", "eladnam"], map: ["terkep-hianyzik", "terkep", "falvak"],
    new: ["feladas-gond", "kepek", "korkep", "feladas-link"], csomagok: ["ingyenes", "fizetes", "elofizetes-lemond", "elallas"], eladjuk: ["sikerdij", "eladjuk", "megbizas-felmond"],
    igenyek: ["igeny", "igeny-valasz", "igeny-kezel"], irodak: ["iroda-regisztral", "iroda-keres", "munkaterulet"], iroda: ["ugyfel-felvesz", "kollega-hozzaad", "idopontok-beallit", "iratok"],
    favorites: ["kedvencek", "ertesites-beallit", "megnezett"], fiok: ["hirdetes-szerkeszt", "elofizetes-lemond", "ertesites-ki", "jelszo-csere"], eladas: ["megbizas-kovet", "szerzodes", "megbizas-felmond"]
};

// Félkész kérdés kiegészítése az előző témával; null, ha nem folytatás
const ertheto = (e, n) => e.szavak.some(w => ny.SZOTAR[n].ismert.has(w) || tanul.ismert(w, n)) || [...e.f.keys()].some(k => ny.FAJTA[k]);

function kiegeszit(e, elozo, szoveg, n) {
    const m = mag(elozo);
    if (!m || e.szavak.length > 9) return null;
    // csupa értelmetlen szó („asdf qwer”): nem folytatás
    if (!ertheto(e, n)) return null;
    const uj = { f: new Map(e.f), tars: e.tars, szavak: e.szavak };
    const tesz = (l, ero) => l.forEach(k => { if (!uj.f.has(k)) uj.f.set(k, ero); });
    const targy = [...m.targy], muv = [...m.muv], jel = [...m.jel];
    const gyenge = !e.muv.size && !e.targy.size;
    if (gyenge) { tesz(targy, 0.95); tesz(muv, 0.95); tesz(jel, 0.9); }
    else if (!e.targy.size) {
        if (!targy.length) return null;
        tesz(targy, 0.95);
        // „és mennyibe kerül?” a feladás után: a művelet is számít
        if ([...e.muv].every(k => k === "AR")) tesz(muv, 0.6);
    } else if (!e.muv.size && (elozo.kerdez || /^\s*(és|es|meg|a |az |and|si|și|dar|de)\b/i.test(szoveg))) {
        if (!muv.length) return null;
        tesz(muv, 0.95);
    } else return null;
    return ny.reszletek(uj);
}

// ===================== VÁLASZ EGY TÉMÁRA =====================

const lathatoGomb = (felt, c) => !felt || (felt === "vendeg" ? !c.belepve : felt === "belepve" ? c.belepve : felt === "iroda" ? c.iroda : felt === "nemIroda" ? !c.iroda : true);

function valaszthatok(idk, n, c, kihagy = []) {
    return idk.map(id => T.tema(id)).filter(t => t && T.latszik(t, c) && !kihagy.includes(t.id) && !(c.belepve && ["belepes-gond", "regisztracio"].includes(t.id)))
        .map(t => ({ cim: (t.admin ? "Admin → " : "") + T.kitolt(t.cim[sorszam[n]], n), tema: t.id }));
}

// Van-e hova menni vele („ugyanott tudod elintézni”), vagy csak tudnivaló
const elintezheto = t => (t.gomb || []).some(g => /^(fiok|iroda|eladas|erdeklodes|favorites|new|belepes|igenyek\/)/.test(g[1]));

async function temaValasz(t, n, c, { ismet = false, elol = "" } = {}) {

    const i = sorszam[n], x = TX[n];
    // az épp megnyitott hirdetésnél: ott, azon az oldalon mit tehet
    if (t.lap && c.lap) {
        if (!ismet) {
            const l = await H.valaszol(c.lap, { mit: [t.lap], jell: [] }, n, T.felirat);
            return { ny: n, tema: t.id, valasz: T.kitolt(l.valasz, n), gombok: [], valaszok: [...valaszthatok(t.rokon || [], n, c, [t.id]).slice(0, 2), ...H.nyito(n)].slice(0, 3) };
        }
        ismet = false;      // másodszorra a részletes, általános leírás
    }
    const d = ismet ? null : await sajat(t.sajat, c, n);
    // a saját adata alapján inkább más a jó válasz (pl. nincs előfizetése, csak rendelése)
    if (d && d.tema && T.tema(d.tema)) return temaValasz(T.tema(d.tema), n, c, { elol: d.elol });

    const gombok = [...((d && d.gombok) || []), ...(d && d.helyett && d.valaszok ? [] : t.gomb || [])]
        .filter(([, hova, felt]) => lathatoGomb(felt, c) && (c.ertekesites || !/^(eladjuk|eladas|erdeklodes)$/.test(hova)))
        .map(([cim, hova]) => ({ cim: T.kitolt(Array.isArray(cim) ? cim[i] : cim, n), hova })).slice(0, 2);

    const szov = v => (typeof v[i] === "function" ? v[i](c) : v[i]);
    const reszek = [elol, d && d.elol];
    // ugyanazt kérdezi újra: ne ugyanazt a szöveget kapja
    if (ismet && t.tobb) reszek.push(szov(t.tobb));
    else if (ismet && t.gond) reszek.push(x.ismetGond);
    else if (ismet && !t.beszelgetes && !t.kerdez) {
        const fiokos = gombok.length && /^(fiok|favorites)/.test(gombok[0].hova);
        reszek.push(!gombok.length || !elintezheto(t) ? x.ismetInfo : K.tolt(fiokos ? (c.belepve ? x.ismetFiok : x.ismetBelep) : x.ismet, { g: gombok[0].cim }));
    }
    else reszek.push(d && d.helyett ? d.helyett : szov(t.v));
    reszek.push(d && d.utan);
    const szoveg = reszek.filter(Boolean).map(s => String(s).trim());

    const el = elerhetoseg(c, n);
    // ha a szöveg már úgy végződik, hogy „írj nekünk”, ne mondjuk kétszer
    const mondta = /(írj nekünk|scrie-ne|write to us)[^.]*[.:]?$|:$/i.test(szoveg[szoveg.length - 1] || "");
    if (el && (t.kapcsolat || (ismet && !t.beszelgetes && !t.kerdez))) szoveg.push(mondta ? el : `${x.irjNekunk}\n${el}`);
    // nincs megadva elérhetőség: a mondat ne végződjön kettősponttal
    else if (mondta) szoveg.push(szoveg.pop().replace(/:$/, "."));

    const tovabb = (d && d.valaszok) || t.valaszok || t.rokon || [];
    return {
        ny: n, tema: t.id,
        valasz: T.kitolt(szoveg.join("\n\n"), n).trim(),
        gombok,
        valaszok: valaszthatok(tovabb, n, c, [t.id]).slice(0, t.kerdez || t.valaszok ? 5 : 3)
    };
}

// ===================== HIRDETÉS, ÁR, BECSLÉS =====================

const ERTEK = /\b(mennyit er\b|mennyit erhet|mennyit erne|ertekbecs\w*|ertekbecsles\w*|erteke\b|felbecsul\w*|becsuld|becsulj\w*|cat valoreaza|cat face|evalua\w*|valoarea|worth|valuation|value of)/;
const PIAC = /\b(mennyi\w*( \w+){0,4} (negyzetmeter|negyzetmetere|m2|nm)|(cat|pret\w*)( \w+){0,3} metru\w* patrat\w*|(price|cost|much)( \w+){0,4} (square met\w*|sqm|m2)|negyzetmeterar\w*|negyzetmeter ar\w*|atlagar\w*|atlagos ar\w*|m2 ar\w*|nm ar\w*|ingatlanar\w*|lakasar\w*|hazar(ak|ai|akat)?|telekar\w*|berleti dij\w*|alberletar\w*|pret\w* mediu|pret\w* pe m\w*|preturi\w* la|chiria medie|average price|price per|prices in|rent prices)\b/;

// A korábbi keresések feltételei, ha a beszélgetés arról szólt
// Egy rövid szűkítés („3 szobás is van?”) a legutóbbi kereséshez tartozik, akármi volt közben
const szukites = (szoveg, e) => ny.szavakra(szoveg).length <= 6 && !e.f.has("HOGYAN") && K.konkret(K.feltetelek(szoveg)) > 0;

async function elozoKereses(uzenetek, mindig) {
    let e = null;
    for (let i = 0; i < uzenetek.length - 1; i++) {
        const m = uzenetek[i], v = uzenetek[i + 1];
        if (m.role !== "user" || !v || v.role !== "assistant") continue;
        // egy közbeszúrt „ingyen van?” vagy „köszi” után a keresés még folytatható
        if (F.vanSzempont(v.tema) || (T.tema(v.tema) || {}).beszelgetes) continue;
        if (!/^\*(kereses|piac)/.test(v.tema || "")) { if (v.tema && !mindig) e = null; continue; }
        const f = K.feltetelek(m.content), h = await K.helyKeres(m.content);
        if (h.falu) f.falu = h.falu;
        e = folytat(f, h.varosok[0], e, null);
        e.keruletek = e.varos && !String(e.varos).startsWith("megye:") ? await K.keruletKeres(m.content, e.varos) : [];
    }
    return e;
}

function folytat(f, varos, elozo, alapVaros) {
    if (!elozo) return { f, varos: varos || alapVaros, keruletek: [] };
    const uj = { ...elozo.f, ...f };
    // kiadónál a „400 euróig” havi díj, nem négyszázezer
    if ((uj.ugylet === "kiado") && !f.ugylet) ["min_ar", "max_ar"].forEach(k => { if (f[k] >= 20000 && f[k] % 1000 === 0) { f[k] /= 1000; uj[k] = f[k]; } });
    // eladóról kiadóra váltva az ár mást jelent
    const ugyanaz = !f.ugylet || f.ugylet === (elozo.f.ugylet || "elado");
    Object.entries(K.CSOPORT).forEach(([k, l]) => {
        const van = l.some(y => f[y] !== undefined);
        if (van || (k === "ar" && !ugyanaz)) l.forEach(y => { if (f[y] === undefined) delete uj[y]; });
    });
    if (f.tipus && f.tipus !== elozo.f.tipus && !["lakas", "haz"].includes(f.tipus)) ["min_szoba", "max_szoba", "min_emelet", "max_emelet"].forEach(y => { if (f[y] === undefined) delete uj[y]; });
    if (!f.rendezes) delete uj.rendezes;
    if (varos && !f.falu) delete uj.falu;
    if (!f.kivansag) delete uj.kivansag;
    return { f: uj, varos: varos || elozo.varos || alapVaros, keruletek: varos && varos !== elozo.varos ? [] : elozo.keruletek };
}

// legjobb: a biztosan felismert téma; nezelodik: a mondat ingatlankeresésről szól
// null: nem hirdetésről vagy árról szól
async function ingatlanos(szoveg, e, legjobb, uzenetek, n, c, nezelodik) {

    const x = K.TX[n], t = ny.szavakra(szoveg).join(" ");
    const f = K.feltetelek(szoveg), h = await K.helyKeres(szoveg), konk = K.konkret(f);
    const van = k => e.f.has(k);
    if (h.falu) f.falu = h.falu;
    const helyet = h.varosok.length || f.falu;      // mondott-e helyet
    const hogyan = van("HOGYAN") || van("MI_AZ");

    // Más dologról van szó (feladás, törlés, értesítés…), nem keresésről
    const mas = [...e.f.keys()].filter(k => ny.FAJTA[k] && !KERESO_SZO.has(k) && k !== "HOGYAN" && k !== "MI_AZ" && k !== "ERTEKBECSLES" && k !== "MEDIAN" && k !== "ENYEM");
    const ertek = ERTEK.test(t);
    // „2 szobás lakás 80 ezerig” után a „földszint nem kell” is a keresés része
    const utolso = [...uzenetek].reverse().find(m => m.role === "assistant");
    const folytatas = !!utolso && /^\*(kereses|piac)/.test(utolso.tema || "") && e.szavak.length <= 7 && !hogyan;
    if (mas.length && !(ertek && f.nm) && !(folytatas && (konk || f.rendezes || f.tipus))) return null;

    const elozo = await elozoKereses(uzenetek, szukites(szoveg, e));
    const varosok = h.varosok.length ? h.varosok : f.falu ? [await K.kornyeke(f.falu)] : c.varos ? [c.varos] : [];
    const mondta = van("KERES") || van("VESZ") || van("BEREL") || /\b(van|vannak|mutass\w*|mutasd|arata\w*|aveti|exista|vreau|show|any|got)\b/.test(t);
    const ismeretlen = h.ismeretlen && (f.tipus || konk || ertek || van("AR") || mondta || van("NEM_LATSZIK") || e.szavak.length <= 2);
    if (ismeretlen && !h.varosok.length) return { ny: n, tema: "*nincsvaros", valasz: K.tolt(x.nincsVaros, { v: h.ismeretlen }), gombok: [{ cim: x.gombIngatlanok, hova: "properties" }] };

    const ker = async v => (v && !String(v).startsWith("megye:") ? K.keruletKeres(szoveg, v) : []);

    // ---- „miért nincs fent Marosvásárhely?” ----
    if (h.varosok.length === 1 && van("NEM_LATSZIK") && !f.tipus && !konk) return { ny: n, tema: "*varos", ...(await K.varosValasz(h.varosok[0], n)) };

    // ---- mennyit ér ----
    if (ertek && (f.nm || (f.tipus && h.varosok.length))) {
        return { ny: n, tema: "*becsles", ...(await K.becslesValasz(f, varosok[0], await ker(varosok[0]), c.belepve, n)) };
    }
    if (ertek) return null;

    // ---- mennyibe kerül, melyik negyed drága ----
    // „drága ez a lakás?”: egy bizonyos ingatlan áráról kérdez, nem az átlagról
    if (legjobb && legjobb.t.id === "jo-ar") return null;
    const arKerdes = van("AR") && !van("CSOMAG") && !/\b(\d+\s*(ezer|k|mii|euro|eur)|\d{4,})\b/.test(t);
    const piac = PIAC.test(t) || (van("MEDIAN") && (h.varosok.length || f.tipus) && !van("MI_AZ")) || (arKerdes && (!f.rendezes || van("KERULET")) && (f.tipus || h.varosok.length || van("KERULET") || /\barak\b|\bpreturi\w*\b|\bprices\b/.test(t) && !legjobb));
    if (piac && !(van("ENYEM") && !h.varosok.length)) {
        if (!varosok.length) return { ny: n, tema: "*piac", valasz: K.tolt(x.melyikVaros, { pl: x.tipus[f.tipus || "lakas"] }), gombok: [{ cim: x.gombStat, hova: "market" }] };
        const egy = !/\b(negyed|kerulet|varosresz|cartier|zona|zone|neighbou?rhood|district|area|negyzetmeter|m2|nm|atlag\w*|mediu)/.test(t) && !!f.tipus && !PIAC.test(t);
        return { ny: n, tema: "*piac", ...(await K.piacValasz(f, varosok, h.varosok.length > 1 ? [] : await ker(varosok[0]), n, { egy, dragabb: /\b(legdragabb|dragabb|draga|dragak|scump\w*|expensive)\b/.test(t) })) };
    }

    // ---- „és 3 szobás?”, „Brassóban?”: az előző keresés folytatása ----
    if (elozo && folytatas) {
        const kk = await ker(h.varosok[0] || elozo.varos || varosok[0]);
        const olcsobb = /\b(olcsobb\w*|mai ieftin\w*|cheaper)\b/.test(t);
        if (konk || helyet || f.rendezes || f.ugylet || f.tipus || f.kivansag || kk.length || olcsobb) {
            if (olcsobb && !f.rendezes) f.rendezes = "legolcsobb";
            const u = folytat(f, h.varosok[0], elozo, c.varos);
            if (kk.length) u.keruletek = kk;
            if (u.varos) return { ny: n, tema: "*kereses", ...(await K.keresValasz(u.f, u.varos, u.keruletek, n)) };
        }
    }

    // ---- keresés ----
    // („van valami 40 ezer alatt?”: típus nélkül is keresés, ha a mondat arról szól)
    const keres = konk >= 2 || (konk && (f.tipus || helyet || mondta || nezelodik)) || (f.tipus && !hogyan && (helyet || f.ugylet || f.rendezes || f.kivansag || mondta || e.szavak.length <= 2)) || (helyet && !hogyan && ((e.szavak.length <= 3 && !legjobb) || (mondta && nezelodik)));
    if (keres && !(hogyan && !konk) && !(van("ENYEM") && !konk)) {
        if (!varosok.length) return { ny: n, tema: "*varoskell", valasz: K.tolt(x.melyikVaros, { pl: K.leir(f, n).split(", ").slice(0, 1).join("") }), gombok: [{ cim: x.gombIngatlanok, hova: "properties" }] };
        const kk = await ker(varosok[0]);
        return { ny: n, tema: "*kereses", ...(await K.keresValasz(f, varosok[0], kk, n)) };
    }
    return null;
}

// Egy találati lista, ár vagy becslés után mit szokott még kérdezni
function tovabb(v, n, c) {
    const l = { "*kereses": ["kereses-ment"], "*piac": ["artrend", "kert-ar"], "*becsles": ["becsles-pontos", "eladnam"], "*nincsvaros": ["nincs-varos"] }[v.tema] || [];
    const rendez = v.tema === "*kereses" && (v.hirdetesek || []).length > 2 && !v.rendezve ? [{ cim: TX[n].olcsok }] : [];
    return [...rendez, ...valaszthatok(l, n, c)];
}

// ===================== A MEGNYITOTT HIRDETÉS =====================

// Amiről az adatlapon kérdezni szoktak; ha más művelet is van a mondatban („hogyan
// módosítom…”, „mennyibe kerül a kiemelés”), az nem erről a hirdetésről szól
const LAP_SZO = new Set(["INGATLAN", "ELADO", "KIADO", "BEREL", "AR", "KERULET", "HOL", "HANY", "MIKOR", "MIERT", "KEP", "KORKEP", "FRISS", "PENZ", "JELLEMZO", "HELYNEV", "SZEMELY", "MI_AZ", "HELY", "MEGBIZHATO", "TELEFON", "KOVET", "FELAD", "UZEMELTETO", "IRODA", "UGYNOK", "HIRDETES", "HIRDETO", "ELKELT", "ELADTAM", "ERTEKBECSLES", "STATISZTIKA", "MULT", "NAP", "FORRAS", "KAPCSOLAT", "IR", "UZENET", "AJANLAT", "OSSZEHASONLIT", "MEGTEKINTES"]);
// „who is selling it”, „is it still available”, „cand ma pot muta”: csak ennél a kérdésnél
const LAP_CSAK = { ELAD: q => q.mit.includes("ki"), IDOSAV: q => q.mit.includes("elerheto"), ATHELYEZ: q => q.jell.includes(H.KOLTOZES) };
// Ezekre a témákra hasonlít egy adatlapi kérdés; ha a mondat biztosan másról szól, az nyer
const LAP_TEMA = new Set(["szurok", "arak", "ingyenes", "statisztika", "artrend", "hany-hirdetes", "mennyit-kerjek", "allapot-csillag", "terkep-hianyzik", "terkep", "kepek", "korkep", "frissesseg", "mar-nincs-meg", "hirdeto-kapcsolat", "uzenetek", "nem-valaszol", "kapcsolat", "uzemelteto", "ertekbecslo", "kert-ar", "kereses", "ajanlat-tesz", "hirdetes-allapot", "hirdetes-lejar", "forras", "nezet", "hitel", "vasarlas-menete", "eladnam", "kiadnam", "hely-megad", "iroda-keres", "latogatottsag", "feladas", "falvak", "duplikalt", "video", "jo-ar", "becsles-pontos", "megtekintes-athelyez"]);

// „van telefonszámotok?”: minket keres, nem a hirdetőt
const NEKUNK = {
    hu: /\b(nektek|titeket|benneteket|veletek|hozzatok|nalatok|\w*(telefon|szam|cim|elerhetoseg|email)\w*(otok|etek|atok|tek|tok))\b/,
    ro: /\b(voi|vostru|voastra|vostri|dvs|dumneavoastra|va contactez|va scriu|va sun)\b/,
    en: /\b(your (phone|number|email|address|office|contact)|contact you|call you|write to you|reach you)\b/
};

async function lapRol(szoveg, e, a, elozo, elozoTema, n, c) {

    const h = c.lap;
    if (!h) return null;
    const q = H.kerdezettek(szoveg, n), t = ny.szavakra(szoveg).join(" "), van = k => e.f.has(k);
    if (!q.mit.length && !q.jell.length && !q.hasonlo) return null;
    if ((van("HOGYAN") && !q.mit.some(k => ["kapcsolat", "elerhetoseg"].includes(k))) || van("ENYEM") || [...e.f].some(([k, v]) => v === 1 && k !== "HOGYAN" && ny.FAJTA[k] && !LAP_SZO.has(k) && !(LAP_CSAK[k] && LAP_CSAK[k](q)))) return null;
    if (a.t && !a.t.admin && a.p >= 0.6 && !LAP_TEMA.has(a.t.id)) return null;
    // „és mennyibe kerül?” egy tudnivaló után: arról kérdez tovább, nem az ingatlanról
    if (elozo && !LAP_TEMA.has(elozo.id) && /^(es|de|si|dar|and|but)\b/.test(t)) return null;
    // „hol van a Súgó?”: egy menüpont, nem a lakás helye
    if (q.mit.join() === "hely" && !q.jell.length && O.keres(szoveg, n, c)) return null;
    // „mennyibe kerül a hirdetés?”: a feladás ára; „kié ez az oldal?”: az üzemeltető
    if (van("HIRDETES") && (q.mit.includes("ar") || q.mit.includes("draga"))) return null;
    if (/\b(oldal|weboldal|site|website|app)\w*\b/.test(t) || NEKUNK[n].test(t)) return null;
    // másik város vagy konkrét feltétel: új keresés
    const ez = /\b(ez|ezt|ennek|erre|ebben|ezen|itt|hozza|rola|benne|asta|acesta|aceasta|acest|aici|this|it|here)\b/.test(t);
    const f = K.feltetelek(szoveg), konk = K.konkret(f);
    if (!ez && /^\*(kereses|piac)$/.test(elozoTema || "") && (konk || q.mit.includes("draga"))) return null;
    if (!q.hasonlo && !ez && (konk > 1 || (konk && f.tipus) || (await K.helyKeres(szoveg).then(y => y.varosok.length || y.falu)) || e.f.get("KERES") === 1 || /\b(lakasok|hazak|telkek|hirdetesek|apartamente|case|anunturi|flats|houses|listings)/.test(t))) return null;

    const v = await H.valaszol(h, q, n, T.felirat), sajatos = h.owner_id || h.iroda_nev;
    const kerdesek = H.nyito(n).filter((x, i) => (i ? v.tema !== "*kereses" : !q.mit.includes("draga")));
    return {
        ny: n, ...v, valasz: T.kitolt(v.valasz, n),
        valaszok: v.valaszok || [...valaszthatok([sajatos && "megtekintes-foglal", q.mit.some(k => ["ki", "elerhetoseg", "kapcsolat"].includes(k)) ? null : "hirdeto-kapcsolat"].filter(Boolean), n, c), ...kerdesek].slice(0, 3)
    };

}

// ===================== A VÁLASZ =====================

// VALASZOL felett válaszol, alatta visszakérdez; BIZTOS alatt a válasz mellé a többi
// lehetőséget is felkínálja; KINAL alatt egy téma szóba sem jön; EROS: elnyomja a többi
// szabályt. (Sosem látott kérdéseken mérve: 0,9 felett 100-ból 98 jó, 0,5 és 0,9 között 75.)
const VALASZOL = 0.5, BIZTOS = 0.9, KINAL = 0.04, EROS = 0.78;

// Ezeknél a témáknál a mondat szólhat egyszerű hirdetéskeresésről vagy árról is
const LEHET_KERESES = new Set(["kereses", "vasarlas-menete", "arak", "igeny-valasz", "igeny", "ertekbecslo", "falvak", "szurok", "nincs-varos", "hany-hirdetes", "mennyit-kerjek", "kepek", "statisztika", "artrend", "nezet", "elozmenyek", "forras", "frissesseg", "eladnam", "median", "kert-ar", "terkep"]);

// Egy hosszabb mondat is az előzőhöz tartozik, ha így kezdődik vagy visszautal rá
const VISSZAUTAL = {
    hu: /^(es|de|csak|akkor|vagy|meg|na|jo)\b|\b(rajta|ra|rola|benne|belole|hozza|vele|erte|ettol|ezzel|ezt|azt|ez|emiatt)\b/,
    ro: /^(si|dar|doar|atunci|sau|iar)\b|\b(asta|aceasta|el|ea|pe el|cu el|despre)\b/,
    en: /^(and|but|only|just|then|or|so|what about|how about)\b|\b(it|that|this|them)\b/
};

const vanLepes = (t, n, c) => !!(F.reszletes(t.id, n) || t.tobb || F.lepes(t.id, { t: "1" }, c, n));

// Van-e a mondatban biztosan felismert saját tárgy (a 0,85-ös csak sejtés: elírás, rokon szó)
const erosTargy = e => [...e.targy].some(k => e.f.get(k) === 1);

// Amiről szó van, ahhoz közeli témák: a rokonai, és ahova a rövid válaszai vezetnek
let KOZEL = null;
function kozeli(id) {
    if (!KOZEL) {
        KOZEL = new Map();
        const fel = (a, b) => { if (!T.tema(b) || a === b) return; if (!KOZEL.has(a)) KOZEL.set(a, new Set()); KOZEL.get(a).add(b); };
        T.TEMAK.filter(t => !t.kerdez && !t.beszelgetes).forEach(t => (t.rokon || []).forEach(x => { fel(t.id, x); fel(x, t.id); }));
        Object.entries(F.V).forEach(([a, v]) => [...Object.values(v), ...(v.ha || []).map(x => x[1])].forEach(x => { if (typeof x === "string") fel(a, x.slice(1).split(/[|~]/)[0]); }));
    }
    return KOZEL.get(id) || new Set();
}

// Ha a kérdésben nincs benne, miről szól, a beszélgetéshez közeli témák előnyt kapnak
const ELONY = 6;
function kozelebb(r, targyak) {
    const k = new Set(targyak.flatMap(x => [...(x.t ? [x.id] : []), ...kozeli(x.id)]));
    if (!k.size) return r;
    const uj = r.map(y => ({ ...y, p: y.p * (y.t && k.has(y.t.id) ? ELONY : 1) })), ossz = uj.reduce((a, y) => a + y.p, 0) || 1;
    return uj.map(y => ({ ...y, p: y.p / ossz })).sort((a, b) => b.p - a.p);
}

// Rövid visszakérdezés: a visszakerdesek.js válasza ahhoz, amiről szó van
async function visszakerdez(szoveg, e, a, targyak, utolsoTema, n, c) {

    if (!targyak.length || ny.szavakra(szoveg).length > 10) return null;
    const i = sorszam[n], t = ny.szavakra(szoveg).join(" "), most = targyak[0];
    const kesz = async (x, k, szoveg) => {
        const tema = x.t ? await temaValasz(x.t, n, { ...c, lap: null }) : null;
        return { ny: n, tema: `${x.id}~${k}`, valasz: T.kitolt(szoveg, n), gombok: tema ? tema.gombok.slice(0, 1) : [], valaszok: tema ? tema.valaszok.filter(y => y.tema !== x.id) : [], biztos: true };
    };
    const felel = async (x, k, v) => {
        if (Array.isArray(v)) return kesz(x, k, v[i]);
        if (v.startsWith("@")) { const cel = T.tema(v.slice(1)); return temaValasz(cel, n, c, { ismet: utolsoTema === cel.id && !/^(kapcsolat|bejelentes)$/.test(cel.id) }); }
        const [cel, szavak] = v.slice(1).split("|");
        if (cel.includes("~")) { const [id, k2] = cel.split("~"); return kesz(x, k, F.V[id][k2][i]); }
        return { ...await temaValasz(T.tema(cel), n, { ...c, kerdes: `${t} ${szavak || ""}` }, { elol: (elol => (elol ? elol[i] : ""))(F.ertek(x.id, k + "Elol")) }), tema: `${x.id}~${k}`, biztos: true };
    };

    if (F.ERTEM.test(t)) return { ny: n, tema: `${most.id}~ertem`, valasz: F.ALAP.ertem[i], gombok: [], valaszok: [] };

    // csak ennél a témánál szokásos kérdés; egy teljes új kérdés („hogyan törlöm a képet”) nem az
    const teljes = e.targy.size && (e.f.has("HOGYAN") || e.f.has("HOL")) && a.t && a.p >= 0.5;
    const db = ny.szavakra(szoveg).length, visszautal = VISSZAUTAL[n].test(t);
    const masrol = !visszautal && db > 3 && e.targy.size && a.t && a.p >= (db > 4 ? 0.6 : 0.9) && !targyak.some(x => x.t === a.t);
    if (!teljes && !masrol) for (const x of targyak) {
        const v = F.sajatos(x.id, t);
        if (v && !(v[0] === "@" && v.slice(1) === most.id)) return felel(x, "sajat", v);
    }

    const s = F.szempontja(szoveg, n);
    if (!s) return null;
    if (s.k === "hogyan") { if (s.marad.length || !most.t || !vanLepes(most.t, n, c)) return null; s.k = "resz"; }
    // ismert szó, ami semelyik témát nem jelenti („szóltok előtte?”)
    const semleges = w => s.marad.length <= 2 && a.p < 0.85 && (ny.SZOTAR[n].ismert.has(ny.alak(w, n)) || tanul.ismert(ny.alak(w, n), n));
    // a mondatban maradt szavak is arról szólnak-e, amiről a beszélgetés
    const illik = x => !s.marad.length || (x.t && (m => m && s.marad.every(w => { const l = [...ny.elemez(w, n).f].filter(([k, v]) => ny.FAJTA[k] && v === 1).map(([k]) => k); return l.length ? l.every(k => m.f.has(k)) : semleges(w); }))(mag(x.t)));
    const l = targyak.filter(illik);
    if (!l.length) return null;
    // egy hirdetés oldalán a „mennyibe kerül?” inkább az ingatlan ára
    const helyi = c.lap && ["ar", "hol", "ido", "hany", "kell"].includes(s.k) && !/\b(ingyen\w*|gratis|gratuit\w*|free)\b/.test(t);
    if (helyi && !(l[0].t && F.ertek(l[0].id, s.k) && !LAP_TEMA.has(l[0].id))) return null;

    if (s.k === "lepes" || s.k === "resz") {
        for (const x of l) {
            const v = s.k === "lepes" ? F.lepes(x.id, s, c, n) : F.reszletes(x.id, n);
            if (v) return kesz(x, s.k, v);
        }
        if (!l[0].t || s.k === "lepes") return null;
        return { ...await temaValasz(l[0].t, n, { ...c, lap: null }, { ismet: true }), tema: `${l[0].id}~resz` };
    }
    for (const x of l) { const v = F.ertek(x.id, s.k); if (v && utolsoTema !== `${x.id}~${s.k}`) return felel(x, s.k, v); }
    // a rendes úton biztos válasz van rá („és hol látom a számlát?”)
    if (s.marad.length && a.t && !a.t.kerdez && a.p >= 0.85) return null;
    for (const x of l) { const v = F.altalanos(x.id, s.k, c); if (v) return kesz(x, s.k, v[i]); }
    if (s.k === "nemmegy" || s.k === "hol") {
        const x = l.find(y => y.t && elintezheto(y.t));
        if (x) return { ...await temaValasz(x.t, n, c, { ismet: true }), biztos: true };
        // csak elolvasni való téma: a válaszában benne van, hol
        if (s.k === "hol" && l[0].t && !l[0].t.sajat) return { ...await temaValasz(l[0].t, n, c), biztos: true };
    }
    return null;

}

async function kerdesre(szoveg, uzenetek, c) {

    const n = nyelvKeres(szoveg, c.lang, uzenetek.length > 1), x = TX[n];
    const t = ny.szavakra(szoveg).join(" ");
    const bot = uzenetek.filter(m => m.role === "assistant");
    const utolsoTema = (bot[bot.length - 1] || {}).tema, elozoTema = F.alap(utolsoTema);
    // miről van szó: az előző válasz témája, egy „köszi” után is az, ami előtte volt
    const targyak = F.targyak(uzenetek.slice(0, -1), n);
    const kozben = T.tema(elozoTema);
    const elozo = (kozben && !kozben.beszelgetes ? kozben : (targyak[0] || {}).t) || null;
    const elozoKerdes = [...uzenetek.slice(0, -1)].reverse().find(m => m.role === "user");
    c.kerdes = t;       // a saját adatoknál számít, pontosan mit kérdezett (sajat.js: árak)

    // ---- „nem erre gondoltam”: a következő legjobb témák az előző kérdésre ----
    if (NEM_EZ[n].test(t) && elozoKerdes) return nemEz(elozoKerdes.content, uzenetek, n, c);
    if (NEM_EZ[n].test(t) && ny.szavakra(szoveg).length <= 5) return { ny: n, tema: "*nemez", valasz: x.nemEzSemmi, gombok: [], valaszok: valaszthatok(["kapcsolat", "kivagy"], n, c) };

    // ---- hirdetés kódja ----
    const kod = szoveg.match(/\bip\s*[-–]?\s*(\d{1,7})\b/i) || szoveg.trim().match(/^#\s*(\d{1,7})$/);
    if (kod) return { ny: n, tema: "*kod", ...(await K.kodValasz(Number(kod[1]), n)) };

    const e = ny.elemez(szoveg, n);
    let r = T.rangsor(e, n, c);
    const elso = () => r[0] || { t: null, p: 0, s: 0 };

    // ---- köszönés, köszönet, sértés, más téma ----
    // („Szia! Hogyan törlöm…”: a köszönés nem számít, a kérdésre válaszolunk)
    const besz = T.TEMAK.find(y => y.egesz && y.egesz[n] && y.egesz[n].test(t) && !(y.nem && y.nem.test(t)));
    if (besz && !(["sertes", "mas-tema"].includes(besz.id) && elso().t && elso().p >= EROS)) return temaValasz(besz, n, c, { ismet: elozo === besz && besz.id === "sertes" });

    // ---- rövid visszakérdezés arra, amiről szó van („és mennyibe kerül?”) ----
    const vissza = kozben && kozben.kerdez || /^\*(talan|nemez|nemtudom)$/.test(elozoTema) ? null : await visszakerdez(szoveg, e, elso(), targyak, utolsoTema, n, c);
    if (vissza) return vissza;

    // ---- az épp megnyitott hirdetésről kérdez ----
    const lap = await lapRol(szoveg, e, elso(), elozo, elozoTema, n, c);
    if (lap) return lap;

    // ---- mi kérdeztünk vissza („Miben segíthetek az irodával?”): a felkínáltak közül válasszon ----
    if (kozben && kozben.kerdez && elozoKerdes && ny.szavakra(szoveg).length <= 5) {
        const l = T.rangsor(ny.elemez(elozoKerdes.content + ". " + szoveg, n), n, c).filter(y => y.t && (kozben.valaszok || []).includes(y.t.id));
        const magaban = r.find(y => y.t && l[0] && y.t === l[0].t);
        if (l[0] && l[0].p >= 0.4 && magaban && (magaban.p >= 0.02 || magaban.s >= 0.5)) return { ...await temaValasz(l[0].t, n, c), biztos: true };
    }

    const onmaga = elso();      // amit a mondat egyedül, az előzmény nélkül jelent
    const helyes = !e.targy.size && targyak.length && await K.helyKeres(szoveg).then(y => y.varosok.length > 0 || !!y.falu);
    const szukit = helyes || szukites(szoveg, e) && bot.some(m => /^\*(kereses|piac)/.test(m.tema || ""));
    const targytalan = targyak.length && !szukit && !erosTargy(e) && e.szavak.length <= 6 && !(kozben && kozben.kerdez);
    if (targytalan) r = kozelebb(r, targyak);

    // ---- folytatás: a hiányzó fél az előző témából vagy az előző kérdésből ----
    let folyt = false;
    const e2 = !szukit && elozo && kiegeszit(e, elozo, szoveg, n);
    if (e2) {
        // a kiegészített mondat és a két kérdés együtt: a kettő átlaga dönt
        // (ha új tárgyról kérdez, „és az ajánlataim?”, az előző kérdés már nem számít)
        const suly = e.targy.size ? 0.9 : 0.6;
        const kulon = T.rangsor(e2, n, c), egyutt = new Map(T.rangsor(ny.elemez((elozoKerdes ? elozoKerdes.content + ". " : "") + szoveg, n), n, c).map(y => [y.t, y.p]));
        let r2 = kulon.filter(y => y.t && !y.t.kerdez).map(y => ({ ...y, p: suly * y.p + (1 - suly) * (egyutt.get(y.t) || 0) })).sort((p, q) => q.p - p.p);
        if (targytalan) r2 = kozelebb(r2, targyak);
        const a = elso(), onallo = [...e.muv].some(k => ONALLO.has(k)) || (e.targy.size && !elozo.kerdez);
        const teljes = a.t && !a.t.kerdez && ((onallo && a.p >= 0.6) || (!e.muv.size && !e.targy.size && a.p >= 0.85));
        if (r2[0] && r2[0].p >= 0.35 && !teljes) {
            r = r2; folyt = true;
            // „és mennyibe kerül?” a kiemelés után: a kiemelés ára
            if (elozoKerdes) c.kerdes += " " + ny.szavakra(elozoKerdes.content).join(" ");
        }
    } else if (/^\*(talan|nemtudom|nemez|sugo)$/.test(elozoTema || "") && elozoKerdes && !elozoKerdes.tema) {
        // „a hirdetésemről lenne szó” → „törölni szeretném”: a tárgyat már megmondta
        const elobb = !erosTargy(e) && erosTargy(ny.elemez(elozoKerdes.content, n));
        const r2 = elobb || elso().p < 0.6 ? T.rangsor(ny.elemez(elozoKerdes.content + ". " + szoveg, n), n, c) : [];
        if (r2[0] && r2[0].t && (r2[0].p > elso().p + 0.1 || (elobb && r2[0].p >= 0.4))) { r = r2; folyt = elobb && r2[0].p >= 0.4; }
    }

    // ---- hirdetés keresése, ár, becslés ----
    const masTema = elso().t && !elso().t.kerdez && !LEHET_KERESES.has(elso().t.id), biztosTema = masTema && elso().p >= 0.6;
    if (!(masTema && (folyt || elso().p >= 0.85))) {
        const i = await ingatlanos(szoveg, e, biztosTema || (elso().t && elso().t.id === "jo-ar") ? r[0] : null, uzenetek, n, c, elso().t && elso().t.id === "kereses");
        if (i) return { ...i, valaszok: i.valaszok || tovabb(i, n, c) };
    }

    // ---- „mi ez?”, „hogyan működik?”: az az oldal, amelyiken épp van ----
    if (!folyt && !e.muv.size && !e.targy.size && (e.jel.has("MI_AZ") || e.f.has("HOGYAN")) && [...e.f.keys()].every(k => ["MI_AZ", "HOGYAN", "HOL"].includes(k))) {
        const o = T.tema(oldalTema(c.oldalHash));
        if (o && T.latszik(o, c)) return temaValasz(o, n, c);
    }

    // ---- túl általános („csomag”, „jelszó”): visszakérdez ----
    const hub = r.filter(y => y.t && y.t.kerdez).sort((p, q) => q.s - p.s)[0];
    if (hub && !folyt && hub.s >= 0.97 && elso().p < (e.szavak.length > 3 ? 0.6 : 0.85) && !r.some(y => y.t && !y.t.kerdez && y.s > hub.s - 0.02 && y.p >= 0.3)) return temaValasz(hub.t, n, c);

    // ---- a legvalószínűbb téma ----
    const [a, b] = [elso(), r[1] || { p: 0 }];
    if (!a.t && a.p >= 0.5) return temaValasz(T.tema("mas-tema"), n, c);
    // az adminnak azt is felkínáljuk, ami a kezelőfelületen intézhető el („hogyan hagyom jóvá az irodát”)
    const kezelo = c.admin ? r.filter(y => y.t && y.t.admin && y !== a && y.s >= 0.7).sort((p, q) => q.s - p.s).slice(0, 2) : [];
    const tobbi = [...kezelo, ...r.filter(y => y.t && !y.t.kerdez && !y.t.admin && y !== a && y.p >= KINAL)];
    // kettő közül biztosan az egyik („mennyibe kerül kiemelni”: árak vagy kiemelés): az elsőre
    // válaszol, a másikat felkínálja
    const ketto = a.p >= 0.35 && b.t && a.p + b.p >= 0.8;
    // tudjuk, miről van szó, csak erre a kérdésre nincs válasz: ne mást kínáljunk, és ne is
    // ugyanazt mondjuk újra
    const nincs = async () => {
        const miRol = targyak[0] && targyak[0].t;
        if (!miRol || helyes || erosTargy(e) || e.szavak.length > 7 || (kozben && kozben.kerdez) || /^\*(talan|nemez)$/.test(elozoTema) || !ertheto(e, n)) return null;
        // egyedül is érthető, és másról szól („átutalással is lehet?”, „mennyi 12-szer 8”)
        if (onmaga.p >= VALASZOL && !onmaga.t) return temaValasz(T.tema("mas-tema"), n, c);
        if (onmaga.p >= VALASZOL && onmaga.t !== miRol) return temaValasz(onmaga.t, n, c);
        const l = valaszthatok([...new Set([...(miRol.rokon || []), ...(a.t && !a.t.kerdez && a.p >= 0.2 ? [a.t.id] : [])])], n, c, [miRol.id]).slice(0, 3);
        return { ny: n, tema: miRol.id + "~nincs", nemTudta: true, valasz: T.kitolt(F.ALAP.nincs[sorszam[n]].replace("{t}", miRol.cim[sorszam[n]]), n), gombok: [], valaszok: [...l, ...valaszthatok(["kapcsolat"], n, c, l.map(y => y.tema))], bizonytalan: true };
    };
    const ujra = elozoKerdes && ny.szavakra(elozoKerdes.content).join(" ") === t;
    // („le kell mondanom” a lemondás után ugyanaz a kérdés: a művelete is az)
    const ugyanaz = e.muv.size && a.t && a.t.minta && T.lista(a.t.minta).some(m => { const x = ny.mintabol(m); return [...e.muv].every(k => x.muv.has(k)); });
    if (folyt && !ugyanaz && a.t && a.t.id === elozoTema && !a.t.gond && !a.t.tobb && !ujra) { const v = await nincs(); if (v) return v; }
    if (a.t && (a.p >= VALASZOL || (a.p >= 0.3 && a.p >= 3 * b.p) || ketto)) {
        const v = { ...await temaValasz(a.t, n, c, { ismet: utolsoTema === a.t.id && !a.t.kerdez }), biztos: folyt || a.p >= EROS };
        if ((a.p >= BIZTOS && !kezelo.length) || a.t.kerdez || !tobbi.length) return v;
        const l = valaszthatok(tobbi.slice(0, 3).map(y => y.t.id), n, c, [a.t.id]);
        return l.length ? { ...v, valaszok: l, valaszokCim: x.vagy } : v;
    }
    const nv = await nincs();
    if (nv) return nv;
    if (a.p >= 0.07) {
        const l = valaszthatok([...new Set([...(a.t && !a.t.kerdez ? [a] : []), ...tobbi])].slice(0, 4).map(y => y.t.id), n, c);
        if (l.length > 1) return { ny: n, tema: "*talan", valasz: x.talan, valaszok: [...l, ...valaszthatok(["kapcsolat"], n, c, l.map(y => y.tema))], gombok: [], bizonytalan: true };
        if (l.length === 1) return { ...await temaValasz(T.tema(l[0].tema), n, c), bizonytalan: true };
    }

    // ---- a Súgó szövegében ----
    const s = require("./sugo").keres(szoveg, n);
    if (s) return { ny: n, tema: "*sugo", valasz: `${x.sugoban} **${s.cim}**`, gombok: [{ cim: K.tolt(x.gombSugo, { v: s.temaCim }), hova: "sugo/" + s.tema }], bizonytalan: true };

    const el = elerhetoseg(c, n);
    return { ny: n, tema: "*nemtudom", nemTudta: true, valasz: x.nemTudom + (el ? `\n\n${x.irjNekunk}\n${el}` : ""), gombok: [], valaszok: valaszthatok(["kereses", "feladas", "kivagy"], n, c) };

}

// „hol van a Súgó?”, „statisztikák”: ha a válasz nem vinne oda, ahová a neve szerint kéri
function menupont(v, szoveg, c) {
    if (F.vanSzempont(v.tema)) return v;
    const admin = c.admin ? T.TEMAK.filter(t => t.admin).map(t => ({ cim: T.kitolt(t.cim[sorszam[v.ny]], v.ny), hova: t.gomb[0][1], szulo: "Admin" })) : [];
    const o = O.keres(szoveg, v.ny, c, admin);
    if (!o || (v.gombok || []).some(g => g.hova === o.hova)) return v;
    const gomb = { cim: o.cim, hova: o.hova }, t = T.tema(v.tema);
    if (/^\*(kereses|piac|becsles|hirdetes)$/.test(v.tema)) return v;
    if (t && (t.kerdez || v.biztos)) return { ...v, gombok: [gomb, ...(v.gombok || [])] };
    return { ny: v.ny, tema: "*oldal", valasz: o.valasz, gombok: [gomb], valaszok: v.nemTudta ? [] : (t ? valaszthatok([t.id], v.ny, c) : v.valaszok || []).slice(0, 3) };
}

function nemEz(kerdes, uzenetek, n, c) {
    const x = TX[n];
    const volt = uzenetek.map(m => F.alap(m.tema)).filter(Boolean);
    const l = T.rangsor(ny.elemez(kerdes, n), n, c).filter(y => y.t && !y.t.kerdez && !volt.includes(y.t.id) && (y.p >= 0.01 || y.s >= 0.5)).slice(0, 4);
    const el = elerhetoseg(c, n), v = valaszthatok(l.map(y => y.t.id), n, c);
    if (v.length) return { ny: n, tema: "*nemez", rosszValasz: kerdes, valasz: x.nemEz, gombok: [], valaszok: [...v, ...valaszthatok(["kapcsolat"], n, c, volt.concat(v.map(y => y.tema)))] };
    return { ny: n, tema: "*nemez", rosszValasz: kerdes, valasz: x.nemEzSemmi + (el ? `\n\n${x.irjNekunk}\n${el}` : ""), gombok: [], valaszok: [] };
}

// ---------- amiben bizonytalan volt vagy tévedett (név nélkül) ----------

// elérhetőség, hosszabb számsor ne kerüljön be
const tisztitott = s => String(s).replace(/\S+@\S+/g, "…").replace(/https?:\/\/\S+/g, "…").replace(/\+?\d[\d\s./-]{5,}\d/g, "…").replace(/\s+/g, " ").trim().slice(0, 200);
const kulcsa = (t, n) => n + ":" + ny.szavakra(t).join(" ").slice(0, 200);

// tema: amit tévesen válaszolt rá
async function felir(kerdes, n, tema) {
    const t = tisztitott(kerdes);
    if (t.length < 4) return;
    try {
        await db.query(`INSERT INTO segito_kerdesek (kulcs, kerdes, nyelv, tema) VALUES ($1, $2, $3, $4)
            ON CONFLICT (kulcs) DO UPDATE SET db = segito_kerdesek.db + 1, utolso = NOW(), tema = EXCLUDED.tema`, [kulcsa(t, n), t, n, tema || null]);
        if (Math.random() < 0.05) {
            await db.query("DELETE FROM segito_kerdesek WHERE utolso < NOW() - INTERVAL '90 days'");
            await db.query("DELETE FROM segito_kerdesek WHERE id NOT IN (SELECT id FROM segito_kerdesek ORDER BY utolso DESC LIMIT 500)");
        }
    } catch (e) { console.error("Segítő, kérdés felírása:", e.message); }
}

// Visszakérdeztünk, és ezt a témát választotta: a felírt kérdés erről szólt
async function erreGondolt(kerdes, tema) {
    const t = tisztitott(kerdes);
    await db.query("UPDATE segito_kerdesek SET jo = $2 WHERE kulcs = ANY($1::text[])", [NYELVEK.map(n => kulcsa(t, n)), tema])
        .catch(e => console.error("Segítő, választott téma:", e.message));
}

// ---------- a kérdező környezete ----------

async function kornyezet({ lang, varos, user, admin, oldal }) {
    const biztos = (p, alap) => Promise.resolve().then(p).catch(() => alap);
    const [ertekesites, webhely, irodak, lap] = await Promise.all([
        biztos(() => require("../funkciok").ertekesites(), true),
        biztos(() => require("../oldalAdatok").nyilvanos(), {}),
        user ? biztos(() => require("../../routes/irodak").sajatIrodak(user.id), []) : [],
        biztos(() => H.megnyitott(oldal), null)
    ]);
    const env = process.env;
    return {
        lang: NYELVEK.includes(lang) ? lang : "hu", varos: varos || null, user: user || null, belepve: !!user, admin: !!admin,
        irodak: irodak || [], iroda: (irodak || []).length > 0, ertekesites, oldal: webhely || {}, oldalHash: oldal || "", lap,
        google: !!(env.GOOGLE_CLIENT_ID || "").trim(), mail: await biztos(() => require("../mail").elerheto(), false),
        meghivo: !!(env.MEGHIVO_KOD || "").trim(), zartReg: /^(0|false|nem|no)$/i.test((env.REGISZTRACIO || "").trim())
    };
}

// uzenetek: [{ role, content, tema? }] – az utolsó a mostani kérdés; a tema a felkínált
// gombnál (user) az a téma, a válaszoknál (assistant) az, amit válaszoltunk
async function valasz(be) {

    const uzenetek = (Array.isArray(be.uzenetek) ? be.uzenetek : []).filter(m => m && typeof m.content === "string" && m.content.trim() && ["user", "assistant"].includes(m.role))
        .slice(-12).map(m => ({ role: m.role, content: m.content.trim().slice(0, 300), tema: typeof m.tema === "string" ? m.tema.slice(0, 40) : undefined }));
    const utolso = uzenetek[uzenetek.length - 1];
    if (!utolso || utolso.role !== "user") return { hiba: "ures" };

    const c = await kornyezet(be);
    const korabbi = uzenetek.slice(0, -1).filter(m => m.role === "user");
    // egy rövid folytatás („és 3 szobás?”) nyelve a beszélgetésé
    if (korabbi.length) c.lang = nyelvKeres(korabbi.slice(-3).map(m => m.content).join(" "), c.lang);

    let v;
    const gomb = utolso.tema && T.tema(utolso.tema);
    if (utolso.tema === "nem-ez") {
        const k = [...korabbi].reverse().find(m => !m.tema) || korabbi[korabbi.length - 1];
        v = nemEz(k ? k.content : "", uzenetek, c.lang, c);
    } else if (gomb && T.latszik(gomb, c)) v = await temaValasz(gomb, c.lang, c);
    else v = menupont(await kerdesre(utolso.content, uzenetek, c), utolso.content, c);

    if (be.naplo !== false) {
        // „De le akarom mondani”: egy rövid folytatás az előző kérdéssel együtt érthető
        const teljes = q => {
            const l = [...korabbi.filter(m => !m.tema).map(m => m.content), utolso.content], i = l.lastIndexOf(q);
            return i > 0 && ny.szavakra(q).length <= 4 ? `${l[i - 1].slice(0, 110)} → ${q}` : q;
        };
        const elozoTema = ([...uzenetek].reverse().find(m => m.role === "assistant") || {}).tema || null;
        if (v.nemTudta || v.tema === "*talan") await felir(teljes(utolso.content), v.ny);
        else if (v.rosszValasz) await felir(teljes(v.rosszValasz), v.ny, elozoTema);
        else if (gomb && /^\*(talan|nemez)$/.test(elozoTema || "")) {
            const k = [...korabbi].reverse().find(m => !m.tema);
            if (k) await erreGondolt(teljes(k.content), gomb.id);
        }
    }

    // „Nem erre gondoltál?”: ahol úgyis választani kell, vagy csak köszöntünk, ott nincs értelme
    const nemEzGomb = !!v.tema && !/^(\*(talan|nemtudom|nemez)$|\?)|~(nincs|ertem)$/.test(v.tema) && !(T.tema(v.tema) || {}).beszelgetes;

    return { valasz: v.valasz, tema: v.tema, nemEzGomb, hirdetesek: v.hirdetesek || [], gombok: (v.gombok || []).slice(0, 3), valaszok: v.valaszok || [], valaszokCim: v.valaszokCim || null, ny: v.ny || c.lang, nemTudta: !!v.nemTudta, bizonytalan: !!v.bizonytalan };
}

// Az ablak nyitó kérdései az adott oldalhoz
async function javaslatok(be) {
    const c = await kornyezet(be), h = String(be.oldal || "").replace(/^#/, "").split("/")[0];
    const l = [...(JAVASLAT[h] || JAVASLAT.alap), ...JAVASLAT.alap].filter((k, i, a) => a.indexOf(k) === i && T.tema(k));
    return [...(c.lap ? H.nyito(c.lang) : []), ...valaszthatok(l, c.lang, c)].slice(0, 4);
}

// A szótár, a minták és a modell betöltése (fél-egy másodperc): az ablak megnyitásakor,
// hogy az első kérdésre se kelljen várni
let meleg = false;
function melegit() {
    if (meleg) return;
    meleg = true;
    try { T.rangsor(ny.elemez("hogyan adok fel hirdetést", "hu"), "hu", { ertekesites: true }); K.helyek(); }
    catch (e) { console.error("Segítő, betöltés:", e.message); }
}

// A téma címe az admin listájához
const temaCim = (id, n = "hu") => { const t = T.tema(id); return t ? T.kitolt(t.cim[sorszam[n] || 0], n) : id; };

module.exports = { valasz, javaslatok, melegit, temaCim, _belso: { nyelvKeres, kerdesre, temaValasz, kornyezet, T, K, ny } };
