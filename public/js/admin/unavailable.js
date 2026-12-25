// ============================================================
//  Admin – Nem elérhető (eladott / törölt) hirdetések
//
//  Fent: él-e még a hirdetés az eredeti oldalon (services/elerhetoseg.js) – forrás-
//  oldalanként a helyzet, a háttérben futó ellenőrzés, a látogatók jelzései.
//  Lent: a levett hirdetések, az okkal; visszaállítás, törlés.
// ============================================================

AdminManager.UNAV_LAP = 50;

AdminManager.renderUnavailable = function () {

    AdminManager.loading();

    Promise.all([
        fetch("/api/admin/unavailable").then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch("/api/admin/elerhetoseg").then(r => r.ok ? r.json() : null).catch(() => null)
    ])
        .then(([osszes, el]) => {

            DataManager.prepare(osszes);

            AdminManager.setCount("unavailableCount", osszes.length);

            // Városonként (ha több városban is van)
            if (AdminManager.unavVaros && !osszes.some(i => i.varos === AdminManager.unavVaros)) AdminManager.unavVaros = "";
            const lista = AdminManager.unavVaros ? osszes.filter(i => i.varos === AdminManager.unavVaros) : osszes;

            AdminManager.box().innerHTML = `

                ${el ? AdminManager.elerhetosegHtml(el) : ""}

                <div class="card mb-4">
                    <div class="card-body">
                        <div class="d-flex flex-wrap align-items-start gap-3">
                            <div class="flex-fill" style="min-width:240px;max-width:75ch;">
                                <h5 class="mb-1"><i class="fa-solid fa-satellite-dish"></i> ${I18n.t("elCityTitle")}</h5>
                                <p class="sectionNote mb-0">${I18n.t("elCityNote")}</p>
                            </div>
                            ${el && el.mindet && el.varosok.length > 1 ? `<button class="btn btn-outline-primary" id="recheckStart"><i class="fa-solid fa-forward"></i> ${I18n.t("elCityAll")}</button>` : ""}
                        </div>
                        <div class="mt-3" id="recheckStatus" aria-live="polite"></div>
                        <div class="table-responsive mt-2" id="elVarosok">${el ? AdminManager.elVarosokHtml(el) : ""}</div>
                    </div>
                </div>

                ${AdminManager.cityTabs(osszes, AdminManager.unavVaros || "", "data-unav-city")}

                ${AdminManager.section("fa-solid fa-ban", `${I18n.t("unavailableTitle")} <span class="badge text-bg-secondary">${lista.length}</span>`, I18n.t("unavailableNote"),
                    lista.length ? `<button class="btn btn-sm btn-outline-danger text-nowrap" id="unavDeleteAll"><i class="fa-solid fa-trash"></i> ${I18n.f("invalidDeleteBtn", { n: lista.length })}</button>` : "")}

                ${lista.length ? `
                    ${lista.length > 10 ? `<input type="search" class="form-control mb-3" id="unavKeres" placeholder="${Utils.escape(I18n.t("elSearch"))}" aria-label="${Utils.escape(I18n.t("elSearch"))}">` : ""}
                    <div class="d-flex flex-column gap-3" id="unavLista"></div>
                    <div class="text-center mt-3"><button type="button" class="btn btn-outline-secondary" id="unavTobb" hidden></button></div>`
                    : `<div class="emptyState"><i class="fa-solid fa-check"></i><h5>${I18n.t("unavailableEmpty")}</h5></div>`}`;

            const box = AdminManager.box();

            const mind = document.getElementById("recheckStart");
            if (mind) mind.onclick = () => AdminManager.elVarosIndit({ limit: 500 });
            if (el) AdminManager.elVarosokBind();
            if (el && el.futo) AdminManager.elVarosFigyel(el.futo.jobId);

            if (el) AdminManager.elerhetosegBind(el);

            box.querySelectorAll("[data-unav-city]").forEach(b => {
                b.onclick = () => { AdminManager.unavVaros = b.dataset.unavCity; AdminManager.renderUnavailable(); };
            });

            // A lista adagokban (több ezer levett hirdetésnél se akadjon meg az oldal)
            const hely = document.getElementById("unavLista"), tobb = document.getElementById("unavTobb"), keres = document.getElementById("unavKeres");
            let mutat = AdminManager.UNAV_LAP;

            const kirajzol = () => {
                if (!hely) return;
                const q = Utils.ekezetNelkul(keres ? keres.value.trim() : "").toLowerCase();
                const szurt = q ? lista.filter(i => String(i.id) === q.replace(/^#/, "") || Utils.ekezetNelkul(`${i.cim || ""} ${i.link || ""}`).toLowerCase().includes(q)) : lista;
                hely.innerHTML = szurt.slice(0, mutat).map(i => AdminManager.unavSor(i, el)).join("")
                    || `<div class="emptyState"><i class="fa-solid fa-magnifying-glass"></i><h5>${I18n.t("currentNoResults")}</h5></div>`;
                tobb.hidden = szurt.length <= mutat;
                tobb.textContent = I18n.f("elMore", { n: Utils.num(Math.max(0, szurt.length - mutat)) });

                hely.querySelectorAll("[data-restore]").forEach(b => {
                    b.onclick = () => {
                        b.disabled = true;
                        fetch(`/api/admin/unavailable/${b.dataset.restore}/restore`, { method: "POST" })
                            .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); DataManager.init(); AdminManager.renderUnavailable(); })
                            .catch(() => { b.disabled = false; alert(I18n.t("alertSaveError")); });
                    };
                });
                hely.querySelectorAll("[data-del]").forEach(b => {
                    b.onclick = () => {
                        if (!confirm(I18n.t("alertConfirmDelete"))) return;
                        fetch("/api/ingatlanok/" + b.dataset.del, { method: "DELETE" }).then(() => AdminManager.renderUnavailable());
                    };
                });
            };

            if (tobb) tobb.onclick = () => { mutat += AdminManager.UNAV_LAP; kirajzol(); };
            if (keres) keres.oninput = () => { mutat = AdminManager.UNAV_LAP; kirajzol(); };
            kirajzol();

            const all = document.getElementById("unavDeleteAll");

            if (all) all.onclick = () => {
                if (!confirm(I18n.f("dupCleanConfirm", { n: lista.length }))) return;
                fetch("/api/admin/invalid/delete", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ids: lista.map(i => i.id) })
                }).then(() => AdminManager.renderUnavailable());
            };

        })
        .catch(err => {
            console.error("Nem elérhető hirdetések:", err);
            AdminManager.box().innerHTML = `<div class="alert alert-danger">${I18n.t("alertLoadError")}</div>`;
        });

};

// Egy levett hirdetés sora
AdminManager.unavSor = function (i, el) {
    const foto = Utils.photoUrl(i);
    const okKulcs = "elReason_" + i.levetel_ok;
    const ok = i.levetel_ok ? I18n.f(okKulcs, { n: el ? el.regiNap : 30 }) : "";
    return `
        <div class="pendingRow card">
            <div class="card-body d-flex flex-wrap gap-3 align-items-center">
                <div class="pendingThumb">${foto ? `<img src="${Utils.escape(foto)}" referrerpolicy="no-referrer" loading="lazy" alt="" onerror="this.remove()">` : `<i class="${Types.get(i.tipus).icon}"></i>`}</div>
                <div class="flex-fill" style="min-width:220px;">
                    <div class="fw-bold">${Utils.escape(i.cim || Types.label(i.tipus))} <span class="text-body-secondary small">#${i.id}</span></div>
                    <div class="small">${Utils.price(i)} · ${i.nm ? Utils.nm(i.nm) : "?"} · ${Utils.escape(CityManager.displayName(i.varos))}</div>
                    <div class="small text-body-secondary">${I18n.t("lastChecked")}: ${Utils.ago(i.utolso_ellenorzes)} · ${Sources.badge(i.forras)}</div>
                    ${ok && ok !== okKulcs ? `<div class="small text-body-secondary">${I18n.t("elReasonLabel")}: ${Utils.escape(ok)}</div>` : ""}
                </div>
                <div class="d-flex gap-2">
                    ${i.link ? `<a class="btn btn-sm btn-outline-secondary" href="${Utils.escape(i.link)}" target="_blank" rel="noopener noreferrer" aria-label="${Utils.escape(I18n.t("srcOpen"))}"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ""}
                    <button class="btn btn-sm btn-outline-success" data-restore="${i.id}"><i class="fa-solid fa-rotate-left"></i> ${I18n.t("unavailableRestore")}</button>
                    <button class="btn btn-sm btn-outline-danger" data-del="${i.id}" aria-label="${Utils.escape(I18n.t("detailDelete"))}"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        </div>`;
};

// ---------- Él-e még a hirdetés az eredeti oldalon ----------

AdminManager.elIdo = t => t ? new Date(t).toLocaleString(Utils.locale(), { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "–";

AdminManager.elerhetosegHtml = function (el) {

    const esc = Utils.escape;
    const u = el.utolso;
    const szin = { ok: "text-bg-success", letiltva: "text-bg-warning", gyanus: "text-bg-danger", nincs_adat: "text-bg-light" };
    const host = o => o + ".ro";

    return `
        <div class="card mb-4">
            <div class="card-body">
                <div class="d-flex flex-wrap justify-content-between gap-3">
                    <div class="flex-fill" style="min-width:240px;max-width:70ch;">
                        <h5 class="mb-1"><i class="fa-solid fa-link"></i> ${I18n.t("elTitle")}</h5>
                        <p class="sectionNote mb-1">${I18n.t("elNote")}</p>
                        <p class="small text-body-secondary mb-0">${el.fut ? I18n.t("elRunning") + " " : ""}${u ? esc(I18n.f("elLast", { d: AdminManager.elIdo(u.ido), n: Utils.num(u.nezett), l: Utils.num(u.levett), k: Utils.num(u.nemtudni) })) : I18n.t("elNever")}</p>
                    </div>
                    ${el.kapcsolhat ? `
                    <div class="form-check form-switch">
                        <input class="form-check-input" type="checkbox" id="elAuto" ${el.auto ? "checked" : ""}>
                        <label class="form-check-label" for="elAuto">${I18n.t("elAuto")}</label>
                    </div>` : el.auto ? "" : `<p class="small mb-0">${I18n.t("elAutoOff")}</p>`}
                </div>

                ${el.oldalak.length ? `
                <div class="table-responsive mt-3">
                    <table class="table table-sm align-middle mb-0 elTabla">
                        <thead><tr>
                            <th>${I18n.t("elPortal")}</th><th class="text-end">${I18n.t("elActive")}</th><th class="text-end">${I18n.t("elFresh")}</th>
                            <th>${I18n.t("elState")}</th><th class="text-end">${esc(I18n.f("elOld", { n: el.regiNap }))}</th>
                        </tr></thead>
                        <tbody>
                            ${el.oldalak.map(o => `
                                <tr>
                                    <td>${esc(Sources.label(host(o.oldal)))}</td>
                                    <td class="text-end">${Utils.num(o.db)}</td>
                                    <td class="text-end">${Utils.num(o.friss)}</td>
                                    <td><span class="badge ${szin[o.allapot] || "text-bg-light"}">${I18n.t("elSt_" + o.allapot)}</span>
                                        ${["letiltva", "gyanus"].includes(o.allapot) ? `<div class="small text-body-secondary">${esc(I18n.f("elStHelp_" + o.allapot, { d: AdminManager.elIdo(o.szunetIg) }))}</div>` : ""}</td>
                                    <td class="text-end">${o.regi ? `<button type="button" class="btn btn-sm btn-outline-danger" data-el-regi="${esc(o.oldal)}" data-n="${o.regi}">${esc(I18n.f("elOldBtn", { n: Utils.num(o.regi) }))}</button>` : "0"}</td>
                                </tr>`).join("")}
                        </tbody>
                    </table>
                </div>` : ""}
            </div>
        </div>

        ${el.jelzesek.length ? `
        <div class="card mb-4">
            <div class="card-body">
                <h5 class="mb-1"><i class="fa-regular fa-flag"></i> ${I18n.t("elReports")} <span class="badge text-bg-warning">${el.jelzesek.length}</span></h5>
                <p class="sectionNote">${I18n.t("elReportsNote")}</p>
                <div class="d-flex flex-column gap-2">
                    ${el.jelzesek.map(i => `
                        <div class="d-flex flex-wrap gap-2 align-items-center elJelzes" data-el-jelzes="${i.id}">
                            <div class="flex-fill" style="min-width:220px;">
                                <b>${esc(i.cim || Types.label(i.tipus))}</b> <span class="small text-body-secondary">#${i.id}</span>
                                <div class="small text-body-secondary">${esc(I18n.f("elReportN", { n: i.jelzes, d: AdminManager.elIdo(i.jelezve) }))} · ${Utils.price(i)} · ${esc(CityManager.displayName(i.varos))}</div>
                            </div>
                            <a class="btn btn-sm btn-outline-secondary" href="${esc(i.link)}" target="_blank" rel="noopener noreferrer"><i class="fa-solid fa-arrow-up-right-from-square"></i> ${esc(Sources.label(Sources.fromLink(i.link)))}</a>
                            <button type="button" class="btn btn-sm btn-outline-success" data-el-fent="${i.id}">${I18n.t("elReportKeep")}</button>
                            <button type="button" class="btn btn-sm btn-outline-danger" data-el-le="${i.id}">${I18n.t("elReportGone")}</button>
                        </div>`).join("")}
                </div>
            </div>
        </div>` : ""}`;

};

// ---------- városonként: ellenőrzés most, automatikus ellenőrzés be / ki ----------

AdminManager.elVarosokHtml = function (el) {
    const esc = Utils.escape;
    if (!el.varosok.length) return `<p class="small text-body-secondary mb-0">${I18n.t("elCityNone")}</p>`;
    return `
        <table class="table table-sm align-middle mb-0">
            <thead><tr>
                <th>${I18n.t("detailVaros")}</th><th class="text-end">${I18n.t("elActive")}</th>
                <th>${I18n.t("elCityLast")}</th><th></th>
            </tr></thead>
            <tbody>
                ${el.varosok.map(v => {
                    const nev = esc(CityManager.displayName(v.varos)), kulcs = esc(v.varos);
                    const kapcs = I18n.t(v.ki ? "fsTurnOn" : "fsTurnOff");
                    return `
                    <tr class="${v.ki ? "fsKi" : ""}">
                        <td><b>${nev}</b>${v.ki ? ` <span class="badge text-bg-light">${I18n.t("fsSt_kikapcsolva")}</span>` : ""}</td>
                        <td class="text-end">${Utils.num(v.db)}</td>
                        <td class="small">${v.utolso ? esc(Utils.ago(v.utolso)) : I18n.t("ovNever")}<div class="text-body-secondary">${esc(I18n.f("elCityToday", { n: Utils.num(v.ma), db: Utils.num(v.db) }))}</div></td>
                        <td class="text-end text-nowrap">
                            <button type="button" class="btn btn-sm btn-outline-primary" data-elv-fut="${kulcs}" title="${esc(I18n.t("fsRunRow"))}" aria-label="${esc(I18n.t("fsRunRow"))}: ${nev}" ${v.ki ? "disabled" : ""}><i class="fa-solid fa-play" aria-hidden="true"></i></button>
                            <button type="button" class="btn btn-sm ${v.ki ? "btn-outline-success" : "btn-outline-secondary"}" data-elv-kapcs="${kulcs}" data-be="${v.ki ? "1" : "0"}" title="${esc(kapcs)}" aria-label="${esc(kapcs)}: ${nev}"><i class="fa-solid fa-power-off" aria-hidden="true"></i></button>
                        </td>
                    </tr>`;
                }).join("")}
            </tbody>
        </table>`;
};

AdminManager.elVarosokBind = function () {
    const box = document.getElementById("elVarosok");
    if (!box) return;
    box.querySelectorAll("[data-elv-fut]").forEach(b => { b.onclick = () => AdminManager.elVarosIndit({ varos: b.dataset.elvFut }); });
    box.querySelectorAll("[data-elv-kapcs]").forEach(b => {
        b.onclick = () => {
            b.disabled = true;
            fetch("/api/admin/elerhetoseg/varos", {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ varos: b.dataset.elvKapcs, be: b.dataset.be === "1" })
            })
                .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return AdminManager.elVarosokFrissit(); })
                .catch(() => { b.disabled = false; alert(I18n.t("alertSaveError")); });
        };
    });
};

AdminManager.elVarosokFrissit = function () {
    return fetch("/api/admin/elerhetoseg").then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(el => {
        const box = document.getElementById("elVarosok");
        if (!box) return;
        box.innerHTML = AdminManager.elVarosokHtml(el);
        AdminManager.elVarosokBind();
    });
};

AdminManager.elVarosIndit = function (body) {
    fetch("/api/admin/recheck", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then(r => r.json().then(v => { if (!r.ok) throw new Error(v.error); return v; }))
        .then(v => {
            if (v.marFut) Utils.toast(I18n.t("elBusy"));
            AdminManager.elVarosFigyel(v.jobId);
            document.getElementById("recheckStatus").scrollIntoView({ block: "center", behavior: "smooth" });
        })
        .catch(() => alert(I18n.t("alertSaveError")));
};

// A futás követése; a végén a városok sorai is frissülnek
AdminManager.elVarosFigyel = function (jobId) {
    AdminManager.pollJob(jobId, "recheckStatus");
    clearInterval(AdminManager.elTimer);
    AdminManager.elTimer = setInterval(() => {
        if (!document.getElementById("elVarosok")) return clearInterval(AdminManager.elTimer);
        fetch("/api/admin/import/" + jobId).then(r => r.json()).then(j => {
            if (j.allapot !== "kesz" && j.allapot !== "hiba") return;
            clearInterval(AdminManager.elTimer);
            return AdminManager.elVarosokFrissit();
        }).catch(() => { });
    }, 3000);
};

AdminManager.elerhetosegBind = function (el) {

    const box = AdminManager.box();
    const kuld = (url, method, body) => fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined })
        .then(r => r.json().then(v => { if (!r.ok) throw new Error(v.error); return v; }));
    const hiba = () => alert(I18n.t("alertSaveError"));

    const auto = document.getElementById("elAuto");
    if (auto) auto.onchange = () => {
        kuld("/api/admin/elerhetoseg", "PUT", { auto: auto.checked })
            .then(v => { auto.checked = v.auto; Utils.toast(I18n.t(v.auto ? "alertSaveSuccess" : "elAutoOff")); })
            .catch(() => { auto.checked = !auto.checked; hiba(); });
    };

    box.querySelectorAll("[data-el-regi]").forEach(b => {
        b.onclick = () => {
            const s = Sources.label(b.dataset.elRegi + ".ro");
            if (!confirm(I18n.f("elOldConfirm", { s, n: b.dataset.n, d: el.regiNap }))) return;
            b.disabled = true;
            kuld("/api/admin/elerhetoseg/regiek", "POST", { oldal: b.dataset.elRegi })
                .then(v => { Utils.toast(I18n.f("elOldDone", { n: Utils.num(v.levett) })); DataManager.init(); AdminManager.renderUnavailable(); })
                .catch(() => { b.disabled = false; hiba(); });
        };
    });

    box.querySelectorAll("[data-el-fent]").forEach(b => {
        b.onclick = () => kuld("/api/admin/elerhetoseg/jelzes/" + b.dataset.elFent, "DELETE").then(() => AdminManager.renderUnavailable()).catch(hiba);
    });
    box.querySelectorAll("[data-el-le]").forEach(b => {
        b.onclick = () => kuld(`/api/ingatlanok/${b.dataset.elLe}/jelzes`, "POST").then(() => { DataManager.init(); AdminManager.renderUnavailable(); }).catch(hiba);
    });

};
