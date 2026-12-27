// ============================================================
//  Egy ügyfél saját oldala – minden egy helyen, fülek nélkül
//
//    fejléc            hívás, WhatsApp, e-mail · hol tart (a lépésre kattintva oda áll)
//    következő lépés   egy mondat és hozzá a gomb
//    mi történt?       gyors bejegyzés: hívás, üzenet, találkozó + mikor keresed újra
//    vevőnél           szóba jött ingatlanok, és amit még ajánlhatsz neki
//    eladónál          az ingatlana, az érdeklődők, a megegyezés, hol van meghirdetve
//    iratok, előzmények
//    jobb oldalon      időpontok és feladatok, mit keres, adatok
//
//  A munkaterületen teljes oldal (#iroda/<id>:ugyfel-<n>), az adminban ablak.
// ============================================================

Object.assign(Crm, {

    // ===================== MEGNYITÁS =====================

    // o: { ter, mit: ugyfel | ingatlan, id } – a munkaterületről hívja az AgencyPage
    lap(el, o) {
        Crm.beagyazott = true;
        el.innerHTML = `<div class="wk"><div class="wkLap"></div></div>`;
        const t = el.querySelector(".wkLap");
        const rajz = () => (o.mit === "ugyfel" ? Crm.ugyfelRajz : Crm.ingatlanRajz)(o.id, t);
        Crm.lapUjra = () => { rajz(); if (Crm.szamokFrissit) Crm.szamokFrissit(); };
        return Crm.kesz(o.ter).then(rajz).catch(e => { t.innerHTML = Crm.ures("fa-solid fa-lock", Crm.esc(Crm.hiba(e))); });
    },

    ugyfelNyit(id) { Crm.lapNyit("ugyfel", id); },
    ingatlanNyit(id) { Crm.lapNyit("ingatlan", id); },

    lapNyit(mit, id) {
        if (Crm.lapHash) {
            const h = Crm.lapHash(mit, id);
            if (location.hash === h) { if (Crm.lapUjra) Crm.lapUjra(); } else location.hash = h;
            return;
        }
        // admin: ablakban, a másik CRM-ablak helyett
        const masik = document.getElementById(mit === "ugyfel" ? "crmIng" : "crmUgyfel");
        if (masik && masik.classList.contains("show")) bootstrap.Modal.getOrCreateInstance(masik).hide();
        const { el, tartalom, modal } = Svc.modal(mit === "ugyfel" ? "crmUgyfel" : "crmIng", "modal-xl modal-dialog-scrollable");
        tartalom.innerHTML = `<div class="modal-body wk"><button type="button" class="btn-close wkLapBezar" data-bs-dismiss="modal" aria-label="${Crm.esc(Crm.t("crmClose"))}"></button><div class="wkLap"></div></div>`;
        const t = tartalom.querySelector(".wkLap");
        const rajz = () => (mit === "ugyfel" ? Crm.ugyfelRajz : Crm.ingatlanRajz)(id, t);
        rajz();
        if (!el._crmFigyel) { el._crmFigyel = true; el.addEventListener("hidden.bs.modal", () => { if (document.getElementById("crmBody")) Crm.frissit(); }); }
        modal.show();
    },

    // ===================== AZ ÜGYFÉL OLDALA =====================

    ugyfelRajz(id, cel) {
        return Crm.tolt(cel, "u" + id, Crm.api(`/ugyfelek/${id}`), u => {
            const esc = Crm.esc;
            Crm.jegyez([u]); Crm.jegyez(u.vevok);
            [u.ingatlanok, u.illeszkedo, u.ingatlanai].forEach(L => Crm.jegyez(L, "I"));
            const vevo = Crm.vevoE(u), elado = Crm.eladoE(u);
            const tervezett = u.megtekintesek.filter(m => m.statusz === "tervezett" && !m.elmult).sort((x, y) => x.kezdet < y.kezdet ? -1 : 1);
            const volt = u.megtekintesek.filter(m => !tervezett.includes(m));
            const feladatok = u.feladatok.filter(f => !f.kesz), kesz = u.feladatok.filter(f => f.kesz);

            cel.innerHTML = `
                ${Crm.ugyfelFej(u)}
                ${Crm.kovSav(u)}
                <div class="wkLapRacs">
                    <div class="wkLapFo">
                        ${Crm.iro(u, feladatok)}
                        ${elado ? Crm.eladoIngatlana(u) : ""}
                        ${vevo ? Crm.vevoIngatlanai(u) + Crm.ajanlhato(u) : ""}
                        ${Crm.ugyfelAjanlatai(u)}
                        ${elado ? Crm.megegyezes(u) : ""}
                        ${Crm.ter ? CrmDocs.kartya(u) : ""}
                        ${Crm.idovonal(u)}
                    </div>
                    <aside class="wkLapOld">
                        <section class="wkPanel" aria-labelledby="ulProg">
                            <header><h2 id="ulProg">${Crm.t("wkSchedule")}</h2></header>
                            ${tervezett.map(m => Crm.idopontSor(m, "ugyfel")).join("")}
                            ${feladatok.map(f => Crm.feladatSor(f, { ugyfelNelkul: true, halaszt: true })).join("")}
                            ${tervezett.length || feladatok.length ? "" : `<p class="wkApro">${Crm.t("wkNothingPlanned")}</p>`}
                            <div class="wkGombok"><button type="button" class="btn btn-sm btn-outline-primary" data-m="idopont" data-ugyfel="${u.id}" data-tipus="${Crm.csakElado(u) ? "talalkozo" : "megtekintes"}"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i> ${Crm.t("wkAppointment")}</button>
                                <button type="button" class="btn btn-sm btn-outline-primary" data-m="feladat" data-ugyfel="${u.id}"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("crmTask")}</button></div>
                            ${volt.length ? `<details class="wkRegi"><summary>${Crm.t("wkPastAppointments", { n: volt.length })}</summary>${volt.map(m => Crm.idopontSor(m, "ugyfel")).join("")}</details>` : ""}
                            ${kesz.length ? `<details class="wkRegi"><summary>${Crm.t("crmDoneTasks", { n: kesz.length })}</summary>${kesz.map(f => Crm.feladatSor(f, { ugyfelNelkul: true })).join("")}</details>` : ""}
                        </section>
                        ${vevo ? Crm.mitKeres(u) : ""}
                        ${Crm.ugyfelAdatai(u)}
                    </aside>
                </div>`;

            const ujra = () => Crm.lapHash ? Crm.lapUjra() : Crm.ugyfelRajz(id, cel);
            Crm.kot(cel, ujra);
            if (Crm.ter) CrmDocs.kot(cel, u, ujra);
            Crm.iroKot(cel, u, ujra);
            Crm.kapcsKot(cel, ujra);
            Utils.aktivLatszik(cel);
            // a menüben az a lista legyen kiemelve, amelyikbe tartozik
            if (Crm.lapHash && Crm.lapMenu) Crm.lapMenu(vevo && elado ? null : elado ? "eladok" : "vevok");
            const fel = cel.querySelector("[data-felelos]");
            if (fel) fel.onchange = () => Crm.api(`/ugyfelek/${u.id}`, { method: "PATCH", body: { felelos_id: fel.value } }).then(() => { Crm.jelez(Crm.t("crmReassigned")); ujra(); }).catch(Crm.baj);
            // a Beérkezőből ide ugrott: mindjárt az iratoknál álljon meg
            if (Crm._ide) { const e = cel.querySelector("#" + Crm._ide); Crm._ide = null; if (e) requestAnimationFrame(() => e.scrollIntoView({ block: "start" })); }
            const min = cel.querySelector("[data-minden]");
            if (min) min.onclick = () => { cel.querySelector(".wkTl").classList.add("mind"); min.remove(); };
        });
    },

    // Az „hol tart ennél az ingatlannál” listák (az ügyfél és az ingatlan oldalán is)
    kapcsKot(root, ujra) {
        root.querySelectorAll("[data-kapcs]").forEach(s => s.onchange = () =>
            Crm.api(`/ugyfelek/${s.dataset.ugyfel}/ingatlan`, { method: "POST", body: { ingatlan_id: Number(s.dataset.kapcs), szerep: "erdeklodik", allapot: s.value } })
                .then(() => { Crm.jelez(Crm.t("crmSaved")); ujra(); }).catch(e => { Crm.baj(e); ujra(); }));
    },
    kapcsValaszto(ugyfelId, ingatlanId, allapot) {
        return `<label class="wkValaszt kp-${allapot}"><span class="visually-hidden">${Crm.t("wkWhere")}</span><select data-kapcs="${ingatlanId}" data-ugyfel="${ugyfelId}">${[...Crm.KAPCS, "elvetve"].map(k => `<option value="${k}" ${allapot === k ? "selected" : ""}>${Crm.t("wkKp_" + k)}</option>`).join("")}</select></label>`;
    },

    // ---------- Fejléc: ki ez, hogyan érem el, hol tart ----------
    ugyfelFej(u) {
        const esc = Crm.esc;
        const lezart = ["elvesztett", "inaktiv"].includes(u.allapot);
        const elado = Crm.eladoE(u), vevo = Crm.vevoE(u), csak = Crm.csakElado(u);
        const menu = (m, ikon, c, adat = "", oszt = "") => `<li><button type="button" class="dropdown-item ${oszt}" data-m="${m}" data-id="${u.id}" ${adat}><i class="${ikon} fa-fw" aria-hidden="true"></i> ${Crm.t(c)}</button></li>`;
        return `
            <header class="wkFej">
                <div class="wkFejNev">${Crm.avatar(u.nev, "nagy")}
                    <div><h1>${esc(u.nev)}</h1>
                        <p>${u.szerepek && u.szerepek.length ? `<span>${esc(Crm.szerepNev(u))}</span>` : ""}
                            ${u.telefon ? `<a href="tel:${esc(Crm.tel(u.telefon))}" data-m="hivas" data-id="${u.id}">${esc(u.telefon)}</a>` : ""}
                            ${Crm.tobben ? `<label class="wkValaszt"><span class="visually-hidden">${Crm.t("crmOwner")}</span><select data-felelos>${Crm.tagOpciok(u.felelos_id)}</select></label>` : ""}
                            ${(u.cimkek || []).map(c => `<span class="wkCimke">#${esc(c)}</span>`).join("")}</p></div></div>
                <div class="wkFejGomb">
                    ${u.telefon ? `<a class="btn btn-primary" href="tel:${esc(Crm.tel(u.telefon))}" data-m="hivas" data-id="${u.id}"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${Crm.t("crmCall")}</a>
                    <a class="btn btn-outline-primary" href="https://wa.me/${esc(Crm.wa(u.telefon))}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp</a>` : ""}
                    ${Crm.valodiEmail(u.email) ? `<a class="btn btn-outline-primary" href="mailto:${esc(u.email)}"><i class="fa-regular fa-envelope" aria-hidden="true"></i> <span class="csaknagy">E-mail</span></a>` : ""}
                    <button type="button" class="btn btn-outline-primary" data-m="szerk" data-id="${u.id}"><i class="fa-solid fa-pen" aria-hidden="true"></i> <span class="csaknagy">${Crm.t("crmEdit")}</span></button>
                    <div class="dropdown"><button type="button" class="wkIk keret" data-bs-toggle="dropdown" aria-expanded="false" title="${esc(Crm.t("wkMore"))}" aria-label="${esc(Crm.t("wkMore"))}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            ${lezart ? menu("fazis", "fa-solid fa-rotate-left", "wkReopen", `data-k="${u.utolso_kapcsolat ? "kapcsolat" : "uj"}"`) : `
                            ${menu("fazis", "fa-solid fa-xmark", csak ? "wkSellerGone" : "wkLost", 'data-k="elvesztett"')}
                            ${menu("fazis", "fa-regular fa-circle-pause", "wkPause", 'data-k="inaktiv"')}`}
                            ${Crm.vezeto ? `<li><hr class="dropdown-divider"></li>${menu("torol", "fa-regular fa-trash-can", "crmDelete", "", "text-danger")}` : ""}
                        </ul></div>
                </div>
            </header>
            ${lezart ? `<div class="wkZarva"><span>${Crm.t(csak ? "wkSellerClosed" : "wkClientClosed", { st: Crm.t("crmSt_" + u.allapot) })}</span><button type="button" class="btn btn-sm btn-outline-primary" data-m="fazis" data-id="${u.id}" data-k="${u.utolso_kapcsolat ? "kapcsolat" : "uj"}">${Crm.t("wkReopen")}</button></div>` : `
            ${vevo && !csak ? Crm.lepesSav(u.id, "fazis", [...Crm.NYITOTT, "nyert"].map(k => ({ k, nev: Crm.t("crmSt_" + k) })), u.allapot, Crm.t(elado ? "wkAsBuyer" : "crmStatus"), elado) : ""}
            ${elado ? Crm.eladasSav(u, vevo && !csak) : ""}`}`;
    },

    // Lépések egymás után; a lépésre kattintva oda áll
    lepesSav(id, muv, L, most, cimke, felirat = false) {
        const hol = L.findIndex(x => x.k === most);
        return `
            <div class="wkLSav">${felirat ? `<span class="wkMezoCim">${cimke}</span>` : ""}
                <ol class="wkLepesek n${L.length}" aria-label="${Crm.esc(cimke)}">
                    ${L.map((x, n) => `<li class="wkLepes ${n < hol ? "kesz" : n === hol ? "most" : ""}"><button type="button" data-m="${muv}" data-id="${id}" data-k="${x.k}" ${n === hol ? 'aria-current="step"' : ""}><span aria-hidden="true">${n < hol ? '<i class="fa-solid fa-check"></i>' : n + 1}</span><b>${x.nev}</b>${x.al ? `<small>${x.al}</small>` : ""}</button></li>`).join("")}
                </ol></div>`;
    },
    eladasSav(u, felirat = false) {
        const f = u.folyamat || {}, d = f.datumok || {};
        const lepes = f.lepes || "megkereses";
        return Crm.lepesSav(u.id, "lepes", Crm.FOLYAMAT.map(k => ({ k, nev: Crm.t("fl_" + k), al: d[k] ? Crm.esc(Crm.nap(d[k] + "T12:00")) : "" })), lepes, Crm.t("flTitle"), felirat);
    },

    // ---------- Következő lépés: egy mondat + a hozzá való gomb ----------
    kovSav(u, cimke) {
        const x = Crm.teendo(u), t = u.teendo;
        if (!t) return "";
        const id = u.id;
        const ig = (u.ingatlanai || [])[0];
        const g = (szoveg, muv, adat = "", fo = false, ikon = "") => `<button type="button" class="btn btn-sm ${fo ? "btn-primary" : "btn-outline-primary"}" data-m="${muv}" data-id="${id}" ${adat}>${ikon ? `<i class="${ikon}" aria-hidden="true"></i> ` : ""}${szoveg}</button>`;
        const hiv = fo => u.telefon ? `<a class="btn btn-sm ${fo ? "btn-primary" : "btn-outline-primary"}" href="tel:${Crm.esc(Crm.tel(u.telefon))}" data-m="hivas" data-id="${id}"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${Crm.t("crmCall")}</a>` : "";
        const ido = (tipus, c = "wkDo_book", fo = false) => g(Crm.t(c), "idopont", `data-ugyfel="${id}" data-tipus="${tipus}"${ig && tipus !== "megtekintes" ? ` data-ingatlan="${ig.id}"` : ""}`, fo, "fa-regular fa-calendar-plus");
        const fel = () => g(Crm.t("crmTask"), "feladat", `data-ugyfel="${id}"`, false, "fa-solid fa-plus");
        const gorg = (c, hova, fo = true) => g(Crm.t(c), "gorgess", `data-hova="${hova}"`, fo);

        let gombok = "";
        if (t.kod === "eredmeny") gombok = `<div class="wkGombSor kis" data-eredmeny-sor>${Crm.eredmenyGombok({ id: t.megt_id, tipus: t.tipus })}</div>`;
        else if (t.kod === "feladat_kesik" || t.kod === "feladat_ma") gombok = `${hiv(false)}<button type="button" class="btn btn-sm btn-primary" data-m="kesz" data-id="${t.feladat_id}" data-kesz="0"><i class="fa-solid fa-check" aria-hidden="true"></i> ${Crm.t("crmMarkDone")}</button>`;
        else if (t.kod === "megt_ma") gombok = `${hiv(false)}<button type="button" class="btn btn-sm btn-primary" data-m="megt" data-id="${t.megt_id}">${Crm.t("wkDo_open")}</button>`;
        else if (t.kod === "terv" && u.kov) gombok = u.kov.mi === "megt" ? `<button type="button" class="btn btn-sm btn-outline-primary" data-m="megt" data-id="${u.kov.id}">${Crm.t("wkDo_open")}</button>` : `<button type="button" class="btn btn-sm btn-outline-primary" data-m="kesz" data-id="${u.kov.id}" data-kesz="0"><i class="fa-solid fa-check" aria-hidden="true"></i> ${Crm.t("crmMarkDone")}</button>`;
        else if (t.kod === "ajanlat_valasz" || t.kod === "el_ajanlat_jott") {
            const a = (u.ajanlatok || []).find(y => y.id === t.ajanlat_id) || (() => { const v = (u.vevok || []).find(y => y.ajanlat && y.ajanlat.id === t.ajanlat_id); return { id: t.ajanlat_id, nev: v ? v.nev : "", osszeg: t.osszeg, penznem: t.penznem, ingatlan_ar: ig ? ig.ar : null }; })();
            const adat = Crm.esc(JSON.stringify({ id: a.id, nev: a.nev || u.nev, osszeg: a.osszeg, penznem: a.penznem, ingatlan_ar: a.ingatlan_ar }));
            gombok = [["elfogadva", "ofAccept", "btn-primary"], ["ellenajanlat", "ofCounter", "btn-outline-primary"], ["elutasitva", "ofReject", "btn-link"]].map(([m, c, o]) => `<button type="button" class="btn btn-sm ${o}" data-m="ajanlatvalasz" data-mit="${m}" data-adat="${adat}">${Crm.t(c)}</button>`).join("");
        }
        else gombok = ({
            hivd_uj: () => hiv(true) + ido(Crm.csakElado(u) ? "talalkozo" : "megtekintes"),
            ajanlj: () => gorg("wkDo_offer", "wkAjanlhato"),
            irat: () => gorg("wkDo_look", "crmDocs"),
            igeny: () => g(Crm.t("wkDo_wish"), "szerk", "", true) + hiv(false),
            dontes: () => hiv(true) + ido("megtekintes"),
            hideg: () => hiv(true) + fel(), tervezz: () => ido("megtekintes", "wkDo_book", true) + fel(),
            ellen_var: () => hiv(false) + fel(), adasvetel: () => ido("kozjegyzo", "wkDo_book", true),
            el_megkereses: () => ido("talalkozo", "wkDo_book", true) + hiv(false),
            el_talalkozo: () => g(Crm.t("wkDo_terms"), "feltetelek", "", true),
            el_megegyezes: () => ido("felmeres", "wkDo_book", true),
            el_felmeres: () => g(Crm.t("wkDo_signed"), "lepes", 'data-k="szerzodes"', true),
            el_hirdetes: () => (Crm.ter ? g(Crm.t("wkDo_list"), "ujhirdetes", "", true) : "") + g(Crm.t("wkDo_pick"), "ingkapcsol", 'data-szerep="tulajdonos"', !Crm.ter),
            el_portalok: () => g(Crm.t("wkDo_portals"), "portalok", "", true),
            lejart: () => g(Crm.t("wkDo_extend"), "feltetelek", "", true) + hiv(false), lejar: () => g(Crm.t("wkDo_extend"), "feltetelek", "", true) + hiv(false),
            el_nincs_erdeklodo: () => ig ? `<a class="btn btn-sm btn-primary" ${Crm.link("ingatlan", ig.id)}>${Crm.t("wkDo_whom")}</a>` + hiv(false) : hiv(true),
            el_beszamolo: () => hiv(true) + fel(),
            el_ajanlat: () => ig ? `<a class="btn btn-sm btn-primary" ${Crm.link("ingatlan", ig.id)}>${Crm.t("wkDo_offers")}</a>` + hiv(false) : hiv(true),
            el_adasvetel: () => ido("kozjegyzo", "wkDo_book", true)
        }[t.kod] || (() => ""))();

        return `
            <section class="wkKovSav ${x.szin} ${x.keso ? "keso" : ""}" aria-label="${Crm.esc(Crm.t("wkCol_next"))}">
                <i class="${x.ikon}" aria-hidden="true"></i>
                <div class="wkKTest"><span class="wkMezoCim">${cimke || Crm.t("wkCol_next")}</span><p>${Crm.esc(x.szoveg)}</p>${x.ido || x.al ? `<small>${[x.ido ? Crm.esc(Crm.mikor(x.ido)) : "", x.al ? Crm.esc(x.al) : ""].filter(Boolean).join(", ")}</small>` : ""}</div>
                <div class="wkGombok">${gombok}</div>
            </section>`;
    },

    // ---------- Mi történt? ----------
    felbe: new Map(),        // félbehagyott bejegyzések ügyfelenként
    iro(u, feladatok) {
        return `
            <form class="wkPanel wkIro" novalidate aria-labelledby="ulIro">
                <h2 id="ulIro">${Crm.t("wkLogTitle")}</h2>
                ${Crm.rogzitoHtml(u, { feladatok, tipus: "hivas" })}
                <div class="wkGombok jobbra"><button type="submit" class="btn btn-primary btn-sm">${Crm.t("crmLogSave")}</button></div>
            </form>`;
    },
    iroKot(root, u, ujra) {
        const f = root.querySelector(".wkIro");
        if (!f) return;
        Crm.rogzitoKot(f);
        const nyit = () => f.classList.add("nyitva");
        f.addEventListener("focusin", nyit); f.addEventListener("click", nyit);
        // a félbehagyott szöveg megmarad, ha közben máshova kattint és visszajön
        const sz = f.querySelector("[data-szoveg]"), kulcs = Crm.ter + ":" + u.id;
        if (Crm.felbe.has(kulcs)) { sz.value = Crm.felbe.get(kulcs); nyit(); }
        sz.addEventListener("input", () => { if (sz.value.trim()) Crm.felbe.set(kulcs, sz.value); else Crm.felbe.delete(kulcs); });
        f.onsubmit = e => {
            e.preventDefault();
            const g = f.querySelector('button[type="submit"]');
            g.disabled = true;
            Crm.rogzitoKuld(f, u).then(ok => { g.disabled = false; if (ok) { sz.value = ""; Crm.felbe.delete(kulcs); ujra(); } });
        };
    },

    // ---------- Vevő: szóba jött ingatlanok ----------
    vevoIngatlanai(u) {
        const L = u.ingatlanok.filter(i => i.szerep !== "tulajdonos");
        const el = L.filter(i => i.kapcs_allapot !== "elvetve"), nem = L.filter(i => i.kapcs_allapot === "elvetve");
        return `
            <section class="wkPanel" aria-labelledby="ulIng">
                <header><h2 id="ulIng">${Crm.t("wkHisProps")} <b>${el.length}</b></h2><button type="button" data-m="ingkapcsol" data-id="${u.id}" data-szerep="erdeklodik"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("wkAddProp")}</button></header>
                ${el.length ? `<ul class="wkIngL">${el.map(i => Crm.vevoIngSor(u, i)).join("")}</ul>` : `<p class="wkApro">${Crm.t("wkHisPropsNone")}</p>`}
                ${nem.length ? `<details class="wkRegi"><summary>${Crm.t("wkNotWanted", { n: nem.length })}</summary><ul class="wkIngL">${nem.map(i => Crm.vevoIngSor(u, i)).join("")}</ul></details>` : ""}
            </section>`;
    },
    vevoIngSor(u, i) {
        const esc = Crm.esc;
        const aj = (u.ajanlatok || []).find(a => a.ingatlan_id === i.id);
        const latta = i.latta ? `${Crm.t("wkSawOn", { mikor: esc(Crm.nap(Crm.helyi(i.latta.ido))) })}${i.latta.erdeklodes ? `, ${Crm.t("wkR_" + i.latta.erdeklodes).toLowerCase()}` : ""}${i.latta.visszajelzes ? `: ${Crm.idez(i.latta.visszajelzes)}` : ""}` : "";
        return `
            <li>
                ${Crm.ingKep(i)}
                <div class="wkIngTest"><a ${Crm.link("ingatlan", i.id)}>${esc(i.cim || "IP-" + i.id)}</a>
                    <small>${esc(Crm.ingAdat(i))}${i.eladva || i.statusz !== "aktiv" ? ` <em>${Crm.t(i.eladva ? "wkSold" : "wkNotLive")}</em>` : ""}</small>
                    ${latta ? `<small>${latta}</small>` : ""}
                    ${aj ? `<small class="ajanlat">${Crm.t("wkHisOffer", { ossz: esc(Crm.penz(aj.osszeg, aj.penznem)), st: Crm.t("ofSt_" + aj.statusz).toLowerCase() })}</small>` : ""}</div>
                ${Crm.kapcsValaszto(u.id, i.id, i.kapcs_allapot)}
                <div class="wkIkSor"><button type="button" class="wkIk" data-m="idopont" data-ugyfel="${u.id}" data-ingatlan="${i.id}" title="${esc(Crm.t("wkBookViewing"))}" aria-label="${esc(Crm.t("wkBookViewing"))}: ${esc(i.cim)}"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i></button>
                    <span class="dropdown"><button type="button" class="wkIk" data-bs-toggle="dropdown" aria-expanded="false" aria-label="${esc(Crm.t("wkMore"))}: ${esc(i.cim)}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            <li><button type="button" class="dropdown-item" data-m="ajanl" data-ugyfel="${u.id}" data-ingatlan="${i.id}">${Crm.t("wkShare")}</button></li>
                            <li><a class="dropdown-item" href="#listing/${i.id}">${Crm.t("crmOpenListing")}</a></li>
                            ${u.user_id && Crm.ter ? `<li><button type="button" class="dropdown-item" data-m="ajmeghiv" data-ugyfel="${u.id}" data-id="${i.id}">${Crm.t("mkInviteOffer")}</button></li>` : ""}
                            <li><button type="button" class="dropdown-item text-danger" data-m="levesz" data-ugyfel="${u.id}" data-id="${i.id}">${Crm.t("wkUnlink")}</button></li>
                        </ul></span></div>
            </li>`;
    },

    // ---------- Vevő: amit még ajánlhatsz neki ----------
    ajanlhato(u) {
        if (!Crm.NYITOTT.includes(u.allapot)) return "";
        const L = u.illeszkedo || [], i = u.igeny || {};
        const eleg = i.ar_max || i.szoba_min || i.nm_min || i.kerulet;
        if (!eleg) return `<section class="wkPanel"><header><h2>${Crm.t("wkCanOffer")}</h2></header><p class="wkApro">${Crm.t("wkCanOfferWish")} <button type="button" class="wkSzovegGomb" data-m="szerk" data-id="${u.id}">${Crm.t("wkDo_wish")}</button></p></section>`;
        return `
            <section class="wkPanel" id="wkAjanlhato" aria-labelledby="ulAj">
                <header><h2 id="ulAj">${Crm.t("wkCanOffer")} <b>${L.length}</b></h2></header>
                ${L.length ? `<ul class="wkIngL">${L.map(x => `
                    <li>${Crm.ingKep(x)}
                        <div class="wkIngTest"><a ${Crm.link("ingatlan", x.id)}>${Crm.esc(x.cim || "IP-" + x.id)}</a><small>${Crm.esc(Crm.ingAdat(x))}</small></div>
                        <button type="button" class="btn btn-sm btn-outline-primary" data-m="ajanl" data-ugyfel="${u.id}" data-ingatlan="${x.id}"><i class="fa-regular fa-paper-plane" aria-hidden="true"></i> ${Crm.t("wkShare")}</button></li>`).join("")}</ul>` : `<p class="wkApro">${Crm.t("wkCanOfferNone")}</p>`}
            </section>`;
    },

    ugyfelAjanlatai(u) {
        // ami egyik felsorolt ingatlanhoz sem köthető, vagy még válaszra vár: részletesen
        const L = (u.ajanlatok || []).filter(a => ["uj", "megnezve", "ellenajanlat"].includes(a.statusz) || !(u.ingatlanok || []).some(i => i.id === a.ingatlan_id));
        return L.length ? `<section class="wkPanel" aria-labelledby="ulOf"><header><h2 id="ulOf">${Crm.t("ofOffers")} <b>${L.length}</b></h2></header>${L.map(a => Crm.ajanlatSor({ ...a, nev: a.nev || u.nev })).join("")}</section>` : "";
    },

    // ---------- Eladó: az ingatlana és az érdeklődők ----------
    eladoIngatlana(u) {
        const esc = Crm.esc;
        const L = u.ingatlanok.filter(i => i.szerep === "tulajdonos").map(i => ({ ...i, ...((u.ingatlanai || []).find(x => x.id === i.id) || {}) }));
        return `
            <section class="wkPanel" aria-labelledby="ulSaj">
                <header><h2 id="ulSaj">${Crm.t("lapProp")}</h2><button type="button" data-m="ingkapcsol" data-id="${u.id}" data-szerep="tulajdonos"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("wkAddProp")}</button></header>
                ${L.length ? L.map(i => `
                    <article class="wkIngKartya">
                        ${Crm.ingKep(i, "wkKep nagy")}
                        <div class="wkIngTest"><a ${Crm.link("ingatlan", i.id)}>${esc(i.cim || "IP-" + i.id)}</a>
                            <small>${esc([`IP-${i.id}`, Crm.ingAdat(i)].filter(Boolean).join(", "))}${i.eladva || i.statusz !== "aktiv" ? ` <em>${Crm.t(i.eladva ? "wkSold" : "wkNotLive")}</em>` : ""}</small>
                            <p class="wkSzamok"><span><b>${i.erdeklodo || 0}</b> ${Crm.t("wkStat_interested")}</span><span><b>${i.megnezte || 0}</b> ${Crm.t("wkStat_viewed")}</span><span><b>${i.ajanlat ? esc(Crm.penz(i.ajanlat.osszeg, i.ajanlat.penznem)) : "–"}</b> ${Crm.t("wkStat_offer")}</span></p></div>
                        <div class="wkIkSor"><a class="btn btn-sm btn-outline-primary" ${Crm.link("ingatlan", i.id)}>${Crm.t("wkDo_open")}</a>
                            <span class="dropdown"><button type="button" class="wkIk" data-bs-toggle="dropdown" aria-expanded="false" aria-label="${esc(Crm.t("wkMore"))}: ${esc(i.cim)}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>
                                <ul class="dropdown-menu dropdown-menu-end"><li><a class="dropdown-item" href="#listing/${i.id}">${Crm.t("crmOpenListing")}</a></li>
                                <li><button type="button" class="dropdown-item text-danger" data-m="levesz" data-ugyfel="${u.id}" data-id="${i.id}">${Crm.t("wkUnlink")}</button></li></ul></span></div>
                    </article>`).join("") + Crm.erdeklodok(u, L)
                    : `<p class="wkApro">${Crm.t("wkSellerNoProp")}</p><div class="wkGombok">${Crm.ter ? `<button type="button" class="btn btn-sm btn-primary" data-m="ujhirdetes" data-id="${u.id}"><i class="fa-solid fa-house-medical" aria-hidden="true"></i> ${Crm.t("wkDo_list")}</button>` : ""}<button type="button" class="btn btn-sm btn-outline-primary" data-m="ingkapcsol" data-id="${u.id}" data-szerep="tulajdonos">${Crm.t("wkDo_pick")}</button></div>`}
            </section>`;
    },
    // Rövid lista: kik nézik az ingatlanát (a teljes az ingatlan oldalán)
    erdeklodok(u, ingatlanok) {
        const L = (u.vevok || []).filter(v => v.kapcs_allapot !== "elvetve");
        if (!L.length) return `<p class="wkApro">${Crm.t("wkNoInterestedYet")}</p>`;
        return `
            <h3>${Crm.t("wkInterested")} <b>${L.length}</b></h3>
            <ul class="wkErd">${L.slice(0, 6).map(v => `
                <li><a ${Crm.link("ugyfel", v.id)}>${Crm.esc(v.nev)}</a><span class="kp kp-${v.kapcs_allapot}">${Crm.t("wkKp_" + v.kapcs_allapot)}</span>
                    <small>${[v.ajanlat && ["uj", "megnezve", "ellenajanlat", "elfogadva"].includes(v.ajanlat.statusz) ? `<b>${Crm.esc(Crm.penz(v.ajanlat.osszeg, v.ajanlat.penznem))}</b>` : "", v.latta ? `${Crm.esc(Crm.nap(Crm.helyi(v.latta.ido)))}${v.latta.erdeklodes ? `, ${Crm.t("wkR_" + v.latta.erdeklodes).toLowerCase()}` : ""}` : ""].filter(Boolean).join(" · ")}</small></li>`).join("")}</ul>
            ${L.length > 6 && ingatlanok[0] ? `<a class="wkMeg" ${Crm.link("ingatlan", ingatlanok[0].id)}>${Crm.t("wkShowMore", { n: L.length - 6 })}</a>` : ""}`;
    },

    // ---------- Eladó: miben egyeztetek meg, és hol van meghirdetve ----------
    megegyezes(u) {
        const esc = Crm.esc;
        const f = u.folyamat || {}, t = f.feltetelek || {}, P = f.portalok || [];
        const lejar = t.lejar ? Crm.napKul(t.lejar + "T12:00") : null;
        const sor = (c, v, o = "") => v ? `<div class="${o}"><dt>${Crm.t(c)}</dt><dd>${v}</dd></div>` : "";
        const van = t.ar || t.jutalek || t.lejar || t.vallalas || t.igeny || t.kizarolagos;
        return `
            <section class="wkPanel" aria-labelledby="ulMeg">
                <header><h2 id="ulMeg">${Crm.t("flTerms")}</h2><button type="button" data-m="feltetelek" data-id="${u.id}"><i class="fa-solid fa-pen" aria-hidden="true"></i> ${Crm.t(van ? "crmEdit" : "wkFill")}</button></header>
                ${van ? `<dl class="wkFelt">${sor("flPrice", t.ar ? esc(Crm.penz(t.ar, t.penznem)) : "")}${sor("flCommission", t.jutalek ? esc(Utils.num(t.jutalek, t.jutalek % 1 ? 1 : 0)) + "%" : "")}${sor("flUntil", t.lejar ? `${esc(Crm.nap(t.lejar + "T12:00"))}${lejar !== null && lejar <= 30 ? ` <em>${lejar < 0 ? Crm.t("wkExpired") : Crm.t("wkDaysLeft", { n: lejar })}</em>` : ""}` : "", lejar !== null && lejar <= 14 ? "figyel" : "")}${sor("wkMandateKind", Crm.t(t.kizarolagos ? "wkExclusive" : "wkNonExclusive"))}${sor("flIDo", esc(t.vallalas), "teli")}${sor("flTheyWant", esc(t.igeny), "teli")}</dl>` : `<p class="wkApro">${Crm.t("flNoTerms")}</p>`}
                <div class="wkPortal"><h3>${Crm.t("flWhere")}</h3>
                    ${P.length ? `<ul>${P.map(p => `<li>${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener nofollow">${esc(p.nev)} <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i></a>` : `<span>${esc(p.nev)}</span>`}</li>`).join("")}</ul>` : `<p class="wkApro">${Crm.t("wkNoPortals")}</p>`}
                    <button type="button" class="wkSzovegGomb" data-m="portalok" data-id="${u.id}">${Crm.t(P.length ? "crmEdit" : "wkDo_portals")}</button></div>
            </section>`;
    },

    // ---------- Jobb oldal ----------
    mitKeres(u) {
        const i = u.igeny || {};
        const S = [["crmDeal", i.ugylet ? Crm.t(i.ugylet === "kiado" ? "wkRents" : "wkBuys") : ""], ["crmType", i.tipus ? Types.label(i.tipus) : ""],
            ["crmCity", [i.varos ? CityManager.displayName(i.varos) : "", i.kerulet ? CityManager.keruletLabel(i.kerulet, i.varos) : ""].filter(Boolean).join(", ")],
            ["wkBudget", i.ar_min && i.ar_max ? `${Utils.eur(i.ar_min)} – ${Utils.eur(i.ar_max)}` : i.ar_max ? Crm.t("wkMaxPrice", { ar: Utils.eur(i.ar_max) }) : i.ar_min ? Crm.t("wkMinPrice", { ar: Utils.eur(i.ar_min) }) : ""],
            ["wkSize", [i.szoba_min ? `${i.szoba_min}+ ${Crm.t("crmRooms")}` : "", i.nm_min ? `${i.nm_min}+ m²` : ""].filter(Boolean).join(", ")]].filter(x => x[1]);
        return `
            <section class="wkPanel" aria-labelledby="ulKer">
                <header><h2 id="ulKer">${Crm.t("crmWish")}</h2><button type="button" data-m="szerk" data-id="${u.id}"><i class="fa-solid fa-pen" aria-hidden="true"></i> ${Crm.t(S.length ? "crmEdit" : "wkFill")}</button></header>
                ${S.length ? `<dl class="wkDl">${S.map(([c, v]) => `<div><dt>${Crm.t(c)}</dt><dd>${Crm.esc(v)}</dd></div>`).join("")}</dl>` : `<p class="wkApro">${Crm.t("crmWishNone")}</p>`}
                ${i.megjegyzes ? `<p class="wkJegyzet">${Crm.esc(i.megjegyzes)}</p>` : ""}
            </section>`;
    },
    ugyfelAdatai(u) {
        const esc = Crm.esc;
        const S = [["crmPhone", u.telefon ? `<a href="tel:${esc(Crm.tel(u.telefon))}">${esc(u.telefon)}</a>` : ""], ["crmPhone2", u.telefon2 ? `<a href="tel:${esc(Crm.tel(u.telefon2))}">${esc(u.telefon2)}</a>` : ""],
            ["crmEmail", Crm.valodiEmail(u.email) ? `<a href="mailto:${esc(u.email)}">${esc(u.email)}</a>` : ""], ["crmAddress", esc(u.cim)], ["crmPrefContact", u.kapcsolat_mod ? Crm.t("crmMod_" + u.kapcsolat_mod) : ""],
            ["crmSource", u.forras ? Crm.t("crmSrc_" + u.forras) : ""], ["crmCreated", esc(Crm.nap(u.created_at))], ["crmLastContact", u.utolso_kapcsolat ? esc(Crm.ota(u.utolso_kapcsolat)) : Crm.t("wkNotYet")],
            ["wkConsent", u.hozzajarulas ? Crm.t("wkConsentYes", { d: esc(Crm.nap(u.hozzajarulas)) }) : `<span class="figyel">${Crm.t("wkConsentNo")}</span>`]].filter(x => x[1]);
        return `
            <section class="wkPanel" aria-labelledby="ulAd">
                <header><h2 id="ulAd">${Crm.t("crmData")}</h2></header>
                ${u.jegyzet ? `<p class="wkJegyzet">${esc(u.jegyzet)}</p>` : ""}
                <dl class="wkDl">${S.map(([c, v]) => `<div><dt>${Crm.t(c)}</dt><dd>${v}</dd></div>`).join("")}</dl>
            </section>`;
    },

    // Egy időpont sora (mezo: „ugyfel” oldalán az ingatlan a fontos, „ingatlan” oldalán az ügyfél)
    idopontSor(m, mezo) {
        const esc = Crm.esc;
        const kire = mezo === "ugyfel" ? m.ingatlan_cim || m.hely : m.ugyfel_nev;
        const st = m.statusz === "tervezett" ? (m.elmult ? `<em>${Crm.t("wkNoResult")}</em>` : "") : `<span>${Crm.t("crmVSt_" + m.statusz)}${m.erdeklodes ? `, ${Crm.t("wkR_" + m.erdeklodes).toLowerCase()}` : ""}</span>`;
        return `
            <button type="button" class="wkSor idopont ${m.statusz}" data-m="megt" data-id="${m.id}">
                <span class="wkSorIk" aria-hidden="true"><i class="${Crm.tipusIkon(m.tipus)}"></i></span>
                <span class="wkSorTest"><b class="wkSorCim">${esc(Crm.mikor(m.kezdet))}</b>
                    <span class="wkSorAl"><span>${[Crm.t("evT_" + m.tipus), kire ? esc(kire) : ""].filter(Boolean).join(": ")}</span>${st}${m.visszajelzes ? `<span>${Crm.idez(m.visszajelzes, 120)}</span>` : ""}</span></span>
            </button>`;
    },

    // ===================== ELŐZMÉNYEK =====================

    idovonal(u) {
        const L = u.tevekenysegek || [];
        const ALAP = 8;
        return `
            <section class="wkPanel" aria-labelledby="ulTl">
                <header><h2 id="ulTl">${Crm.t("wkHistory")}</h2></header>
                ${L.length ? `<ol class="wkTl">${L.map((t, n) => `
                    <li class="${t.tipus === "rendszer" ? "rendszer" : ""} ${n >= ALAP ? "tobb" : ""}">
                        <span class="wkTlIk" aria-hidden="true"><i class="${(Crm.TEV.find(x => x.k === t.tipus) || { ikon: "fa-solid fa-circle" }).ikon}"></i></span>
                        <div><p><b>${Crm.tevCim(t)}</b> <time title="${Crm.esc(new Date(t.created_at).toLocaleString(Utils.locale()))}">${Crm.esc(Crm.ota(t.created_at))}</time>${t.user_nev && Crm.tobben ? ` <span>${Crm.esc(t.user_nev)}</span>` : ""}
                            ${t.tipus !== "rendszer" && t.user_id && (Crm.vezeto || t.user_id === Crm.en) ? `<button type="button" class="wkIk kicsi" data-m="tevtorol" data-id="${t.id}" data-ugyfel="${u.id}" title="${Crm.esc(Crm.t("crmDelete"))}" aria-label="${Crm.esc(Crm.t("crmDelete"))}"><i class="fa-regular fa-trash-can" aria-hidden="true"></i></button>` : ""}</p>
                            ${t.tipus !== "rendszer" && Crm.tevSzoveg(t) ? `<p class="szoveg">${Crm.tevSzoveg(t)}</p>` : ""}
                            ${t.ingatlan_id ? `<small>${Crm.ingLink(t.ingatlan_id, t.ingatlan_cim)}</small>` : ""}</div>
                    </li>`).join("")}</ol>${L.length > ALAP ? `<button type="button" class="wkMeg" data-minden>${Crm.t("wkShowMore", { n: L.length - ALAP })}</button>` : ""}` : `<p class="wkApro">${Crm.t("crmRecentNone")}</p>`}
            </section>`;
    },

    // A bejegyzés szövege: az elején a jelölés (hívás kimenetele, érdeklődés) lefordítva
    tevSzoveg(t) {
        const m = String(t.szoveg || "").match(/^\[(nagyon|talan|nem|beszelt|nem_vette_fel|visszahiv)\]\s*(.*)$/s);
        if (!m) return t.szoveg === "–" ? "" : Crm.esc(t.szoveg);
        const jel = Crm.t(["nagyon", "talan", "nem"].includes(m[1]) ? "wkR_" + m[1] : "wkK_" + m[1]);
        const sz = m[2] === "–" ? "" : m[2];
        return `<b>${jel}</b>${sz ? `. ${Crm.esc(sz)}` : ""}`;
    },

    // Az idővonal sorának címe (a rendszer-bejegyzések szövegesen)
    tevCim(t) {
        if (t.tipus !== "rendszer") return Crm.t("crmTev_" + t.tipus);
        const s = String(t.szoveg || "");
        const ket = (n, elo) => { const [a, b] = s.slice(n).split(">"); return { a: Crm.t(elo + a), b: Crm.t(elo + b) }; };
        const fix = { letrehozva: "crmSys_created", letrehozva_uzenetbol: "crmSys_fromMsg", letrehozva_ajanlatbol: "ofSys_created", letrehozva_megtekintesbol: "mkSys_created", letrehozva_hivasbol: "mkSys_fromCall", mk_lemondva: "mkSys_cancelled", ajanlat_meghivo: "mkSys_invited", ajanlat_visszavonva: "ofSys_withdrawn" }[s];
        if (fix) return Crm.t(fix);
        if (s.startsWith("allapot:")) return Crm.t("wkSys_status", ket(8, "crmSt_"));
        if (s.startsWith("folyamat:")) return Crm.t("wkSys_step", ket(9, "fl_"));
        if (s.startsWith("folyamat_auto:")) return Crm.t("wkSys_stepAuto", ket(14, "fl_"));
        if (s.startsWith("felelos:")) { const id = s.slice(8); return id ? Crm.t("crmSys_owner", { nev: Crm.esc(Crm.tagNev(id) || "#" + id) }) : Crm.t("crmSys_ownerNone"); }
        if (s.startsWith("ingatlan:")) { const [, szerep, all] = s.split(":"); return szerep === "tulajdonos" ? Crm.t("wkSys_owns") : Crm.t("wkSys_prop", { mi: Crm.t("wkKp_" + (all || "uj")) }); }
        if (s.startsWith("ajanlat_")) { const [st, ossz] = s.slice(8).split(":"); return Crm.t("ofSys_" + st) + (ossz ? `: ${Crm.esc(ossz)}` : ""); }
        if (s.startsWith("irat_feltoltve:")) { const [, kulcs, ...nev] = s.split(":"); return Crm.t("dcSys_uploaded", { nev: kulcs ? CrmDocs.nev({ kulcs, nev: nev.join(":") }) : Crm.esc(nev.join(":")) }); }
        if (s.startsWith("megt_terv:")) return Crm.t("wkSys_booked", { mi: Crm.t("evT_megtekintes"), mikor: Crm.esc(Crm.mikorRegi(s.slice(10))) });
        if (s.startsWith("ido_terv:")) { const [, tipus, ...ido] = s.split(":"); return Crm.t("wkSys_booked", { mi: Crm.t("evT_" + tipus), mikor: Crm.esc(Crm.mikorRegi(ido.join(":"))) }); }
        const utana = i => s.includes(":") ? `: ${Crm.esc(s.split(":").slice(i).join(":"))}` : "";
        if (s.startsWith("megt_elmaradt")) return Crm.t("crmSys_viewMissed") + utana(1);
        if (s.startsWith("megt_lemondva")) return Crm.t("crmSys_viewCancelled") + utana(1);
        if (s.startsWith("feladat:")) return Crm.t("crmSys_task", { cim: Crm.esc(s.slice(8)) });
        if (s.startsWith("kesz:")) return Crm.t("crmSys_done", { cim: Crm.esc(s.slice(5)) });
        return Crm.esc(s);
    },
    // Előzményben mindig dátummal („dec. 28., 10:00”), mert a „holnap” később már nem igaz
    mikorRegi(h) { const x = Crm.helyi(h); return x ? `${Crm.nap(x)} ${Crm.hhmm(x)}` : ""; },

    // ===================== ABLAKOK: megegyezés, portálok, ingatlan hozzákötése =====================

    folyamatMent(id, adat, ujra, uzenet) {
        return Crm.api(`/ugyfelek/${id}/folyamat`, { method: "PUT", body: adat }).then(v => { Crm.jelez(uzenet || Crm.t("crmSaved")); if (ujra) ujra(); return v; });
    },

    feltetelekSzerk(u, ujra) {
        const f = u.folyamat || {}, t = f.feltetelek || {}, esc = Crm.esc;
        const lepes = f.lepes || "megkereses";
        const a = Crm.ablak("wkFelt", {
            cim: Crm.t("flTerms"), fokusz: "#ftAr",
            test: `
                <div class="wkUrlap">
                    <div class="wkMezo"><label for="ftAr">${Crm.t("flPrice")}</label><div class="input-group"><input class="form-control" id="ftAr" type="number" inputmode="decimal" min="0" step="any" value="${esc(t.ar)}"><select class="form-select" id="ftPenz" aria-label="${esc(Crm.t("flCurrency"))}"><option ${t.penznem !== "RON" ? "selected" : ""}>EUR</option><option ${t.penznem === "RON" ? "selected" : ""}>RON</option></select></div></div>
                    <div class="wkMezo"><label for="ftJut">${Crm.t("flCommission")}</label><div class="input-group"><input class="form-control" id="ftJut" type="number" inputmode="decimal" min="0" max="100" step="any" value="${esc(t.jutalek)}"><span class="input-group-text">%</span></div></div>
                    <div class="wkMezo"><label for="ftLejar">${Crm.t("flUntil")}</label><input class="form-control" id="ftLejar" type="date" value="${esc(t.lejar)}">
                        <div class="wkGombSor kis mt-1">${[3, 6, 12].map(n => `<button type="button" class="wkChip" data-ho="${n}">+${n} ${Crm.t("wkMonths")}</button>`).join("")}</div></div>
                    <div class="wkMezo"><span class="wkMezoCim">${Crm.t("wkMandateKind")}</span>${Crm.gombok("ftKiz", [["1", Crm.t("wkExclusive")], ["", Crm.t("wkNonExclusive")]], t.kizarolagos ? "1" : "", "kis")}</div>
                    <div class="wkMezo teli"><label for="ftVall">${Crm.t("flIDo")}</label><textarea class="form-control" id="ftVall" rows="2" maxlength="2000" placeholder="${esc(Crm.t("flIDoPh"))}">${esc(t.vallalas)}</textarea></div>
                    <div class="wkMezo teli"><label for="ftIgeny">${Crm.t("flTheyWant")}</label><textarea class="form-control" id="ftIgeny" rows="2" maxlength="2000" placeholder="${esc(Crm.t("flTheyWantPh"))}">${esc(t.igeny)}</textarea></div>
                </div>${Crm.hibaSor()}`,
            lab: Crm.mentGomb(),
            form: () => {
                const adat = { feltetelek: { ar: a.$("#ftAr").value, penznem: a.$("#ftPenz").value, jutalek: a.$("#ftJut").value, lejar: a.$("#ftLejar").value, kizarolagos: !!(a.$('input[name="ftKiz"]:checked') || {}).value, vallalas: a.$("#ftVall").value, igeny: a.$("#ftIgeny").value } };
                // ha a találkozó után írják be: ezzel megvan az egyezés
                if (["megkereses", "talalkozo"].includes(lepes) && (adat.feltetelek.ar || adat.feltetelek.jutalek)) adat.lepes = "megegyezes";
                a.$("#wkMent").disabled = true;
                Crm.folyamatMent(u.id, adat, ujra).then(() => a.modal.hide()).catch(e => { a.$("#wkMent").disabled = false; a.$("#wkHiba").textContent = Crm.hiba(e); a.$("#wkHiba").hidden = false; });
            }
        });
        a.$$("[data-ho]").forEach(b => b.onclick = () => { const d = new Date(); d.setMonth(d.getMonth() + Number(b.dataset.ho)); a.$("#ftLejar").value = Crm.ymd(d); });
    },

    portalokSzerk(u, ujra) {
        const f = u.folyamat || {}, P = f.portalok || [], esc = Crm.esc;
        const lepes = f.lepes || "megkereses";
        const a = Crm.ablak("wkPortal", {
            cim: Crm.t("flWhere"),
            test: `<p class="wkApro">${Crm.t("flWhereHelp")}</p><div class="wkPortalL">${[...new Set([...Crm.PORTALOK, ...P.map(p => p.nev)])].map((nev, n) => {
                const p = P.find(x => x.nev === nev);
                return `<div><label class="form-check"><input class="form-check-input" type="checkbox" value="${esc(nev)}" ${p ? "checked" : ""}><span class="form-check-label">${esc(nev)}</span></label><input class="form-control form-control-sm" type="url" inputmode="url" autocomplete="off" spellcheck="false" value="${esc(p && p.link)}" placeholder="https://… (${esc(Crm.t("flLinkOpt"))})" aria-label="${esc(nev)} link"></div>`;
            }).join("")}</div>${Crm.hibaSor()}`,
            lab: Crm.mentGomb(),
            form: () => {
                const L = a.$$(".wkPortalL > div").filter(d => d.querySelector("input[type=checkbox]").checked).map(d => ({ nev: d.querySelector("input[type=checkbox]").value, link: d.querySelector("input[type=url]").value.trim() }));
                a.$("#wkMent").disabled = true;
                Crm.folyamatMent(u.id, { portalok: L, ...(L.length && Crm.FOLYAMAT.indexOf(lepes) < Crm.FOLYAMAT.indexOf("hirdetve") ? { lepes: "hirdetve" } : {}) }, ujra).then(() => a.modal.hide()).catch(e => { a.$("#wkMent").disabled = false; Crm.baj(e); });
            }
        });
        a.$$("input[type=url]").forEach(i => i.oninput = () => { if (i.value.trim()) i.closest("div").querySelector("input[type=checkbox]").checked = true; });
    },

    // Ingatlan hozzákötése az ügyfélhez (vevőnél: szóba jött, eladónál: az övé)
    ingatlanKapcsolo(ugyfelId, szerep, ujra) {
        const a = Crm.ablak("wkIngKap", { cim: Crm.t(szerep === "tulajdonos" ? "wkPickOwned" : "wkPickInterested"), test: `<div id="ikIng"></div><p class="wkApro mt-2">${Crm.t(szerep === "tulajdonos" ? "wkPickOwnedHelp" : "wkPickInterestedHelp")}</p>` });
        const v = Crm.valaszto(a.$("#ikIng"), { hely: Crm.t("wkPickListing"), keres: Crm.keresIngatlan, valt: i => {
            if (!i) return;
            Crm.api(`/ugyfelek/${ugyfelId}/ingatlan`, { method: "POST", body: { ingatlan_id: i.id, szerep } }).then(() => { a.modal.hide(); Crm.jelez(Crm.t("crmSaved")); ujra(); }).catch(Crm.baj);
        } });
        a.el.addEventListener("shown.bs.modal", () => v.fokusz(), { once: true });
    }

});

Object.assign(Crm.MUV, {
    szerk: (b, ujra) => Crm.ugyfelSzerk(Crm.U.get(Number(b.dataset.id)), ujra),
    torol: b => {
        const u = Crm.U.get(Number(b.dataset.id));
        Crm.kerdez(Crm.t("crmDeleteConfirm", { nev: u.nev }), { ok: Crm.t("crmDelete"), veszely: true }).then(ok => { if (ok) Crm.ugyfelTorol(u); });
    },
    fazis: (b, ujra) => {
        const u = Crm.U.get(Number(b.dataset.id)), k = b.dataset.k;
        if (!u || u.allapot === k) return;
        const regi = u.allapot;
        const kuld = x => Crm.api(`/ugyfelek/${u.id}`, { method: "PATCH", body: { allapot: x } });
        kuld(k).then(() => { Crm.jelez(Crm.t("crmStatusSaved", { st: Crm.t("crmSt_" + k) }), { vissza: () => kuld(regi).then(ujra).catch(Crm.baj) }); ujra(); }).catch(Crm.baj);
    },
    lepes: (b, ujra) => {
        const u = Crm.U.get(Number(b.dataset.id)), k = b.dataset.k;
        const regi = (u && u.folyamat && u.folyamat.lepes) || "megkereses";
        if (!u || regi === k) return;
        const kuld = x => Crm.api(`/ugyfelek/${u.id}/folyamat`, { method: "PUT", body: { lepes: x } });
        kuld(k).then(() => { Crm.jelez(Crm.t("crmStatusSaved", { st: Crm.t("fl_" + k) }), { vissza: () => kuld(regi).then(ujra).catch(Crm.baj) }); ujra(); }).catch(Crm.baj);
    },
    gorgess: b => { const e = document.getElementById(b.dataset.hova); if (e) e.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); },
    feltetelek: (b, ujra) => Crm.feltetelekSzerk(Crm.U.get(Number(b.dataset.id)), ujra),
    portalok: (b, ujra) => Crm.portalokSzerk(Crm.U.get(Number(b.dataset.id)), ujra),
    ujhirdetes: b => Crm.ujHirdetes(Number(b.dataset.id)),
    ingkapcsol: (b, ujra) => Crm.ingatlanKapcsolo(b.dataset.id, b.dataset.szerep, ujra),
    levesz: (b, ujra) => Crm.kerdez(Crm.t("crmUnlinkConfirm")).then(ok => { if (ok) Crm.api(`/ugyfelek/${b.dataset.ugyfel}/ingatlan/${b.dataset.id}`, { method: "DELETE" }).then(ujra).catch(Crm.baj); }),
    ajmeghiv: (b, ujra) => Crm.kerdez(Crm.t("mkInviteOfferConfirm")).then(ok => { if (ok) Crm.api(`/ugyfelek/${b.dataset.ugyfel}/ajanlat-engedely`, { method: "POST", body: { ingatlan_id: Number(b.dataset.id) } }).then(() => { Crm.jelez(Crm.t("mkInviteOfferSent")); ujra(); }).catch(Crm.baj); }),
    tevtorol: (b, ujra) => Crm.kerdez(Crm.t("crmDeleteEntry"), { ok: Crm.t("crmDelete"), veszely: true }).then(ok => { if (ok) Crm.api(`/ugyfelek/${b.dataset.ugyfel}/tevekenyseg/${b.dataset.id}`, { method: "DELETE" }).then(ujra).catch(Crm.baj); })
});
