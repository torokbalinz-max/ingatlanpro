// ============================================================
//  A segítő („Kérdezz” ablak) ellenőrzése
//
//    node scripts/segito-teszt.js              minden kérdés (segito-kerdesek.js)
//    node scripts/segito-teszt.js hu           csak egy nyelv
//    node scripts/segito-teszt.js --masik fajl.js   másik kérdéslista
//    node scripts/segito-teszt.js --admin          ugyanez belépett adminként
//    node scripts/segito-teszt.js --mutat "kérdés >> folytatás"  egy beszélgetés, részletesen
//
//  Kiírja, hány kérdésre ad jó választ, és felsorolja, ahol nem; szól, ha a modellt
//  újra kell tanítani. Hiba esetén a kilépési kód 1, így egy módosítás után egy
//  paranccsal ellenőrizhető.
//  A kérdéseket nem naplózza (naplo: false).
// ============================================================

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const segito = require("../server/services/segito");
const { T } = segito._belso;
const tanul = require("../server/services/segito/tanul");
const { ujjlenyomat } = require("./segito-tanit");

const NYELVEK = ["hu", "ro", "en"];
const arg = process.argv.slice(2);
const ADMIN = arg.includes("--admin");

async function beszelgetes(sorok, lang, oldal) {
    const uzenetek = [];
    let v = null;
    for (const s of sorok) {
        uzenetek.push({ role: "user", content: s });
        v = await segito.valasz({ uzenetek, lang, varos: "Sepsiszentgyorgy", naplo: false, oldal, admin: ADMIN, user: ADMIN ? { id: 1 } : null });
        uzenetek.push({ role: "assistant", content: v.valasz, tema: v.tema });
    }
    return v;
}

// A téma szövegei hibátlanok-e: minden felirat megvan, minden hivatkozott téma létezik,
// és az összerakott válaszban (elsőre és újra kérdezve is) nincs kód vagy üres hely
async function onellenorzes() {
    const hibak = [];
    const c0 = { belepve: false, google: true, mail: true, ertekesites: true }, c1 = { ...c0, belepve: true, iroda: true, mail: false, meghivo: true };
    T.TEMAK.forEach(t => {
        NYELVEK.forEach((n, i) => [c0, c1].forEach(c => {
            [t.cim[i], ...[].concat(t.v[i], t.tobb ? t.tobb[i] : []), ...(t.gomb || []).map(g => (Array.isArray(g[0]) ? g[0][i] : g[0]))].forEach(x => {
                const s = T.kitolt(typeof x === "function" ? x(c) : x, n);
                if (/\{#?\w+\}|undefined/.test(s)) hibak.push(`${t.id} (${n}): hiányzó felirat: ${(s.match(/\{#?\w+\}|undefined/) || [])[0]}`);
            });
        }));
        [...(t.rokon || []), ...(t.valaszok || [])].forEach(id => { if (!T.tema(id)) hibak.push(`${t.id}: nincs ilyen téma: ${id}`); });
    });
    for (const t of T.TEMAK) for (const n of NYELVEK) for (const ismet of [false, true]) {
        const c = { ...c1, lang: n, irodak: [], oldal: { email: "teszt@teszt.ro" }, user: null };
        const v = await segito._belso.temaValasz(t, n, c, { ismet });
        if (!v.valasz || /=>|\$\{|undefined|\bnull\b|NaN|\{#?\w+\}/.test(v.valasz + v.gombok.map(g => g.cim).join())) hibak.push(`${t.id} (${n}${ismet ? ", újra" : ""}): hibás válasz: ${String(v.valasz).slice(0, 80)}`);
    }
    // a rövid visszakérdezések válaszai (visszakerdesek.js)
    const { V, ALAP } = require("../server/services/segito/visszakerdesek");
    const szoveg = (hol, l) => l.forEach((x, i) => { const s = T.kitolt(x, NYELVEK[i]).replace(/\{[tns]\}/g, ""); if (!s || /\{#?\w+\}|undefined/.test(s)) hibak.push(`${hol} (${NYELVEK[i]}): hibás szöveg: ${s.slice(0, 80)}`); });
    Object.entries(ALAP).forEach(([k, l]) => szoveg("alap." + k, l));
    Object.entries(V).forEach(([id, v]) => {
        if (!id.startsWith("*") && !T.tema(id)) hibak.push("visszakérdezés: nincs ilyen téma: " + id);
        [...Object.entries(v).filter(([k]) => !["ha", "lepesek"].includes(k)), ...(v.ha || []).map(([, x]) => ["ha", x]), ...(v.lepesek || []).map(x => ["lepes", x])].forEach(([k, x]) => {
            if (Array.isArray(x)) return x.length === 3 ? szoveg(`${id}~${k}`, x) : hibak.push(`${id}~${k}: nem három nyelvű`);
            const [cel, k2] = x.slice(1).split("|")[0].split("~");
            if (k2 ? !Array.isArray((V[cel] || {})[k2]) : !T.tema(cel)) hibak.push(`${id}~${k}: rossz hivatkozás: ${x}`);
        });
    });
    const ids = T.TEMAK.map(t => t.id);
    ids.filter((x, i) => ids.indexOf(x) !== i).forEach(x => hibak.push("kétszer szerepel: " + x));
    return hibak;
}

// Minden menüpont a saját nevén: ott van-e a válasz gombjai között az az oldal
async function menupontok() {
    const O = require("../server/services/segito/oldalak"), hibak = [];
    let ossz = 0;
    for (const n of NYELVEK) for (const o of O.kesz()[n].filter(x => x.felt !== "iroda")) {
        const q = { hu: ["hol van a " + o.cim, o.cim.toLowerCase(), "hol találom a " + o.cim + " menüpontot"], ro: ["unde este " + o.cim, o.cim.toLowerCase(), "du-ma la " + o.cim], en: ["where is " + o.cim, o.cim.toLowerCase(), "take me to " + o.cim] }[n];
        for (const k of q) {
            const v = await beszelgetes([k], n, "#home");
            ossz++;
            if (!v.gombok.some(g => g.hova === o.hova)) hibak.push(`menüpont (${n}): ${k} -> ${v.tema}`);
        }
    }
    return { ossz, hibak };
}

(async () => {

    if (arg.includes("--mutat")) {
        for (const s of arg.filter(a => !a.startsWith("--"))) {
            const v = await beszelgetes(s.split(" >> "), "hu");
            console.log(`\n» ${s}\n[${v.tema}]\n${v.valasz}\n${v.gombok.map(g => `  [${g.cim}]`).join("")}${v.valaszok.length ? "\n  " + v.valaszok.map(x => `(${x.cim})`).join(" ") : ""}${v.hirdetesek.length ? `\n  hirdetések: ${v.hirdetesek.join(", ")}` : ""}`);
        }
        process.exit(0);
    }

    const m = arg.indexOf("--masik");
    const K = require(m >= 0 ? path.resolve(arg[m + 1]) : "./segito-kerdesek");
    const nyelvek = NYELVEK.filter(n => K[n] && (!arg.some(a => NYELVEK.includes(a)) || arg.includes(n)));

    let modell = null;
    try { modell = JSON.parse(fs.readFileSync(tanul.FAJL, "utf8")).ujjlenyomat; } catch (e) { /* nincs modell */ }
    if (modell !== ujjlenyomat()) console.log("FIGYELEM: a modell.json régebbi, mint a mondatok vagy a témák. Futtasd: npm run segito-tanit\n");

    const hibak = await onellenorzes();
    if (m < 0) {
        const mp = await menupontok();
        console.log(`Menüpontok a saját nevükön: ${mp.ossz - mp.hibak.length} / ${mp.ossz}`);
        hibak.push(...mp.hibak);
    }
    hibak.forEach(h => console.log("HIBA  " + h));

    // a megnyitott hirdetésről szóló kérdésekhez egy létező hirdetés
    const h = await require("../server/db/database").query("SELECT id FROM ingatlanok WHERE statusz = 'aktiv' AND ar > 0 AND nm > 0 AND owner_id IS NOT NULL ORDER BY (leiras IS NULL), id LIMIT 1");
    const lap = h.rows[0] && "#listing/" + h.rows[0].id;

    let ossz = 0, jo = 0, fel = 0, melle = 0;
    for (const [n, kerdesek, oldal] of [...nyelvek.map(n => [n, K[n]]), ...(lap && K.lap ? nyelvek.filter(n => K.lap[n]).map(n => [n, K.lap[n], lap]) : [])]) {
        let o = 0, j = 0, f = 0, me = 0;
        for (const [kerdes, vart] of kerdesek) {
            const sorok = Array.isArray(kerdes) ? kerdes : [kerdes], jok = vart.split("|");
            const v = await beszelgetes(sorok, n, oldal);
            o++;
            if (jok.includes(v.tema)) { j++; continue; }
            // nem egyből, de a felkínáltak között ott van (kérdez), vagy más választ ad, de
            // alatta ott a jó is (mellé)
            const van = v.valaszok.some(x => jok.includes(x.tema)), kinalja = van && (String(v.tema).startsWith("?") || v.tema === "*talan");
            if (kinalja) f++; else if (van) me++;
            console.log(`${kinalja ? "kérdez" : van ? "mellé " : "ROSSZ "}  ${n}  ${sorok.join(" >> ")}\n          várt: ${vart}   kapott: ${v.tema}${v.tema === "*talan" ? " (" + v.valaszok.map(x => x.tema).join(", ") + ")" : ""}`);
        }
        ossz += o; jo += j; fel += f; melle += me;
        console.log(`\n${n.toUpperCase()}${oldal ? " (egy hirdetés oldalán)" : ""}: ${j} / ${o} jó (${(100 * j / o).toFixed(1)}%), ${f} visszakérdezéssel, ${me} mellé, de felkínálja, ${o - j - f - me} rossz\n`);
    }
    console.log(`ÖSSZESEN: ${jo} / ${ossz} jó (${(100 * jo / ossz).toFixed(1)}%), ${fel} visszakérdezéssel, ${melle} mellé, de felkínálja, ${ossz - jo - fel - melle} rossz; szöveghiba: ${hibak.length}`);
    process.exit(hibak.length || ossz - jo - fel > ossz * 0.03 ? 1 : 0);

})().catch(e => { console.error(e); process.exit(1); });
