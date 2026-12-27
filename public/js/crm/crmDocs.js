// ============================================================
//  CRM – iratok az ügyfél adatlapján (és a közös fájlkezelés)
//
//  Kipipálható lista az adásvételhez szükséges iratokról (sablonból:
//  eladó / vevő, lakás / ház / telek, jelzálog, hitel, külföldi),
//  tételenként állapottal (hiányzik / beküldve / megvan / nem kell),
//  lejárattal és feltölthető fájlokkal. Ügyfélportál: titkos link, amin
//  az ügyfél látja a listát és ő is feltölthet (js/crm/docPortal.js).
//  Szerver: services/crmIratok.js
// ============================================================

class CrmDocs {

    static STATUSZ = ["hianyzik", "bekuldve", "megvan", "nem_kell"];
    static MIME = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
    static MAX = 8 * 1024 * 1024;

    static nev(i) {
        if (!i.kulcs) return Utils.escape(i.nev);
        const k = "irat_" + i.kulcs;
        const t = I18n.t(k);
        return Utils.escape(t && t !== k ? t : i.nev);
    }

    static sugo(i) {
        if (!i.kulcs) return "";
        const k = "irat_" + i.kulcs + "_s";
        const t = I18n.t(k);
        return t && t !== k ? t : "";
    }

    static ikon(st) {
        return { hianyzik: "fa-regular fa-circle", bekuldve: "fa-solid fa-hourglass-half", megvan: "fa-solid fa-circle-check", nem_kell: "fa-solid fa-minus" }[st] || "fa-regular fa-circle";
    }
    // az ügyfél titkos oldalán (docPortal.js) színnel együtt
    static ikonSzines(st) {
        return CrmDocs.ikon(st) + ({ bekuldve: " text-warning", megvan: " text-success" }[st] || " text-body-secondary");
    }

    static meret(n) {
        return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";
    }

    // Fájl beolvasása base64-be (a képeket feltöltés előtt nem módosítjuk: irat)
    static olvas(file) {
        return new Promise((ok, hiba) => {
            if (!CrmDocs.MIME.includes(file.type)) return hiba(new Error("bad_file_type"));
            if (file.size > CrmDocs.MAX) return hiba(new Error("file_too_large"));
            const r = new FileReader();
            r.onload = () => ok({ nev: file.name, mime: file.type, adat: String(r.result).split(",")[1] });
            r.onerror = () => hiba(new Error("read_error"));
            r.readAsDataURL(file);
        });
    }

    // ---------- Az ügyfél oldalának „Iratok” része ----------
    // u: az ügyfél (iratok, portal_token)
    static kartya(u) {
        const esc = Utils.escape, t = (k, p) => p ? I18n.f(k, p) : I18n.t(k);
        const L = u.iratok || [];
        const szamit = L.filter(i => i.statusz !== "nem_kell");
        const kesz = szamit.filter(i => i.statusz === "megvan").length;
        const var_ = L.filter(i => i.statusz === "bekuldve").length;
        const csop = ["elado", "vevo", "mindketto"].map(k => ({ k, l: L.filter(i => i.kinek === k) })).filter(c => c.l.length);
        const ma = Crm.ymd(new Date());
        const link = location.origin + "/#iratok/" + u.portal_token;

        const sor = i => `
            <div class="wkIrat st-${esc(i.statusz)}" data-irat="${i.id}">
                <i class="${CrmDocs.ikon(i.statusz)}" aria-hidden="true"></i>
                <div>
                    <p>${CrmDocs.nev(i)}${i.lejarat ? `<em class="${i.lejarat < ma ? "lejart" : ""}">${t("dcExpiry")}: ${esc(Crm.nap(i.lejarat + "T12:00"))}</em>` : ""}</p>
                    ${CrmDocs.sugo(i) ? `<small>${CrmDocs.sugo(i)}</small>` : ""}
                    ${i.megjegyzes ? `<small>${esc(i.megjegyzes)}</small>` : ""}
                    ${(i.fajlok || []).map(f => `<div class="wkFajl"><a href="/api/crm/${Crm.ter}/ugyfelek/${u.id}/fajl/${f.id}" target="_blank" rel="noopener"><i class="fa-regular ${f.mime === "application/pdf" ? "fa-file-pdf" : "fa-file-image"}" aria-hidden="true"></i> ${esc(f.nev)}</a>
                        <span>${CrmDocs.meret(f.meret)}${f.feltolto === "ugyfel" ? `, ${t("dcByClient")}` : ""}</span>
                        <button type="button" class="wkIk kicsi" data-fajltorol="${f.id}" title="${esc(t("crmDelete"))}" aria-label="${esc(t("crmDelete"))}: ${esc(f.nev)}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div>`).join("")}
                </div>
                <label class="wkValaszt"><span class="visually-hidden">${t("crmStatus")}: ${CrmDocs.nev(i)}</span><select data-iratst="${i.id}">${CrmDocs.STATUSZ.map(st => `<option value="${st}" ${i.statusz === st ? "selected" : ""}>${t("dcSt_" + st)}</option>`).join("")}</select></label>
                <span class="wkIkSor"><label class="wkIk wkFeltolt" title="${esc(t("dcUploadHint"))}"><i class="fa-solid fa-upload" aria-hidden="true"></i><span class="visually-hidden">${t("dcUpload")}: ${CrmDocs.nev(i)}</span><input type="file" data-feltolt="${i.id}" accept="${CrmDocs.MIME.join(",")}" multiple></label>
                    <button type="button" class="wkIk" data-iratszerk="${i.id}" title="${esc(t("crmEdit"))}" aria-label="${esc(t("crmEdit"))}: ${CrmDocs.nev(i)}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button></span>
            </div>`;

        return `
            <section class="wkPanel" id="crmDocs" aria-labelledby="ulIrat">
                <header><h2 id="ulIrat">${t("dcTitle")}</h2>
                    ${L.length ? `<button type="button" id="dcSajat"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${t("dcCustom")}</button>` : ""}
                    <button type="button" id="dcSablon"><i class="fa-solid fa-list-check" aria-hidden="true"></i> ${t(L.length ? "dcAddFromTemplate" : "dcStart")}</button></header>
                ${L.length ? `
                <div class="wkIratAllas"><progress max="${szamit.length || 1}" value="${kesz}" aria-label="${esc(t("dcProgress"))}"></progress><span>${t("dcProgressN", { a: kesz, b: szamit.length })}</span></div>
                ${var_ ? `<p class="figyel">${t("dcToCheck", { n: var_ })}</p>` : ""}
                ${csop.map(c => `<h3>${t("dcFor_" + c.k)}</h3>${c.l.map(sor).join("")}`).join("")}
                <div class="wkUgyfelLink">
                    <div><p><b>${t("dcPortal")}</b><small>${t(u.portal_token ? "dcPortalOn" : "dcPortalOff")}</small></p>
                        ${u.portal_token ? `<button type="button" class="btn btn-sm btn-outline-secondary" id="dcPortalKi">${t("dcPortalDisable")}</button>` : `<button type="button" class="btn btn-sm btn-outline-primary" id="dcPortalBe">${t("dcPortalEnable")}</button>`}</div>
                    ${u.portal_token ? `
                    <div class="input-group input-group-sm"><input class="form-control" id="dcPortalLink" readonly value="${esc(link)}" aria-label="${esc(t("dcPortal"))}"><button type="button" class="btn btn-outline-primary" id="dcPortalMasol"><i class="fa-regular fa-copy" aria-hidden="true"></i> ${t("dcCopy")}</button></div>
                    <div class="wkGombok">
                        ${u.telefon ? `<a class="btn btn-sm btn-outline-primary" href="https://wa.me/${esc(Crm.wa(u.telefon))}?text=${encodeURIComponent(t("dcShareText", { link }))}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> WhatsApp</a>` : ""}
                        ${Crm.valodiEmail(u.email) ? `<a class="btn btn-sm btn-outline-primary" href="mailto:${esc(u.email)}?subject=${encodeURIComponent(t("dcShareSubject"))}&body=${encodeURIComponent(t("dcShareText", { link }))}"><i class="fa-regular fa-envelope" aria-hidden="true"></i> E-mail</a>` : ""}
                        <button type="button" class="wkSzovegGomb" id="dcPortalUj">${t("dcPortalNew")}</button></div>` : ""}
                </div>
                <p class="wkApro mt-2">${t("dcDisclaimer")}</p>` : `<p class="wkApro">${t("dcEmpty")}</p>`}
            </section>`;
    }

    static kot(root, u, ujra) {
        const $ = s => root.querySelector(s);
        const api = (ut, opts) => Crm.api(`/ugyfelek/${u.id}${ut}`, opts);
        const hiba = Crm.baj;

        const sab = $("#dcSablon");
        if (sab) sab.onclick = () => CrmDocs.sablonAblak(u, ujra);
        const saj = $("#dcSajat");
        if (saj) saj.onclick = () => {
            const a = Crm.ablak("wkIratUj", { cim: I18n.t("dcCustom"), fokusz: "#iuNev", test: `<div class="wkMezo"><label for="iuNev">${I18n.t("dcCustomPrompt")}</label><input class="form-control" id="iuNev" maxlength="200" autocomplete="off"></div>`, lab: Crm.mentGomb(), form: () => {
                const nev = a.$("#iuNev").value.trim();
                if (!nev) return a.$("#iuNev").focus();
                api("/iratok", { method: "POST", body: { nev, kinek: "mindketto" } }).then(() => { a.modal.hide(); ujra(); }).catch(hiba);
            } });
        };
        root.querySelectorAll("[data-iratst]").forEach(s => s.onchange = () =>
            api(`/iratok/${s.dataset.iratst}`, { method: "PUT", body: { statusz: s.value } }).then(ujra).catch(hiba));
        root.querySelectorAll("[data-feltolt]").forEach(inp => inp.onchange = async () => {
            const files = [...inp.files];
            inp.disabled = true;
            try {
                for (const f of files) {
                    const adat = await CrmDocs.olvas(f);
                    await api(`/iratok/${inp.dataset.feltolt}/fajl`, { method: "POST", body: adat });
                }
                Crm.jelez(I18n.t("dcUploaded"));
                ujra();
            } catch (e) { inp.disabled = false; hiba(e); }
        });
        const kerd = (k, fn) => Crm.kerdez(I18n.t(k), { veszely: true }).then(ok => { if (ok) fn(); });
        root.querySelectorAll("[data-fajltorol]").forEach(b => b.onclick = () => kerd("dcDeleteFile", () => api(`/fajl/${b.dataset.fajltorol}`, { method: "DELETE" }).then(ujra).catch(hiba)));
        root.querySelectorAll("[data-iratszerk]").forEach(b => b.onclick = () => {
            const i = u.iratok.find(x => String(x.id) === b.dataset.iratszerk);
            CrmDocs.tetelAblak(u, i, ujra);
        });
        const be = $("#dcPortalBe");
        if (be) be.onclick = () => api("/portal", { method: "POST", body: { mit: "be" } }).then(ujra).catch(hiba);
        const uj = $("#dcPortalUj");
        if (uj) uj.onclick = () => kerd("dcPortalNewConfirm", () => api("/portal", { method: "POST", body: { mit: "be" } }).then(ujra).catch(hiba));
        const ki = $("#dcPortalKi");
        if (ki) ki.onclick = () => kerd("dcPortalDisableConfirm", () => api("/portal", { method: "POST", body: { mit: "ki" } }).then(ujra).catch(hiba));
        const masol = $("#dcPortalMasol");
        if (masol) masol.onclick = () => {
            const l = $("#dcPortalLink");
            (navigator.clipboard ? navigator.clipboard.writeText(l.value) : Promise.reject()).catch(() => { l.select(); document.execCommand("copy"); })
                .finally(() => Crm.jelez(I18n.t("dcCopied")));
        };
    }

    // Lista indítása sablonból
    static sablonAblak(u, ujra) {
        const t = k => I18n.t(k);
        const szerep = (u.szerepek || []).includes("elado") ? "elado" : (u.szerepek || []).includes("vevo") ? "vevo" : "elado";
        const ing = (u.ingatlanok || []).find(x => x.szerep === (szerep === "elado" ? "tulajdonos" : "erdeklodik")) || (u.ingatlanok || [])[0];
        const tipus = ing ? (ing.tipus === "haz" ? "haz" : ing.tipus === "telek" ? "telek" : "lakas") : "lakas";
        const a = Crm.ablak("crmDocSab", {
            cim: t("dcStart"),
            test: `
                <p class="wkApro">${t("dcTemplateHelp")}</p>
                <div class="wkUrlap egy">
                    <div class="wkMezo"><span class="wkMezoCim">${t("dcSide")}</span>${Crm.gombok("dsOldal", ["elado", "vevo", "mindketto"].map(k => [k, t("dcFor_" + k)]), szerep)}</div>
                    <div class="wkMezo"><span class="wkMezoCim">${t("dcPropType")}</span>${Crm.gombok("dsTipus", ["lakas", "haz", "telek"].map(k => [k, Types.label(k)]), tipus)}</div>
                    <div class="wkMezo">${[["jelzalog", "dcMortgage"], ["hitel", "dcLoan"], ["kulfoldi", "dcForeign"], ["kulterulet", "dcAgriLand"]].map(([k, c]) => `<label class="form-check"><input class="form-check-input" type="checkbox" value="${k}" data-extra><span class="form-check-label">${t(c)}</span></label>`).join("")}</div>
                </div>`,
            lab: Crm.mentGomb(t("dcCreate")),
            form: () => {
                const ertek = n => a.$(`input[name="${n}"]:checked`).value;
                a.$("#wkMent").disabled = true;
                Crm.api(`/ugyfelek/${u.id}/iratok/sablon`, { method: "POST", body: { oldal: ertek("dsOldal"), tipus: ertek("dsTipus"), ingatlan_id: ing ? ing.id : null, ...Object.fromEntries(a.$$("[data-extra]").map(x => [x.value, x.checked])) } })
                    .then(v => { a.modal.hide(); Crm.jelez(I18n.f("dcCreated", { n: v.letrehozva })); ujra(); })
                    .catch(e => { a.$("#wkMent").disabled = false; Crm.baj(e); });
            }
        });
    }

    // Egy tétel: lejárat, megjegyzés (az ügyfél is látja), saját tétel neve, törlés
    static tetelAblak(u, i, ujra) {
        const esc = Utils.escape, t = k => I18n.t(k);
        const ut = `/ugyfelek/${u.id}/iratok/${i.id}`;
        const a = Crm.ablak("crmDocTet", {
            cim: CrmDocs.nev(i),
            test: `
                <div class="wkUrlap egy">
                    ${!i.kulcs ? `<div class="wkMezo"><label for="dtNev">${t("crmName")}</label><input class="form-control" id="dtNev" maxlength="200" value="${esc(i.nev)}"></div>` : ""}
                    <div class="wkMezo"><label for="dtLej">${t("dcExpiry")}</label><input type="date" class="form-control" id="dtLej" value="${esc(i.lejarat || "")}"><p class="wkApro mt-1 mb-0">${t("dcExpiryHelp")}</p></div>
                    <div class="wkMezo"><label for="dtMegj">${t("dcNoteForClient")}</label><textarea class="form-control" id="dtMegj" rows="2" maxlength="500">${esc(i.megjegyzes || "")}</textarea></div>
                </div>`,
            lab: `<button type="button" class="btn btn-link text-danger me-auto" data-torol>${t("crmDelete")}</button>${Crm.mentGomb()}`,
            form: () => Crm.api(ut, { method: "PUT", body: { lejarat: a.$("#dtLej").value, megjegyzes: a.$("#dtMegj").value, ...(a.$("#dtNev") ? { nev: a.$("#dtNev").value } : {}) } }).then(() => { a.modal.hide(); ujra(); }).catch(Crm.baj)
        });
        a.$("[data-torol]").onclick = () => { a.modal.hide(); Crm.kerdez(t("dcDeleteItem"), { ok: t("crmDelete"), veszely: true }).then(ok => { if (ok) Crm.api(ut, { method: "DELETE" }).then(ujra).catch(Crm.baj); }); };
    }

}
