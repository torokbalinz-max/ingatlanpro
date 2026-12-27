// ============================================================
//  Ma: mit csináljak most?
//
//  Balra a teendők, sürgősség szerint:
//    1. Válaszra várnak    megtekintés-kérés, ajánlat, üzenet, „hívom” jelzés –
//                          mind helyben elintézhető, nem kell sehova átmenni
//    2. Teendők            ami késik és ami mára szól; az elmúlt időpontoknál egy
//                          koppintás, hogy hogy sikerült
//    3. Ne essenek ki      akiknél nincs betervezve semmi: mit érdemes tenni
//  Jobbra a nap programja, és hogy hány vevő / eladó hol tart.
//
//  Beérkező: ugyanezek a megkeresések szűrve, és a már elintézettek is.
// ============================================================

Object.assign(Crm, {

    javaslatMind: false,

    ma(body) {
        Crm.tolt(body, "ma", Crm.api("/ma"), d => {
            const esc = Crm.esc;
            Crm.jegyez(d.javaslatok);
            const ki = L => L.forEach(m => Crm.jegyez([{ id: m.ugyfel_id, nev: m.ugyfel_nev, telefon: m.ugyfel_telefon, szerepek: m.ugyfel_szerepek }]));
            ki(d.program); ki(d.lezaratlan); ki(d.feladatok.filter(f => f.ugyfel_id));

            const var_ = Crm.bejovok(d);
            const teendo = [...d.lezaratlan.map(Crm.eredmenySor), ...d.feladatok.map(f => Crm.feladatSor(f, { halaszt: true }))];
            const jav = Crm.javaslatMind ? d.javaslatok : d.javaslatok.slice(0, 5);
            const semmi = !var_.length && !teendo.length && !d.javaslatok.length;
            const uj = !d.allas.vevo_db && !d.allas.elado_db && !d.allas.vevo.nyert && !var_.length;

            body.innerHTML = `
                <div class="wkMa">
                    <div class="wkMaFo">
                        ${uj ? Crm.kezdoHtml() : ""}
                        ${var_.length ? `
                        <section class="wkPanel fontos" aria-labelledby="maVar">
                            <header><h2 id="maVar">${Crm.t("wkWaiting")} <b>${var_.length}</b></h2>${Crm.beagyazott ? `<a href="#iroda/${Crm.ter}:beerkezo">${Crm.t("wkEarlier")}</a>` : `<button type="button" data-nez="beerkezo">${Crm.t("wkEarlier")}</button>`}</header>
                            ${var_.join("")}
                        </section>` : ""}
                        ${teendo.length ? `
                        <section class="wkPanel" aria-labelledby="maTeendo">
                            <header><h2 id="maTeendo">${Crm.t("wkTodo")} <b>${teendo.length}</b></h2>${Crm.nezLink("feladatok", Crm.t("wkAllTasks"))}</header>
                            ${teendo.join("")}
                        </section>` : ""}
                        ${d.javaslatok.length ? `
                        <section class="wkPanel" aria-labelledby="maJav">
                            <header><h2 id="maJav">${Crm.t("wkSuggest")} <b>${d.javaslat_db}</b></h2><p>${Crm.t("wkSuggestHelp")}</p></header>
                            ${jav.map(Crm.javaslatSor).join("")}
                            ${d.javaslatok.length > jav.length ? `<button type="button" class="wkMeg" data-mind>${Crm.t("wkShowMore", { n: d.javaslatok.length - jav.length })}</button>` : ""}
                        </section>` : ""}
                        ${semmi && !uj ? `<section class="wkPanel">${Crm.ures("fa-solid fa-mug-hot", Crm.t("wkAllDone"), Crm.t("wkAllDoneHint"))}</section>` : ""}
                    </div>
                    <aside class="wkMaOld">
                        ${Crm.programHtml(d.program)}
                        ${uj ? "" : Crm.allasHtml(d.allas)}
                        <div id="maHird"></div>
                        ${d.tevekenysegek.length ? `
                        <details class="wkPanel wkZart"><summary><h2>${Crm.t("wkRecent")}</h2></summary>
                            <ul class="wkNaploMini">${d.tevekenysegek.map(t => `<li><a ${Crm.link("ugyfel", t.ugyfel_id)}>${esc(t.ugyfel_nev)}</a> <span>${Crm.tevCim(t)}</span> <time>${Crm.ota(t.created_at)}</time></li>`).join("")}</ul>
                        </details>` : ""}
                    </aside>
                </div>`;
            Crm.kot(body);
            Crm.nezKot(body);
            const m = body.querySelector("[data-mind]");
            if (m) m.onclick = () => { Crm.javaslatMind = true; Crm.ma(body); };
            // a munkaterület ide írja a hirdetések gondjait (js/agency/agencyPage.js)
            if (Crm.maKiegeszit) Crm.maKiegeszit(body.querySelector("#maHird"), body);
        });
    },

    // Más nézetre: a munkaterületen link, az adminban gomb
    nezLink(nezet, szoveg, osztaly = "") {
        return Crm.beagyazott ? `<a class="${osztaly}" href="#iroda/${Crm.ter}:${nezet}">${szoveg}</a>` : `<button type="button" class="${osztaly}" data-nez="${nezet}">${szoveg}</button>`;
    },
    nezKot(root) {
        root.querySelectorAll("[data-nez]").forEach(b => b.onclick = () => { Crm.nezet = b.dataset.nez; Crm.adminKeret(); });
        // „Vevők: Keres 9” → a lista arra a fázisra szűrve
        root.querySelectorAll("[data-fazisra]").forEach(b => b.onclick = () => {
            const [kor, fazis] = b.dataset.fazisra.split(":");
            Crm.alapSzuro(kor);
            Crm.szuro[kor].allapot = fazis;
            if (Crm.beagyazott) location.hash = `#iroda/${Crm.ter}:${kor === "vevo" ? "vevok" : "eladok"}`;
            else { Crm.nezet = kor === "vevo" ? "vevok" : "eladok"; Crm.adminKeret(); }
        });
    },

    kezdoHtml() {
        return `
            <section class="wkPanel wkKezdo">
                <h2>${Crm.t("wkStartTitle")}</h2>
                <ol><li>${Crm.t("wkStart1")}</li><li>${Crm.t("wkStart2")}</li><li>${Crm.t("wkStart3")}</li></ol>
                <div class="wkGombok"><button type="button" class="btn btn-primary" data-m="ujugyfel" data-szerep="elado"><i class="fa-solid fa-key" aria-hidden="true"></i> ${Crm.t("wkNewSeller")}</button>
                <button type="button" class="btn btn-outline-primary" data-m="ujugyfel" data-szerep="vevo"><i class="fa-solid fa-user-plus" aria-hidden="true"></i> ${Crm.t("wkNewBuyer")}</button></div>
            </section>`;
    },

    // ===================== VÁLASZRA VÁRNAK =====================
    // Egy lista, időrendben: ajánlat, megtekintés-kérés, üzenet, hívás

    bejovok(d) {
        Crm._be = { keresek: d.keresek || [], uzenetek: d.uzenetek || [], hivasok: d.hivasok || [], ajanlatok: d.ajanlatok || [], iratok: d.iratok || [] };
        return [
            ...(d.ajanlatok || []).filter(a => ["uj", "megnezve"].includes(a.statusz)).map(a => [a.created_at, Crm.ajanlatSor(a)]),
            ...(d.keresek || []).filter(k => k.statusz === "uj").map(k => [k.created_at, Crm.keresSor(k)]),
            ...(d.uzenetek || []).map(c => [c.utolso, Crm.uzenetSor(c)]),
            ...(d.hivasok || []).map(h => [h.created_at, Crm.hivasSor(h)]),
            ...(d.iratok || []).map(x => [x.created_at, Crm.iratSor(x)])
        ].sort((x, y) => new Date(y[0]) - new Date(x[0])).map(x => x[1]);
    },

    // Egy megkeresés váza: ikon | ki, mit, miről | gombok
    beSor({ ikon, osztaly = "", cim, al = [], idezet = "", torzs = "", gombok = "" }) {
        return `
            <article class="wkBe ${osztaly}">
                <span class="wkBeIk" aria-hidden="true"><i class="${ikon}"></i></span>
                <div class="wkBeTest">
                    <p class="wkBeCim">${cim}</p>
                    <p class="wkBeAl">${al.filter(Boolean).map(x => `<span>${x}</span>`).join("")}</p>
                    ${idezet ? `<blockquote>${idezet}</blockquote>` : ""}
                    ${torzs}
                    ${gombok ? `<div class="wkGombok">${gombok}</div>` : ""}
                </div>
            </article>`;
    },
    telLink(t) { return t ? `<a href="tel:${Crm.esc(Crm.tel(t))}"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${Crm.esc(t)}</a>` : ""; },
    ingLink(id, cim) { return id ? `<a ${Crm.link("ingatlan", id)}>${Crm.esc(cim || "IP-" + id)}</a>` : Crm.esc(cim || ""); },

    keresSor(k) {
        const esc = Crm.esc, uj = k.statusz === "uj";
        const mirol = k.ingatlan_id ? Crm.ingLink(k.ingatlan_id, k.ingatlan_cim) : k.kulso_link ? `<a href="${esc(k.kulso_link)}" target="_blank" rel="noopener nofollow">${esc((k.kulso_adat && k.kulso_adat.cim) || Crm.domain(k.kulso_link))}</a>` : Offers.toroltCim(k.kulso_adat);
        return Crm.beSor({
            ikon: "fa-solid fa-door-open", osztaly: uj ? "keres" : "",
            cim: Crm.t("wkAsksViewing", { nev: `<b>${esc(k.nev || "")}</b>`, cim: mirol }),
            al: [Crm.telLink(k.telefon), Crm.ota(k.created_at), Crm.tobben && k.felelos_nev ? esc(k.felelos_nev) : "", uj ? "" : `<em>${Crm.t("mkSt_" + k.statusz)}${k.statusz === "elfogadva" ? `: ${esc(Crm.mikor(k.valasztott))}` : k.statusz === "javasolt" ? `: ${esc(Crm.mikor(k.javasolt))}` : ""}</em>`],
            idezet: esc(k.uzenet || ""),
            torzs: uj ? `<div class="wkIdok" role="group" aria-label="${esc(Crm.t("mkPickSlot"))}">${(k.idopontok || []).map(t => `
                <button type="button" class="wkIdo ${k.utkozes && k.utkozes[t] ? "foglalt" : ""}" data-m="kereselfogad" data-id="${k.id}" data-ido="${esc(t)}"><b>${esc(Crm.mikor(t))}</b>${k.utkozes && k.utkozes[t] ? `<small>${Crm.t("wkBusyAt", { cim: esc(k.utkozes[t].cim || ""), ido: esc(k.utkozes[t].ido) })}</small>` : ""}</button>`).join("")}</div>` : "",
            gombok: ["uj", "javasolt"].includes(k.statusz) ? `<button type="button" class="btn btn-sm btn-outline-secondary" data-m="keresmas" data-id="${k.id}">${Crm.t("wkOtherSlot")}</button><button type="button" class="btn btn-sm btn-link" data-m="keresnem" data-id="${k.id}">${Crm.t("wkDecline")}</button>`
                : k.crm_ugyfel_id ? `<a class="btn btn-sm btn-link" ${Crm.link("ugyfel", k.crm_ugyfel_id)}>${Crm.t("mkOpenContact")}</a>` : ""
        });
    },

    // hol: „ingatlan” oldalán a címe felesleges
    ajanlatSor(a, hol) {
        const esc = Crm.esc, nyitott = ["uj", "megnezve", "ellenajanlat"].includes(a.statusz), var_ = ["uj", "megnezve"].includes(a.statusz);
        const kul = a.ingatlan_ar && a.penznem !== "RON" ? Math.round((a.osszeg / a.ingatlan_ar - 1) * 1000) / 10 : null;
        const adat = esc(JSON.stringify({ id: a.id, nev: a.nev, osszeg: a.osszeg, penznem: a.penznem, ingatlan_ar: a.ingatlan_ar }));
        const nev = a.crm_ugyfel_id ? `<a ${Crm.link("ugyfel", a.crm_ugyfel_id)}><b>${esc(a.nev || "")}</b></a>` : `<b>${esc(a.nev || "")}</b>`;
        return Crm.beSor({
            ikon: "fa-solid fa-hand-holding-dollar", osztaly: var_ ? "ajanlat" : "",
            cim: hol === "ingatlan" ? Crm.t("wkHerOffer", { nev, ossz: `<b class="wkOssz">${esc(Crm.penz(a.osszeg, a.penznem))}</b>` }) : Crm.t("wkOffers", { nev, ossz: `<b class="wkOssz">${esc(Crm.penz(a.osszeg, a.penznem))}</b>`, cim: a.ingatlan_id ? Crm.ingLink(a.ingatlan_id, a.ingatlan_cim) : a.kulso_link ? `<a href="${esc(a.kulso_link)}" target="_blank" rel="noopener nofollow">${esc((a.kulso_adat && a.kulso_adat.cim) || Crm.domain(a.kulso_link))}</a>` : Offers.toroltCim(a.kulso_adat) }),
            al: [a.ingatlan_ar ? Crm.t("wkAsking", { ar: esc(Crm.penz(a.ingatlan_ar, "EUR")), kul: kul ? `(${kul > 0 ? "+" : "−"}${Utils.num(Math.abs(kul), kul % 1 ? 1 : 0)}%)` : "" }) : "",
                a.finanszirozas ? `${Crm.t("ofFin_" + a.finanszirozas)}${a.hitel_elobiralat ? ` (${Crm.t("ofPreApproved")})` : ""}` : "",
                a.ervenyes ? Crm.t("wkValidUntil", { d: Crm.nap(String(a.ervenyes).slice(0, 10) + "T12:00") }) : "", Crm.telLink(a.telefon), Crm.ota(a.created_at),
                var_ ? "" : `<em>${Crm.t("ofSt_" + a.statusz)}${a.statusz === "ellenajanlat" ? `: ${esc(Crm.penz(a.ellen_osszeg, a.penznem))}` : ""}</em>`],
            idezet: [a.uzenet, a.kulso_adat && a.kulso_adat.megjegyzes].filter(Boolean).map(esc).join("<br>"),
            torzs: a.valasz ? `<p class="wkApro">${Crm.t("ofReply")}: ${esc(a.valasz)}</p>` : "",
            gombok: nyitott ? `
                <button type="button" class="btn btn-sm btn-lagy" data-m="ajanlatvalasz" data-mit="elfogadva" data-adat="${adat}">${Crm.t("ofAccept")}</button>
                <button type="button" class="btn btn-sm btn-outline-primary" data-m="ajanlatvalasz" data-mit="ellenajanlat" data-adat="${adat}">${Crm.t("ofCounter")}</button>
                <button type="button" class="btn btn-sm btn-link" data-m="ajanlatvalasz" data-mit="elutasitva" data-adat="${adat}">${Crm.t("ofReject")}</button>
                ${a.kulso_link && !a.ingatlan_id ? `<button type="button" class="btn btn-sm btn-link" data-m="ajanlatkapcsol" data-id="${a.id}">${Crm.t("ofLinkOwn")}</button>` : ""}` : ""
        });
    },

    uzenetSor(c) {
        const esc = Crm.esc;
        const m = c.uzenetek[0] || {};
        return Crm.beSor({
            ikon: "fa-regular fa-comment", osztaly: "uzenet",
            cim: Crm.t("wkWrote", { nev: `<b>${esc(c.nev || c.email || Crm.t("crmUnknown"))}</b>`, cim: c.ingatlanok.length ? ": " + c.ingatlanok.slice(0, 2).map(i => Crm.ingLink(i.id, i.cim)).join(", ") : "" }),
            al: [Crm.telLink(c.telefon), Crm.valodiEmail(c.email) ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : "", Crm.ota(c.utolso)],
            idezet: esc(String(m.szoveg || "").slice(0, 600)) + (c.uzenetek.length > 1 ? `<small>${Crm.t("crmMoreMsgs", { n: c.uzenetek.length - 1 })}</small>` : ""),
            gombok: `
                <button type="button" class="btn btn-sm btn-lagy" data-m="uzenetfelvesz" data-id="${esc(c.felado_id)}">${c.meglevo ? Crm.t("crmAddToExisting", { nev: esc(c.meglevo.nev) }) : Crm.t("wkMakeClient")}</button>
                ${c.felado_id ? `<a class="btn btn-sm btn-outline-primary" href="#fiok/uzenetek">${Crm.t("wkReply")}</a>` : ""}
                <button type="button" class="btn btn-sm btn-link" data-m="uzenetelvet" data-id="${esc(c.felado_id)}" title="${esc(Crm.t("crmDismissHint"))}">${Crm.t("crmDismiss")}</button>`
        });
    },

    hivasSor(h) {
        const esc = Crm.esc;
        return Crm.beSor({
            ikon: "fa-solid fa-phone-volume", osztaly: "hivas",
            cim: Crm.t("wkTappedPhone", { nev: `<b>${esc(h.nev || "")}</b>`, cim: Crm.ingLink(h.ingatlan_id, h.cim) }),
            al: [Crm.telLink(h.telefon), Crm.ota(h.created_at)],
            gombok: `${h.crm_ugyfel_id ? `<a class="btn btn-sm btn-outline-primary" ${Crm.link("ugyfel", h.crm_ugyfel_id)}>${Crm.t("mkOpenContact")}</a>` : `<button type="button" class="btn btn-sm btn-lagy" data-m="hivasfelvesz" data-id="${h.id}">${Crm.t("wkMakeClient")}</button>`}
                <button type="button" class="btn btn-sm btn-link" data-m="hivasrejt" data-id="${h.id}">${Crm.t("mkHide")}</button>`
        });
    },

    // Az ügyfél a saját linkjén iratot töltött fel: meg kell nézni
    iratSor(x) {
        const esc = Crm.esc, nevek = x.iratok.map(CrmDocs.nev);
        return Crm.beSor({
            ikon: "fa-solid fa-file-arrow-up", osztaly: "irat",
            cim: Crm.t("wkSentDocs", { nev: `<a ${Crm.link("ugyfel", x.ugyfel_id)}><b>${esc(x.nev || "")}</b></a>`, mi: nevek.slice(0, 3).join(", ") + (nevek.length > 3 ? "…" : "") }),
            al: [Crm.telLink(x.telefon), Crm.ota(x.created_at), Crm.tobben && x.felelos_nev && x.felelos_id !== Crm.en ? esc(x.felelos_nev) : ""],
            gombok: `<button type="button" class="btn btn-sm btn-lagy" data-m="iratnez" data-id="${x.ugyfel_id}">${Crm.t("wkDo_look")}</button>`
        });
    },

    // ===================== TEENDŐK =====================

    // Elmúlt időpont: egy koppintás, hogy sikerült
    eredmenySor(m) {
        const esc = Crm.esc;
        return `
            <div class="wkSor eredmeny" data-eredmeny-sor>
                <span class="wkSorIk" aria-hidden="true"><i class="fa-solid fa-circle-question"></i></span>
                <div class="wkSorTest">
                    <p class="wkSorCim">${Crm.t("wkHowWas", { nev: `<a ${Crm.link("ugyfel", m.ugyfel_id)}>${esc(m.ugyfel_nev || "")}</a>`, cim: m.ingatlan_id ? Crm.ingLink(m.ingatlan_id, m.ingatlan_cim) : Crm.t("evT_" + m.tipus).toLowerCase() })}</p>
                    <p class="wkSorAl"><span>${esc(Crm.mikor(m.kezdet))}</span>${Crm.tobben && m.felelos_nev ? `<span>${esc(m.felelos_nev)}</span>` : ""}</p>
                    <div class="wkGombSor kis">${Crm.eredmenyGombok(m)}</div>
                </div>
            </div>`;
    },
    eredmenyGombok(m) {
        const g = (st, erd, c, ikon) => `<button type="button" class="wkChip" data-m="eredmeny" data-id="${m.id}" data-st="${st}" data-erd="${erd}"><i class="${ikon}" aria-hidden="true"></i> ${Crm.t(c)}</button>`;
        return ((m.tipus || "megtekintes") === "megtekintes"
            ? g("megtortent", "nagyon", "wkR_nagyon", "fa-regular fa-face-smile") + g("megtortent", "talan", "wkR_talan", "fa-regular fa-face-meh") + g("megtortent", "nem", "wkR_nem", "fa-regular fa-face-frown") + g("elmaradt", "", "crmVSt_elmaradt", "fa-solid fa-user-xmark")
            : g("megtortent", "", "wkR_megvolt", "fa-solid fa-check") + g("elmaradt", "", "crmVSt_elmaradt", "fa-solid fa-user-xmark"))
            + `<button type="button" class="wkSzovegGomb" data-m="megt" data-id="${m.id}">${Crm.t("wkWithNote")}</button>`;
    },

    feladatSor(f, { ugyfelNelkul = false, halaszt = false } = {}) {
        const esc = Crm.esc;
        const h = Crm.helyi(f.hatarido);
        const kesik = !f.kesz && h && Crm.napKul(h) < 0;
        const adat = esc(JSON.stringify({ id: f.id, cim: f.cim, hatarido: f.hatarido, fontos: f.fontos, felelos_id: f.felelos_id, ugyfel_id: f.ugyfel_id, ugyfel_nev: f.ugyfel_nev }));
        return `
            <div class="wkSor feladat ${f.kesz ? "kesz" : ""}">
                <button type="button" class="wkPipa" role="checkbox" aria-checked="${!!f.kesz}" data-m="kesz" data-id="${f.id}" data-kesz="${f.kesz ? 1 : 0}" aria-label="${esc(Crm.t("crmMarkDone"))}: ${esc(f.cim)}"><i class="fa-solid fa-check" aria-hidden="true"></i></button>
                <div class="wkSorTest">
                    <p class="wkSorCim"><button type="button" data-m="feladatszerk" data-adat="${adat}">${f.fontos ? `<i class="fa-solid fa-flag wkFontos" aria-label="${esc(Crm.t("crmImportant"))}"></i> ` : ""}${esc(f.cim)}</button></p>
                    <p class="wkSorAl">${h ? `<span class="${kesik ? "keso" : ""}">${esc(Crm.mikor(h))}</span>` : `<span>${Crm.t("crmNoDue")}</span>`}
                        ${!ugyfelNelkul && f.ugyfel_id ? `<a ${Crm.link("ugyfel", f.ugyfel_id)}>${esc(f.ugyfel_nev || "")}</a>` : ""}
                        ${Crm.tobben && f.felelos_id !== Crm.en && f.felelos_nev ? `<span>${esc(f.felelos_nev)}</span>` : ""}</p>
                </div>
                <div class="wkIkSor">
                    ${!ugyfelNelkul && f.ugyfel_id && f.ugyfel_telefon && !f.kesz ? `<a class="wkIk" href="tel:${esc(Crm.tel(f.ugyfel_telefon))}" data-m="hivas" data-id="${f.ugyfel_id}" title="${Crm.t("crmCall")}: ${esc(f.ugyfel_telefon)}" aria-label="${Crm.t("crmCall")}: ${esc(f.ugyfel_nev)}"><i class="fa-solid fa-phone" aria-hidden="true"></i></a>` : ""}
                    ${halaszt && !f.kesz ? `<span class="dropdown"><button type="button" class="wkIk" data-bs-toggle="dropdown" aria-expanded="false" title="${Crm.t("wkPostpone")}" aria-label="${Crm.t("wkPostpone")}: ${esc(f.cim)}"><i class="fa-regular fa-clock" aria-hidden="true"></i></button>
                        <ul class="dropdown-menu dropdown-menu-end"><li><h6 class="dropdown-header">${Crm.t("wkPostpone")}</h6></li>${[[1, "crmTomorrow"], [3, "wkF_3"], [7, "crmInAWeek"]].map(([n, c]) => `<li><button type="button" class="dropdown-item" data-m="halaszt" data-id="${f.id}" data-nap="${n}" data-ido="${esc(f.hatarido || "")}">${Crm.t(c)}</button></li>`).join("")}</ul></span>` : ""}
                </div>
            </div>`;
    },

    // Akinél nincs betervezve semmi: mit érdemes tenni
    javaslatSor(u) {
        const x = Crm.teendo(u), k = u.teendo.kod;
        const gomb = k === "ajanlj" ? `<a class="btn btn-sm btn-outline-primary" ${Crm.link("ugyfel", u.id)}>${Crm.t("wkDo_offer")}</a>`
            : ["el_megkereses", "el_megegyezes", "el_adasvetel", "adasvetel"].includes(k) ? `<button type="button" class="btn btn-sm btn-outline-primary" data-m="idopont" data-ugyfel="${u.id}" data-tipus="${{ el_megkereses: "talalkozo", el_megegyezes: "felmeres" }[k] || "kozjegyzo"}">${Crm.t("wkDo_book")}</button>`
            : ["el_talalkozo", "el_felmeres", "el_portalok", "el_hirdetes", "lejar", "lejart", "el_nincs_erdeklodo"].includes(k) ? `<a class="btn btn-sm btn-outline-primary" ${Crm.link("ugyfel", u.id)}>${Crm.t("wkDo_open")}</a>`
            : u.telefon ? `<a class="btn btn-sm btn-outline-primary" href="tel:${Crm.esc(Crm.tel(u.telefon))}" data-m="hivas" data-id="${u.id}"><i class="fa-solid fa-phone" aria-hidden="true"></i> ${Crm.t("crmCall")}</a>`
            : `<a class="btn btn-sm btn-outline-primary" ${Crm.link("ugyfel", u.id)}>${Crm.t("wkDo_open")}</a>`;
        return `
            <div class="wkSor javaslat">
                ${Crm.avatar(u.nev, "kicsi")}
                <div class="wkSorTest"><p class="wkSorCim"><a ${Crm.link("ugyfel", u.id)}>${Crm.esc(u.nev)}</a></p>
                    <p class="wkSorAl"><span class="${x.szin}">${Crm.esc(x.szoveg)}</span>${Crm.tobben && u.felelos_id !== Crm.en ? `<span>${Crm.esc(u.felelos_nev || Crm.t("crmNoOwner"))}</span>` : ""}</p></div>
                <div class="wkGombok">${gomb}<button type="button" class="wkIk" data-m="rogzit" data-id="${u.id}" title="${Crm.t("wkLogShort")}" aria-label="${Crm.t("wkLogShort")}: ${Crm.esc(u.nev)}"><i class="fa-solid fa-pen" aria-hidden="true"></i></button></div>
            </div>`;
    },

    // ===================== JOBB OLDAL =====================

    programHtml(L) {
        const napok = new Map();
        L.forEach(m => { const k = String(m.kezdet).slice(0, 10); if (!napok.has(k)) napok.set(k, []); napok.get(k).push(m); });
        const ma = Crm.ymd(new Date());
        // ma + a következő napok, legfeljebb nagyjából egy képernyőnyi
        let hely = 9;
        const reszek = [`<h3>${Crm.t("crmToday")}</h3>${napok.has(ma) ? napok.get(ma).map(Crm.programSor).join("") : `<p class="wkApro">${Crm.t("wkNothingToday")}</p>`}`];
        hely -= (napok.get(ma) || []).length;
        for (const [k, l] of napok) {
            if (k === ma || hely <= 0) continue;
            const d = Crm.helyi(k + "T12:00");
            reszek.push(`<h3>${Crm.esc(Crm.napNev(d))}${Crm.napKul(d) < 7 && Crm.napKul(d) > 1 ? ` <small>${Crm.esc(Crm.nap(d))}</small>` : ""}</h3>${l.slice(0, hely).map(Crm.programSor).join("")}`);
            hely -= l.length;
        }
        return `
            <section class="wkPanel wkProgram" aria-labelledby="maProg">
                <header><h2 id="maProg">${Crm.t("wkAgenda")}</h2>${Crm.nezLink("naptar", Crm.t("wsNav_naptar"))}</header>
                ${reszek.join("")}
                <button type="button" class="wkMeg" data-m="idopont"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i> ${Crm.t("evNewBtn")}</button>
            </section>`;
    },
    programSor(m) {
        const esc = Crm.esc;
        const most = m.statusz === "tervezett" && !m.elmult && Crm.napKul(Crm.helyi(m.kezdet)) === 0;
        return `
            <button type="button" class="wkProgSor ${m.statusz !== "tervezett" || m.elmult ? "volt" : ""} ${most ? "ma" : ""}" data-m="megt" data-id="${m.id}">
                <time>${esc(String(m.kezdet).slice(11, 16))}</time>
                <span><b><i class="${Crm.tipusIkon(m.tipus)}" aria-hidden="true" title="${esc(Crm.t("evT_" + m.tipus))}"></i> ${esc(m.ugyfel_nev || "")}</b><small>${esc(m.ingatlan_cim || m.hely || Crm.t("evT_" + m.tipus))}${Crm.tobben && m.felelos_nev ? ` · ${esc(m.felelos_nev)}` : ""}</small></span>
                ${m.statusz === "megtortent" ? `<i class="fa-solid fa-circle-check jo" aria-label="${Crm.t("crmVSt_megtortent")}"></i>` : ""}
            </button>`;
    },

    // Hány vevő / eladó hol tart – a számra kattintva a szűrt lista
    allasHtml(a) {
        const oszlop = (kor, cim, db, L) => {
            const max = Math.max(1, ...L.map(x => x[1] || 0));
            return `
            <div class="wkAllas"><h3>${cim} <b>${db}</b></h3><ul>${L.map(([k, n, c]) => `
                <li><button type="button" data-fazisra="${kor}:${k}" style="--a:${Math.round((n || 0) / max * 100)}%" ${n ? "" : "disabled"}><span>${c}</span><b>${n || 0}</b></button></li>`).join("")}</ul></div>`;
        };
        return `
            <section class="wkPanel" aria-labelledby="maAll"><header><h2 id="maAll">${Crm.t("wkStanding")}</h2></header>
                <div class="wkAllasok">${oszlop("vevo", Crm.t("wkBuyers"), a.vevo_db, Crm.NYITOTT.map(k => [k, a.vevo[k], Crm.t("crmSt_" + k)]))}
                ${oszlop("elado", Crm.t("wkSellers"), a.elado_db, Crm.SZAKASZOK.map(k => [k, a.elado[k], Crm.t("wkSz_" + k)]))}</div>
            </section>`;
    },

    // ===================== BEÉRKEZŐ (szűrve, és ami már el van intézve) =====================

    beSzuro: { mi: "", regi: false },

    beerkezo(body, mi) {
        if (mi !== undefined) Crm.beSzuro.mi = mi;
        const f = Crm.beSzuro;
        const iroda = !!Crm.ter;
        Crm.tolt(body, "be" + f.regi, Promise.all([
            iroda ? Crm.api("/keresek?statusz=" + (f.regi ? "mind" : "nyitott")) : { keresek: [], hivasok: [] },
            iroda ? Crm.api("/ajanlatok" + (f.regi ? "" : "?statusz=nyitott")) : [],
            Crm.api("/beerkezo"),
            f.regi ? [] : Crm.api("/iratok-bekuldve")
        ]), ([k, ajanlatok, uzenetek, iratok]) => {
            const d = { keresek: k.keresek, hivasok: k.hivasok, ajanlatok, uzenetek };
            Crm._be = d;
            const nyitott = { ajanlat: x => ["uj", "megnezve", "ellenajanlat"].includes(x.statusz), keres: x => ["uj", "javasolt"].includes(x.statusz) };
            // negyedik elem: ellenajánlatot vagy más időpontot küldtünk, most a másik fél jön
            const L = [
                ...ajanlatok.filter(x => f.regi !== nyitott.ajanlat(x)).map(x => ["ajanlat", x.created_at, Crm.ajanlatSor(x), x.statusz === "ellenajanlat"]),
                ...k.keresek.filter(x => f.regi !== nyitott.keres(x)).map(x => ["keres", x.created_at, Crm.keresSor(x), x.statusz === "javasolt"]),
                ...(f.regi ? [] : uzenetek.map(x => ["uzenet", x.utolso, Crm.uzenetSor(x)])),
                ...(f.regi ? [] : k.hivasok.map(x => ["hivas", x.created_at, Crm.hivasSor(x)])),
                ...(f.regi ? [] : iratok.map(x => ["irat", x.created_at, Crm.iratSor(x)]))
            ].sort((x, y) => new Date(y[1]) - new Date(x[1]));
            const db = m => L.filter(x => !x[3] && (!m || x[0] === m)).length;
            const lat = L.filter(x => !f.mi || x[0] === f.mi), M = lat.filter(x => !x[3]), ovek = lat.filter(x => x[3]);
            body.innerHTML = `
                <div class="wkEszkoz be">
                    <div class="wkSzeg" role="group">${[[false, "wkWaiting"], [true, "wkHandled"]].map(([r, c]) => `<button type="button" class="${f.regi === r ? "active" : ""}" data-regi="${r ? 1 : 0}" aria-pressed="${f.regi === r}">${Crm.t(c)}</button>`).join("")}</div>
                    <div class="wkChipek" role="group">${[["", "crmAll"], ["keres", "mkReqsTitle"], ["ajanlat", "wsNav_ajanlatok"], ...(f.regi ? [] : [["uzenet", "wkMessages"], ["hivas", "wkCalls"], ["irat", "dcTitle"]])].map(([m, c]) => `<button type="button" class="wkChip ${f.mi === m ? "active" : ""}" data-mi="${m}" aria-pressed="${f.mi === m}">${Crm.t(c)} <b>${db(m)}</b></button>`).join("")}</div>
                </div>
                <section class="wkPanel">${M.length ? M.map(x => x[2]).join("") : Crm.ures("fa-solid fa-inbox", Crm.t(f.regi ? "wkNoHandled" : "crmInboxEmpty"), f.regi ? "" : Crm.t("crmInboxEmptyHint"))}</section>
                ${ovek.length ? `<section class="wkPanel mt-3" aria-labelledby="beOvek"><header><h2 id="beOvek">${Crm.t("wkTheirTurn")} <b>${ovek.length}</b></h2></header>${ovek.map(x => x[2]).join("")}</section>` : ""}`;
            body.querySelectorAll("[data-regi]").forEach(b => b.onclick = () => { f.regi = b.dataset.regi === "1"; if (f.regi && ["uzenet", "hivas", "irat"].includes(f.mi)) f.mi = ""; Crm.beerkezo(body); });
            body.querySelectorAll("[data-mi]").forEach(b => b.onclick = () => { f.mi = b.dataset.mi; Crm.beerkezo(body); });
            Crm.kot(body);
        });
    },

    domain(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return u; } },

    // ===================== VÁLASZ AZ AJÁNLATRA =====================

    ajanlatValasz(a, mit, utana) {
        const ab = Crm.ablak("crmAjVal", {
            cim: Crm.t("ofReplyTitle_" + mit), fokusz: mit === "ellenajanlat" ? "#avOssz" : "#avSzoveg",
            test: `
                <p>${Crm.esc(a.nev || "")}: <b>${Crm.esc(Crm.penz(a.osszeg, a.penznem))}</b></p>
                <div class="wkUrlap egy">
                    ${mit === "ellenajanlat" ? `<div class="wkMezo"><label for="avOssz">${Crm.t("ofCounterAmount")} (${a.penznem === "RON" ? "lei" : "€"})</label><input type="number" inputmode="numeric" class="form-control" id="avOssz" min="1" step="any" value="${Math.round(a.ingatlan_ar || a.osszeg)}"></div>` : ""}
                    <div class="wkMezo"><label for="avSzoveg">${Crm.t("ofReplyMsg")}</label><textarea class="form-control" id="avSzoveg" rows="3" maxlength="2000" placeholder="${Crm.esc(Crm.t("ofReplyPh_" + mit))}"></textarea></div>
                </div>
                <p class="wkApro mt-2">${Crm.t("ofReplyNote")}</p>${Crm.hibaSor()}`,
            lab: Crm.mentGomb(Crm.t("ofSend")),
            form: () => {
                ab.$("#wkMent").disabled = true;
                Crm.api(`/ajanlatok/${a.id}/valasz`, { method: "POST", body: { statusz: mit, ellen_osszeg: ab.$("#avOssz") ? ab.$("#avOssz").value : null, valasz: ab.$("#avSzoveg").value } })
                    .then(() => { ab.modal.hide(); Crm.jelez(Crm.t("ofReplied")); if (utana) utana(); })
                    .catch(e => { ab.$("#wkMent").disabled = false; ab.$("#wkHiba").textContent = Crm.hiba(e); ab.$("#wkHiba").hidden = false; });
            }
        });
    }

});

// ===================== A megkeresések gombjai =====================

Object.assign(Crm.MUV, {

    kereselfogad: (b, ujra) => {
        const k = Crm._be.keresek.find(x => String(x.id) === b.dataset.id);
        const utk = k && k.utkozes && k.utkozes[b.dataset.ido];
        (utk ? Crm.kerdez(Crm.t("mkAcceptBusyConfirm", { ido: Crm.mikor(b.dataset.ido), nev: k.nev || "" })) : Promise.resolve(true)).then(ok => {
            if (!ok) return;
            b.disabled = true;
            Crm.api(`/keresek/${b.dataset.id}/valasz`, { method: "POST", body: { mit: "elfogad", idopont: b.dataset.ido } })
                .then(() => { Crm.jelez(Crm.t("wkAccepted", { mikor: Crm.mikor(b.dataset.ido) })); ujra(); }).catch(e => { b.disabled = false; Crm.baj(e); });
        });
    },

    keresmas: (b, ujra) => {
        const k = Crm._be.keresek.find(x => String(x.id) === b.dataset.id);
        const a = Crm.ablak("crmMkJav", {
            cim: Crm.t("mkPropose"),
            test: `<p>${Crm.t("mkProposeHelp", { nev: Crm.esc((k && k.nev) || "") })}</p>${Viewings.slotHtml("cmj", 0)}<div class="wkMezo mt-3"><label for="cmjMsg">${Crm.t("ofReplyMsg")}</label><textarea class="form-control" id="cmjMsg" rows="2" maxlength="1000"></textarea></div>`,
            lab: Crm.mentGomb(Crm.t("mkProposeSend")),
            form: () => {
                const ido = Viewings.slotErtek(a.tartalom, "cmj", 0);
                if (!ido) return;
                Crm.api(`/keresek/${b.dataset.id}/valasz`, { method: "POST", body: { mit: "javasol", idopont: ido, valasz: a.$("#cmjMsg").value } })
                    .then(() => { a.modal.hide(); Crm.jelez(Crm.t("mkProposedSent")); ujra(); }).catch(Crm.baj);
            }
        });
    },

    keresnem: (b, ujra) => {
        const a = Crm.ablak("crmMkNem", {
            cim: Crm.t("wkDeclineTitle"), fokusz: "#cmnMsg",
            test: `<div class="wkMezo"><label for="cmnMsg">${Crm.t("mkRejectMsg")}</label><textarea class="form-control" id="cmnMsg" rows="3" maxlength="1000"></textarea></div>`,
            lab: Crm.mentGomb(Crm.t("wkDecline")),
            form: () => Crm.api(`/keresek/${b.dataset.id}/valasz`, { method: "POST", body: { mit: "elutasit", valasz: a.$("#cmnMsg").value } }).then(() => { a.modal.hide(); ujra(); }).catch(Crm.baj)
        });
    },

    uzenetfelvesz: (b, ujra) => {
        b.disabled = true;
        const c = Crm._be.uzenetek.find(x => String(x.felado_id) === b.dataset.id);
        // új ügyfélnél mindjárt egy visszahívás holnapra – így biztosan nem esik ki
        Crm.api("/beerkezo/felvesz", { method: "POST", body: { felado_id: b.dataset.id, feladat: c && !c.meglevo ? Crm.t("wkCallClient", { nev: c.nev || c.email || "" }) : null } })
            .then(v => { Crm.jelez(Crm.t(v.uj ? "wkLeadCreated" : "crmLeadAdded")); ujra(); Crm.ugyfelNyit(v.ugyfel_id); })
            .catch(e => { b.disabled = false; Crm.baj(e); });
    },
    uzenetelvet: (b, ujra) => Crm.kerdez(Crm.t("crmDismissConfirm")).then(ok => { if (ok) Crm.api("/beerkezo/elvet", { method: "POST", body: { felado_id: b.dataset.id } }).then(ujra).catch(Crm.baj); }),
    hivasfelvesz: (b, ujra) => { b.disabled = true; Crm.api(`/hivasok/${b.dataset.id}/felvesz`, { method: "POST" }).then(v => { ujra(); Crm.ugyfelNyit(v.ugyfel_id); }).catch(e => { b.disabled = false; Crm.baj(e); }); },
    iratnez: b => { Crm._ide = "crmDocs"; Crm.ugyfelNyit(b.dataset.id); },
    hivasrejt: (b, ujra) => { b.disabled = true; Crm.api(`/hivasok/${b.dataset.id}/rejt`, { method: "POST" }).then(ujra).catch(e => { b.disabled = false; Crm.baj(e); }); },

    // más oldalon látott ingatlanra jött (régi) ajánlat hozzárendelése egy saját hirdetéshez
    ajanlatkapcsol: (b, ujra) => {
        const a = Crm.ablak("crmAjKap", { cim: Crm.t("ofLinkOwn"), test: `<div id="akIng"></div>` });
        Crm.valaszto(a.$("#akIng"), { hely: Crm.t("wkPickListing"), keres: Crm.keresIngatlan, valt: i => {
            if (i) Crm.api(`/ajanlatok/${b.dataset.id}/kapcsol`, { method: "POST", body: { ingatlan_id: i.id } }).then(() => { a.modal.hide(); Crm.jelez(Crm.t("crmSaved")); ujra(); }).catch(Crm.baj);
        } }).fokusz();
    }
});
