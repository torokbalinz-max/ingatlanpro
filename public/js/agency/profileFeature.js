// ============================================================
//  Kiemelt hirdetés az irodaprofilon
//
//  Ha az iroda csomagja ad rá jogot (csomag joga: profil_kiemeles = N),
//  az iroda vezetője kiválaszthat N aktív hirdetést, ami az iroda nyilvános
//  oldalán (#irodak/<id>) legfelül, nagy, feltűnő kártyán jelenik meg.
//
//   - kezelés: Irodám → Hirdetések fül tetején („Kiemelt a profilon”)
//   - nyilvános: AgencyProfile.render → AgencyFeatured.profilHtml(ir)
//   - szerver: PUT /api/irodak/:id/profil-kiemeles { ids }
// ============================================================

class AgencyFeatured {

    // ---------- Irodám → Hirdetések: a doboz a lista fölött ----------

    static kezeloHtml(ir, hirdetesek, vezeto) {

        const pk = ir.profil_kiemeles || { keret: 0, ids: [] };
        const esc = Utils.escape;

        // Nincs joga és nem is választott soha: semmi (ne zavarjon)
        if (!pk.keret && !(pk.ids || []).length) return "";

        const map = new Map(hirdetesek.map(i => [i.id, i]));
        const valasztott = (pk.ids || []).map(id => map.get(id)).filter(i => i && AgencyPage.statuszOf(i) === "aktiv");
        const doboz = (fej, torzs) => `<div class="wk mb-3"><section class="wkPanel" aria-labelledby="kiemT"><header><h2 id="kiemT">${I18n.t("agFeatTitle")}${pk.keret ? ` <b>${valasztott.length}/${pk.keret}</b>` : ""}</h2>${fej}</header>${torzs}</section></div>`;

        if (!pk.keret) return doboz(`<a href="#csomagok/iroda">${I18n.t("accAgencyPackages")}</a>`, `<p class="wkApro">${I18n.t("agFeatExpired")}</p>`);

        return doboz(
            `<a href="#irodak/${ir.id}">${I18n.t("agFeatPreview")}</a>${vezeto ? `<button type="button" id="agFeatPick"><i class="fa-solid fa-thumbtack" aria-hidden="true"></i> ${I18n.t(valasztott.length ? "agFeatChange" : "agFeatPick")}</button>` : ""}`,
            valasztott.length ? `<ul class="wkIngL kiemelt">${valasztott.map(i => `<li>${Crm.ingKep(i)}<div class="wkIngTest"><a href="#listing/${i.id}">${esc(i.cim || Types.label(i.tipus))}</a><small>${Utils.price(i)}</small></div></li>`).join("")}</ul>`
                : `<p class="wkApro">${I18n.t(vezeto ? "agFeatNone" : "agFeatNoneMember")}</p>`);

    }

    static kot(root) {
        const b = root.querySelector("#agFeatPick");
        if (b) b.onclick = () => AgencyFeatured.valaszto();
    }

    // ---------- A választó ablak ----------

    static valaszto() {

        const esc = Utils.escape;
        const ir = AgencyPage.iroda;
        const pk = ir.profil_kiemeles || { keret: 0, ids: [] };
        const aktivak = AgencyPage.hirdetesek.filter(i => AgencyPage.statuszOf(i) === "aktiv");
        const kijelolt = new Set((pk.ids || []).filter(id => aktivak.some(i => i.id === id)));
        aktivak.sort((x, y) => kijelolt.has(y.id) - kijelolt.has(x.id));      // ami most ki van emelve, elöl

        const ment = ids => {
            a.$("#wkMent").disabled = true;
            AgencyPage.api(`/api/irodak/${ir.id}/profil-kiemeles`, "PUT", { ids })
                .then(v => {
                    ir.profil_kiemeles = { keret: v.keret, ids: v.ids };
                    a.modal.hide();
                    Crm.jelez(I18n.t(ids.length ? "agFeatSaved" : "agFeatCleared"));
                    AgencyPage.hirdetesTab(document.getElementById("propBody"));
                })
                .catch(e => { a.$("#wkMent").disabled = false; a.$("#wkHiba").textContent = AgencyPage.hibaSzoveg(e); a.$("#wkHiba").hidden = false; });
        };

        const a = Crm.ablak("agFeatModal", {
            cim: I18n.t("agFeatPickTitle"), meret: "modal-lg",
            test: `
                <p class="wkApro">${I18n.f("agFeatPickHelp", { n: pk.keret })}</p>
                ${aktivak.length > 6 ? `<div class="wkValKer mb-2"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" class="form-control" id="afQ" autocomplete="off" spellcheck="false" placeholder="${esc(I18n.t("agSearchPh"))}" aria-label="${esc(I18n.t("agSearchPh"))}"></div>` : ""}
                <div id="afList" class="wkKiemL"></div>${Crm.hibaSor()}`,
            lab: `<span class="wkApro me-auto" id="afCount" aria-live="polite"></span>${kijelolt.size ? `<button type="button" class="btn btn-link text-danger" id="afClear">${I18n.t("agFeatClear")}</button>` : ""}${Crm.mentGomb()}`,
            form: () => ment([...kijelolt])
        });

        const rajz = () => {
            const q = Utils.ekezetNelkul(a.$("#afQ") ? a.$("#afQ").value.trim() : "");
            const L = aktivak.filter(i => !q || [i.cim, i.iroda_ref, "#" + i.id, "ip-" + i.id, i.kerulet, i.telepules].some(x => Utils.ekezetNelkul(String(x || "")).includes(q)));
            a.$("#afList").innerHTML = L.map(i => {
                const be = kijelolt.has(i.id), tele = !be && kijelolt.size >= pk.keret && pk.keret > 1;
                return `<label class="${tele ? "dim" : ""}"><input class="form-check-input" type="${pk.keret === 1 ? "radio" : "checkbox"}" name="afPick" value="${i.id}" ${be ? "checked" : ""} ${tele ? "disabled" : ""}>${Crm.ingKep(i)}<span><b>${esc(i.cim || Types.label(i.tipus))}</b><small>${[Utils.price(i), `IP-${i.id}`, i.iroda_ref ? esc(i.iroda_ref) : "", esc(CityManager.helyLabel(i))].filter(Boolean).join(", ")}</small></span></label>`;
            }).join("") || `<p class="wkApro">${I18n.t(aktivak.length ? "currentNoResults" : "agFeatNoActive")}</p>`;
            a.$("#afCount").textContent = I18n.f("agFeatCount", { n: kijelolt.size, keret: pk.keret });
            a.$$("input[name=afPick]").forEach(inp => inp.onchange = () => {
                const id = Number(inp.value);
                if (pk.keret === 1) kijelolt.clear();
                if (inp.checked) kijelolt.add(id); else kijelolt.delete(id);
                rajz();
                const f = a.$(`input[value="${id}"]`);
                if (f) f.focus();
            });
        };
        if (a.$("#afQ")) a.$("#afQ").oninput = rajz;
        if (a.$("#afClear")) a.$("#afClear").onclick = () => ment([]);
        rajz();

    }

    // ---------- Nyilvános irodaprofil: a kiemelt hirdetés(ek) legfelül ----------

    static profilHtml(ir) {

        const lista = ir.kiemelt_hirdetesek || [];
        if (!lista.length) return "";
        const esc = Utils.escape;

        const kartya = (i, nagy) => {
            const foto = Utils.photoUrl(i);
            const cim = i.cim || `${Types.label(i.tipus)} · ${CityManager.displayName(i.varos)}`;
            const tenyek = typeof CardsView !== "undefined" && CardsView.facts ? CardsView.facts(i) : "";
            return `
                <article class="agHero ${nagy ? "big" : ""}" data-id="${i.id}" tabindex="0" role="link" aria-label="${esc(cim)}">
                    <div class="agHeroImg${foto ? "" : " noPhoto"}">
                        ${foto ? `<img src="${esc(foto)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add('noPhoto');this.remove();">` : ""}
                        <span class="agHeroEmpty"><i class="${Types.get(i.tipus).icon}" aria-hidden="true"></i></span>
                        <span class="agHeroBadge"><i class="fa-solid fa-star" aria-hidden="true"></i> ${I18n.t("agFeatBadge")}</span>
                        ${i.kep_db > 1 ? `<span class="photoCount"><i class="fa-solid fa-camera" aria-hidden="true"></i> ${i.kep_db}</span>` : ""}
                    </div>
                    <div class="agHeroBody">
                        <div class="agHeroPrice">${Utils.price(i)}</div>
                        ${Utils.arNm && Utils.arNm(i) ? `<div class="small text-body-secondary">${Utils.eurNm(Utils.arNm(i))}</div>` : ""}
                        <h4 class="agHeroTitle">${esc(cim)}</h4>
                        ${tenyek ? `<div class="listingFacts">${tenyek}</div>` : ""}
                        <div class="agHeroPlace"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(CityManager.helyLabel(i))}</div>
                        <span class="btn btn-primary agHeroBtn">${I18n.t("agFeatOpen")} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
                    </div>
                </article>`;
        };

        return `
            <section class="agHeroWrap mb-4" aria-label="${esc(I18n.t("agFeatBadge"))}">
                <h5 class="agHeroHead"><i class="fa-solid fa-star" aria-hidden="true"></i> ${I18n.t(lista.length > 1 ? "agFeatHeadMany" : "agFeatHead")}</h5>
                <div class="agHeroGrid n${Math.min(lista.length, 3)}">
                    ${lista.map((i, n) => kartya(i, lista.length === 1 || n === 0 && lista.length > 2)).join("")}
                </div>
            </section>`;

    }

    static profilKot(root) {
        root.querySelectorAll(".agHero[data-id]").forEach(k => {
            const nyit = () => ListingPage.open(Number(k.dataset.id));
            k.onclick = nyit;
            k.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nyit(); } };
        });
    }

}
