// ============================================================
//  A segítő nyelvi része: mondatból fogalmak
//
//    „Hol tudom lemondani az elofizetesem”  -> LEMOND + CSOMAG + HOL
//    „De leakarom mondani”                  -> LEMOND
//    „cum imi anulez abonamentul”           -> LEMOND + CSOMAG + HOGYAN
//
//  1. ékezet, kis- és nagybetű, dupla betű nem számít
//  2. a különírt vagy összetapadt magyar igekötő a helyére kerül
//  3. a szavakból és szókapcsolatokból fogalmak lesznek (fogalmak.js),
//     összetett szóból több is („hirdetésfeladás”)
//  4. az elgépelt szót a legközelebbi ismert szóhoz igazítjuk
//  A mondatok hasonlóságát ezután a közös fogalmak adják (hasonlo).
// ============================================================

const { FOGALMAK, TOLTELEK } = require("./fogalmak");

const NYELVEK = ["hu", "ro", "en"];

const sima = s => String(s || "").replace(/²/g, "2").replace(/['’`´]/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const szavakra = s => sima(s).replace(/\be[\s-]?mail/g, "email").replace(/\b360\s*(fokos|fok|os|degree|de grade|grade)\b/g, "360").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);

// Egy szó „alakja”: a dupla betű egy, a magyar ly = j (gyakori írásmódok ne számítsanak)
function alak(w, ny) {
    // angolul az „add” és az „ad” két külön szó
    if (/\d/.test(w) || (ny === "en" && w.length <= 3)) return w;
    w = w.replace(/([a-z])\1+/g, "$1");
    return ny === "hu" ? w.replace(/ly/g, "j") : w;
}

// ---------- a szótár előkészítése ----------

const FAJTA = Object.fromEntries(FOGALMAK.map(f => [f[0], f[1]]));
// Kiegészítő fogalmak: a szó mellettük mást is jelent („fizettem”: FIZET + MULT, „házam”: INGATLAN + ENYEM)
const MELLEK = new Set(["MULT", "ENYEM"]);
const EGYENI = Object.fromEntries(FOGALMAK.filter(f => f[3]).map(f => [f[0], f[3]]));

function epit(ny) {
    const szo = new Map(), frazis = [], tovek = [], mellek = [];
    FOGALMAK.forEach(([id, , szavak]) => {
        String(szavak[ny] || "").split(/\s+/).filter(Boolean).forEach(s => {
            const reszek = s.split("_").filter(Boolean).map(r => (r === "*" ? { barmi: true } : { t: alak(r.replace(/\*$/, ""), ny), pref: r.endsWith("*") }));
            if (!reszek.length) return;
            if (reszek.length > 1) {
                // ugyanaz a szókapcsolat több fogalmat is jelenthet („új hirdetés”: FELAD + HIRDETES)
                const kulcs = reszek.map(r => (r.barmi ? "*" : r.t + (r.pref ? "*" : ""))).join("_");
                const van = frazis.find(f => f.kulcs === kulcs);
                if (van) van.ids.push(id); else frazis.push({ reszek, kulcs, ids: [id], h: reszek.reduce((a, r) => a + (r.t ? r.t.length : 0), 0) });
                return;
            }
            const x = { t: reszek[0].t, pref: reszek[0].pref, id };
            if (MELLEK.has(id)) { mellek.push(x); return; }
            const k = x.t.slice(0, 2);
            if (!szo.has(k)) szo.set(k, []);
            szo.get(k).push(x);
            tovek.push(x);
        });
    });
    frazis.sort((a, b) => b.reszek.length - a.reszek.length || b.h - a.h);
    const toltelek = new Set(TOLTELEK[ny].split(/\s+/).filter(Boolean).map(w => alak(w, ny)));
    return { szo, frazis, tovek, mellek, toltelek, ismert: new Set([...toltelek]) };
}

const SZOTAR = Object.fromEntries(NYELVEK.map(ny => [ny, epit(ny)]));

// Létező szavak (a Súgóból, a feliratokból): ezeket nem „javítjuk ki” másra
function tanit(ny, szoveg) {
    szavakra(szoveg).forEach(w => { if (w.length > 2 && !/\d/.test(w)) SZOTAR[ny].ismert.add(alak(w, ny)); });
}

// ---------- egy szó -> fogalmak ----------

// A leghosszabb illő szótő(k) nyer: „hirdetesi” HIRDETES, de „kiadasok” nem KIAD
function pontos(w, ny) {
    const l = SZOTAR[ny].szo.get(w.slice(0, 2)) || [];
    let h = 0, ids = [];
    for (const x of l) {
        if (!(x.pref ? w.startsWith(x.t) : w === x.t)) continue;
        // az egész szó pontos egyezése erősebb, mint az ugyanolyan hosszú szótő
        const hossz = x.t.length + (x.pref ? 0 : 0.5);
        if (hossz > h) { h = hossz; ids = [x.id]; } else if (hossz === h && !ids.includes(x.id)) ids.push(x.id);
    }
    return { ids, h: Math.floor(h) };
}

// Elgépelés távolsága (Damerau-Levenshtein)
function tav(a, b) {
    if (Math.abs(a.length - b.length) > 3) return 9;
    let e2 = null, e1 = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
        const e = [i];
        for (let j = 1; j <= b.length; j++) {
            e[j] = Math.min(e1[j] + 1, e[j - 1] + 1, e1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) e[j] = Math.min(e[j], e2[j - 2] + 1);
        }
        e2 = e1; e1 = e;
    }
    return e1[b.length];
}

const KOZEL = new Map();

function kozeli(w, ny) {
    if (w.length < 5 || /\d/.test(w)) return { ids: [], h: 0 };
    const kulcs = ny + ":" + w;
    if (KOZEL.has(kulcs)) return KOZEL.get(kulcs);
    let jo = 9, h = 0, ids = [];
    for (const x of SZOTAR[ny].tovek) {
        const n = x.t.length;
        if (n < 5 || n > w.length + 2) continue;
        const max = n >= 9 ? 2 : 1;
        // rövid tőnél az első betűnek egyeznie kell (különben túl sok a véletlen hasonlóság)
        if (n < 7 && w[0] !== x.t[0]) continue;
        const jeloltek = x.pref ? [w.slice(0, n - 1), w.slice(0, n), w.slice(0, n + 1), w.slice(0, n + 2)] : [w];
        const t = Math.min(...jeloltek.map(v => tav(v, x.t)));
        if (t > max) continue;
        const pont = t - n * 0.05;
        if (pont < jo - 1e-9) { jo = pont; h = n; ids = [x.id]; } else if (Math.abs(pont - jo) < 1e-9 && !ids.includes(x.id)) ids.push(x.id);
    }
    const ki = { ids, h };
    if (KOZEL.size > 5000) KOZEL.clear();
    KOZEL.set(kulcs, ki);
    return ki;
}

// Összetett magyar szó: „hirdetesfeladas”, „jelszomodositas”, „fioktorles”
function osszetett(w, kezd, ny) {
    const ki = [];
    const l = SZOTAR[ny].tovek;
    const resz = w.slice(kezd);
    if (resz.length < 4) return ki;
    let legjobb = null, hol = 99;
    for (const x of l) {
        if (!x.pref || x.t.length < 4) continue;
        const i = resz.indexOf(x.t);
        if (i < 0 || (x.t.length < 5 && i > 2) || (kezd === 0 && x.t.length < 6)) continue;
        // előbb kezdődő, azon belül hosszabb: „hirdetes-felad-as”, nem „hirdetesf-elad-as”
        if (!legjobb || i < hol || (i === hol && x.t.length > legjobb.t.length)) { legjobb = x; hol = i; }
    }
    if (legjobb) l.filter(x => x.t === legjobb.t && x.pref).forEach(x => { if (!ki.includes(x.id)) ki.push(x.id); });
    return ki;
}

// ---------- magyar igekötők ----------

const KOTO = ["vissza", "ossze", "hozza", "tovabb", "ujra", "meg", "fel", "fol", "ide", "oda", "le", "ki", "be", "el", "at", "ra"].map(w => alak(w, "hu"));
const SEGED = "(?:akar\\w*|szeret\\w*|tud\\w*|kel(?:|et|ene|enek|ne)|kene\\w*|lehet\\w*|fog(?:ok|om|sz|od|ja|juk|unk|nak|jak)?|probal\\w*|szabad|kivan\\w*|is|se|volna|leh\\w*)";
const TAPADT = new RegExp(`^(${KOTO.join("|")})(${SEGED})$`);
// ami az igekötő és az ige között állhat: „le SZERETNEM mondani”, „be SEM tudok lepni”
const KOZTE = new RegExp(`^(?:${SEGED}|enged\\w*|hagyja|sem|nem|ne|a|az|en|itt|ot|most|mar|hogy|mert|valahogy|hogyan|kel|nekem)$`);

// Van-e ilyen igekötős ige a szótárban? (elgepelve: a tő legfeljebb egy betűvel térhet el)
const egybe = (k, w) => alak(k + w, "hu");

function igeVan(k, w, elgepelve) {
    const e = egybe(k, w);
    if (!elgepelve) return pontos(e, "hu").h > k.length + 1;
    if (e.length < 6 || w.length < 4 || SZOTAR.hu.toltelek.has(w) || SZOTAR.hu.ismert.has(w) || pontos(w, "hu").h >= 5) return false;
    return SZOTAR.hu.tovek.some(x => x.t.length >= 6 && x.t.startsWith(k) && [-1, 0, 1].some(d => tav(e.slice(0, x.t.length + d), x.t) <= 1));
}

const targyszo = w => { const p = pontos(w, "hu"); return p.h >= 5 && p.ids.some(id => FAJTA[id] === "t"); };

function igekotok(sz) {

    // „leakarom” -> „le” + „akarom”, ha utána van hozzá ige
    let t = [];
    sz.forEach(w => {
        const m = w.match(TAPADT);
        if (m && !(SZOTAR.hu.ismert.has(w) && !/^(akar|szeret|kel)/.test(m[2]))) t.push({ w: m[1], koto: true, eredeti: w }, { w: m[2], par: true });
        else t.push({ w, koto: KOTO.includes(w) });
    });

    // „le akarom mondani”: előre, legfeljebb 5 szó
    const elore = (i, elg) => {
        for (let k = i + 1; k <= i + 5 && k < t.length; k++) {
            // „oszd meg a hirdetést”: a főnév nem lehet az ige párja (meg-hirdetést)
            if (!t[k].koto && t[k].w && !(elg && KOZTE.test(t[k].w)) && !targyszo(t[k].w) && igeVan(t[i].w, t[k].w, elg)) return k;
            if (t[k].w && !KOZTE.test(t[k].w)) return -1;
        }
        return -1;
    };
    // „mondom le”: a közvetlenül előtte álló ige (vagy „mondom én le”)
    const hatra = (i, elg) => {
        for (let k = i - 1; k >= 0 && k >= i - 2; k--) {
            if (!t[k].koto && !t[k].kesz && t[k].w.length > 2 && igeVan(t[i].w, t[k].w, elg)) return k;
            if (!/^(en|is|nem|mar|a|az|most|itt|)$/.test(t[k].w)) return -1;
        }
        return -1;
    };

    for (let i = 0; i < t.length; i++) {
        if (!t[i].koto) continue;
        const j = [elore(i), hatra(i), elore(i, true), hatra(i, true)].find(x => x >= 0);
        if (j !== undefined) { t[j] = { w: egybe(t[i].w, t[j].w), kesz: true }; t[i] = { w: "" }; }
        else if (t[i].eredeti) { t[i] = { w: t[i].eredeti }; if (t[i + 1] && t[i + 1].par) t[i + 1] = { w: "" }; }
    }
    return t.filter(x => x.w).map(x => x.w);
}

// ---------- a mondat fogalmai ----------

const TOMEG = { m: 1.15, t: 1, j: 0.7, k: 0.22 };
const tomeg = k => EGYENI[k] || TOMEG[FAJTA[k]];

// -> { f: Map(jel -> erő 0..1), muv, targy, szavak, ismeretlen }
function elemez(szoveg, ny) {

    const S = SZOTAR[ny];
    // ékezettel írva a „kérés” nem „keres”
    if (ny === "hu") szoveg = String(szoveg).replace(/(^|[^a-záéíóöőúüű])kérés/gi, "$1megkereses");
    let sz = szavakra(szoveg).slice(0, 60).map(w => alak(w, ny));
    if (ny === "hu") sz = igekotok(sz);

    const f = new Map(), kesz = new Array(sz.length).fill(false);
    const tesz = (id, ero) => f.set(id, Math.max(f.get(id) || 0, ero));
    // Egy szó több fogalmat is jelenthet („add”: FELAD, FELVESZ, FELTOLT): ha az egyik illik,
    // a többi ne számítson fölös szónak
    const tars = new Map();
    const szohoz = (ids, ero) => {
        const muv = ids.filter(id => FAJTA[id] === "m");
        ids.forEach(id => {
            if (muv.length > 1 && muv.includes(id) && !f.has(id)) tars.set(id, new Set(muv)); else tars.delete(id);
            tesz(id, ero);
        });
    };

    // szókapcsolatok, a hosszabb előbb
    for (const x of S.frazis) {
        for (let i = 0; i + x.reszek.length <= sz.length; i++) {
            if (x.reszek.some((r, n) => kesz[i + n] || !(r.barmi || (r.pref ? sz[i + n].startsWith(r.t) : sz[i + n] === r.t)))) continue;
            const fo = x.ids.filter(id => !MELLEK.has(id));
            if (fo.length) x.reszek.forEach((r, n) => { if (!r.barmi) kesz[i + n] = true; });
            x.ids.forEach(id => { tars.delete(id); tesz(id, 1); });
        }
    }

    let ismeretlen = 0, ismert = 0;
    const TAGAD = { hu: /^(nem|sem|se)$/, ro: /^nu$/, en: /^(not|doesnt|didnt|isnt|wasnt|hasnt|havent|dont)$/ }[ny];
    sz.forEach((w, i) => {
        S.mellek.forEach(x => { if (x.pref ? w.startsWith(x.t) : w === x.t) tesz(x.id, 1); });
        if (kesz[i]) { ismert++; return; }
        // „nem kapcsolt be a csomag”: tagadott művelet, valami nem sikerült
        if (i && !kesz[i - 1] && TAGAD.test(sz[i - 1]) && pontos(w, ny).ids.some(id => FAJTA[id] === "m")) tesz("NEM_MEGY", 0.75);
        if (/^\d+$/.test(w) && w !== "360") return;
        const p = pontos(w, ny);
        // „ki”, „meg”… önmagában nem mond semmit
        // „foglalkozni” nem foglalás: a töltelékszó erősebb, mint egy rövidebb szótő
        if (p.ids.length && !(S.toltelek.has(w) && (w.length < 3 || p.h < w.length))) {
            szohoz(p.ids, 1);
            if (ny === "hu" && w.length - p.h >= 4) osszetett(w, p.h, ny).forEach(id => tesz(id, 1));
            ismert++;
            return;
        }
        if (S.toltelek.has(w)) return;
        if (w.length < 3) return;
        const o = ny === "hu" && w.length >= 9 ? osszetett(w, 0, ny) : [];
        if (o.length) { szohoz(o, 0.9); ismert++; return; }
        if (!S.ismert.has(w)) {
            const k = kozeli(w, ny);
            if (k.ids.length) { szohoz(k.ids, 0.85); if (ny === "hu" && w.length - k.h >= 5) osszetett(w, k.h, ny).forEach(id => tesz(id, 0.8)); ismert++; return; }
        }
        // keverve írva: „hol a factura”, „lemondanám az abonamentet”
        if (!S.ismert.has(w) && w.length >= 5) {
            const mas = NYELVEK.filter(n => n !== ny).map(n => pontos(alak(w, n), n)).find(x => x.ids.length && x.h >= 5);
            if (mas) { szohoz(mas.ids, 0.85); ismert++; return; }
        }
        if (!S.ismert.has(w)) ismeretlen++;
        tesz("~" + w.slice(0, 5), 1);
    });

    return reszletek({ f, tars, szavak: sz, ismeretlen, ismert });
}

function reszletek(e) {
    e.muv = new Set(); e.targy = new Set(); e.jel = new Set();
    e.f.forEach((v, k) => { const t = FAJTA[k]; if (t === "m") e.muv.add(k); else if (t === "t") e.targy.add(k); else if (t === "j") e.jel.add(k); });
    return e;
}

// Fogalmakból közvetlenül (a témák mintái): "LEMOND CSOMAG"
const mintabol = s => reszletek({ f: new Map(s.trim().split(/\s+/).map(k => { if (!FAJTA[k]) throw new Error("Ismeretlen fogalom: " + k); return [k, 1]; })), szavak: [], ismeretlen: 0, ismert: 0 });

// ---------- hasonlóság ----------

// sulyok: Map(jel -> ritkaság 0..1); q a kérdés, e a téma egyik mintája
function hasonlo(q, e, sulyok) {
    const W = k => (FAJTA[k] ? tomeg(k) * (0.4 + 0.6 * (sulyok.has(k) ? sulyok.get(k) : 1)) : sulyok.has(k) ? 0.5 * (0.3 + 0.7 * sulyok.get(k)) : 0.28);
    let kozos = 0, csakQ = 0, csakE = 0;
    q.f.forEach((v, k) => { const w = W(k); if (e.f.has(k)) { kozos += w * v; csakQ += w * (1 - v) * 0.3; } else if (!(q.tars && q.tars.has(k) && [...q.tars.get(k)].some(x => x !== k && e.f.has(x)))) csakQ += w; });
    e.f.forEach((v, k) => { if (!q.f.has(k)) csakE += W(k); });
    if (!kozos) return 0;
    let s = kozos / (kozos + 0.38 * csakQ + 0.72 * csakE);
    // más műveletről vagy más tárgyról szól
    const kulon = (a, b) => a.size && b.size && ![...a].some(x => b.has(x));
    if (kulon(q.muv, e.muv)) s *= 0.72;
    if (kulon(q.targy, e.targy)) s *= 0.72;
    return s;
}

module.exports = { NYELVEK, sima, szavakra, alak, tav, elemez, mintabol, hasonlo, reszletek, tanit, igekotok, FAJTA, SZOTAR };
