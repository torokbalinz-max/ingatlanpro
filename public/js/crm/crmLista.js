// ============================================================
//  Vevők és Eladók: két külön lista, mert két külön kérdés
//    Vevők   ki mit keres, hol tart, és mi vele a következő lépés?
//    Eladók  melyik ingatlan eladása hol tart, hányan érdeklődnek?
//
//  Egy ügyfél = egy sor. Alapból teendő szerint: elöl, akivel most foglalkozni
//  kell, utána akinél nincs betervezve semmi, a végén akinél minden rendben.
//  Lista vagy tábla (oszlopok, húzással) – ugyanazokkal a szűrőkkel.
// ============================================================

Object.assign(Crm, {

    szuro: {},
    listaNezet: "lista",
    LISTA_DB: 60,

    alapSzuro(kor) {
        (kor ? [kor] : ["vevo", "elado"]).forEach(k => { Crm.szuro[k] = { q: "", allapot: "nyitott", fokusz: "", szerep: "", felelos: "", cimke: "", rend: "teendo", db: Crm.LISTA_DB }; });
    },

    // A fülek: a vevőnél a keresés fázisai, az eladónál az eladás szakaszai
    FULEK: {
        vevo: [["nyitott", "wkOpen"], ["uj", "crmSt_uj"], ["kapcsolat", "crmSt_kapcsolat"], ["aktiv", "crmSt_aktiv"], ["targyalas", "crmSt_targyalas"], ["nyert", "crmSt_nyert"], ["lezart", "wkClosed"], ["", "wkEveryone"]],
        elado: [["nyitott", "wkOpen"], ["egyeztetes", "wkSz_egyeztetes"], ["elokeszites", "wkSz_elokeszites"], ["hirdetve", "wkSz_hirdetve"], ["ajanlat", "wkSz_ajanlat"], ["adasvetel", "wkSz_adasvetel"], ["lezarva", "wkSz_lezarva"], ["vissza", "wkSz_vissza"], ["", "wkEveryone"]]
    },

    lista(body, kor) {
        if (!Crm.szuro[kor]) Crm.alapSzuro(kor);
        const f = Crm.szuro[kor];
        if (body.dataset.lista !== kor || !body.querySelector(".wkLFej")) Crm.listaFej(body, kor);
        const tabla = Crm.listaNezet === "tabla";
        const jegy = body._lj = {};
        const qs = new URLSearchParams(Object.entries({ kor, q: f.q.trim(), allapot: tabla ? "" : f.allapot, fokusz: f.fokusz, szerep: f.szerep, felelos: f.felelos, cimke: f.cimke, rend: f.rend }).filter(([, v]) => v));
        const hova = body.querySelector(".wkLTest");
        const rajz = v => {
            Crm.jegyez(v.ugyfelek);
            hova.removeAttribute("aria-busy");
            Crm.listaSzurok(body, kor, v);
            if (tabla) Crm.tabla(hova, kor, v); else Crm.sorok(hova, kor, v);
            // vissza az ügyfél oldaláról: ott folytatod, ahol abbahagytad
            const g = Crm._gorg;
            if (g && g.kor === kor) { Crm._gorg = null; window.scrollTo({ top: g.y, behavior: "instant" }); }
        };
        const regi = !hova.childElementCount ? Crm.tar.get(Crm.ter + ":l" + qs) : null;
        if (regi) rajz(regi.v);
        else if (!hova.childElementCount) setTimeout(() => { if (body._lj === jegy && !hova.childElementCount) hova.innerHTML = Crm.csontvaz(8); }, 120);
        else hova.setAttribute("aria-busy", "true");
        return Crm.api("/ugyfelek?" + qs).then(v => {
            const uj = Crm.tarba("l" + qs, v);
            if (body._lj === jegy && body.isConnected && !(regi && regi.s === uj.s)) rajz(v);
        }).catch(e => {
            if (body._lj !== jegy) return;
            hova.removeAttribute("aria-busy");
            if (regi) Crm.baj(e); else Crm.nemToltott(hova, e, () => Crm.lista(body, kor));
        });
    },

    // ===================== FEJ: kereső, nézet, szűrők (egyszer épül fel, gépelés közben nem ugrik) =====================

    listaFej(body, kor) {
        const f = Crm.szuro[kor], esc = Crm.esc, vevo = kor === "vevo";
        body.dataset.lista = kor;
        body.innerHTML = `
            <div class="wkLFej">
                <div class="wkEszkoz">
                    <div class="wkValKer"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" class="form-control" data-q autocomplete="off" spellcheck="false" placeholder="${esc(Crm.t(vevo ? "wkFindBuyer" : "wkFindSeller"))}" aria-label="${esc(Crm.t(vevo ? "wkFindBuyer" : "wkFindSeller"))}" value="${esc(f.q)}"></div>
                    <button type="button" class="wkIk keret csakkicsi" data-szurok aria-expanded="false" aria-controls="wkSzurok-${kor}" title="${esc(Crm.t("wkFilters"))}" aria-label="${esc(Crm.t("wkFilters"))}"><i class="fa-solid fa-sliders" aria-hidden="true"></i><b hidden></b></button>
                    <div class="wkSzeg" role="group" aria-label="${esc(Crm.t("wkView"))}">
                        ${[["lista", "fa-solid fa-list", "crmViewList"], ["tabla", "fa-solid fa-table-columns", "crmViewBoard"]].map(([k, i, c]) => `<button type="button" class="${Crm.listaNezet === k ? "active" : ""}" data-lnezet="${k}" aria-pressed="${Crm.listaNezet === k}"><i class="${i}" aria-hidden="true"></i> <span>${Crm.t(c)}</span></button>`).join("")}
                    </div>
                    <button type="button" class="btn btn-primary csaknagy" data-m="ujugyfel" data-szerep="${kor}"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t(vevo ? "wkNewBuyer" : "wkNewSeller")}</button>
                    <div class="dropdown"><button type="button" class="wkIk keret" data-bs-toggle="dropdown" aria-expanded="false" title="${esc(Crm.t("wkMore"))}" aria-label="${esc(Crm.t("wkMore"))}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>
                        <ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" href="/api/crm/${Crm.ter}/export.csv" download><i class="fa-solid fa-file-csv fa-fw" aria-hidden="true"></i> ${Crm.t("wkExport")}</a></li></ul></div>
                </div>
                <div class="wkFulek" role="group" aria-label="${esc(Crm.t("crmStatus"))}" data-fulek></div>
                <div class="wkSzurok" id="wkSzurok-${kor}"><div class="wkChipek" data-fokuszok role="group" aria-label="${esc(Crm.t("crmFocus"))}"></div><div class="wkValasztok" data-valasztok></div></div>
            </div>
            <div class="wkLTest"></div>`;
        Crm.kot(body);
        const ujra = () => { f.db = Crm.LISTA_DB; Crm.lista(body, kor); };
        const q = body.querySelector("[data-q]");
        let ido = null;
        q.oninput = () => { clearTimeout(ido); ido = setTimeout(() => { f.q = q.value; ujra(); }, 250); };
        q.onkeydown = e => { if (e.key === "Enter") { const a = body.querySelector(".wkLTest .wkNevL"); if (a) { e.preventDefault(); a.click(); } } };
        const sz = body.querySelector("[data-szurok]");
        sz.onclick = () => { const ny = body.querySelector(".wkSzurok").classList.toggle("nyitva"); sz.setAttribute("aria-expanded", String(ny)); };
        body.querySelectorAll("[data-lnezet]").forEach(b => b.onclick = () => {
            Crm.listaNezet = b.dataset.lnezet;
            body.querySelectorAll("[data-lnezet]").forEach(x => { const be = x === b; x.classList.toggle("active", be); x.setAttribute("aria-pressed", String(be)); });
            body.querySelector(".wkLTest").innerHTML = "";
            ujra();
        });
    },

    // A fülek számai, a „most foglalkozz velük” gombok és a felelős / címke / rendezés
    listaSzurok(body, kor, v) {
        const f = Crm.szuro[kor], esc = Crm.esc, tabla = Crm.listaNezet === "tabla";
        const fz = v.fazisok || {};
        const nyitott = kor === "vevo" ? Crm.NYITOTT : Crm.SZAKASZOK;
        const db = k => k === "nyitott" ? nyitott.reduce((s, a) => s + (fz[a] || 0), 0) : k === "lezart" ? (fz.elvesztett || 0) + (fz.inaktiv || 0) : k === "" ? Object.values(fz).reduce((s, n) => s + n, 0) : fz[k] || 0;
        const ujra = () => { f.db = Crm.LISTA_DB; Crm.lista(body, kor); };

        // még senki nincs benne: nincs mit szűrni
        body.querySelector(".wkLFej").classList.toggle("nulla", !db("") && !(f.q || f.szerep || f.felelos || f.cimke || f.fokusz));
        const fulek = body.querySelector("[data-fulek]");
        fulek.hidden = tabla;
        fulek.innerHTML = Crm.FULEK[kor].map(([k, c]) => `<button type="button" class="wkFul ${f.allapot === k ? "active" : ""}" data-ful="${k}" aria-pressed="${f.allapot === k}">${Crm.t(c)} <b>${db(k)}</b></button>`).join("");
        fulek.querySelectorAll("[data-ful]").forEach(b => b.onclick = () => { f.allapot = b.dataset.ful; ujra(); });
        Utils.aktivLatszik(body.querySelector(".wkLFej"));

        const fk = v.fokusz || {};
        const fok = body.querySelector("[data-fokuszok]");
        fok.innerHTML = [["most", "wkFocus_most"], ["lepes", "wkFocus_lepes"], ["hideg", "wkFocus_hideg"]].map(([k, c]) => `<button type="button" class="wkChip ${k} ${f.fokusz === k ? "active" : ""}" data-fok="${k}" aria-pressed="${f.fokusz === k}">${Crm.t(c)} <b>${fk[k] || 0}</b></button>`).join("");
        fok.querySelectorAll("[data-fok]").forEach(b => b.onclick = () => { f.fokusz = f.fokusz === b.dataset.fok ? "" : b.dataset.fok; ujra(); });

        const val = (k, cimke, L) => `<label class="wkValaszt ${f[k] && !(k === "rend" && f[k] === "teendo") ? "active" : ""}"><span class="visually-hidden">${cimke}</span><select data-val="${k}">${L.map(([x, c]) => `<option value="${esc(x)}" ${String(f[k]) === String(x) ? "selected" : ""}>${c}</option>`).join("")}</select></label>`;
        const szerepek = kor === "vevo" ? [["", Crm.t("wkBuyRent")], ["vevo", Crm.t("wkBuys")], ["berlo", Crm.t("wkRents")]] : [["", Crm.t("wkSellRent")], ["elado", Crm.t("wkSells")], ["berbeado", Crm.t("wkRentsOut")]];
        const box = body.querySelector("[data-valasztok]");
        box.innerHTML = val("szerep", Crm.t("crmRoles"), szerepek)
            + (Crm.tobben ? val("felelos", Crm.t("crmOwner"), [["", Crm.t("crmAllOwners")], ...Crm.tagok.map(t => [t.id, esc(t.nev) + (t.id === Crm.en ? ` (${Crm.t("crmMe")})` : "")]), ["nincs", Crm.t("crmNoOwner")]]) : "")
            + (v.cimkek.length || f.cimke ? val("cimke", Crm.t("crmTags"), [["", Crm.t("crmAllTags")], ...v.cimkek.map(c => [c, "#" + esc(c)])]) : "")
            + (tabla ? "" : val("rend", Crm.t("crmSort"), [["teendo", Crm.t("wkSort_teendo")], ["kapcsolat", Crm.t("wkSort_kapcsolat")], ["uj", Crm.t("wkSort_uj")], ["friss", Crm.t("wkSort_friss")], ["nev", Crm.t("wkSort_nev")]]))
            + (f.szerep || f.felelos || f.cimke || f.fokusz ? `<button type="button" class="btn btn-sm btn-link" data-torol>${Crm.t("crmFilterClear")}</button>` : "");
        box.querySelectorAll("[data-val]").forEach(s => s.onchange = () => { f[s.dataset.val] = s.value; ujra(); });
        const t = box.querySelector("[data-torol]");
        if (t) t.onclick = () => { Object.assign(f, { szerep: "", felelos: "", cimke: "", fokusz: "" }); ujra(); };
        const n = [f.szerep, f.felelos, f.cimke, f.fokusz].filter(Boolean).length;
        const jel = body.querySelector("[data-szurok] b");
        jel.textContent = n || ""; jel.hidden = !n;
    },

    // ===================== LISTA =====================

    sorok(el, kor, v) {
        const f = Crm.szuro[kor], esc = Crm.esc;
        const L = v.ugyfelek;
        const masik = kor === "vevo" ? "elado" : "vevo";
        const szurt = f.q || f.szerep || f.felelos || f.cimke || f.fokusz;
        const nyitottDb = L.length;
        const mind = Object.values(v.fazisok || {}).reduce((s, n) => s + n, 0);
        const masikHint = v.masik ? `<button type="button" class="wkHint" data-masik><i class="fa-solid fa-arrow-right" aria-hidden="true"></i> ${Crm.t(masik === "elado" ? "wkAlsoSellers" : "wkAlsoBuyers", { n: v.masik })}</button>` : "";

        if (!nyitottDb) {
            el.innerHTML = masikHint + (szurt || f.allapot !== "nyitott" || mind
                ? Crm.ures("fa-solid fa-filter-circle-xmark", Crm.t("wkNoHit"), mind && f.allapot ? Crm.t("wkNoHitHere", { n: mind }) : "",
                    `<div class="wkGombok">${mind && f.allapot ? `<button type="button" class="btn btn-sm btn-primary" data-mind>${Crm.t("wkShowAll", { n: mind })}</button>` : ""}${szurt ? `<button type="button" class="btn btn-sm btn-outline-primary" data-szurotorol>${Crm.t("crmFilterClear")}</button>` : ""}</div>`)
                : Crm.ures(kor === "vevo" ? "fa-solid fa-user-group" : "fa-solid fa-key", Crm.t(kor === "vevo" ? "wkNoBuyers" : "wkNoSellers"), Crm.t(kor === "vevo" ? "wkNoBuyersHint" : "wkNoSellersHint"),
                    `<button type="button" class="btn btn-primary" data-m="ujugyfel" data-szerep="${kor}"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t(kor === "vevo" ? "wkNewBuyer" : "wkNewSeller")}</button>`));
        } else {
            const mutat = L.slice(0, f.db);
            const sor = kor === "vevo" ? Crm.vevoSor : Crm.eladoSor;
            // teendő szerint: csoportokban
            const CSOP = [["most", "wkGr_most"], ["nincs", "wkGr_nincs"], ["terv", "wkGr_terv"], ["kesz", "wkGr_kesz"]];
            const csoportos = f.rend === "teendo";
            const fej = kor === "vevo" ? ["crmName", "wkCol_wants", "wkCol_stage", "wkCol_next", "wkCol_last", ""] : ["crmName", "crmProperty", "wkCol_stage", "wkCol_next", "wkCol_last", ""];
            el.innerHTML = `
                ${masikHint}
                <div class="wkRacs ${kor}">
                    <div class="wkRFej" aria-hidden="true">${fej.map(k => `<span>${k ? Crm.t(k) : ""}</span>`).join("")}</div>
                    ${csoportos ? CSOP.map(([k, c]) => {
                        const l = mutat.filter(u => u.csoport === k);
                        return l.length ? `<section class="wkCsop ${k}"><h2>${Crm.t(c)} <b>${L.filter(u => u.csoport === k).length}</b></h2><ul>${l.map(sor).join("")}</ul></section>` : "";
                    }).join("") : `<ul>${mutat.map(sor).join("")}</ul>`}
                </div>
                ${L.length > mutat.length ? `<button type="button" class="wkMeg" data-tobb>${Crm.t("wkShowMore", { n: L.length - mutat.length })}</button>` : ""}`;
        }
        const ujra = () => Crm.lista(el.closest("[data-lista]"), kor);
        const kot = (sel, fn) => { const b = el.querySelector(sel); if (b) b.onclick = fn; };
        kot("[data-tobb]", () => { f.db += 200; Crm.sorok(el, kor, v); });
        kot("[data-mind]", () => { f.allapot = ""; ujra(); });
        kot("[data-szurotorol]", () => { Object.assign(f, { q: "", szerep: "", felelos: "", cimke: "", fokusz: "" }); el.closest("[data-lista]").querySelector("[data-q]").value = ""; ujra(); });
        kot("[data-masik]", () => {
            Crm.alapSzuro(masik);
            Object.assign(Crm.szuro[masik], { q: f.q, allapot: "" });
            if (Crm.beagyazott) location.hash = `#iroda/${Crm.ter}:${masik === "elado" ? "eladok" : "vevok"}`;
            else { Crm.nezet = masik === "elado" ? "eladok" : "vevok"; Crm.adminKeret(); }
        });
        el.querySelectorAll(".wkNevL").forEach(a => a.addEventListener("click", () => { Crm._gorg = { kor, y: window.scrollY }; }));
    },

    // Név, telefon, címkék (a név linkje az egész sort lefedi)
    nevCella(u, al) {
        const esc = Crm.esc;
        return `
            <div class="c nev">${Crm.avatar(u.nev, u.csoport)}
                <div><a class="wkNevL" ${Crm.link("ugyfel", u.id)}>${esc(u.nev)}</a>
                    <small>${[u.telefon ? `<span class="tel">${esc(u.telefon)}</span>` : "", al || "", ...(u.cimkek || []).slice(0, 2).map(c => `<span class="wkCimke">#${esc(c)}</span>`)].filter(Boolean).join(" ")}</small></div></div>`;
    },
    otaCella(u) {
        const csend = Crm.NYITOTT.includes(u.allapot) && Date.now() - new Date(u.utolso_kapcsolat || u.created_at).getTime() >= 14 * 86400000;
        return `<div class="c ota"><span class="${csend ? "regen" : ""}">${u.utolso_kapcsolat ? Crm.ota(u.utolso_kapcsolat) : Crm.t("wkNotYet")}</span>${Crm.tobben ? `<small>${Crm.esc(u.felelos_nev || Crm.t("crmNoOwner"))}</small>` : ""}</div>`;
    },

    vevoSor(u) {
        const esc = Crm.esc;
        const k = (u.kapcs || [])[0];
        const keres = Crm.keresSzoveg(u.igeny);
        return `
            <li class="wkR ${u.csoport}">
                ${Crm.nevCella(u, (u.szerepek || []).includes("berlo") && !(u.szerepek || []).includes("vevo") ? `<span>${Crm.t("crmRole_berlo")}</span>` : "")}
                <div class="c mit">${keres ? `<span>${esc(keres)}</span>` : `<span class="halvany">${Crm.t("wkWishUnknown")}</span>`}</div>
                <div class="c hol">${Crm.fazis(u)}${k ? `<small>${Crm.t("wkKp_" + k.kapcs)}: ${esc(k.cim || "IP-" + k.id)}${u.kapcs_db > 1 ? ` <b>+${u.kapcs_db - 1}</b>` : ""}</small>` : ""}</div>
                <div class="c kov">${Crm.kovCella(u)}</div>
                ${Crm.otaCella(u)}
                <div class="c gomb">${Crm.gyorsGombok(u)}</div>
            </li>`;
    },

    eladoSor(u) {
        const esc = Crm.esc;
        const i = (u.ingatlanai || [])[0];
        const er = i ? [i.erdeklodo ? Crm.t("wkNInterested", { n: i.erdeklodo }) : Crm.t("wkNoInterested"), i.megnezte ? Crm.t("wkNViewed", { n: i.megnezte }) : ""].filter(Boolean).join(", ") : "";
        return `
            <li class="wkR ${u.csoport}">
                ${Crm.nevCella(u, (u.szerepek || []).includes("berbeado") && !(u.szerepek || []).includes("elado") ? `<span>${Crm.t("crmRole_berbeado")}</span>` : "")}
                <div class="c ing">${i ? `${Crm.ingKep(i, "wkKep kicsi")}<div><span>${esc(i.cim || "IP-" + i.id)}</span><small>${esc([i.ar ? Utils.price(i) : "", er].filter(Boolean).join(" · "))}${u.ingatlanai.length > 1 ? ` <b>+${u.ingatlanai.length - 1}</b>` : ""}</small></div>` : `<span class="halvany">${esc(u.cim || Crm.t("wkNoProperty"))}</span>`}</div>
                <div class="c hol">${Crm.lepes(u)}${i && i.ajanlat && (!u.teendo || u.teendo.kod !== "el_ajanlat_jott") ? `<small class="ajanlat">${Crm.t("wkBestOffer", { ossz: esc(Crm.penz(i.ajanlat.osszeg, i.ajanlat.penznem)) })}</small>` : ""}</div>
                <div class="c kov">${Crm.kovCella(u)}</div>
                ${Crm.otaCella(u)}
                <div class="c gomb">${Crm.gyorsGombok(u)}</div>
            </li>`;
    },

    // ===================== TÁBLA (oszlopok) =====================
    // Húzással vagy a kártya „Áthelyezés” menüjével (telefonon és billentyűzettel is)

    tabla(el, kor, v) {
        const esc = Crm.esc, vevo = kor === "vevo";
        const oszlopok = vevo ? [...Crm.NYITOTT, "nyert", "elvesztett"] : [...Crm.SZAKASZOK, "lezarva"];
        const nev = k => Crm.t(vevo ? "crmSt_" + k : "wkSz_" + k);
        const hol = u => vevo ? u.allapot : u.szakasz;
        const MAX = 40;
        el.innerHTML = `
            <p class="wkApro csaknagy">${Crm.t("wkBoardHelp")}</p>
            <div class="wkTabla" tabindex="0" role="group" aria-label="${esc(Crm.t("crmViewBoard"))}">
                ${oszlopok.map(k => {
                    const L = v.ugyfelek.filter(u => hol(u) === k);
                    const zart = k === "nyert" || k === "elvesztett" || k === "lezarva";
                    return `
                    <section class="wkOszlop ${zart ? "zart" : ""}" data-oszlop="${k}" aria-label="${esc(nev(k))}">
                        <h2>${nev(k)} <b>${L.length}</b></h2>
                        <div class="wkOTest">${L.slice(0, zart ? 12 : MAX).map(u => Crm.tablaKartya(u, kor, oszlopok, nev)).join("")}${L.length > (zart ? 12 : MAX) ? `<button type="button" class="wkMeg" data-ful="${k}">${Crm.t("wkShowMore", { n: L.length - (zart ? 12 : MAX) })}</button>` : ""}</div>
                    </section>`;
                }).join("")}
            </div>`;
        const ujra = () => Crm.lista(el.closest("[data-lista]"), kor);
        const athelyez = (id, cel) => {
            const u = v.ugyfelek.find(x => x.id === Number(id));
            const kuld = k => vevo ? Crm.api(`/ugyfelek/${id}`, { method: "PATCH", body: { allapot: k } }) : Crm.api(`/ugyfelek/${id}/folyamat`, { method: "PUT", body: { lepes: k } });
            const regi = vevo ? u.allapot : (u.folyamat && u.folyamat.lepes) || "megkereses";
            kuld(vevo || cel === "lezarva" ? cel : Crm.SZAKASZ_LEPESEI[cel][0])
                .then(() => { Crm.jelez(Crm.t("crmMoved", { a: nev(cel) }), { vissza: () => kuld(regi).then(ujra).catch(Crm.baj) }); ujra(); }).catch(e => { Crm.baj(e); ujra(); });
        };
        el.querySelectorAll("[data-ide]").forEach(b => b.onclick = () => athelyez(b.dataset.ki, b.dataset.ide));
        el.querySelectorAll("[data-ful]").forEach(b => b.onclick = () => { Crm.listaNezet = "lista"; Crm.szuro[kor].allapot = b.dataset.ful === "elvesztett" ? "lezart" : b.dataset.ful; const r = el.closest("[data-lista]"); r.dataset.lista = ""; Crm.lista(r, kor); });
        el.querySelectorAll("[data-kartya]").forEach(k => {
            k.ondragstart = e => { e.dataTransfer.setData("text/plain", k.dataset.kartya); e.dataTransfer.effectAllowed = "move"; k.classList.add("huz"); };
            k.ondragend = () => k.classList.remove("huz");
        });
        el.querySelectorAll("[data-oszlop]").forEach(o => {
            o.ondragover = e => { e.preventDefault(); o.classList.add("fole"); };
            o.ondragleave = e => { if (!o.contains(e.relatedTarget)) o.classList.remove("fole"); };
            o.ondrop = e => {
                e.preventDefault();
                o.classList.remove("fole");
                const id = e.dataTransfer.getData("text/plain");
                const k = el.querySelector(`[data-kartya="${CSS.escape(id)}"]`);
                if (!k || k.closest("[data-oszlop]") === o) return;
                o.querySelector(".wkOTest").prepend(k);      // azonnal a helyén, a mentés közben is
                athelyez(id, o.dataset.oszlop);
            };
        });
    },

    tablaKartya(u, kor, oszlopok, nev) {
        const esc = Crm.esc;
        const i = kor === "elado" ? (u.ingatlanai || [])[0] : (u.kapcs || [])[0];
        const mit = kor === "elado" ? (i ? i.cim || "IP-" + i.id : u.cim || "") : Crm.keresSzoveg(u.igeny) || (i ? i.cim : "");
        const itt = kor === "vevo" ? u.allapot : u.szakasz;
        const x = Crm.teendo(u), nyitott = kor === "vevo" ? Crm.NYITOTT.includes(u.allapot) : Crm.SZAKASZOK.includes(u.szakasz);
        return `
            <article class="wkKartya ${u.csoport}" draggable="true" data-kartya="${u.id}">
                <a class="wkNevL" ${Crm.link("ugyfel", u.id)} draggable="false">${esc(u.nev)}</a>
                ${mit ? `<small class="mit">${esc(mit)}</small>` : ""}
                ${nyitott ? `<small class="kov ${x.szin}"><i class="${x.ikon}" aria-hidden="true"></i> <span>${x.ido ? `${esc(Crm.mikor(x.ido))}: ` : ""}${esc(x.szoveg)}</span></small>` : ""}
                <div class="wkKAl">${Crm.tobben ? `<span>${esc(u.felelos_nev || Crm.t("crmNoOwner"))}</span>` : "<span></span>"}
                    <span class="dropdown"><button type="button" class="wkIk kicsi" data-bs-toggle="dropdown" aria-expanded="false" title="${esc(Crm.t("wkMoveTo"))}" aria-label="${esc(Crm.t("wkMoveTo"))}: ${esc(u.nev)}"><i class="fa-solid fa-arrow-right-arrow-left" aria-hidden="true"></i></button>
                        <ul class="dropdown-menu dropdown-menu-end"><li><h3 class="dropdown-header">${Crm.t("wkMoveTo")}</h3></li>${oszlopok.filter(k => k !== itt).map(k => `<li><button type="button" class="dropdown-item" data-ide="${k}" data-ki="${u.id}">${nev(k)}</button></li>`).join("")}</ul></span></div>
            </article>`;
    }

});

Crm.alapSzuro();
