// ============================================================
//  A segítő: „hol van a Súgó?”, „vigyél a térképre”, „beállítások”
//
//  Az oldal minden menüpontja a saját nevén. A nevek és a leírások a felület feliratai
//  (i18n), így egy átnevezett menüpontot is megtalál. Csak akkor illik, ha a mondatban
//  a menüpont nevén kívül más lényeges szó nincs.
// ============================================================

const { feliratok } = require("../../lib/feliratok");
const { NYELVEK, szavakra, tav } = require("./nyelv");

// [a menüpont feliratai (az első a mutatott név), hova, leírás, feltétel, szülő menüpont]
const OLDALAK = [
    [["menuHome"], "home"],
    [["menuIngatlanok"], "properties"],
    [["mapTitle"], "map", "menuMapDesc"],
    [["menuIgenyek"], "igenyek", "navBuyRequestDesc"],
    [["navStats", "menuStatisztika"], "market", "menuStatisztikaDesc"],
    [["menuCsomagok", "mobPackages"], "csomagok", "menuCsomagokDesc"],
    [["menuEladjuk"], "eladjuk", "menuEladjukDesc", "ertekesites"],
    [["menuErtekbecslo"], "valuation"],
    [["agDirTitle"], "irodak", "agDirMenuDesc"],
    [["menuSugo", "ftHelp"], "sugo", "menuSugoDesc"],
    [["navPost", "mobPost"], "new"],
    [["menuFiok", "acNav_fiok"], "fiok"],
    [["menuKedvencek"], "favorites", "acDesc_kedvencek"],
    [["accTabMessages"], "fiok/uzenetek", "acDesc_uzenetek", null, "menuFiok"],
    [["accTabNotifications", "ntfTitle"], "fiok/ertesitesek", "acDesc_ertesitesek", null, "menuFiok"],
    [["acNav_kereseseim", "accTabSearches"], "fiok/keresesek", "acDesc_kereseseim", null, "menuFiok"],
    [["accTabRequests"], "fiok/igenyek", null, null, "menuFiok"],
    [["vwAccTab"], "fiok/megnezett", null, null, "menuFiok"],
    [["accTabListings"], "fiok/hirdetesek", "acDesc_hirdetesek", null, "menuFiok"],
    [["lsTab"], "fiok/statisztika", null, null, "menuFiok"],
    [["acNav_ugyek", "acNav_megtekintesek"], "fiok/megtekintesek", "acDesc_ugyek", null, "menuFiok"],
    [["acNav_ajanlatok"], "fiok/ajanlatok", null, null, "menuFiok"],
    [["el_menu"], "eladas", "acDesc_eladas", "ertekesites", "menuFiok"],
    [["acGrp_settings", "acNav_profil"], "fiok/profil", "acDesc_beall", null, "menuFiok"],
    [["acNav_ertesitesBeall"], "fiok/ertesitesBeall", null, null, "menuFiok"],
    [["accTabBilling"], "fiok/csomag", null, null, "menuFiok"],
    [["wsEnter"], "iroda", "acDesc_munkaterulet", "iroda"],
    [["wkBuyers"], "iroda/vevok", null, "iroda", "wsEnter"],
    [["wkSellers"], "iroda/eladok", null, "iroda", "wsEnter"],
    [["wkProps"], "iroda/hirdetesek", null, "iroda", "wsEnter"],
    [["wsNav_naptar"], "iroda/naptar", null, "iroda", "wsEnter"],
    [["wsGrp_agency"], "iroda/csapat", null, "iroda", "wsEnter"],
    [["legalAszf"], "jogi/aszf"],
    [["legalAdatvedelem"], "jogi/adatvedelem"],
    [["legalSutik"], "jogi/sutik"],
    [["legalImpresszum"], "jogi/impresszum"],
    [["legalReport"], "jogi/bejelentes"]
];

const SZOVEG = { hu: "Itt van: **{ut}**.", ro: "Este aici: **{ut}**.", en: "It is here: **{ut}**." };

// Ami a menüpont neve mellett állhat
const MELLETTE = {
    hu: "hol van vannak a az azt talalom talalhato talalok talalni tudom megtalalni vigyel vigy oda nyisd nyissd nyiss meg megnyitas megnyitasa megnyitom megnyitni mutasd mutass mutasd menj menjunk mennek megyek ful fulet fulon szeretnem szeretnek latni keresem kerem kerek el hogyan hogy jutok lepek be ide erre egy es is nekem melyik resz reszben",
    ro: "unde este e sunt gasesc pot gasi du ma la pagina paginii meniu meniul deschide deschid arata mi butonul vreau sa vad cum ajung in pe din de si te rog",
    en: "where is are the find can i do take me to open show page menu button go want see how get my please a and of s"
};
const mellettes = Object.fromEntries(NYELVEK.map(n => [n, new Set(MELLETTE[n].split(" "))]));
const mellette = (w, n) => mellettes[n].has(w) || (n === "hu" && /^(menu|oldal|gomb|reszleg)/.test(w));

let FEL = null;

function kesz() {
    if (FEL) return FEL;
    const S = feliratok([...new Set(OLDALAK.flatMap(([nevek, , leiras, , szulo]) => [...nevek, leiras, szulo].filter(Boolean)))]);
    FEL = Object.fromEntries(NYELVEK.map(n => [n, OLDALAK.map(([nevek, hova, leiras, felt, szulo]) => {
        const f = k => (k && S[n][k] ? S[n][k].replace(/<[^>]+>/g, "") : "");
        return {
            cim: f(nevek[0]), hova, felt, leiras: f(leiras), szulo: f(szulo),
            nevek: nevek.map(f).filter(Boolean).map(s => szavakra(s).filter(w => !mellette(w, n))).filter(l => l.length)
        };
    })]));
    return FEL;
}

// A többes szám és a rag nem számít: „statisztika”, „statisztikákhoz” is a „Statisztikák”
function egyezik(w, nev) {
    const to = nev.length > 5 ? nev.replace(/(ok|ek|ak|k|ul|le|ele|s)$/, "") : nev;
    return w.startsWith(to) && w.length - nev.length <= 5 || (nev.length >= 6 && w.length >= nev.length - 1 && w[0] === nev[0] && tav(w.slice(0, nev.length), nev) <= 1);
}

// tobb: további menüpontok ({ cim, hova, szulo }), az adminnak a kezelőfelület oldalai
// -> { cim, hova, valasz } vagy null
function keres(szoveg, n, c, tobb = []) {
    const sz = szavakra(szoveg);
    if (!sz.length || sz.length > 9) return null;
    const lenyeg = sz.filter(w => !mellette(w, n));
    if (!lenyeg.length) return null;
    const bent = /^#?iroda\b/.test(c.oldalHash || "");
    let jo = null, legjobb = Infinity;
    [...kesz()[n], ...tobb.map(o => ({ ...o, nevek: [szavakra(o.cim).filter(w => !mellette(w, n))] }))].forEach(o => {
        if ((o.felt === "iroda" && !c.iroda) || (o.felt === "ertekesites" && !c.ertekesites)) return;
        o.nevek.forEach(nev => {
            if (nev.length !== lenyeg.length || !nev.every(x => lenyeg.some(w => egyezik(w, x))) || !lenyeg.every(w => nev.some(x => egyezik(w, x)))) return;
            // a névhez legközelebbi nyer; azonos névnél a munkaterületen a munkaterületé
            const elter = nev.reduce((a, x) => a + Math.min(...lenyeg.map(w => (w === x ? 0 : 0.5 + Math.abs(w.length - x.length)))), 0) + (o.felt === "iroda" && !bent ? 0.1 : 0) - (o.felt === "iroda" && bent ? 0.1 : 0);
            if (elter < legjobb) { legjobb = elter; jo = o; }
        });
    });
    if (!jo) return null;
    const ut = [jo.szulo, jo.cim].filter(Boolean).join(" → ");
    return { cim: jo.cim, hova: jo.hova, valasz: SZOVEG[n].replace("{ut}", ut) + (jo.leiras ? " " + jo.leiras.replace(/\.?$/, ".") : "") };
}

module.exports = { keres, OLDALAK, kesz };
