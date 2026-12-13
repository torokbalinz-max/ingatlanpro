// ============================================================
//  Városnevek ékezet nélküli egyeztetése
//
//  Az alapvárosok a kódban ékezet nélkül szerepelnek (Kolozsvar, Kovaszna...),
//  az adminban felvett város viszont lehet ékezetes is (Kolozsvár, Kovászna).
//  Korábban ilyenkor egyik beépített adat sem talált rá a városra: rossz
//  Imoradar24-link, rossz román név, rossz városközép (2026-12-13).
//  Itt minden városnév szerinti táblázat ékezet- és kisbetű-függetlenül olvasható.
// ============================================================

function kulcs(nev) {
    return String(nev || "")
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "");
}

// Ugyanaz-e a két városnév (ékezettől, kis-/nagybetűtől, szóköztől függetlenül)
function egyezik(a, b) {
    const ka = kulcs(a);
    return !!ka && ka === kulcs(b);
}

// Egy { Városnév: érték } táblázat, amely ékezetes / más írásmódú névvel is olvasható:
//   tabla.Kolozsvár === tabla.Kolozsvar
function tabla(obj) {
    const index = new Map(Object.keys(obj).map(k => [kulcs(k), k]));
    return new Proxy(obj, {
        get(t, p, r) {
            if (typeof p !== "string" || p in t) return Reflect.get(t, p, r);
            const k = index.get(kulcs(p));
            return k !== undefined ? t[k] : undefined;
        }
    });
}

module.exports = { kulcs, egyezik, tabla };
