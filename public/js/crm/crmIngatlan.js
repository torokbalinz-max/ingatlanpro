// ============================================================
//  Ingatlanok az ügyfelek felől
//    lista   egy ingatlan = egy sor: kié, hol tart az eladása, hányan érdeklődnek,
//            mikor nézik meg legközelebb, mi a legjobb ajánlat
//    oldal   az eladás lépései, az érdeklődők egy táblázatban, kinek ajánlható még,
//            az ajánlatok, az eladó és a megegyezés
//  (A tömeges kezelés – mappák, ügynök, archiválás – külön nézet: agencyPage.js)
// ============================================================

Object.assign(Crm, {

    ingSzuro: { statusz: "aktiv", fokusz: "", q: "", ugynok: "", rend: "friss" },

    // ===================== LISTA =====================

    ingatlanok(body) {
        const iroda = !!Crm.ter && typeof AgencyPage !== "undefined" && AgencyPage.iroda;
        return Crm.tolt(body, "ing", Crm.api("/ingatlanok?statusz="), L => {
            Crm.jegyez(L, "I");
            const st = i => typeof AgencyPage !== "undefined" ? AgencyPage.statuszOf(i) : i.eladva ? "eladva" : "aktiv";
            // az iroda listája adja a teljes adatot (kedvencek, üzenetek, belső adatok), a CRM az ügyfeleket
            const crm = new Map(L.map(x => [x.id, x]));
            const M = (iroda ? AgencyPage.hirdetesek.map(i => ({ ...i, ...(crm.get(i.id) || {}), kep_id: i.kep_id || (crm.get(i.id) || {}).kep_id })) : L).map(i => ({ ...i, _st: st(i), _v: (i.vevok || []).filter(v => v.kapcs !== "elvetve") }));
            Crm._ing = M;
            const f = Crm.ingSzuro, esc = Crm.esc;
            body.innerHTML = `
                <div class="wkLFej">
                    <div class="wkEszkoz">
                        <div class="wkValKer"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" class="form-control" data-q autocomplete="off" spellcheck="false" placeholder="${esc(Crm.t("wkFindProp"))}" aria-label="${esc(Crm.t("wkFindProp"))}" value="${esc(f.q)}"></div>
                        <button type="button" class="wkIk keret csakkicsi" data-szurok aria-expanded="false" title="${esc(Crm.t("wkFilters"))}" aria-label="${esc(Crm.t("wkFilters"))}"><i class="fa-solid fa-sliders" aria-hidden="true"></i><b hidden></b></button>
                        ${iroda ? `<button type="button" class="btn btn-primary csaknagy" data-uj="hirdetes"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("wkNewListing")}</button>` : ""}
                    </div>
                    <div class="wkFulek" role="group" aria-label="${esc(Crm.t("crmStatus"))}" data-fulek></div>
                    <div class="wkSzurok"><div class="wkChipek" data-fokuszok role="group" aria-label="${esc(Crm.t("crmFocus"))}"></div><div class="wkValasztok" data-valasztok></div></div>
                </div>
                <div class="wkLTest"></div>`;
            Crm.kot(body);
            Crm.ujMenuKot(body);
            const q = body.querySelector("[data-q]");
            let ido = null;
            q.oninput = () => { clearTimeout(ido); ido = setTimeout(() => { f.q = q.value; Crm.ingSorok(body); }, 160); };
            const sz = body.querySelector("[data-szurok]");
            sz.onclick = () => sz.setAttribute("aria-expanded", String(body.querySelector(".wkSzurok").classList.toggle("nyitva")));
            Crm.ingSorok(body);
        });
    },

    ING_FOKUSZ: { elado: i => !i.tulaj, vevo: i => !i._v.length, ajanlat: i => !!i.ajanlat_max },

    ingSorok(body) {
        const f = Crm.ingSzuro, esc = Crm.esc, L = Crm._ing || [];
        const iroda = !!Crm.ter && typeof AgencyPage !== "undefined" && AgencyPage.iroda;
        const q = Utils.ekezetNelkul(f.q.trim());
        const talal = i => !q || [i.cim, i.iroda_ref, "ip-" + i.id, i.kerulet, i.tulaj && i.tulaj.nev, ...i._v.map(v => v.nev)].some(x => Utils.ekezetNelkul(String(x || "")).includes(q));
        const S = L.filter(i => talal(i) && (!f.ugynok || String(i.ugynok_id) === f.ugynok));
        const db = k => S.filter(i => !k || i._st === k).length;
        const itt = S.filter(i => !f.statusz || i._st === f.statusz);
        const lista = itt.filter(i => !f.fokusz || Crm.ING_FOKUSZ[f.fokusz](i));
        const R = { friss: (a, b) => (b._st === "aktiv") - (a._st === "aktiv") || new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0), erdeklodok: (a, b) => b._v.length - a._v.length, ar: (a, b) => (b.ar || 0) - (a.ar || 0), nev: (a, b) => String(a.cim).localeCompare(String(b.cim), "hu") }[f.rend];
        if (R) lista.sort(R);
        const ujra = () => Crm.ingSorok(body);

        body.querySelector(".wkLFej").classList.toggle("nulla", !L.length);
        const fulek = body.querySelector("[data-fulek]");
        const st = [["aktiv", "agStatus_aktiv"], ["fuggo", "agStatus_fuggo"], ["eladva", "agStatus_eladva"], ["archiv", "agStatus_archiv"], ["", "wkEveryone"]].filter(([k]) => ["aktiv", ""].includes(k) || k === f.statusz || L.some(i => i._st === k));
        fulek.innerHTML = st.map(([k, c]) => `<button type="button" class="wkFul ${f.statusz === k ? "active" : ""}" data-st="${k}" aria-pressed="${f.statusz === k}">${Crm.t(c)} <b>${db(k)}</b></button>`).join("");
        fulek.querySelectorAll("[data-st]").forEach(b => b.onclick = () => { f.statusz = b.dataset.st; ujra(); });
        const fok = body.querySelector("[data-fokuszok]");
        fok.innerHTML = [["ajanlat", "wkPf_ajanlat"], ["vevo", "wkPf_vevo"], ["elado", "wkPf_elado"]].map(([k, c]) => `<button type="button" class="wkChip ${f.fokusz === k ? "active" : ""}" data-fok="${k}" aria-pressed="${f.fokusz === k}">${Crm.t(c)} <b>${itt.filter(Crm.ING_FOKUSZ[k]).length}</b></button>`).join("");
        fok.querySelectorAll("[data-fok]").forEach(b => b.onclick = () => { f.fokusz = f.fokusz === b.dataset.fok ? "" : b.dataset.fok; ujra(); });
        const val = (k, cimke, V, alap) => `<label class="wkValaszt ${f[k] !== alap ? "active" : ""}"><span class="visually-hidden">${cimke}</span><select data-val="${k}">${V.map(([x, c]) => `<option value="${esc(x)}" ${f[k] === String(x) ? "selected" : ""}>${c}</option>`).join("")}</select></label>`;
        const box = body.querySelector("[data-valasztok]");
        box.innerHTML = (iroda && Crm.vezeto && iroda.ugynokok.length > 1 ? val("ugynok", Crm.t("agAgent"), [["", Crm.t("agAnyAgent")], ...iroda.ugynokok.map(u => [u.id, esc(u.nev)])], "") : "")
            + val("rend", Crm.t("crmSort"), [["friss", Crm.t("wkSort_friss")], ["erdeklodok", Crm.t("wkSort_erdeklodok")], ["ar", Crm.t("wkSort_ar")], ["nev", Crm.t("wkSort_cim")]], "friss");
        box.querySelectorAll("[data-val]").forEach(s => s.onchange = () => { f[s.dataset.val] = s.value; ujra(); });

        const n = [f.fokusz, f.ugynok].filter(Boolean).length, jel = body.querySelector("[data-szurok] b");
        jel.textContent = n || ""; jel.hidden = !n;

        const el = body.querySelector(".wkLTest");
        el.innerHTML = lista.length ? `
            <div class="wkRacs ingatlan">
                <div class="wkRFej" aria-hidden="true">${["crmProperty", "wkCol_seller", "wkInterested", "wkCol_next", ...(Crm.tobben ? ["agAgent"] : [""]), ""].map(k => `<span>${k ? Crm.t(k) : ""}</span>`).join("")}</div>
                <ul>${lista.map(Crm.ingSor).join("")}</ul>
            </div>`
            : L.length ? Crm.ures("fa-solid fa-filter-circle-xmark", Crm.t("wkNoHit"), "", `<button type="button" class="btn btn-sm btn-outline-primary" data-torol>${Crm.t("crmFilterClear")}</button>`)
            : Crm.ures("fa-solid fa-house", Crm.t(iroda ? "agEmpty" : "crmNoProps"), Crm.t(iroda ? "wkNoListingsHint" : "crmNoPropsHintAdmin"), iroda ? `<button type="button" class="btn btn-primary" data-uj="hirdetes"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("wkNewListing")}</button>` : "");
        Crm.ujMenuKot(el);
        const t = el.querySelector("[data-torol]");
        if (t) t.onclick = () => { Object.assign(f, { statusz: "", fokusz: "", q: "", ugynok: "" }); body.querySelector("[data-q]").value = ""; ujra(); };
    },

    ingSor(i) {
        const esc = Crm.esc, V = i._v, t = i.tulaj;
        const db = k => V.filter(v => v.kapcs === k).length;
        const reszek = [db("megtekintes") ? Crm.t("wkNViewed", { n: db("megtekintes") }) : "", i.ajanlat_max ? Crm.t("wkBestOffer", { ossz: `<b>${esc(Crm.penz(i.ajanlat_max.osszeg, i.ajanlat_max.penznem))}</b>` }) : ""].filter(Boolean).join(" · ");
        return `
            <li class="wkR ${i._st !== "aktiv" ? "halk" : ""}">
                <div class="c nev">${Crm.ingKep(i)}
                    <div><a class="wkNevL" ${Crm.link("ingatlan", i.id)}>${esc(i.cim || Types.label(i.tipus))}</a>
                        <small><b>${i.ar ? esc(Utils.price(i)) : "–"}</b> <span>IP-${i.id}${i.iroda_ref ? `, ${esc(i.iroda_ref)}` : ""}</span>${i._st !== "aktiv" ? ` <em>${Crm.t("agStatus_" + i._st)}</em>` : ""}</small></div></div>
                <div class="c elado">${t ? `<a ${Crm.link("ugyfel", t.id)}>${esc(t.nev)}</a>${Crm.lepes(t)}` : `<button type="button" class="wkSzovegGomb figyel" data-m="ujkapcs" data-id="${i.id}" data-szerep="tulajdonos">${Crm.t("wkAddSeller")}</button>`}</div>
                <div class="c vevok">${V.length ? `<span><b>${V.length}</b> ${esc(V.slice(0, 2).map(v => v.nev).join(", "))}${V.length > 2 ? "…" : ""}</span>${reszek ? `<small>${reszek}</small>` : ""}` : `<span class="halvany">${Crm.t("wkNoInterested")}</span>${reszek ? `<small>${reszek}</small>` : ""}`}</div>
                <div class="c kov">${i.kov_megtekintes ? `<span class="wkKov terv"><i class="fa-solid fa-door-open" aria-hidden="true"></i><span><b>${esc(Crm.mikor(i.kov_megtekintes))}</b></span></span>` : `<span class="halvany">${Crm.t("wkNoViewing")}</span>`}</div>
                <div class="c ota">${Crm.tobben ? `<small>${esc(i.ugynok_nev || Crm.t("crmNoOwner"))}</small>` : ""}</div>
                <div class="c gomb"><button type="button" class="wkIk" data-m="idopont" data-ingatlan="${i.id}" title="${esc(Crm.t("wkBookViewing"))}" aria-label="${esc(Crm.t("wkBookViewing"))}: ${esc(i.cim)}"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i></button>
                    <button type="button" class="wkIk" data-m="ujkapcs" data-id="${i.id}" data-szerep="erdeklodik" title="${esc(Crm.t("wkAddBuyer"))}" aria-label="${esc(Crm.t("wkAddBuyer"))}: ${esc(i.cim)}"><i class="fa-solid fa-user-plus" aria-hidden="true"></i></button></div>
            </li>`;
    },

    // ===================== EGY INGATLAN OLDALA =====================

    ingatlanRajz(id, cel) {
        return Crm.tolt(cel, "i" + id, Crm.api(`/ingatlanok/${id}`), d => {
            const esc = Crm.esc, i = d.ingatlan, t = d.tulaj[0];
            Crm.jegyez([i], "I"); Crm.jegyez(d.tulaj); Crm.jegyez(d.vevok); Crm.jegyez(d.illik);
            const iroda = !!Crm.ter && typeof AgencyPage !== "undefined" && AgencyPage.iroda;
            const st = typeof AgencyPage !== "undefined" ? AgencyPage.statuszOf(i) : "aktiv";
            const V = d.vevok.filter(v => v.kapcs_allapot !== "elvetve"), nem = d.vevok.filter(v => v.kapcs_allapot === "elvetve");
            const tervezett = d.megtekintesek.filter(m => m.statusz === "tervezett" && !m.elmult).sort((x, y) => x.kezdet < y.kezdet ? -1 : 1);
            const volt = d.megtekintesek.filter(m => !tervezett.includes(m));
            const nyitott = d.ajanlatok.filter(a => ["uj", "megnezve", "ellenajanlat"].includes(a.statusz)), zart = d.ajanlatok.filter(a => !nyitott.includes(a));
            const nezte = d.megtekintesek.filter(m => m.statusz === "megtortent" && m.tipus === "megtekintes").length;
            const legjobb = [...nyitott].sort((x, y) => y.osszeg - x.osszeg)[0];
            const belso = [["agRef", i.iroda_ref], ["agFolder", i.iroda_mappa], ["agNote", i.iroda_megjegyzes]].filter(x => x[1]);

            cel.innerHTML = `
                <header class="wkFej ingatlan">
                    <div class="wkFejNev">${Crm.ingKep(i, "wkKep nagy")}
                        <div><h1>${esc(i.cim || Types.label(i.tipus))}</h1>
                            <p><span>${esc([`IP-${i.id}`, i.iroda_ref, Crm.ingAdat(i), CityManager.helyLabel(i)].filter(Boolean).join(", "))}</span> <em class="st-${st}">${Crm.t("agStatus_" + st)}</em>${Crm.tobben && i.ugynok_nev ? ` <span>${esc(i.ugynok_nev)}</span>` : ""}</p></div></div>
                    <div class="wkFejGomb">
                        <button type="button" class="btn btn-primary" data-m="idopont" data-ingatlan="${i.id}"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i> ${Crm.t("evNewBtn")}</button>
                        <a class="btn btn-outline-primary" href="#listing/${i.id}"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> ${Crm.t("wkListing")}</a>
                        ${iroda ? `<button type="button" class="btn btn-outline-primary" data-m="hirdszerk" data-id="${i.id}"><i class="fa-solid fa-pen" aria-hidden="true"></i> <span class="csaknagy">${Crm.t("crmEdit")}</span></button>
                        <div class="dropdown"><button type="button" class="wkIk keret" data-bs-toggle="dropdown" aria-expanded="false" title="${esc(Crm.t("wkMore"))}" aria-label="${esc(Crm.t("wkMore"))}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>
                            <ul class="dropdown-menu dropdown-menu-end">
                                <li><button type="button" class="dropdown-item" data-m="belso" data-id="${i.id}"><i class="fa-regular fa-note-sticky fa-fw" aria-hidden="true"></i> ${Crm.t("agInternal")}</button></li>
                                <li><button type="button" class="dropdown-item" data-m="eladva" data-id="${i.id}" data-be="${i.eladva ? 0 : 1}"><i class="fa-solid fa-handshake fa-fw" aria-hidden="true"></i> ${Crm.t(i.eladva ? "agUnmarkSold" : i.ugylet === "kiado" ? "wkMarkRented" : "wkMarkSold")}</button></li>
                            </ul></div>` : ""}
                    </div>
                </header>
                ${t ? Crm.eladasSav(t) + Crm.kovSav({ ...t, vevok: d.vevok, ajanlatok: d.ajanlatok }, Crm.t("wkNextWithSeller", { nev: esc(t.nev) })) : `
                <section class="wkKovSav nincs"><i class="fa-solid fa-key" aria-hidden="true"></i><div class="wkKTest"><p>${Crm.t("wkWhose")}</p><small>${Crm.t("wkWhoseHelp")}</small></div>
                    <div class="wkGombok"><button type="button" class="btn btn-sm btn-primary" data-m="ujkapcs" data-id="${i.id}" data-szerep="tulajdonos">${Crm.t("wkAddSeller")}</button></div></section>`}
                <p class="wkSzamok sav"><span><b>${V.length}</b> ${Crm.t("wkStat_interested")}</span><span><b>${nezte}</b> ${Crm.t("wkStat_viewed")}</span><span><b>${tervezett.length}</b> ${Crm.t("wkStat_planned")}</span><span><b>${legjobb ? esc(Crm.penz(legjobb.osszeg, legjobb.penznem)) : "–"}</b> ${Crm.t("wkStat_offer")}</span></p>

                <div class="wkLapRacs">
                    <div class="wkLapFo">
                        ${nyitott.length ? `<section class="wkPanel fontos" aria-labelledby="ilOf"><header><h2 id="ilOf">${Crm.t("ofOffers")} <b>${nyitott.length}</b></h2></header>${nyitott.map(a => Crm.ajanlatSor(a, "ingatlan")).join("")}</section>` : ""}
                        <section class="wkPanel" aria-labelledby="ilV">
                            <header><h2 id="ilV">${Crm.t("wkInterested")} <b>${V.length}</b></h2><button type="button" data-m="ujkapcs" data-id="${i.id}" data-szerep="erdeklodik"><i class="fa-solid fa-user-plus" aria-hidden="true"></i> ${Crm.t("wkAddBuyer")}</button></header>
                            ${V.length ? `<ul class="wkVevoL">${V.map(v => Crm.ingVevoSor(i, v)).join("")}</ul>` : `<p class="wkApro">${Crm.t("wkNoInterestedYet")}</p>`}
                            ${nem.length ? `<details class="wkRegi"><summary>${Crm.t("wkNotWanted", { n: nem.length })}</summary><ul class="wkVevoL">${nem.map(v => Crm.ingVevoSor(i, v)).join("")}</ul></details>` : ""}
                        </section>
                        ${Crm.ter && st === "aktiv" ? `
                        <section class="wkPanel" id="wkAjanlhato" aria-labelledby="ilA">
                            <header><h2 id="ilA">${Crm.t("wkWhoElse")} <b>${d.illik.length}</b></h2></header>
                            ${d.illik.length ? `<ul class="wkIngL ember">${d.illik.map(u => `
                                <li>${Crm.avatar(u.nev, "kicsi")}<div class="wkIngTest"><a ${Crm.link("ugyfel", u.id)}>${esc(u.nev)}</a><small>${esc(Crm.keresSzoveg(u.igeny))}</small></div>
                                    ${Crm.tobben ? `<small class="csaknagy">${esc(u.felelos_nev || "")}</small>` : ""}
                                    <button type="button" class="btn btn-sm btn-outline-primary" data-m="ajanl" data-ugyfel="${u.id}" data-ingatlan="${i.id}"><i class="fa-regular fa-paper-plane" aria-hidden="true"></i> ${Crm.t("wkShare")}</button></li>`).join("")}</ul>` : `<p class="wkApro">${Crm.t("wkWhoElseNone")}</p>`}
                        </section>` : ""}
                        ${zart.length ? `<details class="wkPanel wkZart"><summary><h2>${Crm.t("wkClosedOffers")} <b>${zart.length}</b></h2></summary>${zart.map(a => Crm.ajanlatSor(a, "ingatlan")).join("")}</details>` : ""}
                    </div>
                    <aside class="wkLapOld">
                        ${d.tulaj.length ? `
                        <section class="wkPanel" aria-labelledby="ilE"><header><h2 id="ilE">${Crm.t("crmRole_" + (i.ugylet === "kiado" ? "berbeado" : "elado"))}</h2><button type="button" data-m="ujkapcs" data-id="${i.id}" data-szerep="tulajdonos">${Crm.t("wkAddProp")}</button></header>
                            ${d.tulaj.map(u => `<div class="wkEmber">${Crm.avatar(u.nev)}<span><a ${Crm.link("ugyfel", u.id)}>${esc(u.nev)}</a>${u.telefon ? `<small>${esc(u.telefon)}</small>` : ""}</span><span class="wkIkSor">${Crm.gyorsGombok(u)}</span></div>`).join("")}
                        </section>` : ""}
                        <section class="wkPanel" aria-labelledby="ilP"><header><h2 id="ilP">${Crm.t("wkAppointments")}</h2></header>
                            ${tervezett.map(m => Crm.idopontSor(m, "ingatlan")).join("") || `<p class="wkApro">${Crm.t("wkNothingPlanned")}</p>`}
                            ${volt.length ? `<details class="wkRegi"><summary>${Crm.t("wkPastAppointments", { n: volt.length })}</summary>${volt.map(m => Crm.idopontSor(m, "ingatlan")).join("")}</details>` : ""}
                        </section>
                        ${t ? Crm.megegyezes(t) : ""}
                        ${iroda ? `<section class="wkPanel" aria-labelledby="ilB"><header><h2 id="ilB">${Crm.t("agInternal")}</h2><button type="button" data-m="belso" data-id="${i.id}"><i class="fa-solid fa-pen" aria-hidden="true"></i> ${Crm.t(belso.length ? "crmEdit" : "wkFill")}</button></header>
                            ${belso.length ? `<dl class="wkDl">${belso.map(([c, v]) => `<div><dt>${Crm.t(c)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : `<p class="wkApro">${Crm.t("wkInternalNone")}</p>`}</section>` : ""}
                    </aside>
                </div>`;
            const ujra = () => Crm.lapHash ? Crm.lapUjra() : Crm.ingatlanRajz(id, cel);
            Crm.kot(cel, ujra);
            Crm.kapcsKot(cel, ujra);
            Utils.aktivLatszik(cel);
            if (Crm.lapHash && Crm.lapMenu) Crm.lapMenu("hirdetesek");
        });
    },

    ingVevoSor(i, v) {
        const esc = Crm.esc, x = Crm.teendo(v);
        const latta = v.latta ? `${Crm.t("wkSawOn", { mikor: esc(Crm.nap(Crm.helyi(v.latta.ido))) })}${v.latta.erdeklodes ? `, ${Crm.t("wkR_" + v.latta.erdeklodes).toLowerCase()}` : ""}` : "";
        const aj = v.ajanlat ? Crm.t("wkHisOffer", { ossz: esc(Crm.penz(v.ajanlat.osszeg, v.ajanlat.penznem)), st: Crm.t("ofSt_" + v.ajanlat.statusz).toLowerCase() }) : "";
        return `
            <li>
                ${Crm.avatar(v.nev, "kicsi")}
                <div class="wkIngTest"><a ${Crm.link("ugyfel", v.id)}>${esc(v.nev)}</a>
                    <small>${[v.telefon ? esc(v.telefon) : "", latta, aj].filter(Boolean).join(", ")}</small>
                    ${v.latta && v.latta.visszajelzes ? `<small>${Crm.idez(v.latta.visszajelzes)}</small>` : ""}
                    ${v.kapcs_allapot !== "elvetve" && v.teendo ? `<small class="kov ${x.szin}"><i class="${x.ikon}" aria-hidden="true"></i> ${x.ido ? `${esc(Crm.mikor(x.ido))}: ` : ""}${esc(x.szoveg)}</small>` : ""}</div>
                ${Crm.kapcsValaszto(v.id, i.id, v.kapcs_allapot)}
                <div class="wkIkSor">${Crm.gyorsGombok(v, { rogzit: false })}<button type="button" class="wkIk" data-m="idopont" data-ugyfel="${v.id}" data-ingatlan="${i.id}" title="${esc(Crm.t("wkBookViewing"))}" aria-label="${esc(Crm.t("wkBookViewing"))}: ${esc(v.nev)}"><i class="fa-regular fa-calendar-plus" aria-hidden="true"></i></button></div>
            </li>`;
    },

    // Vevő vagy eladó hozzáadása egy ingatlanhoz: meglévő ügyfél vagy új
    ugyfelKapcsolo(i, szerep, ujra) {
        const tulaj = szerep === "tulajdonos";
        const a = Crm.ablak("wkUgyKap", { cim: Crm.t(tulaj ? "wkAddSeller" : "wkAddBuyer"), test: `<p class="wkApro">${Crm.esc(i.cim || "IP-" + i.id)}</p><div id="ukU"></div>` });
        const v = Crm.valaszto(a.$("#ukU"), {
            hely: Crm.t("wkPickClient"), keres: Crm.keresUgyfel,
            valt: u => { if (u) Crm.api(`/ugyfelek/${u.id}/ingatlan`, { method: "POST", body: { ingatlan_id: i.id, szerep } }).then(() => { a.modal.hide(); Crm.jelez(Crm.t("crmSaved")); ujra(); }).catch(Crm.baj); },
            uj: { szoveg: q => q ? Crm.t("wkAddNamed", { nev: q }) : Crm.t("crmNewContact"), fn: q => {
                a.modal.hide();
                const kiado = i.ugylet === "kiado";
                Crm.ugyfelSzerk({ szerepek: [tulaj ? (kiado ? "berbeado" : "elado") : (kiado ? "berlo" : "vevo")], ...(/^[\d\s+()/-]{6,}$/.test(q) ? { telefon: q } : { nev: q }), ...(tulaj ? { ingatlan: i } : { erdeklodik: i.id }) }, ujra);
            } }
        });
        a.el.addEventListener("shown.bs.modal", () => v.fokusz(), { once: true });
    }

});

Object.assign(Crm.MUV, {
    ujkapcs: (b, ujra) => Crm.ugyfelKapcsolo(Crm.I.get(Number(b.dataset.id)), b.dataset.szerep, ujra),
    // szerkesztés után ide tér vissza
    hirdszerk: b => { const h = location.hash; NewPropertyManager.utana = () => { location.hash = h; }; NewPropertyManager.startEdit({ id: Number(b.dataset.id) }); },
    belso: b => {
        const i = AgencyPage.hirdetesek.find(x => x.id === Number(b.dataset.id));
        if (i) AgencyPage.belsoAdatok(i, () => Crm.frissit());
    },
    // Eladva / kiadva: a hirdetés lekerül, az eladó ügye lezárul, az elfogadott ajánlatú vevő sikeres
    eladva: (b, ujra) => {
        const be = b.dataset.be === "1", id = Number(b.dataset.id);
        const i = Crm.I.get(id);
        (be ? Crm.kerdez(Crm.t("wkSoldConfirm", { cim: i.cim || "IP-" + id }), { ok: Crm.t(i.ugylet === "kiado" ? "wkMarkRented" : "wkMarkSold") }) : Promise.resolve(true)).then(ok => {
            if (!ok) return;
            AgencyPage.api(`/api/irodak/${Crm.ter}/hirdetesek`, "PATCH", { ids: [id], muvelet: be ? "eladva" : "nem_eladva" })
                .then(() => { Crm.jelez(Crm.t("crmSaved")); DataManager.init(); return AgencyPage.hirdetesFrissit(); }).then(ujra).catch(Crm.baj);
        });
    }
});
