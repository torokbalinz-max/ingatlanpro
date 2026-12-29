// ============================================================
//  A felület feliratai a szerveren
//
//  A szerver ugyanazokat a nyelvi fájlokat olvassa be, amelyeket a böngésző
//  (public/js/**/i18n*.js, az index.html sorrendjében). Így ha egy gomb vagy
//  menüpont új nevet kap, a segítő (services/segito/) is azt írja.
//  Csak a kért kulcsok maradnak a memóriában.
// ============================================================

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const PUBLIC = path.join(__dirname, "..", "..", "public");

function mind() {
    const c = vm.createContext({
        console: { log() { }, warn() { }, error() { } },
        document: { addEventListener() { }, querySelector: () => null, querySelectorAll: () => [], documentElement: {} },
        localStorage: { getItem: () => null, setItem() { } },
        sessionStorage: { getItem: () => null, setItem() { } },
        navigator: { language: "hu" }
    });
    vm.runInContext("var window = globalThis;", c);
    const html = fs.readFileSync(path.join(PUBLIC, "index.html"), "utf8");
    for (const m of html.matchAll(/<script src="(js\/[^"?]*i18n[^"?]*\.js)"/g)) {
        try {
            vm.runInContext(fs.readFileSync(path.join(PUBLIC, m[1]), "utf8"), c, { timeout: 3000 });
        } catch (e) {
            console.error("Feliratok:", m[1], e.message);
        }
    }
    return vm.runInContext("I18N_STRINGS", c);
}

// kulcsok: ["accCancelSub", ...] -> { hu: { accCancelSub: "Lemondás" }, ro: {...}, en: {...} }
function feliratok(kulcsok) {
    const S = mind();
    const ki = {};
    ["hu", "ro", "en"].forEach(ny => {
        ki[ny] = {};
        kulcsok.forEach(k => { if (S[ny] && S[ny][k] !== undefined) ki[ny][k] = String(S[ny][k]); });
    });
    return ki;
}

module.exports = { feliratok };
