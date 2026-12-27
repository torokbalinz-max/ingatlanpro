// ============================================================
//  Iroda a munkaterületen: Csapat | Adatok és csomag  (az ügynöknek: Profilom)
//
//  Csapat   a vezetőnek egy táblázat: ki van az irodában, hány vevője, eladója,
//           hirdetése van, mi késik nála (a számra kattintva az ő listája nyílik),
//           és van-e belépése. Belépés: meghívó e-mailben – akkor is, ha még nincs
//           fiókja. A belépők száma a csomagtól függ; belépés nélkül (csak
//           kapcsolattartó a hirdetéseken) bárki felvehető.
//  Profilom az ügynök a saját kártyáját látja: ez jelenik meg a hirdetései mellett.
//  Adatok   az iroda nyilvános adatai, logó, csomag, törlés.
//  Szerver: /api/irodak/:id/csapat (routes/irodak.js), /api/crm/:ter/csapat
// ============================================================

Object.assign(AgencyPage, {

    csapatOldal(el, vezeto) {
        el.innerHTML = `<div class="wk">${Crm.csontvaz()}</div>`;
        const lap = el.firstElementChild;
        if (AgencyPage.tab === "iroda") AgencyPage.adatTab(lap);
        else if (vezeto) AgencyPage.csapatTab(lap);
        else AgencyPage.profilTab(lap);
    },

    // Hibaüzenet a csapat műveleteinél (a betelt csomag külön szöveg)
    csapatHiba(e) { return e.kod === "seat_limit" ? I18n.f("wsErrSeat", { m: e.limit || "?" }) : AgencyPage.hibaSzoveg(e); },
    csapatBaj(e) { Crm.jelez(AgencyPage.csapatHiba(e), { hiba: true }); },

    // ===================== CSAPAT (a vezetőnek) =====================

    csapatTab(el) {
        const ir = AgencyPage.iroda, esc = Utils.escape, t = (k, p) => p ? I18n.f(k, p) : I18n.t(k);
        const ut = `/api/irodak/${ir.id}/csapat`;
        // változás után az iroda ügynöklistája is frissül (felelős-választók, szűrők)
        const ujra = () => AgencyPage.letolt(ir.id).catch(() => { }).then(() => { Crm._keszTer = null; if (el.isConnected) AgencyPage.csapatTab(el); });

        return Promise.all([AgencyPage.api(ut), Crm.kesz(ir.id).then(() => Crm.api("/csapat")).catch(() => null)]).then(([d, st]) => {
            if (!el.isConnected) return;
            const h = d.hely || {}, korlat = h.limit !== null && h.limit !== undefined, tele = korlat && h.foglalt >= h.limit;
            const szamai = new Map((st ? st.tagok : []).map(x => [x.id, x]));
            const en = AuthManager.user.id;

            const pont = (mit, id, ikon, c, o = "") => `<li><button type="button" class="dropdown-item ${o}" data-tm="${mit}" data-id="${id}"><i class="${ikon} fa-fw" aria-hidden="true"></i> ${t(c)}</button></li>`;
            const sor = a => {
                const sajat = a.user_id === en;
                const mi = a.allapot === "meghivott" ? `<em>${t("wsInvited")}</em>` : a.allapot === "kapcsolattarto" ? t("wsContactOnly") : t(a.szerep === "vezeto" ? "agRoleManager" : "wsRoleAgent");
                return `
                <li class="wkR ${a.aktiv ? "" : "halk"}">
                    <div class="c nev">${Crm.avatar(a.nev)}
                        <div><button type="button" class="wkNevL" data-tm="szerk" data-id="${a.id}">${esc(a.nev)}${sajat ? ` (${t("crmMe")})` : ""}</button>
                            <small><span>${mi}${a.aktiv ? "" : `, ${t("agInactive").toLowerCase()}`}</span>${a.telefon ? `<span>${esc(a.telefon)}</span>` : ""}${[a.szakterulet, a.terulet].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join("")}</small>
                            ${a.allapot === "kapcsolattarto" ? `<button type="button" class="wkSzovegGomb" data-tm="meghiv" data-id="${a.id}">${t("wsGiveAccess")}</button>` : a.allapot === "meghivott" ? `<button type="button" class="wkSzovegGomb" data-tm="meghiv" data-id="${a.id}">${t("wsResend")}</button>` : ""}</div></div>
                    ${Crm.tagSzamok(a.user_id ? szamai.get(a.user_id) : null, a.user_id, a.hirdetes_db || 0, a.id)}
                    <div class="c gomb"><span class="dropdown"><button type="button" class="wkIk" data-bs-toggle="dropdown" aria-expanded="false" title="${esc(t("wkMore"))}" aria-label="${esc(t("wkMore"))}: ${esc(a.nev)}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>
                        <ul class="dropdown-menu dropdown-menu-end">${pont("szerk", a.id, "fa-solid fa-pen", "detailEdit")}
                            ${a.allapot === "belepes" ? "" : pont("meghiv", a.id, a.allapot === "meghivott" ? "fa-regular fa-paper-plane" : "fa-solid fa-key", a.allapot === "meghivott" ? "wsResend" : "wsGiveAccess")}
                            ${sajat ? "" : `${a.allapot === "kapcsolattarto" ? "" : pont("megvon", a.id, "fa-solid fa-user-lock", "wsRevoke")}<li><hr class="dropdown-divider"></li>${pont("torol", a.id, "fa-regular fa-trash-can", "detailDelete", "text-danger")}`}</ul></span></div>
                </li>`;
            };
            const nincs = st && (st.nincs.nyitott_ugyfel || st.nincs.feladat) ? `
                <li class="wkR gazda">
                    <div class="c nev"><span class="wkAv figyel" aria-hidden="true"><i class="fa-solid fa-user-slash"></i></span><div><b>${t("crmNoOwner")}</b><small>${t("wkNoOwnerHelp")}</small></div></div>
                    ${Crm.tagSzamok(st.nincs, "nincs", AgencyPage.hirdetesek.filter(AgencyPage.FIGYELEM.ugynok).length, "nincs")}<div class="c gomb"></div>
                </li>` : "";

            el.innerHTML = `
                <div class="wkEszkoz csapat">
                    <div class="wkHely"><p>${korlat ? t("wsSeatsUsed", { n: h.foglalt, m: h.limit }) : t("wsSeatsUnlimited", { n: h.foglalt || 0 })}</p>
                        ${korlat ? `<progress class="${tele ? "tele" : ""}" max="${h.limit}" value="${h.foglalt}" aria-label="${esc(t("wsSeatsUsed", { n: h.foglalt, m: h.limit }))}"></progress><a class="wkSzovegGomb" href="#csomagok/iroda">${t("wsSeatsExpand")}</a>` : ""}</div>
                    <button type="button" class="btn btn-primary" data-ujtag><i class="fa-solid fa-user-plus" aria-hidden="true"></i> ${t("agAddAgent")}</button>
                </div>
                <div class="wkLTest"><div class="wkRacs tagok">
                    <div class="wkRFej" aria-hidden="true">${["crmMember", "wkBuyers", "wkSellers", "wkTmListings", "wkLateTasks", "wkWeekEvents", "wkViews30", "wkWon90", ""].map(k => `<span>${k ? t(k) : ""}</span>`).join("")}</div>
                    <ul>${d.csapat.map(sor).join("")}${nincs}</ul>
                </div></div>
                <p class="wkApro mt-2">${t("wkTeamHelp")}${korlat ? ` ${t("wsSeatsHelp")}` : ""}</p>
                ${d.regi_meghivok && d.regi_meghivok.length ? `
                <section class="wkPanel mt-3" aria-labelledby="tmRegi"><header><h2 id="tmRegi">${t("wsOldInvites")}</h2></header>
                    ${d.regi_meghivok.map(m => `<div class="wkEmber">${Crm.avatar(m.nev || m.email)}<span><b>${esc(m.nev || "")}</b><small>${esc(m.email || "")}</small></span><button type="button" class="btn btn-sm btn-link text-danger" data-tm="regitorol" data-id="${m.user_id}">${t("agInviteCancel")}</button></div>`).join("")}
                </section>` : ""}`;

            const tag = id => d.csapat.find(x => x.id === Number(id));
            const MUV = {
                szerk: id => AgencyPage.csapatSzerk(tag(id), true, ujra),
                meghiv: id => {
                    const a = tag(id);
                    if (!a.email) { Crm.jelez(t("wsErrEmail"), { hiba: true }); return AgencyPage.csapatSzerk(a, true, ujra); }
                    AgencyPage.api(`${ut}/${a.id}/meghivo`, "POST", {}).then(v => { Crm.jelez(t(v.regisztralt ? "wsInviteSentReg" : "wsInviteSentNew")); ujra(); }).catch(AgencyPage.csapatBaj);
                },
                megvon: id => Crm.kerdez(t("wsRevokeConfirm", { nev: tag(id).nev }), { ok: t("wsRevoke"), veszely: true }).then(ok => { if (ok) AgencyPage.api(`${ut}/${id}/megvon`, "POST", {}).then(ujra).catch(AgencyPage.csapatBaj); }),
                torol: id => Crm.kerdez(t("wsDeleteConfirm", { nev: tag(id).nev }), { ok: t("detailDelete"), veszely: true }).then(ok => { if (ok) AgencyPage.api(`${ut}/${id}`, "DELETE").then(ujra).catch(AgencyPage.csapatBaj); }),
                regitorol: id => Crm.kerdez(t("agInviteCancelConfirm"), { ok: t("agInviteCancel"), veszely: true }).then(ok => { if (ok) AgencyPage.api(`/api/irodak/${ir.id}/tagok/${id}`, "DELETE").then(ujra).catch(AgencyPage.csapatBaj); })
            };
            el.querySelectorAll("[data-tm]").forEach(b => b.onclick = () => MUV[b.dataset.tm](b.dataset.id));
            el.querySelector("[data-ujtag]").onclick = () => AgencyPage.csapatUj(tele, ujra);
            Crm.tagSzamokKot(el);
            el.querySelectorAll("[data-hirdra]").forEach(b => b.onclick = () => {
                Object.assign(AgencyPage.szuro, { statusz: "", figyelem: "", q: "", ugynok: b.dataset.hirdra, mappa: null, tipus: "" });
                location.hash = `#iroda/${ir.id}:kezeles`;
            });
        }).catch(e => Crm.nemToltott(el, e, () => AgencyPage.csapatTab(el)));
    },

    // ===================== PROFILOM (az ügynöknek) =====================

    profilTab(el) {
        const ir = AgencyPage.iroda, esc = Utils.escape, t = k => I18n.t(k);
        const ut = `/api/irodak/${ir.id}/csapat`;
        const ujra = () => AgencyPage.profilTab(el);
        return AgencyPage.api(ut).then(d => {
            const a = d.csapat[0];
            if (!a || !el.isConnected) return;
            const S = [["crmPhone", esc(a.telefon)], ["crmEmail", esc(a.email)], ["wsSpec", esc(a.szakterulet)], ["wsArea", esc(a.terulet)], ["wkTmListings", String(a.hirdetes_db || 0)], ["wkClients", String(a.ugyfel_db || 0)]].filter(x => x[1]);
            el.innerHTML = `
                <section class="wkPanel wkProfil">
                    <div class="wkFejNev">${Crm.avatar(a.nev, "nagy")}<div><h2>${esc(a.nev)}</h2><p>${t("wsRoleAgent")}, ${esc(ir.nev)}</p></div></div>
                    <dl class="wkDl">${S.map(([c, v]) => `<div><dt>${t(c)}</dt><dd>${v}</dd></div>`).join("")}</dl>
                    <div class="wkGombok"><button type="button" class="btn btn-outline-primary" data-szerk><i class="fa-solid fa-pen" aria-hidden="true"></i> ${t("detailEdit")}</button>
                        <button type="button" class="btn btn-link text-danger" data-kilep>${t("agLeave")}</button></div>
                </section>`;
            el.querySelector("[data-szerk]").onclick = () => AgencyPage.csapatSzerk(a, false, ujra);
            el.querySelector("[data-kilep]").onclick = () => Crm.kerdez(t("agLeaveConfirm"), { ok: t("agLeave"), veszely: true }).then(ok => {
                if (ok) AgencyPage.api(`${ut}/${a.id}/megvon`, "POST", {}).then(() => AuthManager.refresh()).then(() => { document.body.classList.remove("wsMode"); location.hash = "#fiok"; }).catch(AgencyPage.csapatBaj);
            });
        }).catch(e => Crm.nemToltott(el, e, ujra));
    },

    // ===================== ABLAKOK: új ügynök, szerkesztés =====================

    csapatUj(tele, utana) {
        const ir = AgencyPage.iroda, t = k => I18n.t(k);
        const a = Crm.ablak("wsAgentNew", {
            cim: t("agAddAgent"), fokusz: "#waNev",
            test: `
                <div class="wkUrlap">
                    <div class="wkMezo teli"><label for="waNev">${t("authName")} *</label><input class="form-control" id="waNev" required maxlength="100" autocomplete="off"></div>
                    <div class="wkMezo"><label for="waTel">${t("accPhone")}</label><input class="form-control" id="waTel" type="tel" inputmode="tel" maxlength="40" autocomplete="off"></div>
                    <div class="wkMezo"><label for="waEmail">${t("authEmail")}</label><input class="form-control" id="waEmail" type="email" inputmode="email" maxlength="160" autocomplete="off" spellcheck="false"></div>
                    <div class="wkMezo teli"><label class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="waBelep" ${tele ? "" : "checked"}><span class="form-check-label">${t("wsGetsAccess")}</span></label>
                        <p class="wkApro mb-0">${tele ? `${t("wsSeatFull")}. ` : ""}${t("wsAddHelp")}</p></div>
                    <div class="wkMezo teli" data-szerepsor ${tele ? "hidden" : ""}><span class="wkMezoCim">${t("agRole")}</span>${Crm.gombok("waSzerep", [["tag", t("wsRoleAgent")], ["vezeto", t("agRoleManager")]], "tag")}<p class="wkApro mt-1 mb-0">${t("wsRoleHelp")}</p></div>
                </div>${Crm.hibaSor()}`,
            lab: Crm.mentGomb(t("agAdd")),
            form: () => {
                const nev = a.$("#waNev"), belepes = a.$("#waBelep").checked, hiba = a.$("#wkHiba");
                hiba.hidden = true;
                if (!nev.value.trim()) { nev.classList.add("is-invalid"); nev.focus(); return; }
                if (belepes && !a.$("#waEmail").value.trim()) { hiba.textContent = t("wsErrEmail"); hiba.hidden = false; a.$("#waEmail").focus(); return; }
                a.$("#wkMent").disabled = true;
                AgencyPage.api(`/api/irodak/${ir.id}/csapat`, "POST", { nev: nev.value, telefon: a.$("#waTel").value, email: a.$("#waEmail").value, belepes, szerep: a.$('input[name="waSzerep"]:checked').value })
                    .then(v => { a.modal.hide(); Crm.jelez(t(belepes ? (v.regisztralt ? "wsInviteSentReg" : "wsInviteSentNew") : "crmSaved")); utana(); })
                    .catch(e => { a.$("#wkMent").disabled = false; hiba.textContent = AgencyPage.csapatHiba(e); hiba.hidden = false; });
            }
        });
        a.$("#waNev").oninput = () => a.$("#waNev").classList.remove("is-invalid");
        a.$("#waBelep").onchange = () => { a.$("[data-szerepsor]").hidden = !a.$("#waBelep").checked; };
    },

    csapatSzerk(x, vezeto, utana) {
        const ir = AgencyPage.iroda, esc = Utils.escape, t = k => I18n.t(k);
        const zart = vezeto ? "" : "disabled", szerep = (x.szerep || x.meghivo_szerep) === "vezeto" ? "vezeto" : "tag";
        const a = Crm.ablak("wsAgentEdit", {
            cim: esc(x.nev),
            test: `
                <p class="wkApro">${t("wsEditHelp")}</p>
                <div class="wkUrlap">
                    <div class="wkMezo teli"><label for="weNev">${t("authName")}</label><input class="form-control" id="weNev" maxlength="100" autocomplete="off" value="${esc(x.nev)}"></div>
                    <div class="wkMezo"><label for="weTel">${t("accPhone")}</label><input class="form-control" id="weTel" type="tel" inputmode="tel" maxlength="40" autocomplete="off" value="${esc(x.telefon || "")}"></div>
                    <div class="wkMezo"><label for="weEmail">${t("authEmail")}</label><input class="form-control" id="weEmail" type="email" inputmode="email" maxlength="160" autocomplete="off" spellcheck="false" value="${esc(x.email || "")}"></div>
                    <div class="wkMezo"><label for="weSzak">${t("wsSpec")}</label><input class="form-control" id="weSzak" maxlength="120" autocomplete="off" value="${esc(x.szakterulet || "")}" placeholder="${esc(t("wsSpecPh"))}" ${zart}></div>
                    <div class="wkMezo"><label for="weTer">${t("wsArea")}</label><input class="form-control" id="weTer" maxlength="160" autocomplete="off" value="${esc(x.terulet || "")}" placeholder="${esc(t("wsAreaPh"))}" ${zart}></div>
                    <p class="wkApro teli mb-0">${t(vezeto ? "wsSpecHelp" : "wsSpecHelpAgent")}</p>
                    ${vezeto && x.allapot !== "kapcsolattarto" ? `<div class="wkMezo teli"><span class="wkMezoCim">${t("agRole")}</span>${Crm.gombok("weSzerep", [["tag", t("wsRoleAgent")], ["vezeto", t("agRoleManager")]], szerep)}<p class="wkApro mt-1 mb-0">${t("wsRoleHelp")}</p></div>` : ""}
                    ${vezeto ? `<div class="wkMezo teli"><label class="form-check form-switch"><input class="form-check-input" type="checkbox" role="switch" id="weAktiv" ${x.aktiv ? "checked" : ""}><span class="form-check-label">${t("agActiveAgent")}</span></label></div>` : ""}
                </div>${Crm.hibaSor()}`,
            lab: Crm.mentGomb(),
            form: () => {
                a.$("#wkMent").disabled = true;
                AgencyPage.api(`/api/irodak/${ir.id}/csapat/${x.id}`, "PUT", {
                    nev: a.$("#weNev").value, telefon: a.$("#weTel").value, email: a.$("#weEmail").value,
                    ...(vezeto ? { szakterulet: a.$("#weSzak").value, terulet: a.$("#weTer").value } : {}),
                    aktiv: a.$("#weAktiv") ? a.$("#weAktiv").checked : true, szerep: (a.$('input[name="weSzerep"]:checked') || {}).value
                }).then(() => { a.modal.hide(); Crm.jelez(t("crmSaved")); AuthManager.refresh(); utana(); })
                    .catch(e => { a.$("#wkMent").disabled = false; a.$("#wkHiba").textContent = AgencyPage.csapatHiba(e); a.$("#wkHiba").hidden = false; });
            }
        });
    },

    // ===================== ADATOK ÉS CSOMAG (a vezetőnek) =====================

    adatTab(el) {
        const ir = AgencyPage.iroda, c = ir.csomag || {}, esc = Utils.escape, t = k => I18n.t(k);
        const ceg = [["agOfficialName", ir.hivatalos_nev], ["anafCui", ir.cui], ["anafAddress", ir.hivatalos_cim], ["anafCaen", ir.caen ? `${ir.caen}${AgencyAnaf.caenNev(ir.caen) ? " – " + AgencyAnaf.caenNev(ir.caen) : ""}` : ""]].filter(x => x[1]);

        el.innerHTML = `
            <div class="wkLapRacs adat">
                <div class="wkLapFo">
                    <form class="wkPanel wkAdatlap" id="agEdit" novalidate>
                        ${AgencyPage.adatUrlap(ir)}
                        ${ir.statusz === "jovahagyva" ? `<p class="wkApro mt-3">${t("agReapproveNote")}</p>` : ""}
                        ${Crm.hibaSor()}
                        <div class="wkGombok jobbra mt-3"><button class="btn btn-primary" type="submit">${t("save")}</button></div>
                    </form>
                </div>
                <aside class="wkLapOld">
                    <section class="wkPanel" aria-labelledby="adLogo"><header><h2 id="adLogo">${t("agLogoTitle")}</h2></header>
                        <div class="wkLogoSor">${AgencyUI.logo(ir, "lg")}<p class="wkApro">${t("agLogoHelp")}</p></div>
                        <div class="wkGombok"><label class="btn btn-sm btn-outline-primary mb-0"><i class="fa-solid fa-upload" aria-hidden="true"></i> ${t("agLogoUpload")}<input type="file" class="visually-hidden" accept="image/png,image/jpeg,image/webp" id="agLogoFile"></label>
                            ${ir.van_logo ? `<button type="button" class="btn btn-sm btn-link" id="agLogoDel">${t("agLogoRemove")}</button>` : ""}</div>
                    </section>
                    <section class="wkPanel" aria-labelledby="adCs"><header><h2 id="adCs">${t("wkPlan")}</h2></header>
                        <p><b>${t(c.kell ? (c.aktiv ? "wsPlanActive" : "wsPlanNone") : "wsPlanFree")}</b></p>
                        <p class="wkApro" id="wsPlanSeats">${t("wsPlanHelp")}</p>
                        <div class="wkGombok"><a class="btn btn-sm btn-outline-primary" href="#csomagok/iroda">${t("wsPlanChange")}</a><a class="btn btn-sm btn-link" href="#fiok/csomag">${t("wsPlanBilling")}</a></div>
                    </section>
                    ${ceg.length ? `<section class="wkPanel" aria-labelledby="adCeg"><header><h2 id="adCeg">${t("agCompanyInfo")}</h2></header><dl class="wkDl">${ceg.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>` : ""}
                    <section class="wkPanel wkVeszely"><p class="wkApro">${t("agDeleteHelp")}</p><button type="button" class="btn btn-sm btn-link text-danger" id="agDelete">${t("agDeleteBtn")}</button></section>
                </aside>
            </div>`;

        AgencyPage.api(`/api/irodak/${ir.id}/csapat`).then(d => {
            const h = d.hely || {}, s = el.querySelector("#wsPlanSeats");
            if (s) s.textContent = h.limit === null || h.limit === undefined ? I18n.f("wsSeatsUnlimited", { n: h.foglalt || 0 }) : I18n.f("wsSeatsUsed", { n: h.foglalt, m: h.limit });
        }).catch(() => { });

        // Logó feltöltése / törlése
        const logoMent = kep => AgencyPage.api(`/api/irodak/${ir.id}/logo`, "PUT", { kep })
            .then(() => { ir.van_logo = !!kep; ir._logoV = Date.now(); Crm.jelez(t("crmSaved")); return AuthManager.refresh(); })
            .then(() => AgencyPage.render())
            .catch(e => Crm.jelez(e.kod === "bad_image" ? t("agLogoBad") : AgencyPage.hibaSzoveg(e), { hiba: true }));
        el.querySelector("#agLogoFile").onchange = e => {
            const f = e.target.files && e.target.files[0];
            if (f) ImageTools.logo(f).then(logoMent).catch(() => Crm.jelez(t("agLogoBad"), { hiba: true }));
        };
        const del = el.querySelector("#agLogoDel");
        if (del) del.onclick = () => Crm.kerdez(t("agLogoRemoveConfirm"), { ok: t("agLogoRemove"), veszely: true }).then(ok => { if (ok) logoMent(null); });

        const urlap = el.querySelector("#agEdit");
        urlap.onsubmit = e => {
            e.preventDefault();
            const hiba = urlap.querySelector("#wkHiba"), gomb = urlap.querySelector('button[type="submit"]'), nev = urlap.querySelector('[name="nev"]');
            hiba.hidden = true;
            nev.classList.toggle("is-invalid", !nev.value.trim());
            if (!nev.value.trim()) return nev.focus();
            gomb.disabled = true;
            AgencyPage.api("/api/irodak/" + ir.id, "PUT", AgencyPage.urlapAdat(urlap)).then(v => {
                gomb.disabled = false;
                Object.assign(ir, v);
                Crm.jelez(t(v.ujraJovahagyas ? "agReapproveDone" : "alertSaveSuccess"));
                AuthManager.refresh().then(() => { if (v.ujraJovahagyas) AgencyPage.render(); });
            }).catch(err => { gomb.disabled = false; hiba.textContent = AgencyPage.hibaSzoveg(err); hiba.hidden = false; });
        };

        el.querySelector("#agDelete").onclick = () => Crm.kerdez(I18n.f("agDeleteAgencyConfirm", { nev: ir.nev }), { ok: t("agDeleteBtn"), veszely: true }).then(ok => {
            if (!ok) return;
            AgencyPage.api("/api/irodak/" + ir.id, "DELETE").then(() => AuthManager.refresh())
                .then(() => { AgencyPage.iroda = null; document.body.classList.remove("wsMode"); DataManager.init(); location.hash = "#fiok"; }).catch(e => Crm.jelez(AgencyPage.hibaSzoveg(e), { hiba: true }));
        });
    }

});
