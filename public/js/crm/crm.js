// ============================================================
//  Ügyfélkezelő (a munkaterület motorja) – közös alap
//
//  Minden irodának saját, zárt ügyfélkezelője van (Munkaterület, #iroda);
//  az oldal saját értékesítésének ügyfelei az adminban (Admin → CRM, ter = 0).
//
//  Az elv: minden oldal egy kérdésre felel, és minden ügyfélnél egy következő
//  lépés van (server/services/crmTeendo.js számolja).
//    Ma          mit csináljak most?                         crmMa.js
//    Vevők       ki mit keres, hol tart?                     crmLista.js
//    Eladók      melyik eladás hol tart?                     crmLista.js
//    Ingatlanok  melyik ingatlanra ki érdeklődik?            crmIngatlan.js
//    Naptár      mikor hol kell lennem? + Feladatok          crmNaptar.js
//    Ügyfél / ingatlan saját oldala                          crmUgyfel.js, crmIngatlan.js
//
//  Ebben a fájlban: állapot, szerverhívás, dátumok, a sorok közös elemei,
//  kattintások, és az ablakok (ügyfél, időpont, feladat, „Mi történt?”,
//  ajánlás, keresés).
//  Szerver: /api/crm/:ter (server/routes/crm.js, services/crm.js)
// ============================================================

class Crm {

    // ===================== ÁLLANDÓK =====================

    static ALLAPOTOK = ["uj", "kapcsolat", "aktiv", "targyalas", "nyert", "elvesztett", "inaktiv"];
    static NYITOTT = ["uj", "kapcsolat", "aktiv", "targyalas"];
    static SZEREPEK = ["vevo", "elado", "berlo", "berbeado"];
    static FORRASOK = ["hirdetes", "telefon", "ajanlas", "weboldal", "kozosseg", "szemelyes", "olx", "storia", "imobiliare", "publi24", "facebook", "egyeb"];

    // Naptárbejegyzés fajtái
    static MEGT_TIPUSOK = [
        { k: "megtekintes", ikon: "fa-solid fa-door-open" },
        { k: "talalkozo", ikon: "fa-solid fa-handshake" },
        { k: "online", ikon: "fa-solid fa-video" },
        { k: "hivas", ikon: "fa-solid fa-phone" },
        { k: "felmeres", ikon: "fa-solid fa-ruler-combined" },
        { k: "kozjegyzo", ikon: "fa-solid fa-stamp" }
    ];
    static tipusIkon(t) { return (Crm.MEGT_TIPUSOK.find(x => x.k === t) || Crm.MEGT_TIPUSOK[0]).ikon; }

    // Az eladás tíz lépése, és hogy melyik szakaszba tartozik (a lista fülei, a tábla oszlopai)
    static FOLYAMAT = ["megkereses", "talalkozo", "megegyezes", "felmeres", "szerzodes", "hirdetve", "megtekintesek", "ajanlat", "adasvetel", "lezarva"];
    static SZAKASZOK = ["egyeztetes", "elokeszites", "hirdetve", "ajanlat", "adasvetel"];
    static SZAKASZ_LEPESEI = { egyeztetes: ["megkereses", "talalkozo", "megegyezes"], elokeszites: ["felmeres", "szerzodes"], hirdetve: ["hirdetve", "megtekintesek"], ajanlat: ["ajanlat"], adasvetel: ["adasvetel"] };

    static PORTALOK = ["IngatlanPro", "OLX", "Storia", "Imobiliare.ro", "Publi24", "Facebook"];
    // Egy vevő hol tart egy ingatlannal
    static KAPCS = ["uj", "kuldve", "megtekintes", "ajanlat"];

    static TEV = [
        { k: "hivas", ikon: "fa-solid fa-phone" },
        { k: "uzenet", ikon: "fa-regular fa-comment" },
        { k: "talalkozo", ikon: "fa-solid fa-handshake" },
        { k: "email", ikon: "fa-regular fa-envelope" },
        { k: "megtekintes", ikon: "fa-solid fa-door-open" },
        { k: "ajanlat", ikon: "fa-solid fa-hand-holding-dollar" },
        { k: "jegyzet", ikon: "fa-regular fa-note-sticky" }
    ];
    static KIMENET = ["beszelt", "nem_vette_fel", "visszahiv"];

    // ===================== ÁLLAPOT =====================

    static el = null;
    static ter = 0;
    static nezet = "ma";
    static tagok = [];
    static en = null;
    static vezeto = false;
    static lapHash = null;          // a munkaterületen: (mit, id) → „#iroda/1:ugyfel-17” (az AgencyPage állítja)
    static lapUjra = null;          // ha épp egy ügyfél / ingatlan oldala látszik: annak az újrarajzolása
    static U = new Map();           // a már látott ügyfelek (név, telefon) – az ablakokhoz
    static I = new Map();           // a már látott ingatlanok

    static t(k, p) { return p ? I18n.f(k, p) : I18n.t(k); }
    static esc(v) { return Utils.escape(v == null ? "" : String(v)); }
    // Idézet a nyelvnek megfelelő idézőjellel, levágva
    static idez(v, n = 160) { const [a, b] = I18n.current === "en" ? ["“", "”"] : ["„", "”"], t = String(v || "").trim(); return a + Crm.esc(t.length > n ? t.slice(0, n).trimEnd() + "…" : t) + b; }

    static api(ut, opts = {}) {
        const o = { method: opts.method || "GET", headers: {} };
        if (opts.body !== undefined) { o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(opts.body); }
        return fetch(`/api/crm/${Crm.ter}${ut}`, o).then(async r => {
            const v = await r.json().catch(() => ({}));
            if (!r.ok) { const e = new Error(v.error || "server_error"); e.adat = v; e.status = r.status; throw e; }
            return v;
        });
    }

    static hiba(e) {
        const k = "crmErr_" + (e && e.message);
        const s = I18n.t(k);
        return s && s !== k ? s : I18n.t("crmErr_server_error");
    }

    // Rövid visszajelzés alul; vissza: „Visszavonás” gomb
    static jelez(szoveg, { hiba = false, vissza = null } = {}) {
        let el = document.getElementById("crmToast");
        if (!el) {
            el = document.createElement("div");
            el.id = "crmToast";
            document.body.appendChild(el);
        }
        el.className = "crmToast" + (hiba ? " hiba" : "");
        el.setAttribute("role", hiba ? "alert" : "status");
        el.innerHTML = `<span>${Crm.esc(szoveg)}</span>${vissza ? `<button type="button">${Crm.t("wkUndo")}</button>` : ""}`;
        if (vissza) el.querySelector("button").onclick = () => { el.classList.remove("show"); vissza(); };
        requestAnimationFrame(() => el.classList.add("show"));
        clearTimeout(Crm._tt);
        Crm._tt = setTimeout(() => el.classList.remove("show"), hiba || vissza ? 6000 : 2400);
    }
    static baj(e) { console.error(e); Crm.jelez(Crm.hiba(e), { hiba: true }); }

    // ===================== DÁTUMOK =====================
    // Az időpontok és határidők helyi (romániai) időben, szövegként jönnek: „2026-12-28T10:00”

    static helyi(d) {
        if (!d) return null;
        const x = new Date(String(d).replace("Z", "").replace(" ", "T").slice(0, 16));
        return isNaN(x) ? null : x;
    }
    static ymd(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
    static hhmm(d) { return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; }

    // „dec. 28.” (más évben az évszámmal)
    static nap(d) {
        const x = d instanceof Date ? d : new Date(d);
        return isNaN(x) ? "–" : x.toLocaleDateString(Utils.locale(), { month: "short", day: "numeric", year: x.getFullYear() === new Date().getFullYear() ? undefined : "numeric" });
    }
    static napKul(d) { const a = new Date(), b = new Date(d); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }

    // „ma”, „holnap”, „tegnap”, „hétfő”, „dec. 28.”
    static napNev(d) {
        const n = Crm.napKul(d);
        if (Math.abs(n) <= 1) return new Intl.RelativeTimeFormat(Utils.locale(), { numeric: "auto" }).format(n, "day");
        if (n > 1 && n < 7) return new Date(d).toLocaleDateString(Utils.locale(), { weekday: "long" });
        return Crm.nap(d);
    }
    // „holnap 10:00”
    static mikor(h) {
        const x = h instanceof Date ? h : Crm.helyi(h);
        if (!x) return "";
        return x.getHours() || x.getMinutes() ? `${Crm.napNev(x)} ${Crm.hhmm(x)}` : Crm.napNev(x);
    }
    // „3 napja”, „2 órája”, egy hónapon túl a dátum
    static ota(d) {
        const x = d instanceof Date ? d : new Date(d);
        if (!d || isNaN(x)) return "";
        const p = Math.max(0, Math.round((Date.now() - x.getTime()) / 60000));
        const nap = -Crm.napKul(x);
        const hu = I18n.current === "hu";
        const rel = (n, e) => new Intl.RelativeTimeFormat(Utils.locale(), { numeric: "auto" }).format(-n, e);
        if (p < 1) return Crm.t("wkNow");
        if (p < 60) return hu ? `${p} perce` : rel(p, "minute");
        if (nap < 1 || p < 6 * 60) return hu ? `${Math.round(p / 60)} órája` : rel(Math.round(p / 60), "hour");
        if (nap === 1) return rel(1, "day");
        if (nap <= 31) return hu ? `${nap} napja` : rel(nap, "day");
        return Crm.nap(x);
    }
    static kesik(h) { const x = Crm.helyi(h); return !!x && x < new Date(); }

    static penz(v, p) { return `${Number(v || 0).toLocaleString(Utils.locale(), { maximumFractionDigits: 0 })}\u00a0${p === "RON" ? "lei" : "€"}`; }

    // ===================== EMBEREK, SZEREPEK, FÁZISOK =====================

    static eladoE(u) { return (u.szerepek || []).some(x => x === "elado" || x === "berbeado"); }
    static vevoE(u) { return (u.szerepek || []).some(x => x === "vevo" || x === "berlo") || !Crm.eladoE(u); }
    static csakElado(u) { return Crm.eladoE(u) && !(u.szerepek || []).some(x => x === "vevo" || x === "berlo"); }

    static tagNev(id) { const t = Crm.tagok.find(x => x.id === Number(id)); return t ? t.nev : ""; }
    static get tobben() { return Crm.vezeto && Crm.tagok.length > 1; }
    static tagOpciok(kivalasztott, ures = true) {
        return (ures ? `<option value="">${Crm.t("crmNoOwner")}</option>` : "")
            + Crm.tagok.map(t => `<option value="${t.id}" ${Number(kivalasztott) === t.id ? "selected" : ""}>${Crm.esc(t.nev)}${t.id === Crm.en ? ` (${Crm.t("crmMe")})` : ""}</option>`).join("");
    }

    static monogram(nev) { return Crm.esc((nev || "?").replace(/[^\p{L}\s]/gu, " ").trim().split(/\s+/).map(x => x[0]).slice(0, 2).join("").toUpperCase() || "?"); }
    static avatar(nev, osztaly = "") { return `<span class="wkAv ${osztaly}" aria-hidden="true">${Crm.monogram(nev)}</span>`; }

    static tel(t) { return String(t || "").replace(/[^0-9+]/g, ""); }
    static wa(t) { return String(t || "").replace(/[^0-9]/g, "").replace(/^00/, "").replace(/^0/, "40"); }
    static valodiEmail(e) { return !!e && !/@teszt\.invalid$/.test(e); }

    static szerepNev(u) { return (u.szerepek || []).map(s => Crm.t("crmRole_" + s)).join(", "); }

    // Haladás-csík: hol tart (k a n-ből)
    static csik(n, k) { return `<span class="wkCsik" style="--n:${n};--k:${k}" aria-hidden="true"></span>`; }

    // Vevő: új → kapcsolatban → keres → tárgyal → sikeres
    static fazis(u) {
        const sor = [...Crm.NYITOTT, "nyert"];
        const k = sor.indexOf(u.allapot);
        return `<span class="wkHol ${k < 0 ? "ki" : ""}">${Crm.csik(5, k + 1)}<b>${Crm.t("crmSt_" + u.allapot)}</b></span>`;
    }
    // Eladó: a tíz lépés
    static lepesNev(u) {
        if (u.allapot === "elvesztett" || u.allapot === "inaktiv") return Crm.t("wkSz_vissza");
        return Crm.t("fl_" + ((u.folyamat && u.folyamat.lepes) || "megkereses"));
    }
    static lepes(u) {
        const l = (u.folyamat && u.folyamat.lepes) || "megkereses";
        const k = Crm.FOLYAMAT.indexOf(l) + 1;
        const ki = u.allapot === "elvesztett" || u.allapot === "inaktiv";
        const ota = u.folyamat && u.folyamat.datumok && u.folyamat.datumok[l];
        return `<span class="wkHol tiz ${ki ? "ki" : ""}"><b>${Crm.lepesNev(u)}</b><small ${ota ? `title="${Crm.esc(Crm.nap(ota + "T12:00"))}"` : ""}>${ki ? "" : `${k}/10`}</small>${Crm.csik(10, ki ? 0 : k)}</span>`;
    }

    // Mit keres, egy sorban: „Lakás, max. 90 ezer €, 2+ szoba, Rogerius”
    static keresSzoveg(i) {
        if (!i) return "";
        const nagy = (i.ar_max || i.ar_min || 0) >= 10000;
        const sz = v => nagy ? Utils.num(v / 1000, v % 1000 ? 1 : 0) : Utils.num(v);
        const vege = (nagy ? ` ${Crm.t("wkThousand")}` : "") + " €" + (i.ugylet === "kiado" ? I18n.t("perMonth") : "");
        return [
            i.tipus ? Types.label(i.tipus) : "",
            i.ar_min && i.ar_max ? `${sz(i.ar_min)}–${sz(i.ar_max)}${vege}` : i.ar_max ? `max. ${sz(i.ar_max)}${vege}` : i.ar_min ? `min. ${sz(i.ar_min)}${vege}` : i.ugylet === "kiado" ? Crm.t("wkRents").toLowerCase() : "",
            i.szoba_min ? `${i.szoba_min}+ ${Crm.t("crmRooms")}` : "", i.nm_min ? `${i.nm_min}+ m²` : "", i.kerulet ? CityManager.keruletLabel(i.kerulet, i.varos) : ""
        ].filter(Boolean).join(", ");
    }

    // ===================== KÖVETKEZŐ LÉPÉS =====================
    // A szerver teendő-kódja → ikon, mondat, szín (most: rajtad a sor, nincs: nincs betervezve, terv: rendben)

    static teendo(u) {
        const t = u.teendo, k = u.kov;
        if (!t) return { szin: "kesz", ikon: "fa-solid fa-check", szoveg: Crm.t("wkT_kesz") };
        const szin = t.suly >= 75 ? "most" : t.kod === "terv" || t.kod === "rendben" ? "terv" : "nincs";
        const ossz = t.osszeg ? Crm.penz(t.osszeg, t.penznem) : "";
        if (t.kod === "terv" && k) return { szin, ikon: k.mi === "megt" ? Crm.tipusIkon(k.tipus) : "fa-regular fa-square-check", szoveg: k.mi === "megt" ? Crm.t("evT_" + (k.tipus || "megtekintes")) : k.cim, ido: k.ido, al: k.mi === "megt" ? k.cim : "" };
        if (t.kod === "megt_ma") return { szin, ikon: Crm.tipusIkon(t.tipus), szoveg: Crm.t("evT_" + (t.tipus || "megtekintes")), ido: t.ido, al: t.cim };
        if (t.kod === "feladat_kesik" || t.kod === "feladat_ma") return { szin, keso: t.kod === "feladat_kesik", ikon: "fa-regular fa-square-check", szoveg: t.cim, ido: t.ido };
        if (t.kod === "eredmeny") return { szin, ikon: "fa-solid fa-circle-question", szoveg: Crm.t("wkT_eredmeny", { mi: Crm.t("evT_" + (t.tipus || "megtekintes")) }), ido: t.ido, al: t.cim };
        const ikon = { hivd_uj: "fa-solid fa-phone", ajanlat_valasz: "fa-solid fa-hand-holding-dollar", el_ajanlat_jott: "fa-solid fa-hand-holding-dollar", el_ajanlat: "fa-solid fa-hand-holding-dollar", ellen_var: "fa-regular fa-hourglass-half",
            adasvetel: "fa-solid fa-stamp", el_adasvetel: "fa-solid fa-stamp", dontes: "fa-solid fa-phone", ajanlj: "fa-solid fa-house-circle-check", irat: "fa-solid fa-file-circle-check", igeny: "fa-solid fa-phone", hideg: "fa-solid fa-phone", lejart: "fa-solid fa-file-circle-exclamation", lejar: "fa-solid fa-file-signature",
            el_megkereses: "fa-solid fa-handshake", el_talalkozo: "fa-solid fa-scale-balanced", el_megegyezes: "fa-solid fa-ruler-combined", el_felmeres: "fa-solid fa-file-signature", el_hirdetes: "fa-solid fa-bullhorn", el_portalok: "fa-solid fa-bullhorn",
            el_nincs_erdeklodo: "fa-solid fa-magnifying-glass-chart", el_beszamolo: "fa-solid fa-phone", rendben: "fa-solid fa-check" }[t.kod] || "fa-solid fa-arrow-right";
        return { szin, ikon, szoveg: Crm.t("wkT_" + t.kod, { ossz, napja: t.napja, nap: t.nap, db: t.db, erdeklodo: t.erdeklodo, megnezte: t.megnezte, cim: t.cim || "", datum: t.datum ? Crm.nap(t.datum + "T12:00") : "" }) };
    }

    // Egy cellában: ikon, mit, mikor
    static kovCella(u) {
        const x = Crm.teendo(u);
        return `<span class="wkKov ${x.szin} ${x.keso ? "keso" : ""}"><i class="${x.ikon}" aria-hidden="true"></i><span><b>${Crm.esc(x.szoveg)}</b>${x.ido || x.al ? `<small>${x.ido ? `<time>${Crm.esc(Crm.mikor(x.ido))}</time>` : ""}${x.al ? ` <span>${Crm.esc(x.al)}</span>` : ""}</small>` : ""}</span></span>`;
    }

    // ===================== KÖZÖS ELEMEK =====================

    // Link az ügyfél / az ingatlan saját oldalára (az adminban ablak nyílik)
    static link(mit, id) { return Crm.lapHash ? `href="${Crm.lapHash(mit, id)}"` : `href="#" data-m="${mit}" data-id="${id}"`; }

    static ingKep(i, osztaly = "wkKep") {
        const kep = i && Utils.photoUrl(i);
        return `<span class="${osztaly}">${kep ? `<img src="${Crm.esc(kep)}" alt="" loading="lazy" width="64" height="48" referrerpolicy="no-referrer" onerror="this.remove()">` : ""}<i class="${i && i.tipus ? Types.get(i.tipus).icon : "fa-solid fa-house"}" aria-hidden="true"></i></span>`;
    }
    static ingAdat(i) {
        return [i.ar ? Utils.price(i) : "", i.nm ? Utils.nm(i.nm) : "", i.szobak ? `${i.szobak} ${Crm.t("crmRooms")}` : ""].filter(Boolean).join(", ");
    }

    // Hívás, WhatsApp, Mi történt? – a sorok végén
    static gyorsGombok(u, { rogzit = true } = {}) {
        const n = Crm.esc(u.nev);
        return `
            ${u.telefon ? `<a class="wkIk" href="tel:${Crm.esc(Crm.tel(u.telefon))}" data-m="hivas" data-id="${u.id}" title="${Crm.t("crmCall")}: ${Crm.esc(u.telefon)}" aria-label="${Crm.t("crmCall")}: ${n}"><i class="fa-solid fa-phone" aria-hidden="true"></i></a>
            <a class="wkIk" href="https://wa.me/${Crm.esc(Crm.wa(u.telefon))}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp: ${n}"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i></a>` : ""}
            ${rogzit ? `<button type="button" class="wkIk" data-m="rogzit" data-id="${u.id}" title="${Crm.t("wkLogShort")}" aria-label="${Crm.t("wkLogShort")}: ${n}"><i class="fa-solid fa-pen" aria-hidden="true"></i></button>` : ""}`;
    }

    static jegyez(L, mit = "U") { (L || []).forEach(x => { if (x && x.id) Crm[mit].set(Number(x.id), { ...(Crm[mit].get(Number(x.id)) || {}), ...x }); }); return L; }

    static ures(ikon, cim, szoveg = "", gomb = "") {
        return `<div class="wkUres"><i class="${ikon}" aria-hidden="true"></i><h3>${cim}</h3>${szoveg ? `<p>${szoveg}</p>` : ""}${gomb}</div>`;
    }
    static csontvaz(n = 6) { return `<div class="wkCsont" role="status" aria-label="${Crm.esc(Crm.t("wkLoading"))}">${"<i></i>".repeat(n)}</div>`; }

    // Betöltés villogás nélkül. Az oldal első rajzolásakor az utolsó ismert adat azonnal látszik,
    // és ha közben változott valami, frissül; műveletek után a régi tartalom marad, amíg az új megjön.
    // kulcs: mi ez (a gyorsítótárhoz), betolt: Promise, rajz(adat)
    static tar = new Map();
    static tarba(kulcs, v) {
        const k = Crm.ter + ":" + kulcs, uj = { v, s: JSON.stringify(v) };
        Crm.tar.delete(k);
        Crm.tar.set(k, uj);
        if (Crm.tar.size > 80) Crm.tar.delete(Crm.tar.keys().next().value);
        return uj;
    }

    static tolt(body, kulcs, betolt, rajz) {
        const jegy = body._jegy = {};
        const regi = !body.childElementCount ? Crm.tar.get(Crm.ter + ":" + kulcs) : null;
        if (regi) rajz(regi.v);
        else if (!body.childElementCount) setTimeout(() => { if (body._jegy === jegy && !body.childElementCount) body.innerHTML = Crm.csontvaz(); }, 120);
        return Promise.resolve(betolt).then(v => {
            const uj = Crm.tarba(kulcs, v);
            if (body._jegy !== jegy || !body.isConnected || (regi && regi.s === uj.s)) return;
            rajz(v);
        }).catch(e => {
            if (body._jegy !== jegy) return;
            if (regi) return Crm.baj(e);
            Crm.nemToltott(body, e);
        });
    }
    static nemToltott(body, e, ujra) {
        console.error(e);
        body.innerHTML = Crm.ures(e && e.status === 404 ? "fa-solid fa-magnifying-glass" : "fa-solid fa-triangle-exclamation", Crm.esc(Crm.hiba(e)), "", `<button type="button" class="btn btn-sm btn-outline-primary" data-ujra>${Crm.t("wkRetry")}</button>`);
        body.querySelector("[data-ujra]").onclick = () => { body.innerHTML = ""; if (ujra) ujra(); else Crm.frissit(); };
    }

    // ===================== KATTINTÁSOK (egy helyen) =====================
    // Minden gomb: data-m="<művelet>" data-id="…"; ujra: mit rajzoljon újra utána

    static kot(root, ujra) {
        root._ujra = ujra || (() => Crm.frissit());
        if (root._kotve) return;
        root._kotve = true;
        root.addEventListener("click", e => {
            const b = e.target.closest("[data-m]");
            if (!b || !root.contains(b) || b.disabled) return;
            if (b.tagName === "A" && (e.ctrlKey || e.metaKey || e.shiftKey)) return;      // új lapon
            const f = Crm.MUV[b.dataset.m];
            if (!f) return;
            if (f(b, () => root._ujra(), e) !== true) e.preventDefault();
        });
    }

    static MUV = {
        ugyfel: b => Crm.ugyfelNyit(b.dataset.id),
        ingatlan: b => Crm.ingatlanNyit(b.dataset.id),
        hivas: (b, ujra) => Crm.hivas(b.dataset.id, ujra),
        rogzit: (b, ujra) => Crm.rogzito(b.dataset.id, ujra, { tipus: b.dataset.tipus }),
        idopont: (b, ujra) => {
            const u = Crm.U.get(Number(b.dataset.ugyfel)), i = Crm.I.get(Number(b.dataset.ingatlan));
            Crm.megtSzerk({ tipus: b.dataset.tipus || undefined, ugyfel_id: u ? u.id : null, ugyfel_nev: u ? u.nev : "", ingatlan_id: i ? i.id : null, ingatlan_cim: i ? i.cim : "", felelos_id: (u && u.felelos_id) || Crm.en }, ujra);
        },
        megt: (b, ujra) => Crm.megtNyit(b.dataset.id, ujra),
        // egy koppintás: hogy sikerült
        eredmeny: (b, ujra) => {
            const sor = b.closest("[data-eredmeny-sor]");
            if (sor) sor.querySelectorAll("button").forEach(x => { x.disabled = true; });
            Crm.api(`/megtekintesek/${b.dataset.id}/eredmeny`, { method: "POST", body: { statusz: b.dataset.st, erdeklodes: b.dataset.erd || null } })
                .then(() => { Crm.jelez(Crm.t("crmResultSaved")); ujra(); }).catch(e => { if (sor) sor.querySelectorAll("button").forEach(x => { x.disabled = false; }); Crm.baj(e); });
        },
        feladat: (b, ujra) => { const u = Crm.U.get(Number(b.dataset.ugyfel)); Crm.feladatSzerk({ ugyfel_id: u ? u.id : null, ugyfel_nev: u ? u.nev : "", felelos_id: (u && u.felelos_id) || Crm.en }, ujra); },
        feladatszerk: (b, ujra) => Crm.feladatSzerk(JSON.parse(b.dataset.adat), ujra),
        kesz: (b, ujra) => {
            const kesz = b.dataset.kesz !== "1";
            const sor = b.closest(".wkSor");
            if (sor) sor.classList.toggle("kesz", kesz);
            const kuld = k => Crm.api(`/feladatok/${b.dataset.id}/kesz`, { method: "POST", body: { kesz: k } });
            kuld(kesz).then(() => {
                Crm.jelez(Crm.t(kesz ? "crmTaskDone" : "crmTaskReopened"), { vissza: () => kuld(!kesz).then(ujra).catch(Crm.baj) });
                setTimeout(ujra, 350);
            }).catch(e => { if (sor) sor.classList.toggle("kesz", !kesz); Crm.baj(e); });
        },
        halaszt: (b, ujra) => {
            const d = new Date(Date.now() + Number(b.dataset.nap) * 86400000);
            const regi = Crm.helyi(b.dataset.ido);
            const ido = regi && (regi.getHours() || regi.getMinutes()) ? Crm.hhmm(regi) : "10:00";
            Crm.api(`/feladatok/${b.dataset.id}`, { method: "PATCH", body: { hatarido: `${Crm.ymd(d)}T${ido}` } })
                .then(() => { Crm.jelez(Crm.t("wkPostponed", { mikor: Crm.mikor(`${Crm.ymd(d)}T${ido}`) })); ujra(); }).catch(Crm.baj);
        },
        ajanl: (b, ujra) => Crm.ajanlo(b.dataset.ugyfel, b.dataset.ingatlan, ujra),
        ajanlatvalasz: (b, ujra) => Crm.ajanlatValasz(JSON.parse(b.dataset.adat), b.dataset.mit, ujra),
        ujugyfel: (b, ujra) => Crm.ugyfelSzerk({ szerepek: b.dataset.szerep ? [b.dataset.szerep] : [] }, v => { ujra(); Crm.ugyfelNyit(v.id); })
    };

    // Hívás: telefonon tárcsáz is; utána mindjárt felírható, mi lett belőle
    static hivas(id, ujra) {
        const u = Crm.U.get(Number(id));
        if (!u) return;
        if (window.matchMedia("(pointer: coarse)").matches) window.location.href = "tel:" + Crm.tel(u.telefon);
        Crm.rogzito(id, ujra, { tipus: "hivas", szam: u.telefon });
    }

    // ===================== KERET =====================
    // A munkaterületen az AgencyPage ad keretet (menü, cím); az adminban egy sornyi saját menü

    static NEZETEK = [
        { k: "ma", ikon: "fa-solid fa-sun", cim: "wsNav5_ma" },
        { k: "vevok", ikon: "fa-solid fa-user-group", cim: "wkBuyers" },
        { k: "eladok", ikon: "fa-solid fa-key", cim: "wkSellers" },
        { k: "ingatlanok", ikon: "fa-solid fa-house", cim: "wkProps" },
        { k: "naptar", ikon: "fa-regular fa-calendar", cim: "wsNav_naptar" },
        { k: "feladatok", ikon: "fa-solid fa-list-check", cim: "wsNav_feladatok" },
        { k: "csapat", ikon: "fa-solid fa-people-group", cim: "wsNav_csapat", tobben: true }
    ];

    static kesz(ter) {
        ter = Number(ter || 0);
        if (Crm._keszTer === ter && Crm.tagok.length) return Promise.resolve();
        if (Crm.ter !== ter) { Crm.U.clear(); Crm.I.clear(); Crm.tar.clear(); Crm.alapSzuro(); }
        Crm.ter = ter;
        return Crm.api("/tagok").then(v => { Crm.tagok = v.tagok || []; Crm.en = v.en; Crm.vezeto = !!v.vezeto; Crm._keszTer = ter; });
    }

    // opts: { ter, nezet, beagyazott }  beagyazott: a munkaterület egy oldala
    static mount(el, opts = {}) {
        Crm.el = el;
        Crm.lapUjra = null;
        Crm.beagyazott = !!opts.beagyazott;
        if (!opts.beagyazott) Crm.lapHash = null;
        if (opts.nezet) Crm.nezet = opts.nezet;
        else if (!Crm.NEZETEK.some(n => n.k === Crm.nezet)) Crm.nezet = "ma";
        if (Crm.beagyazott) {
            el.innerHTML = `<div class="wk"><div id="crmBody"></div></div>`;
            return Crm.kesz(opts.ter).then(() => Crm.frissit()).catch(e => { el.innerHTML = Crm.ures("fa-solid fa-lock", Crm.esc(Crm.hiba(e))); });
        }
        el.innerHTML = `<div class="wk">${Crm.csontvaz()}</div>`;
        return Crm.kesz(opts.ter).then(() => Crm.adminKeret()).catch(e => { el.innerHTML = Crm.ures("fa-solid fa-lock", Crm.esc(Crm.hiba(e))); });
    }

    static adminKeret() {
        Crm.el.innerHTML = `
            <div class="wk">
                <div class="wkAdmin">
                    <nav class="wkFulek" aria-label="CRM">
                        ${Crm.NEZETEK.filter(n => !n.tobben || Crm.tobben).map(n => `<button type="button" class="wkFul ${Crm.nezet === n.k ? "active" : ""}" data-nezet="${n.k}" ${Crm.nezet === n.k ? 'aria-current="page"' : ""}><i class="${n.ikon}" aria-hidden="true"></i> ${Crm.t(n.cim)}</button>`).join("")}
                    </nav>
                    <div class="wkAdminGomb">
                        <button type="button" class="btn btn-sm btn-outline-primary" data-kereses><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> ${Crm.t("wkSearch")}</button>
                        ${Crm.ujMenu()}
                    </div>
                </div>
                <div id="crmBody"></div>
            </div>`;
        Crm.el.querySelectorAll("[data-nezet]").forEach(b => b.onclick = () => { Crm.nezet = b.dataset.nezet; Crm.adminKeret(); });
        Crm.el.querySelector("[data-kereses]").onclick = () => Crm.kereses();
        Crm.ujMenuKot(Crm.el);
        Crm.frissit();
    }

    // A mostani nézet (újra)rajzolása
    static frissit() {
        const body = document.getElementById("crmBody");
        if (!body) { if (Crm.lapUjra) Crm.lapUjra(); return; }
        const f = { ma: Crm.ma, beerkezo: Crm.beerkezo, ajanlatok: b => Crm.beerkezo(b, "ajanlat"), vevok: b => Crm.lista(b, "vevo"), eladok: b => Crm.lista(b, "elado"), ingatlanok: Crm.ingatlanok, naptar: Crm.naptar, feladatok: Crm.feladatok, csapat: Crm.csapat }[Crm.nezet];
        if (f) f(body);
        if (Crm.szamokFrissit) Crm.szamokFrissit();
    }

    // „+ Új” menü (a munkaterület oldalsávjában, telefonon a fejlécben, az adminban)
    static ujMenu(osztaly = "btn btn-primary btn-sm", csakIkon = false) {
        const e = (k, ikon, cim) => `<li><button type="button" class="dropdown-item" data-uj="${k}"><i class="${ikon} fa-fw" aria-hidden="true"></i> ${Crm.t(cim)}</button></li>`;
        return `
            <div class="dropdown wkUj">
                <button type="button" class="${osztaly}" data-bs-toggle="dropdown" data-bs-offset="0,6" aria-expanded="false" ${csakIkon ? `aria-label="${Crm.esc(Crm.t("wkNew"))}"` : ""}><i class="fa-solid fa-plus" aria-hidden="true"></i>${csakIkon ? "" : ` ${Crm.t("wkNew")}`}</button>
                <ul class="dropdown-menu dropdown-menu-end">
                    ${e("vevo", "fa-solid fa-user-plus", "wkNewBuyer")}${e("elado", "fa-solid fa-key", "wkNewSeller")}
                    <li><hr class="dropdown-divider"></li>
                    ${e("idopont", "fa-regular fa-calendar-plus", "evNewBtn")}${e("feladat", "fa-regular fa-square-check", "crmNewTask")}
                    ${Crm.ter ? `<li><hr class="dropdown-divider"></li>${e("hirdetes", "fa-solid fa-house-medical", "wkNewListing")}` : ""}
                </ul>
            </div>`;
    }
    static ujMenuKot(root) {
        root.querySelectorAll("[data-uj]").forEach(b => b.onclick = () => Crm.uj(b.dataset.uj));
    }
    static uj(mit) {
        const kesz = v => Crm.ugyfelNyit(v.id);
        if (mit === "vevo" || mit === "elado") Crm.ugyfelSzerk({ szerepek: [mit] }, kesz);
        else if (mit === "idopont") Crm.megtSzerk(null, () => Crm.frissit());
        else if (mit === "feladat") Crm.feladatSzerk(null, () => Crm.frissit());
        else if (mit === "hirdetes") Crm.ujHirdetes();
    }

    // Új hirdetés az irodának; ha egy eladóhoz készül, mentés után hozzá kapcsolódik, és ide tér vissza
    static ujHirdetes(ugyfelId) {
        NewPropertyManager.prefIroda = Crm.ter || null;
        NewPropertyManager.editId = null;
        const ter = Crm.ter, hash = Crm.lapHash;
        NewPropertyManager.utana = id => {
            const vissza = () => { location.hash = hash ? hash("ingatlan", id) : "#listing/" + id; };
            if (!ugyfelId) return vissza();
            Crm.ter = ter;
            Crm.api(`/ugyfelek/${ugyfelId}/ingatlan`, { method: "POST", body: { ingatlan_id: id, szerep: "tulajdonos" } }).then(vissza).catch(e => { Crm.baj(e); vissza(); });
        };
        PageManager.show("new");
    }

    // ===================== ABLAKOK =====================

    // Egységes ablak: telefonon alulról felcsúszó lap. o: { cim, test, lab, meret, form: fn }
    static ablak(azon, o) {
        const { el, tartalom, modal } = Svc.modal(azon, o.meret || "");
        el.classList.add("wkAblak");
        const cimke = azon + "Cim";
        el.setAttribute("aria-labelledby", cimke);
        const D = el.querySelector(".modal-dialog");
        D.classList.remove("modal-fullscreen-md-down");
        tartalom.innerHTML = `
            ${o.form ? `<form class="wkAblakForm" novalidate>` : ""}
            <div class="modal-header"><h2 class="modal-title" id="${cimke}">${o.cim}</h2>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="${Crm.esc(Crm.t("crmClose"))}"></button></div>
            <div class="modal-body">${o.test}</div>
            ${o.lab ? `<div class="modal-footer">${o.lab}</div>` : ""}
            ${o.form ? "</form>" : ""}`;
        // Amíg nem írt bele semmit, mellékattintással és Esc-kel is bezárul; utána csak a gombokkal, hogy ne vesszen el
        const zarhato = v => { modal._config.backdrop = v ? true : "static"; modal._config.keyboard = v; };
        zarhato(true);
        if (o.form) {
            const f = tartalom.querySelector("form");
            f.onsubmit = e => { e.preventDefault(); o.form(); };
            ["input", "change"].forEach(x => f.addEventListener(x, () => zarhato(false), { once: true }));
            f.addEventListener("click", e => { if (e.target.closest(".wkOra, .wkNap, .wkChip")) zarhato(false); });
        }
        const alatta = [...document.querySelectorAll(".modal.show")].filter(x => x !== el).length;
        el.style.zIndex = alatta ? 1055 + alatta * 10 : "";
        if (alatta) {
            el.addEventListener("shown.bs.modal", () => { const h = [...document.querySelectorAll(".modal-backdrop")].pop(); if (h) h.style.zIndex = 1054 + alatta * 10; }, { once: true });
            el.addEventListener("hidden.bs.modal", () => { if (document.querySelector(".modal.show")) document.body.classList.add("modal-open"); }, { once: true });
        }
        // Bezárás után a tartalom lekerül az oldalról (ne legyen két egyforma azonosítójú mező), de a hívó még eléri
        let gyoker = tartalom;
        el.addEventListener("hidden.bs.modal", () => { const f = document.createElement("div"); f.append(...tartalom.childNodes); gyoker = f; }, { once: true });
        modal.show();
        const $ = s => gyoker.querySelector(s);
        if (o.fokusz && window.matchMedia("(pointer: fine)").matches) el.addEventListener("shown.bs.modal", () => { const f = $(o.fokusz); if (f) f.focus(); }, { once: true });
        return { el, get tartalom() { return gyoker; }, modal, $, $$: s => [...gyoker.querySelectorAll(s)] };
    }
    static mentGomb(szoveg, azon = "wkMent") { return `<button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${Crm.t("crmCancel")}</button><button type="submit" class="btn btn-primary" id="${azon}">${szoveg || Crm.t("crmSave")}</button>`; }
    static hibaSor(id = "wkHiba") { return `<p class="wkHibaSor" id="${id}" role="alert" hidden></p>`; }

    // Megerősítés (a böngésző ablaka helyett)
    static kerdez(szoveg, { ok, veszely = false } = {}) {
        return new Promise(kesz => {
            let valasz = false;
            const a = Crm.ablak("wkKerdez", { cim: Crm.t("wkSure"), meret: "modal-sm", test: `<p class="mb-0">${Crm.esc(szoveg)}</p>`,
                lab: `<button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${Crm.t("crmCancel")}</button><button type="button" class="btn ${veszely ? "btn-danger" : "btn-primary"}" data-ok>${ok || Crm.t("wkYes")}</button>` });
            a.$("[data-ok]").onclick = () => { valasz = true; a.modal.hide(); };
            a.el.addEventListener("hidden.bs.modal", () => kesz(valasz), { once: true });
        });
    }

    // ---------- Választó: gépelésre szűr (ügyfél, ingatlan) ----------
    // o: { ertek: {id, nev, al}, hely, keres(q) → Promise<[{id, nev, al, kep}]>, uj: { szoveg(q), fn(q) }, valt(v) }
    static valaszto(el, o) {
        let ertek = o.ertek && o.ertek.id ? o.ertek : null;
        let L = [], sor = -1, ido = null, jegy = 0;
        const azon = "wkv" + (Crm._vn = (Crm._vn || 0) + 1);
        const rajz = () => {
            el.classList.add("wkVal");
            if (ertek) {
                el.innerHTML = `<div class="wkValKesz">${ertek.kep || ""}<span><b>${Crm.esc(ertek.nev)}</b>${ertek.al ? `<small>${Crm.esc(ertek.al)}</small>` : ""}</span><button type="button" class="wkIk kicsi" aria-label="${Crm.esc(Crm.t("wkPickOther"))}" title="${Crm.esc(Crm.t("wkPickOther"))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>`;
                el.querySelector("button").onclick = () => { ertek = null; rajz(); if (o.valt) o.valt(null); el.querySelector("input").focus(); };
                return;
            }
            el.innerHTML = `<div class="wkValKer"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" class="form-control" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${azon}" autocomplete="off" spellcheck="false" placeholder="${Crm.esc(o.hely || "")}" aria-label="${Crm.esc(o.cimke || o.hely || "")}"></div><ul class="wkValLista" id="${azon}" role="listbox" hidden></ul>`;
            const inp = el.querySelector("input"), ul = el.querySelector("ul");
            const nyit = v => { ul.hidden = !v; inp.setAttribute("aria-expanded", String(v)); };
            const kivalaszt = n => {
                if (n === L.length && o.uj) { nyit(false); o.uj.fn(inp.value.trim()); return; }
                if (!L[n]) return;
                ertek = L[n]; rajz(); if (o.valt) o.valt(ertek);
            };
            const listaz = () => {
                const q = inp.value.trim();
                ul.innerHTML = L.map((x, n) => `<li role="option" id="${azon}-${n}" data-n="${n}" aria-selected="${n === sor}">${x.kep || ""}<span><b>${Crm.esc(x.nev)}</b>${x.al ? `<small>${Crm.esc(x.al)}</small>` : ""}</span></li>`).join("")
                    + (o.uj ? `<li role="option" class="uj" id="${azon}-${L.length}" data-n="${L.length}" aria-selected="${sor === L.length}"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.esc(o.uj.szoveg(q))}</li>` : "")
                    || `<li class="nincs">${Crm.t("wkNoHit")}</li>`;
                if (sor >= 0) inp.setAttribute("aria-activedescendant", `${azon}-${sor}`); else inp.removeAttribute("aria-activedescendant");
                nyit(true);
            };
            const keres = () => { const j = ++jegy; o.keres(inp.value.trim()).then(l => { if (j !== jegy || !el.isConnected) return; L = l; sor = -1; listaz(); }).catch(() => { }); };
            inp.oninput = () => { clearTimeout(ido); ido = setTimeout(keres, 180); };
            inp.onfocus = keres;
            inp.onblur = () => setTimeout(() => nyit(false), 180);
            inp.onkeydown = e => {
                const max = L.length - (o.uj ? 0 : 1);
                if (e.key === "ArrowDown") { e.preventDefault(); sor = Math.min(max, sor + 1); listaz(); }
                else if (e.key === "ArrowUp") { e.preventDefault(); sor = Math.max(0, sor - 1); listaz(); }
                else if (e.key === "Enter") { if (!ul.hidden) { e.preventDefault(); kivalaszt(sor < 0 ? 0 : sor); } }
                else if (e.key === "Escape" && !ul.hidden) { e.stopPropagation(); nyit(false); }
            };
            ul.onmousedown = e => { const li = e.target.closest("li[data-n]"); if (li) { e.preventDefault(); kivalaszt(Number(li.dataset.n)); } };
        };
        rajz();
        return { get ertek() { return ertek; }, allit(v) { ertek = v; rajz(); if (o.valt) o.valt(v); }, fokusz() { const i = el.querySelector("input"); if (i) i.focus(); }, hibas() { el.classList.add("hibas"); this.fokusz(); setTimeout(() => el.classList.remove("hibas"), 2500); } };
    }

    static keresUgyfel(q) {
        return Crm.api("/ugyfelek?" + new URLSearchParams({ q, db: 12, rend: q ? "nev" : "friss" })).then(v => Crm.jegyez(v.ugyfelek).map(Crm.valUgyfel));
    }
    static valUgyfel(u) { return { id: u.id, nev: u.nev, al: [u.telefon, Crm.szerepNev(u)].filter(Boolean).join(", ") }; }
    static keresIngatlan(q) {
        return Crm.api("/ingatlan-kereso?q=" + encodeURIComponent(q)).then(L => Crm.jegyez(L.slice(0, 12), "I").map(Crm.valIngatlan));
    }
    static valIngatlan(i) { return { id: i.id, nev: i.cim || Types.label(i.tipus), al: [`IP-${i.id}`, i.ar ? Utils.price(i) : "", i.sajat === false ? Crm.t("crmNotOurs") : ""].filter(Boolean).join(", "), kep: Crm.ingKep(i, "wkKep kicsi") }; }

    // ---------- Gomb-választó (rádiógombok): fajta, kimenet, mikor ----------
    static gombok(nev, lista, kivalasztott, osztaly = "") {
        return `<div class="wkGombSor ${osztaly}" role="radiogroup">${lista.map(([k, szoveg, ikon], n) => `
            <label class="wkGomb"><input type="radio" name="${nev}" value="${Crm.esc(k)}" ${k === kivalasztott ? "checked" : ""}><span>${ikon ? `<i class="${ikon}" aria-hidden="true"></i> ` : ""}${szoveg}</span></label>`).join("")}</div>`;
    }

    // ===================== MI TÖRTÉNT? (gyors rögzítés) =====================
    // Egy ablakban: mi volt, pár szó, mi lett kész vele, és mikor keresed újra.

    static MIKOR = [["", "wkF_none"], ["1", "wkF_1"], ["3", "wkF_3"], ["7", "wkF_7"], ["30", "wkF_30"], ["d", "wkF_date"]];

    static rogzitoHtml(u, { tipus = "hivas", feladatok = [] } = {}) {
        const holnap = new Date(Date.now() + 86400000);
        return `
            ${Crm.gombok("wrTip", Crm.TEV.map(x => [x.k, Crm.t("crmTev_" + x.k), x.ikon]), tipus, "tip")}
            <div data-kimenet ${tipus === "hivas" ? "" : "hidden"}>${Crm.gombok("wrKim", Crm.KIMENET.map(k => [k, Crm.t("wkK_" + k)]), "", "kis")}</div>
            <textarea class="form-control" data-szoveg rows="2" maxlength="3900" placeholder="${Crm.esc(Crm.t("wkLogPh"))}" aria-label="${Crm.esc(Crm.t("wkLogPh"))}"></textarea>
            ${feladatok.length ? `<fieldset class="wkKeszek"><legend>${Crm.t("wkLogDone")}</legend>${feladatok.map(f => `<label class="form-check"><input class="form-check-input" type="checkbox" value="${f.id}" data-keszf ${f.hatarido && Crm.napKul(Crm.helyi(f.hatarido)) <= 0 ? "checked" : ""}><span class="form-check-label">${Crm.esc(f.cim)}</span></label>`).join("")}</fieldset>` : ""}
            <div class="wkUjra"><span class="wkMezoCim">${Crm.t("wkLogNext")}</span>
                ${Crm.gombok("wrMik", Crm.MIKOR.map(([k, c]) => [k, Crm.t(c)]), "", "kis")}
                <input type="datetime-local" class="form-control" data-datum value="${Crm.ymd(holnap)}T10:00" aria-label="${Crm.esc(Crm.t("crmDue"))}" hidden></div>
            ${Crm.hibaSor()}`;
    }

    // Összeszedi és elküldi; siker esetén true
    static rogzitoKuld(root, u) {
        const ertek = n => (root.querySelector(`input[name="${n}"]:checked`) || {}).value || "";
        const tipus = ertek("wrTip"), mik = ertek("wrMik");
        const kimenet = tipus === "hivas" ? ertek("wrKim") : "";
        const szoveg = root.querySelector("[data-szoveg]").value.trim();
        const kesz = [...root.querySelectorAll("[data-keszf]:checked")].map(x => Number(x.value));
        let kovetkezo = null;
        if (mik) {
            const d = new Date(Date.now() + (Number(mik) || 0) * 86400000);
            const ido = mik === "d" ? root.querySelector("[data-datum]").value : `${Crm.ymd(d)}T10:00`;
            if (ido) kovetkezo = { ido, cim: Crm.t(kimenet === "nem_vette_fel" ? "wkCallAgain" : "crmFollowUpTitle", { nev: u.nev }) };
        }
        const hiba = root.querySelector("#wkHiba");
        hiba.hidden = true;
        if (!szoveg && !kimenet && !kesz.length && !kovetkezo) {
            hiba.textContent = Crm.t("wkLogEmpty"); hiba.hidden = false;
            root.querySelector("[data-szoveg]").focus();
            return Promise.resolve(false);
        }
        return Crm.api(`/ugyfelek/${u.id}/rogzit`, { method: "POST", body: { tipus, kimenet, szoveg, kesz, kovetkezo } })
            .then(() => { Crm.jelez(kovetkezo ? Crm.t("wkLoggedNext", { mikor: Crm.mikor(kovetkezo.ido) }) : Crm.t("crmLogged")); return true; })
            .catch(e => { hiba.textContent = Crm.hiba(e); hiba.hidden = false; return false; });
    }
    static rogzitoKot(root) {
        root.querySelectorAll('input[name="wrTip"]').forEach(r => r.onchange = () => { root.querySelector("[data-kimenet]").hidden = r.value !== "hivas"; });
        root.querySelectorAll('input[name="wrKim"]').forEach(r => r.onchange = () => {
            // nem vette fel: magától holnapra kínálja
            const m = root.querySelector('input[name="wrMik"][value="1"]');
            if (r.value === "nem_vette_fel" && !(root.querySelector('input[name="wrMik"]:checked') || {}).value) m.checked = true;
        });
        root.querySelectorAll('input[name="wrMik"]').forEach(r => r.onchange = () => { root.querySelector("[data-datum]").hidden = r.value !== "d"; });
    }

    static rogzito(id, ujra, { tipus, szam } = {}) {
        const mutat = u => {
            const feladatok = (u.feladatok || []).filter(f => !f.kesz);
            const a = Crm.ablak("wkRogzito", {
                cim: Crm.esc(u.nev),
                test: `${szam ? `<a class="wkSzam" href="tel:${Crm.esc(Crm.tel(szam))}"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${Crm.esc(szam)}</a>` : ""}${Crm.rogzitoHtml(u, { tipus: tipus || "hivas", feladatok })}`,
                lab: `<button type="button" class="btn btn-link me-auto" data-idopont><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i> ${Crm.t("wkLogBook")}</button>${Crm.mentGomb()}`,
                form: () => kuld().then(ok => { if (ok) { a.modal.hide(); if (ujra) ujra(); } })
            });
            Crm.rogzitoKot(a.tartalom);
            const kuld = () => { a.$("#wkMent").disabled = true; return Crm.rogzitoKuld(a.tartalom, u).then(ok => { if (!ok && a.$("#wkMent")) a.$("#wkMent").disabled = false; return ok; }); };
            // Ha közben időpontot egyeztettetek: amit beírtál, elmentődik, és jön az időpont
            a.$("[data-idopont]").onclick = () => {
                const van = a.$("[data-szoveg]").value.trim() || a.$('input[name="wrKim"]:checked');
                const tovabb = () => { a.modal.hide(); Crm.megtSzerk({ ugyfel_id: u.id, ugyfel_nev: u.nev, felelos_id: u.felelos_id || Crm.en, tipus: Crm.csakElado(u) ? "talalkozo" : "megtekintes" }, ujra); };
                if (van) kuld().then(ok => { if (ok) tovabb(); }); else tovabb();
            };
        };
        Crm.api(`/ugyfelek/${id}`).then(u => { Crm.jegyez([u]); mutat(u); }).catch(Crm.baj);
    }

    // ===================== ÜGYFÉL FELVÉTELE / SZERKESZTÉSE =====================
    // Elöl a lényeg (név, telefon, vevő vagy eladó, mit keres / melyik ingatlan), a többi egy lenyíló részben.

    static ugyfelSzerk(u, utana) {
        const uj = !u || !u.id;
        u = { szerepek: [], cimkek: [], felelos_id: Crm.en, ...(u || {}) };
        const i = u.igeny || {};
        const esc = Crm.esc;
        const mezo = (id, cimke, belul, osztaly = "") => `<div class="wkMezo ${osztaly}"><label for="${id}">${cimke}</label>${belul}</div>`;
        const a = Crm.ablak("crmSzerk", {
            cim: !uj ? esc(u.nev) : Crm.t(u.szerepek.length !== 1 ? "crmNewContact" : Crm.eladoE(u) ? "wkNewSeller" : "wkNewBuyer"), meret: "modal-lg", fokusz: uj ? "#csNev" : null,
            test: `
                <div class="wkUrlap">
                    <div class="wkMezo teli"><span class="wkMezoCim">${Crm.t("wkWhoIs")}</span>
                        <div class="wkGombSor">${Crm.SZEREPEK.map(s => `<label class="wkGomb"><input type="checkbox" value="${s}" data-szerep ${u.szerepek.includes(s) ? "checked" : ""}><span>${Crm.t("wkW_" + s)}</span></label>`).join("")}</div></div>
                    ${mezo("csNev", Crm.t("crmName") + " *", `<input class="form-control" id="csNev" name="nev" required maxlength="160" autocomplete="off" value="${esc(u.nev)}">`, "teli")}
                    ${mezo("csTel", Crm.t("crmPhone"), `<input class="form-control" id="csTel" type="tel" inputmode="tel" maxlength="40" autocomplete="off" value="${esc(u.telefon)}">`)}
                    ${mezo("csEmail", Crm.t("crmEmail"), `<input class="form-control" id="csEmail" type="email" inputmode="email" maxlength="160" autocomplete="off" spellcheck="false" value="${esc(u.email)}">`)}
                </div>
                <p class="wkFigyel" id="csDup" role="status" hidden></p>

                <section class="wkUrlapResz" data-resz="vevo" hidden>
                    <h3>${Crm.t("crmWish")}</h3>
                    <div class="wkUrlap harom">
                        ${mezo("csTipus", Crm.t("crmType"), `<select class="form-select" id="csTipus"><option value="">${Crm.t("wkAnyDistrict")}</option>${Types.LIST.map(x => `<option value="${x.key}" ${i.tipus === x.key ? "selected" : ""}>${Types.label(x.key)}</option>`).join("")}</select>`)}
                        ${mezo("csVaros", Crm.t("crmCity"), `<select class="form-select" id="csVaros"></select>`)}
                        ${mezo("csKerulet", Crm.t("crmDistrict"), `<select class="form-select" id="csKerulet"></select>`)}
                        ${mezo("csSzoba", Crm.t("crmRoomsMin"), `<input class="form-control" id="csSzoba" type="number" inputmode="numeric" min="0" max="20" value="${esc(i.szoba_min)}">`)}
                        ${mezo("csArMin", Crm.t("crmPriceMin") + " (€)", `<input class="form-control" id="csArMin" type="number" inputmode="numeric" min="0" step="any" value="${esc(i.ar_min)}">`)}
                        ${mezo("csArMax", Crm.t("crmPriceMax") + " (€)", `<input class="form-control" id="csArMax" type="number" inputmode="numeric" min="0" step="any" value="${esc(i.ar_max)}">`)}
                        ${mezo("csNm", Crm.t("crmAreaMin") + " (m²)", `<input class="form-control" id="csNm" type="number" inputmode="numeric" min="0" step="any" value="${esc(i.nm_min)}">`)}
                        ${mezo("csIgMegj", Crm.t("wkWishNote"), `<input class="form-control" id="csIgMegj" maxlength="500" value="${esc(i.megjegyzes)}" placeholder="${esc(Crm.t("wkWishNotePh"))}">`, "ketto")}
                    </div>
                    <p class="wkApro">${Crm.t("wkWishHelp")}</p>
                </section>

                ${uj ? `
                <section class="wkUrlapResz" data-resz="elado" hidden>
                    <h3>${Crm.t("lapProp")}</h3>
                    <div id="csIng"></div>
                    <p class="wkApro">${Crm.t("wkSellerPropHelp")}</p>
                </section>
                <section class="wkUrlapResz">
                    <h3>${Crm.t("wkFirstStep")}</h3>
                    ${Crm.gombok("csElso", [["0", Crm.t("wkFs_0")], ["1", Crm.t("wkFs_1")], ["3", Crm.t("wkFs_3")], ["7", Crm.t("wkFs_7")], ["", Crm.t("wkFs_none")]], "1", "kis")}
                </section>` : ""}

                <details class="wkTovabb" ${!uj && (u.cim || u.jegyzet || u.telefon2) ? "open" : ""}>
                    <summary>${Crm.t("wkMoreFields")}</summary>
                    <div class="wkUrlap">
                        ${mezo("csForras", Crm.t("crmSource"), `<select class="form-select" id="csForras"><option value="">–</option>${Crm.FORRASOK.map(s => `<option value="${s}" ${u.forras === s ? "selected" : ""}>${Crm.t("crmSrc_" + s)}</option>`).join("")}</select>`)}
                        ${Crm.vezeto ? mezo("csFelelos", Crm.t("crmOwner"), `<select class="form-select" id="csFelelos">${Crm.tagOpciok(u.felelos_id)}</select>`) : ""}
                        ${mezo("csTel2", Crm.t("crmPhone2"), `<input class="form-control" id="csTel2" type="tel" maxlength="40" autocomplete="off" value="${esc(u.telefon2)}">`)}
                        ${mezo("csMod", Crm.t("crmPrefContact"), `<select class="form-select" id="csMod"><option value="">–</option>${["telefon", "whatsapp", "sms", "email", "barmely"].map(m => `<option value="${m}" ${u.kapcsolat_mod === m ? "selected" : ""}>${Crm.t("crmMod_" + m)}</option>`).join("")}</select>`)}
                        ${mezo("csCim", Crm.t("crmAddress"), `<input class="form-control" id="csCim" maxlength="200" autocomplete="off" value="${esc(u.cim)}">`, "teli")}
                        ${mezo("csCimkek", Crm.t("crmTags"), `<input class="form-control" id="csCimkek" maxlength="300" autocomplete="off" value="${esc((u.cimkek || []).join(", "))}" placeholder="${esc(Crm.t("crmTagsPh"))}">`, "teli")}
                        ${mezo("csJegyzet", Crm.t("crmNotes"), `<textarea class="form-control" id="csJegyzet" rows="3" maxlength="4000">${esc(u.jegyzet)}</textarea>`, "teli")}
                    </div>
                    <label class="form-check mt-2"><input class="form-check-input" type="checkbox" id="csHozza" ${u.hozzajarulas ? "checked" : ""}><span class="form-check-label">${Crm.t("crmConsent")}${u.hozzajarulas ? ` (${Crm.nap(u.hozzajarulas)})` : ""}</span></label>
                </details>
                ${Crm.hibaSor()}`,
            lab: `${!uj && Crm.vezeto ? `<button type="button" class="btn btn-link text-danger me-auto" id="csTorol">${Crm.t("crmDelete")}</button>` : ""}${Crm.mentGomb(uj ? Crm.t("wkAddClient") : "")}`,
            form: () => kuld()
        });
        const { $, $$ } = a;
        const szerepek = () => $$("[data-szerep]:checked").map(x => x.value);

        // csak az látszik, ami a szerepéhez kell
        const reszek = () => {
            const s = szerepek();
            const vevo = s.includes("vevo") || s.includes("berlo"), elado = s.includes("elado") || s.includes("berbeado");
            $('[data-resz="vevo"]').hidden = !vevo;
            if (uj) $('[data-resz="elado"]').hidden = !elado;
        };
        $$("[data-szerep]").forEach(x => x.onchange = reszek);

        // város (kereshető) és a kerületei
        const varos = $("#csVaros"), ker = $("#csKerulet");
        const alapVaros = i.varos || (typeof AgencyPage !== "undefined" && AgencyPage.iroda && Crm.ter ? AgencyPage.iroda.varos : "") || "";
        const kulcs = v => Utils.ekezetNelkul(v);
        const V = (CityManager.varosok || []).map(c => c.nev);
        const talalt = V.find(n => kulcs(n) === kulcs(alapVaros)) || "";
        varos.innerHTML = `<option value="">–</option>${V.map(n => `<option value="${esc(n)}" ${n === talalt ? "selected" : ""}>${esc(CityManager.displayName(n))}</option>`).join("")}${i.varos && !talalt ? `<option selected>${esc(i.varos)}</option>` : ""}`;
        const keruletek = kiv => {
            const K = (CityManager.keruletek || []).filter(k => k.varos === varos.value);
            ker.innerHTML = `<option value="">${Crm.t("wkAnyDistrict")}</option>${K.map(k => `<option value="${esc(k.nev)}" ${kiv && kulcs(k.nev) === kulcs(kiv) ? "selected" : ""}>${esc(CityManager.keruletLabel(k.nev, k.varos))}</option>`).join("")}${kiv && !K.some(k => kulcs(k.nev) === kulcs(kiv)) ? `<option selected>${esc(kiv)}</option>` : ""}`;
        };
        varos.onchange = () => keruletek("");
        keruletek(i.kerulet);
        const ing = uj ? Crm.valaszto($("#csIng"), { hely: Crm.t("wkPickListing"), keres: Crm.keresIngatlan, ertek: u.ingatlan ? Crm.valIngatlan(u.ingatlan) : null }) : null;
        reszek();

        // Van-e már ilyen telefonszám / e-mail: mentés előtt szól
        let mindenkepp = false;
        const kuld = () => {
            const hibaEl = $("#wkHiba");
            hibaEl.hidden = true;
            const s = szerepek();
            const vevo = s.includes("vevo") || s.includes("berlo");
            const nev = $("#csNev").value.trim();
            if (!nev) { $("#csNev").classList.add("is-invalid"); $("#csNev").focus(); return; }
            const adat = {
                nev, telefon: $("#csTel").value, email: $("#csEmail").value, szerepek: s, forras: $("#csForras").value,
                cimkek: $("#csCimkek").value.split(",").map(x => x.trim()).filter(Boolean), jegyzet: $("#csJegyzet").value,
                telefon2: $("#csTel2").value, cim: $("#csCim").value, kapcsolat_mod: $("#csMod").value, hozzajarulas: $("#csHozza").checked,
                // vesz vagy bérel: a szerepéből adódik; ha mindkettő jó neki, bármelyik illik hozzá
                igeny: vevo ? { ugylet: s.includes("vevo") && s.includes("berlo") ? null : s.includes("berlo") ? "kiado" : "elado", tipus: $("#csTipus").value, varos: varos.value, kerulet: ker.value, ar_min: $("#csArMin").value, ar_max: $("#csArMax").value,
                    szoba_min: $("#csSzoba").value, nm_min: $("#csNm").value, megjegyzes: $("#csIgMegj").value } : (u.igeny || null),
                mindenkepp
            };
            if ($("#csFelelos")) adat.felelos_id = $("#csFelelos").value;
            if (uj) {
                adat.allapot = "uj";
                if (u.user_id) adat.user_id = u.user_id;
                const elso = ($$('input[name="csElso"]').find(x => x.checked) || {}).value;
                if (elso) {
                    const d = new Date(Date.now() + Number(elso) * 86400000);
                    if (elso === "0") d.setHours(Math.min(21, d.getHours() + 1), 0, 0, 0); else d.setHours(10, 0, 0, 0);
                    adat.feladat = { cim: Crm.t("wkCallClient", { nev }), hatarido: `${Crm.ymd(d)}T${Crm.hhmm(d)}` };
                }
                if (ing && ing.ertek && !$('[data-resz="elado"]').hidden) Object.assign(adat, { ingatlan_id: ing.ertek.id, ingatlan_szerep: "tulajdonos" });
                if (u.erdeklodik) Object.assign(adat, { ingatlan_id: u.erdeklodik, ingatlan_szerep: "erdeklodik" });
            }
            $("#wkMent").disabled = true;
            Crm.api(uj ? "/ugyfelek" : `/ugyfelek/${u.id}`, { method: uj ? "POST" : "PUT", body: adat }).then(v => {
                Crm.jegyez([v]);
                a.modal.hide();
                Crm.jelez(Crm.t("crmSaved"));
                if (utana) utana(v); else Crm.frissit();
            }).catch(err => {
                $("#wkMent").disabled = false;
                if (err.message === "duplicate" && err.adat && err.adat.masik) {
                    const d = $("#csDup");
                    d.innerHTML = `<i class="fa-solid fa-user-check" aria-hidden="true"></i> <span>${Crm.t("crmDupFound", { nev: esc(err.adat.masik.nev) })}</span> <button type="button" class="btn btn-sm btn-outline-primary" data-nyit>${Crm.t("crmDupOpen")}</button> <button type="button" class="btn btn-sm btn-link" data-meg>${Crm.t("crmDupCreate")}</button>`;
                    d.hidden = false;
                    d.scrollIntoView({ block: "center" });
                    d.querySelector("[data-nyit]").onclick = () => { a.modal.hide(); Crm.ugyfelNyit(err.adat.masik.id); };
                    d.querySelector("[data-meg]").onclick = () => { mindenkepp = true; d.hidden = true; kuld(); };
                    return;
                }
                hibaEl.textContent = Crm.hiba(err);
                hibaEl.hidden = false;
            });
        };
        const tor = $("#csTorol");
        if (tor) tor.onclick = () => {
            a.modal.hide();
            Crm.kerdez(Crm.t("crmDeleteConfirm", { nev: u.nev }), { ok: Crm.t("crmDelete"), veszely: true }).then(ok => { if (ok) Crm.ugyfelTorol(u); });
        };
    }

    static ugyfelTorol(u) {
        return Crm.api(`/ugyfelek/${u.id}`, { method: "DELETE" }).then(() => {
            Crm.jelez(Crm.t("crmDeleted"));
            const m = document.getElementById("crmUgyfel");
            if (m && m.classList.contains("show")) bootstrap.Modal.getOrCreateInstance(m).hide();
            if (Crm.lapHash) location.hash = `#iroda/${Crm.ter}:${Crm.csakElado(u) ? "eladok" : "vevok"}`; else Crm.frissit();
        }).catch(Crm.baj);
    }

    // ===================== FELADAT =====================

    static feladatSzerk(f, utana) {
        const uj = !f || !f.id;
        f = f || { felelos_id: Crm.en };
        const esc = Crm.esc;
        const h = Crm.helyi(f.hatarido);
        const kesz = () => { if (utana) utana(); else Crm.frissit(); };
        const a = Crm.ablak("crmFeladat", {
            cim: Crm.t(uj ? "crmNewTask" : "crmEditTask"), fokusz: "#cfCim",
            test: `
                <div class="wkUrlap egy">
                    <div class="wkMezo"><label for="cfCim">${Crm.t("crmTaskTitle")} *</label>
                        <input class="form-control" id="cfCim" maxlength="200" required autocomplete="off" value="${esc(f.cim)}" placeholder="${esc(Crm.t("crmTaskPh"))}">
                        <div class="wkGombSor kis mt-2">${["crmQ_call", "crmQ_viewing", "crmQ_send", "crmQ_docs"].map(k => `<button type="button" class="wkChip" data-gyors="${esc(Crm.t(k))}">${Crm.t(k)}</button>`).join("")}</div></div>
                    <div class="wkMezo"><span class="wkMezoCim">${Crm.t("wkWhen")}</span>
                        <div class="wkGombSor kis mb-2">${[["0", "crmToday"], ["1", "crmTomorrow"], ["3", "wkF_3"], ["7", "crmInAWeek"]].map(([n, k]) => `<button type="button" class="wkChip" data-nap="${n}">${Crm.t(k)}</button>`).join("")}</div>
                        <input type="datetime-local" class="form-control" id="cfIdo" value="${h ? `${Crm.ymd(h)}T${Crm.hhmm(h)}` : ""}" aria-label="${esc(Crm.t("crmDue"))}"></div>
                    <div class="wkMezo"><span class="wkMezoCim">${Crm.t("crmForContact")}</span><div id="cfUgyfel"></div></div>
                    ${Crm.tobben ? `<div class="wkMezo"><label for="cfFelelos">${Crm.t("crmOwner")}</label><select class="form-select" id="cfFelelos">${Crm.tagOpciok(f.felelos_id || Crm.en, false)}</select></div>` : ""}
                    <label class="form-check"><input class="form-check-input" type="checkbox" id="cfFontos" ${f.fontos ? "checked" : ""}><span class="form-check-label">${Crm.t("crmImportant")}</span></label>
                </div>${Crm.hibaSor()}`,
            lab: `${!uj ? `<button type="button" class="btn btn-link text-danger me-auto" id="cfTorol">${Crm.t("crmDelete")}</button>` : ""}${Crm.mentGomb()}`,
            form: () => {
                const cim = a.$("#cfCim").value.trim();
                if (!cim) { a.$("#cfCim").classList.add("is-invalid"); a.$("#cfCim").focus(); return; }
                a.$("#wkMent").disabled = true;
                Crm.api(uj ? "/feladatok" : `/feladatok/${f.id}`, { method: uj ? "POST" : "PUT", body: { cim, hatarido: a.$("#cfIdo").value || null, fontos: a.$("#cfFontos").checked,
                    felelos_id: a.$("#cfFelelos") ? a.$("#cfFelelos").value : (f.felelos_id || Crm.en), ugyfel_id: ugyfel.ertek ? ugyfel.ertek.id : null } })
                    .then(() => { a.modal.hide(); Crm.jelez(Crm.t("crmSaved")); kesz(); })
                    .catch(err => { a.$("#wkMent").disabled = false; a.$("#wkHiba").textContent = Crm.hiba(err); a.$("#wkHiba").hidden = false; });
            }
        });
        const ugyfel = Crm.valaszto(a.$("#cfUgyfel"), { hely: Crm.t("wkPickClientOpt"), cimke: Crm.t("crmForContact"), keres: Crm.keresUgyfel, ertek: f.ugyfel_id ? { id: f.ugyfel_id, nev: f.ugyfel_nev || "#" + f.ugyfel_id } : null });
        a.$$("[data-gyors]").forEach(b => b.onclick = () => { a.$("#cfCim").value = b.dataset.gyors + (ugyfel.ertek ? `: ${ugyfel.ertek.nev}` : ""); a.$("#cfCim").classList.remove("is-invalid"); });
        a.$$("[data-nap]").forEach(b => b.onclick = () => {
            const n = Number(b.dataset.nap), d = new Date(Date.now() + n * 86400000);
            d.setHours(n === 0 ? Math.min(23, new Date().getHours() + 1) : 10, 0, 0, 0);
            a.$("#cfIdo").value = `${Crm.ymd(d)}T${Crm.hhmm(d)}`;
        });
        const tor = a.$("#cfTorol");
        if (tor) tor.onclick = () => { a.modal.hide(); Crm.kerdez(Crm.t("crmDeleteTask"), { ok: Crm.t("crmDelete"), veszely: true }).then(ok => { if (ok) Crm.api(`/feladatok/${f.id}`, { method: "DELETE" }).then(kesz).catch(Crm.baj); }); };
    }

    // ===================== IDŐPONT =====================
    // Fajta → kivel → melyik ingatlan → nap és óra egy-egy koppintással; ami foglalt, látszik.

    static megtSzerk(m, utana) {
        m = m || {};
        const uj = !m.id;
        const esc = Crm.esc;
        const k = Crm.helyi(m.kezdet);
        let nap = k ? Crm.ymd(k) : Crm.ymd(new Date(Date.now() + 86400000));
        let ora = k && (k.getHours() || k.getMinutes()) ? Crm.hhmm(k) : "";
        const kesz = () => { if (utana) utana(); else Crm.frissit(); };
        const a = Crm.ablak("crmMegt", {
            cim: Crm.t(uj ? "evNew" : "evEdit"),
            test: `
                <div class="wkUrlap egy">
                    ${Crm.gombok("cmTipus", Crm.MEGT_TIPUSOK.map(x => [x.k, Crm.t("evT_" + x.k), x.ikon]), m.tipus || "megtekintes", "tip")}
                    <div class="wkMezo"><span class="wkMezoCim">${Crm.t("wkWithWhom")} *</span><div id="cmUgyfel"></div></div>
                    <div class="wkMezo"><span class="wkMezoCim">${Crm.t("crmProperty")}</span><div id="cmIng"></div></div>
                    <div class="wkMezo"><span class="wkMezoCim">${Crm.t("wkWhen")} *</span><div class="wkNapok" id="cmNapok"></div><div class="wkOrak" id="cmOrak"></div></div>
                    <div class="wkUrlap">
                        <div class="wkMezo"><label for="cmHossz">${Crm.t("crmDuration")}</label><select class="form-select" id="cmHossz">${[15, 30, 45, 60, 90, 120].map(n => `<option value="${n}" ${(m.hossz_perc || 30) === n ? "selected" : ""}>${n} ${Crm.t("crmMinutes")}</option>`).join("")}</select></div>
                        ${Crm.tobben ? `<div class="wkMezo"><label for="cmFelelos">${Crm.t("crmWhoGoes")}</label><select class="form-select" id="cmFelelos">${Crm.tagOpciok(m.felelos_id || Crm.en, false)}</select></div>` : ""}
                        <div class="wkMezo teli" data-hely><label for="cmHely" id="cmHelyL">${Crm.t("crmPlace")}</label><input class="form-control" id="cmHely" maxlength="200" autocomplete="off" value="${esc(m.hely)}" placeholder="${esc(Crm.t("crmPlacePh"))}"></div>
                        <div class="wkMezo teli"><label for="cmMegj">${Crm.t("crmNotes")}</label><textarea class="form-control" id="cmMegj" rows="2" maxlength="1000">${esc(m.megjegyzes)}</textarea></div>
                    </div>
                </div>
                <p class="wkFigyel" id="cmUtk" role="alert" hidden></p>${Crm.hibaSor()}`,
            lab: `${!uj ? `<button type="button" class="btn btn-link text-danger me-auto" id="cmTorol">${Crm.t("crmDelete")}</button>` : ""}${Crm.mentGomb()}`,
            form: () => kuld()
        });
        const { $, $$ } = a;
        const tipus = () => ($$('input[name="cmTipus"]').find(x => x.checked) || { value: "megtekintes" }).value;
        const felelos = () => $("#cmFelelos") ? $("#cmFelelos").value : (m.felelos_id || Crm.en);

        const ugyfel = Crm.valaszto($("#cmUgyfel"), { hely: Crm.t("wkPickClient"), cimke: Crm.t("wkWithWhom"), keres: Crm.keresUgyfel,
            ertek: m.ugyfel_id ? { id: m.ugyfel_id, nev: m.ugyfel_nev || "#" + m.ugyfel_id, al: m.ugyfel_telefon } : null,
            uj: { szoveg: q => q ? Crm.t("wkAddNamed", { nev: q }) : Crm.t("crmNewContact"), fn: q => {
                const allapot = mostani();
                a.modal.hide();
                Crm.ugyfelSzerk({ szerepek: tipus() === "megtekintes" ? ["vevo"] : ["elado"], ...(/^[\d\s+()/-]{6,}$/.test(q) ? { telefon: q } : { nev: q }) }, v => Crm.megtSzerk({ ...allapot, ugyfel_id: v.id, ugyfel_nev: v.nev, ugyfel_telefon: v.telefon }, utana));
            } } });
        const ingatlan = Crm.valaszto($("#cmIng"), { hely: Crm.t("crmPickProperty"), cimke: Crm.t("crmProperty"), keres: Crm.keresIngatlan, ertek: m.ingatlan_id ? { id: m.ingatlan_id, nev: m.ingatlan_cim || "IP-" + m.ingatlan_id, al: "IP-" + m.ingatlan_id } : null });
        const mostani = () => ({ ...m, tipus: tipus(), kezdet: nap ? `${nap}T${ora || "00:00"}` : null, hossz_perc: Number($("#cmHossz").value), felelos_id: Number(felelos()) || null, hely: $("#cmHely").value, megjegyzes: $("#cmMegj").value,
            ingatlan_id: ingatlan.ertek ? ingatlan.ertek.id : null, ingatlan_cim: ingatlan.ertek ? ingatlan.ertek.nev : "" });

        // a „Hely” az időpont fajtájához igazodik (online: link, hívás: nem kell)
        const tipusValt = () => {
            const t = tipus();
            $("#cmHelyL").textContent = Crm.t(t === "online" ? "evLink" : "crmPlace");
            $("#cmHely").placeholder = t === "online" ? "https://meet.google.com/…" : Crm.t(t === "megtekintes" ? "crmPlacePh" : "wkPlacePh");
            $("[data-hely]").hidden = t === "hivas";
        };
        $$('input[name="cmTipus"]').forEach(r => r.onchange = tipusValt);
        tipusValt();

        // Napok: a következő nyolc nap + dátumválasztó; órák: 8–20 félóránként, a foglalt jelölve
        let foglalt = [];
        const orak = () => {
            const ma = nap === Crm.ymd(new Date()), mostPerc = new Date().getHours() * 60 + new Date().getMinutes();
            const hossz = Number($("#cmHossz").value) || 30;
            const idok = [];
            for (let p = 8 * 60; p <= 20 * 60; p += 30) idok.push(p);
            const f = p => foglalt.find(x => x.a < p + hossz && x.b > p);
            const sz = p => `${String(Math.floor(p / 60)).padStart(2, "0")}:${String(p % 60).padStart(2, "0")}`;
            $("#cmOrak").innerHTML = idok.map(p => { const x = f(p); return `<button type="button" class="wkOra ${sz(p) === ora ? "active" : ""} ${x ? "foglalt" : ""}" data-ora="${sz(p)}" ${ma && p < mostPerc ? "disabled" : ""} ${x ? `title="${esc(Crm.t("wkBusy", { mi: x.mi }))}"` : ""} aria-pressed="${sz(p) === ora}">${sz(p)}</button>`; }).join("")
                + `<label class="wkOraMas ${ora && !idok.some(p => sz(p) === ora) ? "active" : ""}"><span class="visually-hidden">${Crm.t("wkOtherTime")}</span><input type="time" value="${esc(ora)}" step="300"></label>`;
            $$("[data-ora]").forEach(b => b.onclick = () => { ora = b.dataset.ora; $("#cmUtk").hidden = true; orak(); });
            $(".wkOraMas input").onchange = e => { ora = e.target.value; orak(); };
        };
        const foglaltak = () => {
            const kinek = felelos();
            Crm.api("/megtekintesek?" + new URLSearchParams({ tol: nap, ig: nap, ...(Crm.vezeto && kinek ? { felelos: kinek } : {}) })).then(L => {
                foglalt = L.filter(x => x.statusz === "tervezett" && x.id !== m.id).map(x => { const d = Crm.helyi(x.kezdet), p = d.getHours() * 60 + d.getMinutes(); return { a: p, b: p + (x.hossz_perc || 30), mi: [x.ugyfel_nev, x.ingatlan_cim].filter(Boolean).join(", ") }; });
                orak();
            }).catch(() => { });
        };
        const napok = () => {
            const L = [...Array(8)].map((_, n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; });
            const benne = L.some(d => Crm.ymd(d) === nap);
            $("#cmNapok").innerHTML = L.map(d => `<button type="button" class="wkNap ${Crm.ymd(d) === nap ? "active" : ""}" data-nap="${Crm.ymd(d)}" aria-pressed="${Crm.ymd(d) === nap}"><small>${esc(Crm.napKul(d) < 2 ? Crm.napNev(d) : d.toLocaleDateString(Utils.locale(), { weekday: "short" }))}</small><b>${d.getDate()}</b></button>`).join("")
                + `<label class="wkNap mas ${benne ? "" : "active"}"><small>${benne ? Crm.t("wkOtherDay") : esc(Crm.helyi(nap + "T12:00").toLocaleDateString(Utils.locale(), { month: "short" }))}</small><b>${benne ? `<i class="fa-regular fa-calendar" aria-hidden="true"></i>` : Crm.helyi(nap + "T12:00").getDate()}</b><input type="date" value="${nap}" aria-label="${esc(Crm.t("wkOtherDay"))}"></label>`;
            $$("[data-nap]").forEach(b => b.onclick = () => { nap = b.dataset.nap; napok(); foglaltak(); });
            const mas = $(".wkNap.mas input");
            mas.onchange = () => { if (mas.value) { nap = mas.value; napok(); foglaltak(); } };
            mas.onclick = () => { try { mas.showPicker(); } catch (e) { /* régi böngésző: a mező maga */ } };
        };
        napok(); orak(); foglaltak();
        $("#cmHossz").onchange = orak;
        if ($("#cmFelelos")) $("#cmFelelos").onchange = foglaltak;

        let mindenkepp = false;
        const kuld = () => {
            const hiba = $("#wkHiba");
            hiba.hidden = true;
            const gond = (kulcs, el) => { hiba.textContent = Crm.t(kulcs); hiba.hidden = false; if (el) el.scrollIntoView({ block: "center" }); };
            if (!ugyfel.ertek) { ugyfel.hibas(); return gond("crmErr_contact_required"); }
            if (!ora) return gond("wkPickTime", $("#cmOrak"));
            $("#wkMent").disabled = true;
            Crm.api(uj ? "/megtekintesek" : `/megtekintesek/${m.id}`, { method: uj ? "POST" : "PUT", body: { tipus: tipus(), ugyfel_id: ugyfel.ertek.id, ingatlan_id: ingatlan.ertek ? ingatlan.ertek.id : null, kezdet: `${nap}T${ora}`,
                hossz_perc: $("#cmHossz").value, felelos_id: felelos(), hely: $("#cmHely").value, megjegyzes: $("#cmMegj").value, mindenkepp } })
                .then(() => { a.modal.hide(); Crm.jelez(Crm.t("wkBooked", { mikor: Crm.mikor(`${nap}T${ora}`) })); kesz(); })
                .catch(err => {
                    $("#wkMent").disabled = false;
                    if (err.message === "overlap" && err.adat && err.adat.utkozes) {
                        const u = $("#cmUtk");
                        u.innerHTML = `<span>${Crm.t("crmOverlap", { ido: esc(err.adat.utkozes.ido), cim: esc(err.adat.utkozes.cim || "") })}</span> <button type="button" class="btn btn-sm btn-outline-secondary">${Crm.t("crmSaveAnyway")}</button>`;
                        u.hidden = false;
                        u.scrollIntoView({ block: "center" });
                        u.querySelector("button").onclick = () => { mindenkepp = true; kuld(); };
                        return;
                    }
                    hiba.textContent = Crm.hiba(err); hiba.hidden = false;
                });
        };
        const tor = $("#cmTorol");
        if (tor) tor.onclick = () => { a.modal.hide(); Crm.kerdez(Crm.t("crmDeleteViewing"), { ok: Crm.t("crmDelete"), veszely: true }).then(ok => { if (ok) Crm.api(`/megtekintesek/${m.id}`, { method: "DELETE" }).then(kesz).catch(Crm.baj); }); };
    }

    // Egy időpont: részletek, és utána hogy sikerült
    static megtNyit(id, utana) {
        const kesz = () => { if (utana) utana(); else Crm.frissit(); };
        Crm.api(`/megtekintesek?id=${encodeURIComponent(id)}`).then(L => {
            const m = L.find(x => String(x.id) === String(id));
            if (!m) throw new Error("not_found");
            Crm.jegyez([{ id: m.ugyfel_id, nev: m.ugyfel_nev, telefon: m.ugyfel_telefon, szerepek: m.ugyfel_szerepek }]);
            const esc = Crm.esc, megt = m.tipus === "megtekintes", lezart = m.statusz !== "tervezett";
            const eredmenyek = megt
                ? [["megtortent|nagyon", "wkR_nagyon", "fa-regular fa-face-smile"], ["megtortent|talan", "wkR_talan", "fa-regular fa-face-meh"], ["megtortent|nem", "wkR_nem", "fa-regular fa-face-frown"], ["elmaradt|", "crmVSt_elmaradt", "fa-solid fa-user-xmark"], ["lemondva|", "crmVSt_lemondva", "fa-solid fa-ban"]]
                : [["megtortent|", "wkR_megvolt", "fa-solid fa-check"], ["elmaradt|", "crmVSt_elmaradt", "fa-solid fa-user-xmark"], ["lemondva|", "crmVSt_lemondva", "fa-solid fa-ban"]];
            const mostani = lezart ? `${m.statusz}|${m.erdeklodes || ""}` : "";
            const mutatEredmeny = lezart || m.elmult;
            const a = Crm.ablak("crmMegtN", {
                cim: `<i class="${Crm.tipusIkon(m.tipus)}" aria-hidden="true"></i> ${Crm.t("evT_" + m.tipus)}`,
                test: `
                    <p class="wkNagyIdo">${esc(Crm.mikor(m.kezdet))}<small>${m.hossz_perc} ${Crm.t("crmMinutes")}${m.felelos_nev ? `, ${esc(m.felelos_nev)}` : ""}</small></p>
                    <div class="wkReszlet">
                        <div>${Crm.avatar(m.ugyfel_nev)}<span><a ${Crm.link("ugyfel", m.ugyfel_id)}><b>${esc(m.ugyfel_nev)}</b></a>${m.ugyfel_telefon ? `<small>${esc(m.ugyfel_telefon)}</small>` : ""}</span><span class="wkIkSor">${Crm.gyorsGombok({ id: m.ugyfel_id, nev: m.ugyfel_nev, telefon: m.ugyfel_telefon }, { rogzit: false })}</span></div>
                        ${m.ingatlan_id ? `<div>${Crm.ingKep({ tipus: m.ingatlan_tipus, kulso_kepek: m.kulso_kepek, kep_id: m.kep_id }, "wkKep kicsi")}<span><a ${Crm.link("ingatlan", m.ingatlan_id)}><b>${esc(m.ingatlan_cim || "IP-" + m.ingatlan_id)}</b></a><small>IP-${m.ingatlan_id}${m.ingatlan_ar ? `, ${esc(Utils.eur(m.ingatlan_ar))}` : ""}</small></span></div>` : ""}
                        ${m.hely ? `<div><i class="fa-solid ${/^https?:/i.test(m.hely) ? "fa-link" : "fa-location-dot"} wkRIk" aria-hidden="true"></i><span>${/^https?:/i.test(m.hely) ? `<a href="${esc(m.hely)}" target="_blank" rel="noopener">${esc(m.hely)}</a>` : `${esc(m.hely)} <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.hely)}" target="_blank" rel="noopener" class="wkSzovegGomb">${Crm.t("crmMap")}</a>`}</span></div>` : ""}
                        ${m.megjegyzes ? `<div><i class="fa-regular fa-note-sticky wkRIk" aria-hidden="true"></i><span class="wkTobbSor">${esc(m.megjegyzes)}</span></div>` : ""}
                    </div>
                    <div class="wkEredm" ${mutatEredmeny ? "" : "hidden"}>
                        <span class="wkMezoCim">${Crm.t("crmHowWasIt")}</span>
                        ${Crm.gombok("cnE", eredmenyek.map(([k, c, i]) => [k, Crm.t(c), i]), mostani, "tip")}
                        <textarea class="form-control mt-2" id="cnVissza" rows="2" maxlength="2000" placeholder="${esc(Crm.t("crmFeedbackPh"))}" aria-label="${esc(Crm.t("crmFeedback"))}">${esc(m.visszajelzes)}</textarea>
                        <div class="wkUjra"><span class="wkMezoCim">${Crm.t("wkLogNext")}</span>${Crm.gombok("cnMik", [["", Crm.t("wkF_none")], ["1", Crm.t("wkF_1")], ["2", Crm.t("wkF_2")], ["7", Crm.t("wkF_7")]], lezart ? "" : "2", "kis")}</div>
                        ${Crm.hibaSor()}
                    </div>`,
                lab: `${!lezart ? `<button type="button" class="btn btn-link me-auto" data-szerk><i class="fa-solid fa-pen" aria-hidden="true"></i> ${Crm.t("crmEdit")}</button>` : ""}
                      ${mutatEredmeny ? "" : `<button type="button" class="btn btn-outline-primary" data-eredmeny>${Crm.t("crmRecordResult")}</button>`}
                      <button type="submit" class="btn btn-primary" id="wkMent" ${mutatEredmeny ? "" : "hidden"}>${Crm.t("crmSave")}</button>`,
                form: () => {
                    const v = (a.$$('input[name="cnE"]').find(x => x.checked) || {}).value;
                    if (!v) { a.$("#wkHiba").textContent = Crm.t("wkPickResult"); a.$("#wkHiba").hidden = false; return; }
                    const [statusz, erd] = v.split("|");
                    const mik = (a.$$('input[name="cnMik"]').find(x => x.checked) || {}).value;
                    a.$("#wkMent").disabled = true;
                    Crm.api(`/megtekintesek/${m.id}/eredmeny`, { method: "POST", body: { statusz, erdeklodes: erd || null, visszajelzes: a.$("#cnVissza").value } })
                        .then(() => {
                            if (!mik || !m.ugyfel_id) return null;
                            const d = new Date(Date.now() + Number(mik) * 86400000);
                            return Crm.api("/feladatok", { method: "POST", body: { cim: Crm.t("crmFollowUpTitle", { nev: m.ugyfel_nev || "" }), hatarido: `${Crm.ymd(d)}T10:00`, ugyfel_id: m.ugyfel_id, felelos_id: m.felelos_id || Crm.en } });
                        })
                        .then(() => { a.modal.hide(); Crm.jelez(Crm.t("crmResultSaved")); kesz(); })
                        .catch(err => { a.$("#wkMent").disabled = false; Crm.baj(err); });
                }
            });
            Crm.kot(a.tartalom, () => { });
            const sz = a.$("[data-szerk]");
            if (sz) sz.onclick = () => { a.modal.hide(); Crm.megtSzerk(m, utana); };
            const er = a.$("[data-eredmeny]");
            if (er) er.onclick = () => { a.$(".wkEredm").hidden = false; a.$("#wkMent").hidden = false; er.hidden = true; };
        }).catch(Crm.baj);
    }

    // ===================== AJÁNLÁS: ingatlan elküldése egy vevőnek =====================
    // Kész szöveg (magyarul / románul / angolul), egy koppintással WhatsAppon vagy e-mailben;
    // utána az ingatlannál „elküldve” lesz, és az idővonalra kerül.

    static ajanlo(ugyfelId, ingatlanId, ujra) {
        const u = Crm.U.get(Number(ugyfelId)), i = Crm.I.get(Number(ingatlanId));
        if (!u || !i) return;
        const ir = typeof AgencyPage !== "undefined" && Crm.ter ? AgencyPage.iroda : null;
        const szoveg = ny => {
            const S = I18N_STRINGS[ny] || {}, L = { hu: "hu-HU", ro: "ro-RO", en: "en-GB" }[ny];
            const ar = i.ar ? `${Number(i.ar).toLocaleString(L, { maximumFractionDigits: 0 })} €${i.ugylet === "kiado" ? S.perMonth || "" : ""}` : "";
            const adat = [ar, i.nm ? `${Number(i.nm).toLocaleString(L, { maximumFractionDigits: 1 })} m²` : "", i.szobak ? `${i.szobak} ${S.crmRooms || ""}` : ""].filter(Boolean).join(", ");
            return String(S.wkShareText || "").replace("{nev}", u.nev).replace("{cim}", i.cim || "IP-" + i.id).replace("{adat}", adat).replace("{link}", `${location.origin}/#listing/${i.id}`)
                .replace("{en}", [Crm.tagNev(Crm.en), ir && ir.nev].filter(Boolean).join(", "));
        };
        const a = Crm.ablak("wkAjanlo", {
            cim: Crm.t("wkShareTitle", { nev: Crm.esc(u.nev) }),
            test: `
                <div class="wkReszlet"><div>${Crm.ingKep(i, "wkKep kicsi")}<span><b>${Crm.esc(i.cim || "IP-" + i.id)}</b><small>${Crm.esc(Crm.ingAdat(i))}</small></span></div></div>
                <div class="d-flex justify-content-between align-items-center mt-3 mb-1"><label class="wkMezoCim mb-0" for="waSz">${Crm.t("wkShareMsg")}</label>${Crm.gombok("waNy", [["hu", "HU"], ["ro", "RO"], ["en", "EN"]], I18n.current, "kis")}</div>
                <textarea class="form-control" id="waSz" rows="7" maxlength="2000">${Crm.esc(szoveg(I18n.current))}</textarea>`,
            lab: `<button type="button" class="btn btn-link me-auto" data-mod="jelol">${Crm.t("wkShareMark")}</button>
                  ${Crm.valodiEmail(u.email) ? `<button type="button" class="btn btn-outline-primary" data-mod="email"><i class="fa-regular fa-envelope" aria-hidden="true"></i> E-mail</button>` : ""}
                  ${u.telefon ? `<button type="button" class="btn btn-primary" data-mod="wa"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp</button>` : ""}`
        });
        a.$$('input[name="waNy"]').forEach(r => r.onchange = () => { a.$("#waSz").value = szoveg(r.value); });
        a.$$("[data-mod]").forEach(b => b.onclick = () => {
            const sz = a.$("#waSz").value, mod = b.dataset.mod;
            if (mod === "wa") window.open(`https://wa.me/${Crm.wa(u.telefon)}?text=${encodeURIComponent(sz)}`, "_blank", "noopener");
            if (mod === "email") window.location.href = `mailto:${encodeURIComponent(u.email)}?subject=${encodeURIComponent(i.cim || "IP-" + i.id)}&body=${encodeURIComponent(sz)}`;
            Crm.api(`/ugyfelek/${u.id}/ingatlan`, { method: "POST", body: { ingatlan_id: i.id, szerep: "erdeklodik", allapot: "kuldve" } })
                .then(() => mod === "jelol" ? null : Crm.api(`/ugyfelek/${u.id}/tevekenyseg`, { method: "POST", body: { tipus: mod === "email" ? "email" : "uzenet", szoveg: Crm.t("wkShareLog", { cim: i.cim || "IP-" + i.id }), ingatlan_id: i.id } }))
                .then(() => { a.modal.hide(); Crm.jelez(Crm.t("crmOffered")); if (ujra) ujra(); }).catch(Crm.baj);
        });
    }

    // ===================== KERESÉS (bárhonnan, telefonálás közben is) =====================

    static kereses(kezdo = "") {
        const a = Crm.ablak("wkKereses", {
            cim: Crm.t("wkSearchTitle"),
            test: `<div class="wkValKer nagy"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" class="form-control" id="wkQ" autocomplete="off" spellcheck="false" placeholder="${Crm.esc(Crm.t("wkSearchPh"))}" aria-label="${Crm.esc(Crm.t("wkSearchPh"))}" value="${Crm.esc(kezdo)}"></div><div id="wkQres" class="wkTalalat" aria-live="polite"></div>`
        });
        const q = a.$("#wkQ"), res = a.$("#wkQres");
        a.el.addEventListener("shown.bs.modal", () => q.focus(), { once: true });
        let ido = null, jegy = 0;
        const sorok = () => [...res.querySelectorAll("a.wkTalSor, button.wkTalSor")];
        const esc = Crm.esc;
        const keres = () => {
            const v = q.value.trim(), j = ++jegy;
            if (v.length < 2) { res.innerHTML = `<p class="wkApro">${Crm.t("wkSearchHelp")}</p>`; return; }
            Crm.api("/gyors?" + new URLSearchParams({ q: v })).then(d => {
                if (j !== jegy) return;
                Crm.jegyez(d.ugyfelek); Crm.jegyez(d.hirdetesek, "I");
                const szam = /^[\d\s+()/.-]{6,}$/.test(v);
                res.innerHTML = `
                    ${d.ugyfelek.length ? `<h3>${Crm.t("wkClients")}</h3>${d.ugyfelek.map(u => `<div class="wkTalDoboz"><a class="wkTalSor" ${Crm.link("ugyfel", u.id)}>${Crm.avatar(u.nev)}<span><b>${esc(u.nev)}</b><small>${esc([u.telefon, Crm.szerepNev(u), u.ingatlan].filter(Boolean).join(", "))}</small></span></a><span class="wkIkSor">${Crm.gyorsGombok(u)}</span></div>`).join("")}` : ""}
                    ${d.hirdetesek.length ? `<h3>${Crm.t("wkProps")}</h3>${d.hirdetesek.map(i => `<div class="wkTalDoboz"><a class="wkTalSor" ${Crm.link("ingatlan", i.id)}>${Crm.ingKep(i, "wkKep kicsi")}<span><b>${esc(i.cim || Types.label(i.tipus))}</b><small>IP-${i.id}, ${esc(Crm.ingAdat(i))}</small></span></a><button type="button" class="wkIk" data-m="idopont" data-ingatlan="${i.id}" ${d.ugyfelek.length === 1 ? `data-ugyfel="${d.ugyfelek[0].id}"` : ""} title="${Crm.t("evNewBtn")}" aria-label="${Crm.t("evNewBtn")}"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i></button></div>`).join("")}` : ""}
                    ${d.hivasok.length ? `<h3>${Crm.t("mkCallsTitle")}</h3>${d.hivasok.map(h => `<p class="wkApro"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${Crm.t("mkCalledAbout", { nev: esc(h.nev || ""), cim: esc(h.cim || "IP-" + h.ingatlan_id), mikor: Crm.ota(h.created_at) })}</p>`).join("")}` : ""}
                    ${!d.ugyfelek.length ? `<button type="button" class="wkTalSor uj" data-felvesz><i class="fa-solid fa-user-plus" aria-hidden="true"></i><span><b>${esc(Crm.t("wkAddNamed", { nev: v }))}</b>${!d.hirdetesek.length && !d.hivasok.length ? `<small>${Crm.t("wkNoHit")}</small>` : ""}</span></button>` : ""}`;
                const f = res.querySelector("[data-felvesz]");
                if (f) f.onclick = () => { a.modal.hide(); Crm.ugyfelSzerk({ szerepek: ["vevo"], forras: szam ? "telefon" : "", ...(szam ? { telefon: v } : { nev: v }), erdeklodik: szam && d.hirdetesek.length === 1 ? d.hirdetesek[0].id : null }, x => Crm.ugyfelNyit(x.id)); };
            }).catch(() => { });
        };
        Crm.kot(a.tartalom, () => Crm.frissit());
        res.addEventListener("click", e => { if (e.target.closest("a.wkTalSor, [data-m]")) a.modal.hide(); });
        q.oninput = () => { clearTimeout(ido); ido = setTimeout(keres, 200); };
        q.onkeydown = e => { if (e.key === "ArrowDown" || (e.key === "Enter" && sorok()[0])) { e.preventDefault(); const s = sorok()[0]; if (s) { if (e.key === "Enter") s.click(); else s.focus(); } } };
        res.onkeydown = e => { const L = sorok(), n = L.indexOf(document.activeElement); if (n < 0) return; if (e.key === "ArrowDown") { e.preventDefault(); (L[n + 1] || L[n]).focus(); } if (e.key === "ArrowUp") { e.preventDefault(); (L[n - 1] || q).focus(); } };
        keres();
    }

}
