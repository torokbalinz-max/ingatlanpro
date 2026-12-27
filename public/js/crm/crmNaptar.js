// ============================================================
//  Naptár és Feladatok: mikor hol kell lennem, és mit kell elintéznem?
//    Naptár     egy hét egyszerre, naponként az időpontok és az aznapi feladatok
//               (telefonon: napok sávja, alatta a kiválasztott nap)
//    Feladatok  határidő szerint csoportosítva
//    Csapat     munkatársanként a számok (az irodáknál a tagok kezelésével együtt:
//               js/agency/agencyTeam.js; itt az admin saját ügyfélkezelőjéhez)
// ============================================================

Object.assign(Crm, {

    het: null,           // a látott hét hétfője
    napValasztott: null, // telefonon a kiválasztott nap
    kinek: "",           // "" mindenki, "en", vagy a munkatárs azonosítója
    fKesz: false,

    hetfo(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; },

    kinekValaszto() {
        return Crm.tobben ? `<label class="wkValaszt ${Crm.kinek ? "active" : ""}"><span class="visually-hidden">${Crm.t("crmOwner")}</span><select data-kinek>
            <option value="">${Crm.t("crmEveryone")}</option><option value="en" ${Crm.kinek === "en" ? "selected" : ""}>${Crm.t("wkOnlyMine")}</option>
            ${Crm.tagok.filter(t => t.id !== Crm.en).map(t => `<option value="${t.id}" ${Crm.kinek === String(t.id) ? "selected" : ""}>${Crm.esc(t.nev)}</option>`).join("")}</select></label>` : "";
    },
    // ===================== NAPTÁR =====================

    naptar(body) {
        if (!Crm.het) Crm.het = Crm.hetfo(new Date());
        const tol = Crm.het, ig = new Date(tol.getTime());
        ig.setDate(ig.getDate() + 6);
        const qs = new URLSearchParams({ tol: Crm.ymd(tol), ig: Crm.ymd(ig), ...(Crm.kinek ? { felelos: Crm.kinek } : {}) });
        return Crm.tolt(body, "nap" + qs, Promise.all([Crm.api("/megtekintesek?" + qs), Crm.api("/feladatok?" + qs)]), ([M, F]) => {
            const esc = Crm.esc;
            const napok = [...Array(7)].map((_, n) => { const d = new Date(tol.getTime()); d.setDate(d.getDate() + n); return d; });
            const ma = Crm.ymd(new Date());
            if (!napok.some(d => Crm.ymd(d) === Crm.napValasztott)) Crm.napValasztott = napok.some(d => Crm.ymd(d) === ma) ? ma : Crm.ymd(tol);
            const nap = k => ({ m: M.filter(x => String(x.kezdet).slice(0, 10) === k), f: F.filter(x => String(x.hatarido || "").slice(0, 10) === k) });
            body.innerHTML = `
                <div class="wkEszkoz naptar">
                    <div class="wkLapoz"><button type="button" class="wkIk keret" data-het="-1" aria-label="${esc(Crm.t("crmPrevWeek"))}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
                        <button type="button" class="btn btn-outline-primary btn-sm" data-het="0">${Crm.t("wkThisWeek")}</button>
                        <button type="button" class="wkIk keret" data-het="1" aria-label="${esc(Crm.t("crmNextWeek"))}"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div>
                    <h2 class="wkIdoszak">${esc(new Intl.DateTimeFormat(Utils.locale(), { month: "long", day: "numeric" }).formatRange(tol, ig))}</h2>
                    ${Crm.kinekValaszto()}
                    <button type="button" class="btn btn-primary csaknagy" data-m="idopont"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("evNewBtn")}</button>
                </div>
                <div class="wkNapSav" role="tablist" aria-label="${esc(Crm.t("wkDays"))}">${napok.map(d => { const k = Crm.ymd(d), n = nap(k); return `<button type="button" role="tab" class="wkNap ${k === Crm.napValasztott ? "active" : ""} ${k === ma ? "ma" : ""}" data-napra="${k}" aria-selected="${k === Crm.napValasztott}"><small>${esc(d.toLocaleDateString(Utils.locale(), { weekday: "short" }))}</small><b>${d.getDate()}</b><i>${"<s></s>".repeat(Math.min(3, n.m.length + n.f.length))}</i></button>`; }).join("")}</div>
                <div class="wkHet">
                    ${napok.map(d => {
                        const k = Crm.ymd(d), n = nap(k);
                        return `
                        <section class="wkNapO ${k === ma ? "ma" : ""} ${k < ma ? "mult" : ""} ${k === Crm.napValasztott ? "val" : ""}" data-napo="${k}" aria-label="${esc(d.toLocaleDateString(Utils.locale(), { weekday: "long", month: "long", day: "numeric" }))}">
                            <header><span>${esc(d.toLocaleDateString(Utils.locale(), { weekday: "short" }))}</span><b>${d.getDate()}</b>${k >= ma ? `<button type="button" class="wkIk kicsi" data-ujnap="${k}" title="${esc(Crm.t("evNewBtn"))}" aria-label="${esc(Crm.t("evNewBtn"))}: ${esc(Crm.nap(d))}"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>` : ""}</header>
                            ${n.m.map(Crm.naptarSor).join("")}
                            ${n.f.map(f => `
                                <div class="wkNapF ${f.hatarido && Crm.napKul(Crm.helyi(f.hatarido)) < 0 ? "keso" : ""}"><button type="button" class="wkPipa" role="checkbox" aria-checked="false" data-m="kesz" data-id="${f.id}" data-kesz="0" aria-label="${esc(Crm.t("crmMarkDone"))}: ${esc(f.cim)}"><i class="fa-solid fa-check" aria-hidden="true"></i></button>
                                    <span>${esc(f.cim)}${f.ugyfel_id ? ` <a ${Crm.link("ugyfel", f.ugyfel_id)}>${esc(f.ugyfel_nev || "")}</a>` : ""}</span></div>`).join("")}
                            ${n.m.length || n.f.length ? "" : `<p class="ures">${k === Crm.napValasztott ? Crm.t("wkNothingThatDay") : ""}</p>`}
                        </section>`;
                    }).join("")}
                </div>
                ${Crm.ter ? `<div class="wkIdosav" data-idosav></div>` : ""}`;
            Crm.jegyez(M.map(m => ({ id: m.ugyfel_id, nev: m.ugyfel_nev, telefon: m.ugyfel_telefon, szerepek: m.ugyfel_szerepek })));
            Crm.kot(body);
            body.querySelectorAll("[data-het]").forEach(b => b.onclick = () => {
                const n = Number(b.dataset.het);
                if (!n) { Crm.het = Crm.hetfo(new Date()); Crm.napValasztott = ma; }
                else { const x = new Date(Crm.het.getTime()); x.setDate(x.getDate() + n * 7); Crm.het = x; Crm.napValasztott = null; }
                Crm.naptar(body);
            });
            body.querySelectorAll("[data-napra]").forEach(b => b.onclick = () => {
                Crm.napValasztott = b.dataset.napra;
                body.querySelectorAll("[data-napra]").forEach(x => { const be = x === b; x.classList.toggle("active", be); x.setAttribute("aria-selected", String(be)); });
                body.querySelectorAll("[data-napo]").forEach(x => x.classList.toggle("val", x.dataset.napo === b.dataset.napra));
                const u = body.querySelector(".wkNapO.val .ures");
                if (u) u.textContent = Crm.t("wkNothingThatDay");
            });
            body.querySelectorAll("[data-ujnap]").forEach(b => b.onclick = () => Crm.megtSzerk({ kezdet: b.dataset.ujnap + "T00:00", felelos_id: Crm.en }, () => Crm.naptar(body)));
            const k = body.querySelector("[data-kinek]");
            if (k) k.onchange = () => { Crm.kinek = k.value; Crm.naptar(body); };
            // mikor foglalhatnak maguktól az érdeklődők (js/offers/slots.js)
            if (Crm.ter && typeof Idosav !== "undefined") Idosav.sav(body.querySelector("[data-idosav]"));
        });
    },

    naptarSor(m) {
        const esc = Crm.esc;
        return `
            <button type="button" class="wkEsem ${m.statusz} t-${m.tipus} ${m.elmult && m.statusz === "tervezett" ? "kell" : ""}" data-m="megt" data-id="${m.id}">
                <time>${esc(String(m.kezdet).slice(11, 16))}</time> <i class="${Crm.tipusIkon(m.tipus)}" aria-hidden="true" title="${esc(Crm.t("evT_" + m.tipus))}"></i>
                <b>${esc(m.ugyfel_nev || "")}</b>
                <small>${esc(m.ingatlan_cim || m.hely || Crm.t("evT_" + m.tipus))}</small>
                ${m.elmult && m.statusz === "tervezett" ? `<em>${Crm.t("wkHowWasShort")}</em>` : m.statusz !== "tervezett" ? `<em class="kesz">${Crm.t(m.erdeklodes ? "wkR_" + m.erdeklodes : "crmVSt_" + m.statusz)}</em>` : ""}
                ${Crm.tobben && !Crm.kinek && m.felelos_nev ? `<small class="ki">${esc(m.felelos_nev)}</small>` : ""}
            </button>`;
    },

    // ===================== FELADATOK =====================

    feladatok(body) {
        const qs = new URLSearchParams({ ...(Crm.kinek ? { felelos: Crm.kinek } : {}), ...(Crm.fKesz ? { kesz: 1 } : {}) });
        return Crm.tolt(body, "fel" + qs, Crm.api("/feladatok?" + qs), L => {
            Crm.jegyez(L.filter(f => f.ugyfel_id).map(f => ({ id: f.ugyfel_id, nev: f.ugyfel_nev, telefon: f.ugyfel_telefon, szerepek: f.ugyfel_szerepek })));
            const csop = [["kesik", x => x !== null && x < 0], ["ma", x => x === 0], ["holnap", x => x === 1], ["het", x => x > 1 && x <= 7], ["kesobb", x => x > 7], ["nincs", x => x === null]]
                .map(([k, f]) => [k, L.filter(x => { const h = Crm.helyi(x.hatarido); return f(h ? Crm.napKul(h) : null); })]);
            body.innerHTML = `
                <div class="wkEszkoz naptar">
                    <div class="wkChipek" role="group">${[[false, "crmOpenTasks"], [true, "crmDoneTab"]].map(([k, c]) => `<button type="button" class="wkChip ${Crm.fKesz === k ? "active" : ""}" data-fk="${k ? 1 : 0}" aria-pressed="${Crm.fKesz === k}">${Crm.t(c)}</button>`).join("")}</div>
                    ${Crm.kinekValaszto()}
                    <button type="button" class="btn btn-primary csaknagy jobbra" data-m="feladat"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("crmNewTask")}</button>
                </div>
                <div class="wkKeskeny">
                ${!L.length ? Crm.ures("fa-solid fa-list-check", Crm.t(Crm.fKesz ? "crmNoDone" : "crmNoTasks"), Crm.t("wkNoTasksHint"), Crm.fKesz ? "" : `<button type="button" class="btn btn-primary" data-m="feladat"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${Crm.t("crmNewTask")}</button>`)
                    : Crm.fKesz ? `<section class="wkPanel">${L.map(f => Crm.feladatSor(f)).join("")}</section>`
                    : csop.filter(([, l]) => l.length).map(([k, l]) => `<section class="wkPanel ${k === "kesik" ? "keso" : ""}"><header><h2>${Crm.t("crmGrp_" + k)} <b>${l.length}</b></h2></header>${l.map(f => Crm.feladatSor(f, { halaszt: true })).join("")}</section>`).join("")}
                </div>`;
            Crm.kot(body);
            body.querySelectorAll("[data-fk]").forEach(b => b.onclick = () => { Crm.fKesz = b.dataset.fk === "1"; Crm.feladatok(body); });
            const k = body.querySelector("[data-kinek]");
            if (k) k.onchange = () => { Crm.kinek = k.value; Crm.feladatok(body); };
        });
    },

    // ===================== CSAPAT =====================

    // Egy munkatárs számai a táblázatban; ha van mire szűrni, kattintható. s: a /csapat egy sora (vagy null),
    // kulcs: a felelős azonosítója; hird: hirdetések száma, ugynok: az ügynök-kártya azonosítója
    tagSzamok(s, kulcs, hird, ugynok) {
        const sz = (cimke, n, adat = "", o = "") => `<div class="c sz ${o} ${n ? "" : "nulla"}" data-c="${Crm.esc(Crm.t(cimke))}">${n === undefined || n === null ? "–" : n && adat ? `<button type="button" ${adat} aria-label="${Crm.esc(Crm.t(cimke))}: ${n}">${n}</button>` : n}</div>`;
        return sz("wkBuyers", s ? s.vevok : null, `data-tagra="vevo:${kulcs}"`) + sz("wkSellers", s ? s.eladok : null, `data-tagra="elado:${kulcs}"`)
            + (hird === undefined ? "" : sz("wkTmListings", hird, ugynok ? `data-hirdra="${ugynok}"` : ""))
            + sz("wkLateTasks", s ? s.kesik : null, "", s && s.kesik ? "keso" : "") + sz("wkWeekEvents", s ? s.heti_megt : null)
            + sz("wkViews30", s ? s.megtortent30 : null) + sz("wkWon90", s ? s.nyert90 : null);
    },
    // „9 vevő” → a Vevők lista az ő ügyfeleire szűrve
    tagSzamokKot(root) {
        root.querySelectorAll("[data-tagra]").forEach(b => b.onclick = () => {
            const [kor, ki] = b.dataset.tagra.split(":"), hova = kor === "vevo" ? "vevok" : "eladok";
            Crm.alapSzuro(kor);
            Crm.szuro[kor].felelos = ki;
            if (Crm.lapHash) location.hash = `#iroda/${Crm.ter}:${hova}`; else { Crm.nezet = hova; Crm.adminKeret(); }
        });
    },

    csapat(body) {
        return Crm.tolt(body, "csapat", Crm.api("/csapat"), d => {
            const esc = Crm.esc;
            const sor = (nev, s, kulcs, o = "") => `<li class="wkR ${o}"><div class="c nev">${Crm.avatar(nev)}<div><b>${esc(nev)}${s.id === Crm.en ? ` (${Crm.t("crmMe")})` : ""}</b></div></div>${Crm.tagSzamok(s, kulcs)}</li>`;
            body.innerHTML = `
                <div class="wkLTest"><div class="wkRacs tagok admin">
                    <div class="wkRFej" aria-hidden="true">${["crmMember", "wkBuyers", "wkSellers", "wkLateTasks", "wkWeekEvents", "wkViews30", "wkWon90"].map(k => `<span>${Crm.t(k)}</span>`).join("")}</div>
                    <ul>${d.tagok.map(t => sor(t.nev, t, t.id)).join("")}${d.nincs.nyitott_ugyfel || d.nincs.feladat ? sor(Crm.t("crmNoOwner"), d.nincs, "nincs", "gazda") : ""}</ul>
                </div></div>
                <p class="wkApro mt-2">${Crm.t("wkTeamHelp")}</p>`;
            Crm.tagSzamokKot(body);
        });
    }

});
