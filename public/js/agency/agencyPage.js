// ============================================================
//  Ingatlaniroda
//
//   #iroda                 az irodám kezelése (ha több van: az első)
//   #iroda/<id>            egy adott irodám
//   #iroda/uj              új iroda regisztrálása (a cég adószámával –
//                          az ANAF-adatokat azonnal megmutatjuk), és a
//                          meghívások elfogadása
//   #irodak, #irodak/<id>  a nyilvános irodalista és adatlap (agencyDirectory.js)
//
//  Az új iroda jóváhagyásra vár (az admin az ANAF-adatok alapján hagyja
//  jóvá); addig is kezelhető, de nyilvánosan nem látszik.
//
//  MUNKATERÜLET (2026-12, 2. változat): minden oldal egy kérdésre felel
//    Ma          mit csináljak most? (benne: megkeresések, ajánlatok, teendők, program)
//    Vevők       ki mit keres, hol tart?
//    Eladók      melyik eladás hol tart?
//    Ingatlanok  melyik ingatlanra ki érdeklődik? (+ „Kezelés”: mappák, tömeges műveletek)
//    Naptár      mikor hol kell lennem? + Feladatok
//    Iroda       csapat, az iroda adatai, csomag (vezetőnek) – az ügynöknek a Profilom
//  Gépen bal oldali menü, telefonon alsó menüsáv. A keret egyszer épül fel, a menü csak a
//  tartalmat cseréli; az oldalak az utolsó ismert adattal azonnal megjelennek, és a
//  háttérben frissülnek. Az ügyfelek logikája és nézetei: js/crm/*.js
//  A régi címek (…:ugyfelek, …:crm, …:ugynokok, …:tagok, …:adatok) az új oldalakra visznek.
// ============================================================

class AgencyPage {

    static iroda = null;          // a kezelt iroda (nyilvános adatokkal, ügynökökkel)
    static hirdetesek = [];
    static tab = "attekintes";
    static kijelolt = new Set();
    static szuro = { q: "", statusz: "", ugynok: "", mappa: null, tipus: "", figyelem: "" };
    static rendezes = "uj";

    // A menü (vezeto: csak a vezetőnek, ugynok: csak az ügynöknek; szam: a mellette látszó szám,
    // jel: kiemelve, mert tenni kell vele valamit; also: telefonon az alsó sávban)
    static MENU = [
        { key: "attekintes", icon: "fa-solid fa-sun", label: "wsNav5_ma", szam: "varnak", jel: true, also: true, benne: ["attekintes", "beerkezo", "ajanlatok"] },
        { key: "vevok", icon: "fa-solid fa-user-group", label: "wkBuyers", szam: "vevok", also: true, benne: ["vevok"] },
        { key: "eladok", icon: "fa-solid fa-key", label: "wkSellers", szam: "eladok", also: true, benne: ["eladok"] },
        { key: "hirdetesek", icon: "fa-solid fa-house", label: "wkProps", szam: "hirdetesek", also: true, benne: ["hirdetesek", "kezeles"] },
        { key: "naptar", icon: "fa-regular fa-calendar", label: "wsNav_naptar", szam: "naptar_ma", also: true, benne: ["naptar", "feladatok"] },
        { key: "csapat", icon: "fa-solid fa-building", label: "wsGrp_agency", vezeto: true, benne: ["csapat", "iroda"] },
        { key: "csapat", icon: "fa-solid fa-id-badge", label: "wsNav_profil", ugynok: true, benne: ["csapat"] }
    ];

    // Régi oldalnevek → az újak
    static REGI = { crm: "attekintes", ugyfelek: "vevok", ugynokok: "csapat", tagok: "csapat", adatok: "iroda", keresek: "beerkezo", megtekintesek: "naptar" };
    static KULCSOK = ["attekintes", "beerkezo", "ajanlatok", "vevok", "eladok", "hirdetesek", "kezeles", "naptar", "feladatok", "csapat", "iroda"];

    // A munkaterület oldalai ↔ az ügyfélkezelő nézetei (js/crm/crm.js)
    static CRM_NEZET = { beerkezo: "beerkezo", ajanlatok: "ajanlatok", vevok: "vevok", eladok: "eladok", naptar: "naptar", feladatok: "feladatok" };

    static szam = {};             // a menü számai

    static vezeto() {
        const ir = AgencyPage.iroda;
        return AuthManager.isAdmin() || !!(ir && (AuthManager.irodak.find(x => x.id === ir.id) || {}).szerep === "vezeto");
    }

    static box() {
        return document.getElementById("irodaContent");
    }

    static spinner() {
        AgencyPage.box().innerHTML = `<div class="wk">${Crm.csontvaz(7)}</div>`;
    }

    static json(r) {
        return r.json().then(v => {
            if (!r.ok) {
                const e = new Error(v.error || ("HTTP " + r.status));
                e.kod = v.error;
                throw e;
            }
            return v;
        });
    }

    static hibaSzoveg(e) {
        const k = "agErr_" + (e && e.kod);
        return I18n.t(k) !== k ? I18n.t(k) : I18n.t("alertSaveError");
    }

    static api(url, method = "GET", body) {
        return fetch(url, {
            method,
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined
        }).then(AgencyPage.json);
    }

    // ---------- belépési pont ----------

    static show(param) {

        if (!AuthManager.loggedIn()) return;

        let [elso, masodik] = String(param || "").split(":");
        // Azonosító nélkül is jó (#iroda/ugyfelek): az első iroda
        if (elso && !Number(elso) && elso !== "uj") { masodik = masodik || elso; elso = ""; }

        if (elso === "uj" || (!AuthManager.irodak.length && !elso)) {
            return AgencyPage.letrehozas();
        }

        const id = Number(elso) || AuthManager.irodak[0].id;

        const elozo = AgencyPage.lap ? "lap" : AgencyPage.tab;
        const kulcs = AgencyPage.REGI[masodik] || masodik;
        // Egy ügyfél / egy ingatlan saját oldala: #iroda/<id>:ugyfel-<n>, #iroda/<id>:ingatlan-<n>
        const lap = String(masodik || "").match(/^(ugyfel|ingatlan)-(\d+)$/);
        AgencyPage.lap = lap ? { mit: lap[1], id: Number(lap[2]) } : null;
        if (lap) {
            // honnan jött: a „vissza” oda visz; a menüben az a pont marad kiemelve, amelyikből nyílt
            AgencyPage.honnan = elozo;
            if (lap[1] === "ingatlan" && elozo !== "attekintes") AgencyPage.tab = "hirdetesek";
            else if (lap[1] === "ugyfel" && !["vevok", "eladok", "attekintes", "naptar", "feladatok"].includes(AgencyPage.tab)) AgencyPage.tab = "vevok";
        } else {
            AgencyPage.tab = AgencyPage.KULCSOK.includes(kulcs) ? kulcs : kulcs ? AgencyPage.tab : "attekintes";
        }

        const van = AgencyPage.iroda && AgencyPage.iroda.id === id && document.getElementById("agBody");
        if (!van) {
            AgencyPage.kijelolt.clear();
            AgencyPage.szuro = { q: "", statusz: "", ugynok: "", mappa: null, tipus: "", figyelem: "" };
            AgencyPage.szam = {};
            AgencyPage._csapatDb = 0;
            AgencyPage.iroda = null;
            AgencyPage.spinner();
            return AgencyPage.letolt(id).then(ok => { if (ok) AgencyPage.render(); }).catch(() => {
                AgencyPage.box().innerHTML = `<div class="emptyState"><i class="fa-solid fa-circle-exclamation"></i><h5>${I18n.t("listingNotFound")}</h5></div>`;
            });
        }

        // A keret már megvan: csak a tartalom cserélődik; az iroda adatai a háttérben frissülnek
        document.body.classList.add("wsMode");
        AgencyPage.oldal();
        if (Date.now() - AgencyPage._ido > 30000) AgencyPage.hatterben(id);

    }

    // Az iroda és a hirdetései; hamis, ha nem tagja (akkor a nyilvános adatlapra visz)
    static letolt(id) {
        AgencyPage._ido = Date.now();
        return Promise.all([
            AgencyPage.api("/api/irodak/" + id),
            AgencyPage.api(`/api/irodak/${id}/hirdetesek`).catch(() => [])
        ]).then(([iroda, hirdetesek]) => {
            if (!iroda.jog || !iroda.jog.tag) {
                location.hash = "#irodak/" + id;
                return false;
            }
            AgencyPage._jel = [JSON.stringify(iroda), JSON.stringify(hirdetesek)];
            DataManager.prepare(hirdetesek);
            AgencyPage.iroda = iroda;
            AgencyPage.hirdetesek = hirdetesek;
            return true;
        });
    }

    // Frissítés a háttérben: csak akkor rajzol újra, ha tényleg változott valami
    static hatterben(id) {
        const regi = AgencyPage._jel || [];
        // ha épp ír valamit, nem rajzoljuk újra alatta
        const nyitva = () => {
            const e = document.activeElement;
            return document.querySelector(".modal.show, .dropdown-menu.show") || (e && e.closest("#agBody") && e.matches("input, textarea, select"))
                || [...document.querySelectorAll("#agBody textarea")].some(t => t.value !== t.defaultValue);
        };
        return AgencyPage.letolt(id).then(ok => {
            if (!ok || PageManager.current !== "iroda") return;
            const [i, h] = AgencyPage._jel;
            if (i !== regi[0] && !["iroda", "csapat"].includes(AgencyPage.tab) && !nyitva()) return AgencyPage.render();
            if (h !== regi[1]) {
                AgencyPage.menuRajz();
                if (["hirdetesek", "kezeles"].includes(AgencyPage.tab) && !AgencyPage.lap && !nyitva()) AgencyPage.nezet();
                else if (AgencyPage.tab === "attekintes" && !AgencyPage.lap) AgencyPage.gondok();
            }
        }).catch(() => { /* marad, ami van */ });
    }

    // Művelet után: friss hirdetéslista
    static hirdetesFrissit() {
        return AgencyPage.letolt(AgencyPage.iroda.id).then(() => AgencyPage.menuRajz());
    }

    static rerender() {
        if (PageManager.current === "iroda" && AgencyPage.iroda) AgencyPage.render();
    }

    static reload() {
        AuthManager.refresh().then(() => { const id = AgencyPage.iroda ? AgencyPage.iroda.id : ""; AgencyPage.iroda = null; AgencyPage.show(String(id)); });
    }

    // ---------- meghívások ----------

    static meghivasHtml(lista) {
        const esc = Utils.escape;
        if (!lista || !lista.length) return "";
        return `
            <div class="card agInviteCard mb-4">
                <div class="card-body">
                    <h6 class="mb-3"><i class="fa-solid fa-envelope-open-text" aria-hidden="true"></i> ${I18n.t("agInvitesTitle")}</h6>
                    ${lista.map(m => `
                        <div class="agInviteRow">
                            <div class="min-w-0">
                                <b>${esc(m.nev)}</b>
                                <div class="small text-body-secondary">${I18n.f("agInvitedBy", { nev: esc(m.meghivta_nev || "?"), szerep: I18n.t(m.szerep === "vezeto" ? "agRoleManager" : "agRoleMember") })}</div>
                            </div>
                            <div class="d-flex gap-2">
                                <button type="button" class="btn btn-sm btn-primary" data-invite-ok="${m.id}"><i class="fa-solid fa-check" aria-hidden="true"></i> ${I18n.t("agInviteAccept")}</button>
                                <button type="button" class="btn btn-sm btn-outline-secondary" data-invite-no="${m.id}">${I18n.t("agInviteDecline")}</button>
                            </div>
                        </div>`).join("")}
                </div>
            </div>`;
    }

    static meghivasKotes(root) {
        const valasz = (id, elfogad) => AgencyPage.api(`/api/irodak/${id}/meghivas`, "POST", { elfogad })
            .then(() => AuthManager.refresh())
            .then(() => { AgencyPage.iroda = null; const h = elfogad ? "#iroda/" + id : "#iroda"; if (location.hash === h) AgencyPage.show(elfogad ? String(id) : ""); else location.hash = h; })
            .catch(e => alert(AgencyPage.hibaSzoveg(e)));
        root.querySelectorAll("[data-invite-ok]").forEach(b => b.onclick = () => valasz(Number(b.dataset.inviteOk), true));
        root.querySelectorAll("[data-invite-no]").forEach(b => b.onclick = () => {
            if (confirm(I18n.t("agInviteDeclineConfirm"))) valasz(Number(b.dataset.inviteNo), false);
        });
    }

    // ---------- új iroda ----------

    static letrehozas() {

        document.body.classList.remove("wsMode");

        AgencyPage.iroda = null;
        const esc = Utils.escape;

        AgencyPage.box().innerHTML = `
            <div class="pageHeader">
                <div class="pageHeaderRow">
                    <div>
                        <h2 class="mb-0"><i class="fa-solid fa-briefcase"></i> ${I18n.t("agCreateTitle")}</h2>
                        <p class="text-body-secondary mb-0">${I18n.t("agCreateSub2")}</p>
                    </div>
                    <a class="btn btn-outline-secondary btn-sm" href="#irodak"><i class="fa-solid fa-list" aria-hidden="true"></i> ${I18n.t("agDirTitle")}</a>
                </div>
            </div>
            ${AgencyPage.meghivasHtml(AuthManager.irodaMeghivasok)}
            <div class="row g-4">
                <div class="col-lg-7">
                    <form class="card" id="agCreate" novalidate>
                        <div class="card-body stepForm">
                            <div class="stepBlock">
                                <div class="stepHead"><span class="stepNo">1</span> ${I18n.t("agCreateStep1")}</div>
                                <p class="small text-body-secondary mb-2">${I18n.t("agCreateStep1Help")}</p>
                                <label class="form-label req" for="agCui">${I18n.t("anafCui")}</label>
                                <div class="input-group">
                                    <input class="form-control" id="agCui" name="cui" maxlength="20" required placeholder="RO12345678" autocomplete="off">
                                    <button class="btn btn-outline-primary" type="button" id="agCuiCheck"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> ${I18n.t("agCuiCheck")}</button>
                                </div>
                                <div id="agAnafResult" class="mt-2" aria-live="polite"></div>
                            </div>
                            <div class="stepBlock">
                                <div class="stepHead"><span class="stepNo">2</span> ${I18n.t("agCreateStep2")}</div>
                                ${AgencyPage.adatUrlap({}, true)}
                            </div>
                            <div class="stepBlock" id="agStep3" hidden>
                                <div class="stepHead"><span class="stepNo">3</span> ${I18n.t("agCreateStep3")}</div>
                                <p class="small text-body-secondary mb-0">${I18n.t("agCreateStep3Help")}</p>
                            </div>
                            <div class="accMsg alert alert-danger small py-2 mt-3" hidden></div>
                            <div class="d-flex gap-2 justify-content-end mt-3">
                                ${AuthManager.irodak.length ? `<a class="btn btn-outline-secondary" href="#iroda">${I18n.t("cancel")}</a>` : ""}
                                <button class="btn btn-primary" type="submit"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i> ${I18n.t("agCreateBtn2")}</button>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="col-lg-5">
                    <div class="card agBenefits mb-4">
                        <div class="card-body">
                            <h6>${I18n.t("agWhatTitle")}</h6>
                            <ul class="small mb-0">
                                <li>${I18n.t("agWhat1")}</li>
                                <li>${I18n.t("agWhat2")}</li>
                                <li>${I18n.t("agWhat3")}</li>
                                <li>${I18n.t("agWhat4")}</li>
                                <li>${I18n.t("agWhat5")}</li>
                            </ul>
                        </div>
                    </div>
                    <div class="card helpCard">
                        <div class="card-body small">
                            <h6><i class="fa-solid fa-shield-halved" aria-hidden="true"></i> ${I18n.t("agVerifyHowTitle")}</h6>
                            <ol class="mb-0 ps-3">
                                <li>${I18n.t("agVerifyHow1")}</li>
                                <li>${I18n.t("agVerifyHow2")}</li>
                                <li>${I18n.t("agVerifyHow3")}</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>`;

        AgencyPage.meghivasKotes(AgencyPage.box());

        // Ha az iroda csak irodai csomaggal lesz aktív: a 3. lépés (fizetés)
        fetch("/api/csomagok").then(r => r.json()).then(v => {
            const el = document.getElementById("agStep3");
            if (el && v && v.iroda_csomag_kell) el.hidden = false;
        }).catch(() => { });

        const form = document.getElementById("agCreate");
        const msg = form.querySelector(".accMsg");
        const eredmeny = document.getElementById("agAnafResult");

        // Cégadatok az ANAF-ból: a hivatalos név, cím, cégjegyzékszám kitöltése
        const ellenoriz = () => {
            const cui = document.getElementById("agCui").value.trim();
            if (!cui) { document.getElementById("agCui").focus(); return Promise.resolve(null); }
            eredmeny.innerHTML = `<div class="spinner-border spinner-border-sm text-primary"></div> <span class="small text-body-secondary">${I18n.t("agCuiChecking")}</span>`;
            return AgencyAnaf.lekerdez(cui).then(v => {
                eredmeny.innerHTML = AgencyAnaf.html(v);
                if (v.talalt && v.adat) {
                    const d = v.adat;
                    const tolt = (nev, ertek) => { const el = form.querySelector(`[name="${nev}"]`); if (el && !el.value.trim() && ertek) el.value = ertek; };
                    tolt("nev", d.nev);
                    tolt("cim", d.cim);
                    tolt("reg_com", d.regCom);
                }
                return v;
            }).catch(err => {
                eredmeny.innerHTML = `<div class="anafBox warn"><i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> ${esc(AgencyAnaf.hibaSzoveg(err))}</div>`;
                return null;
            });
        };

        document.getElementById("agCuiCheck").onclick = ellenoriz;
        document.getElementById("agCui").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); ellenoriz(); } };

        form.onsubmit = e => {
            e.preventDefault();
            msg.hidden = true;
            const adat = { ...AgencyPage.urlapAdat(form), cui: document.getElementById("agCui").value.trim() };
            const gomb = form.querySelector('button[type="submit"]');
            gomb.disabled = true;
            AgencyPage.api("/api/irodak", "POST", adat)
                .then(ir => AuthManager.refresh().then(() => { location.hash = "#iroda/" + ir.id; }))
                .catch(err => { msg.hidden = false; msg.innerText = AgencyPage.hibaSzoveg(err); })
                .finally(() => { gomb.disabled = false; });
        };

    }

    // Az iroda adatai (új irodánál és a szerkesztésnél ugyanaz)
    static adatUrlap(ir, uj) {
        const esc = Utils.escape;
        return `
            <div class="row g-3">
                <div class="col-12">
                    <label class="form-label req" for="agNev">${I18n.t("agName")}</label>
                    <input class="form-control" id="agNev" name="nev" maxlength="120" required value="${esc(ir.nev || "")}">
                    <div class="form-text">${I18n.t(uj ? "agNameHelpNew" : "agNameHelp")}</div>
                </div>
                ${uj ? "" : `
                <div class="col-md-6">
                    <label class="form-label" for="agCuiEd">${I18n.t("anafCui")}</label>
                    <input class="form-control" id="agCuiEd" name="cui" maxlength="20" value="${esc(ir.cui || "")}" placeholder="RO12345678">
                </div>`}
                <div class="col-md-6">
                    <label class="form-label" for="agRegCom">${I18n.t("anafRegCom")}</label>
                    <input class="form-control" id="agRegCom" name="reg_com" maxlength="40" value="${esc(ir.reg_com || "")}" placeholder="J14/123/2020">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="agTel">${I18n.t("accPhone")}</label>
                    <input class="form-control" id="agTel" name="telefon" type="tel" maxlength="40" value="${esc(ir.telefon || "")}">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="agEmail">${I18n.t("authEmail")}</label>
                    <input class="form-control" id="agEmail" name="email" type="email" maxlength="160" value="${esc(ir.email || "")}">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="agWeb">${I18n.t("agWebsite")}</label>
                    <input class="form-control" id="agWeb" name="weboldal" maxlength="300" placeholder="https://" value="${esc(ir.weboldal || "")}">
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="agVaros">${I18n.t("newVaros")}</label>
                    <select class="form-select" id="agVaros" name="varos">
                        <option value="">—</option>
                        ${(CityManager.varosok || []).map(v => `<option value="${esc(v.nev)}" ${v.nev === ir.varos ? "selected" : ""}>${esc(CityManager.displayName(v.nev))}</option>`).join("")}
                    </select>
                </div>
                <div class="col-12">
                    <label class="form-label" for="agCim">${I18n.t("agAddress")}</label>
                    <input class="form-control" id="agCim" name="cim" maxlength="200" value="${esc(ir.cim || "")}">
                </div>
                <div class="col-12">
                    <label class="form-label" for="agLeiras">${I18n.t("agAbout")}</label>
                    <textarea class="form-control" id="agLeiras" name="leiras" rows="4" maxlength="3000" placeholder="${esc(I18n.t("agAboutPh"))}">${esc(ir.leiras || "")}</textarea>
                </div>
            </div>`;
    }

    static urlapAdat(form) {
        const o = {};
        ["nev", "telefon", "email", "weboldal", "varos", "cim", "leiras", "reg_com", "cui"].forEach(k => {
            const el = form.querySelector(`[name="${k}"]`);
            if (el) o[k] = el.value.trim();
        });
        return o;
    }

    // ---------- keret ----------

    static render() {

        const ir = AgencyPage.iroda;
        const esc = Utils.escape;
        const vezeto = AgencyPage.vezeto(), zarolt = AgencyPage.zarolt();

        document.body.classList.add("wsMode");
        try { localStorage.setItem("ip_mod", "munka"); } catch (e) { /* nem baj */ }

        // az ügyfelek és az ingatlanok saját oldalon nyílnak (js/crm/crmUgyfel.js: Crm.lap)
        Crm.ter = ir.id;
        Crm.lapHash = (mit, id) => `#iroda/${ir.id}:${mit}-${id}`;
        Crm.szamokFrissit = () => AgencyPage.szamok();
        Crm.maKiegeszit = () => AgencyPage.gondok();
        Crm.lapMenu = tab => { if (AgencyPage.lap && tab && tab !== AgencyPage.tab) { AgencyPage.tab = tab; AgencyPage.menuRajz(); } };

        const jogi = [["#sugo/iroda", "menuSugo"], ["#jogi/aszf", "legalAszf"], ["#jogi/adatvedelem", "legalAdatvedelem"], ["#jogi/impresszum", "legalImpresszum"]];
        AgencyPage.box().innerHTML = `
            <div class="wkKeret">
                <aside class="wkMenu" aria-label="${esc(I18n.t("wsTitle"))}">
                    <div class="wkIroda">${AgencyUI.logo(ir, "sm")}<div><b>${esc(ir.nev)}</b><small>${I18n.t(vezeto ? "agRoleManager" : "wsRoleAgent")} ${AgencyUI.verifiedBadge(ir)}</small></div></div>
                    ${AuthManager.irodak.length > 1 ? `<select class="form-select form-select-sm" data-iroda aria-label="${esc(I18n.t("agSwitch"))}">${AuthManager.irodak.map(x => `<option value="${x.id}" ${x.id === ir.id ? "selected" : ""}>${esc(x.nev)}</option>`).join("")}</select>` : ""}
                    ${zarolt ? "" : `<div class="wkMenuGomb">${Crm.ujMenu("btn btn-primary")}<button type="button" class="wkIk keret" data-kereses title="${esc(I18n.t("wkSearch"))} (Ctrl K)" aria-label="${esc(I18n.t("wkSearch"))}" aria-keyshortcuts="Control+K /"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button></div>`}
                    <nav aria-label="${esc(I18n.t("wsTitle"))}" data-menu></nav>
                    <div class="wkMenuLab"><a href="#irodak/${ir.id}">${I18n.t("agPublicPage")}</a><a href="#home" data-wsexit>${I18n.t("wsExit")}</a></div>
                </aside>
                <div class="wkFo">
                    <header class="wkFoFej"><div data-cim></div><div class="wk" data-al></div>
                        <div class="gombok">
                            ${zarolt ? "" : `<button type="button" class="wkIk keret" data-kereses aria-label="${esc(I18n.t("wkSearch"))}"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button>${Crm.ujMenu("btn btn-primary", true)}`}
                            <div class="dropdown"><button type="button" class="wkIk keret" data-bs-toggle="dropdown" aria-expanded="false" aria-label="${esc(I18n.t("wkMore"))}"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i></button>
                                <ul class="dropdown-menu dropdown-menu-end">${AgencyPage.tovabbiMenu(vezeto)}</ul></div>
                        </div></header>
                    <div data-ertesitok></div>
                    <main id="agBody" tabindex="-1"></main>
                    <nav class="wkLab" aria-label="${esc(I18n.t("legalPageTitle"))}">${jogi.map(([h, c]) => `<a href="${h}">${I18n.t(c)}</a>`).join("")}</nav>
                </div>
                <nav class="wkAlso" aria-label="${esc(I18n.t("wsTitle"))}" data-also></nav>
            </div>`;

        const box = AgencyPage.box();
        const sw = box.querySelector("[data-iroda]");
        if (sw) sw.onchange = () => { location.hash = `#iroda/${sw.value}:${AgencyPage.tab}`; };
        box.querySelectorAll("[data-wsexit]").forEach(a => a.onclick = () => { try { localStorage.setItem("ip_mod", "bongesz"); } catch (e) { /* nem baj */ } });
        box.querySelectorAll("[data-kereses]").forEach(b => b.onclick = () => Crm.kereses());
        box.querySelectorAll("[data-kattint]").forEach(b => b.onclick = () => { const g = document.querySelector(b.dataset.kattint); if (g) g.click(); });
        Crm.ujMenuKot(box);
        AgencyPage.ertesitok();
        AgencyPage.oldal();

    }

    // Telefonon a felső „⋯”: ami az alsó sávba nem fér
    static tovabbiMenu(vezeto) {
        const ir = AgencyPage.iroda;
        const e = (h, i, c, x = "") => `<li><a class="dropdown-item" href="${h}" ${x}><i class="${i} fa-fw" aria-hidden="true"></i> ${I18n.t(c)}</a></li>`;
        const g = (k, i, c) => `<li><button type="button" class="dropdown-item" data-kattint="${k}"><i class="${i} fa-fw" aria-hidden="true"></i> ${I18n.t(c)}</button></li>`;
        return e(`#iroda/${ir.id}:beerkezo`, "fa-solid fa-inbox", "wkInbox") + e(`#iroda/${ir.id}:feladatok`, "fa-solid fa-list-check", "wsNav_feladatok")
            + (vezeto ? e(`#iroda/${ir.id}:csapat`, "fa-solid fa-people-group", "wsNav_csapat") + e(`#iroda/${ir.id}:iroda`, "fa-solid fa-building", "wsNav_iroda") : e(`#iroda/${ir.id}:csapat`, "fa-solid fa-id-badge", "wsNav_profil"))
            + `<li><hr class="dropdown-divider"></li>` + g(".ipChatFab", "fa-regular fa-comment-dots", "wkAssistant") + g("#mobDark", "fa-solid fa-circle-half-stroke", "darkModeToggle")
            + e(`#irodak/${ir.id}`, "fa-solid fa-arrow-up-right-from-square", "agPublicPage") + e("#home", "fa-solid fa-house-chimney", "wsExit", "data-wsexit");
    }

    // Menü: a mostani pont és a számok
    static menuRajz() {
        const box = AgencyPage.box(), ir = AgencyPage.iroda, esc = Utils.escape, vezeto = AgencyPage.vezeto();
        const S = { ...AgencyPage.szam, hirdetesek: AgencyPage.hirdetesek.filter(i => AgencyPage.statuszOf(i) === "aktiv").length };
        const L = AgencyPage.MENU.filter(e => (!e.vezeto || vezeto) && (!e.ugynok || !vezeto));
        const akt = L.find(e => e.benne.includes(AgencyPage.tab));
        const jelzo = e => { const n = S[e.szam]; return n ? `<b class="${e.jel ? "jel" : ""}" ${e.jel ? `title="${esc(I18n.f("wkNWaiting", { n }))}"` : ""}>${n}</b>` : ""; };
        const pont = (e, o) => `<a class="${o} ${e === akt ? "active" : ""}" href="#iroda/${ir.id}:${e.key}" ${e === akt ? 'aria-current="page"' : ""}><i class="${e.icon}" aria-hidden="true"></i><span>${I18n.t(e.label)}</span>${o === "wkMp" || e.jel ? jelzo(e) : ""}</a>`;
        const m = box.querySelector("[data-menu]"), a = box.querySelector("[data-also]");
        if (!m) return;
        m.innerHTML = L.map(e => pont(e, "wkMp")).join("");
        a.innerHTML = L.filter(e => e.also).map(e => pont(e, "wkAp")).join("");
    }

    // A menü számai a szerverről (egymás utáni műveleteknél csak egyszer)
    static szamok() {
        clearTimeout(AgencyPage._sz);
        AgencyPage._sz = setTimeout(() => {
            const ir = AgencyPage.iroda;
            if (!ir || AgencyPage.zarolt()) return;
            fetch(`/api/crm/${ir.id}/szamok`).then(r => r.ok ? r.json() : null).then(v => {
                if (v && AgencyPage.iroda && AgencyPage.iroda.id === ir.id) { AgencyPage.szam = v; AgencyPage.menuRajz(); }
            }).catch(() => { });
        }, 150);
    }

    // Meghívások, aktiválás, jóváhagyás: a tartalom fölött, minden oldalon
    static ertesitok() {
        const ir = AgencyPage.iroda, esc = Utils.escape, vezeto = AgencyPage.vezeto();
        const statusz = ir.statusz || "fuggo";
        const el = AgencyPage.box().querySelector("[data-ertesitok]");
        const sav = (szin, ikon, cim, szoveg, gomb = "") => `<div class="wk wkFoErt"><section class="wkKovSav ${szin}"><i class="${ikon}" aria-hidden="true"></i><div class="wkKTest"><p>${cim}</p><small>${szoveg}</small></div>${gomb ? `<div class="wkGombok">${gomb}</div>` : ""}</section></div>`;
        el.innerHTML = AgencyPage.meghivasHtml(AuthManager.irodaMeghivasok)
            + (AgencyPage.zarolt() ? sav("most", "fa-solid fa-key", I18n.t("agActivateTitle"), I18n.t(vezeto ? "agActivateText" : "agActivateTextMember"), vezeto ? `<a class="btn btn-sm btn-primary" href="#csomagok/iroda">${I18n.t("agActivateBtn")}</a>` : "") : "")
            + (statusz !== "jovahagyva" ? sav(statusz === "fuggo" ? "most" : "most keso", statusz === "fuggo" ? "fa-solid fa-hourglass-half" : "fa-solid fa-ban", I18n.t("agStatusTitle_" + statusz), I18n.t("agStatusText_" + statusz) + (ir.dontes_ok ? ` <b>${I18n.t("agReason")}:</b> ${esc(ir.dontes_ok)}` : "")) : "");
        AgencyPage.meghivasKotes(el);
    }

    // Egy oldal: cím (vagy vissza), menü, tartalom
    static oldal() {
        const ir = AgencyPage.iroda, esc = Utils.escape;
        if (!AgencyPage.vezeto() && AgencyPage.tab === "iroda") AgencyPage.tab = "attekintes";
        const tab = AgencyPage.tab, lap = AgencyPage.lap;
        const CIM = { attekintes: "wsNav5_ma", beerkezo: "wkInbox", ajanlatok: "wkInbox", vevok: "wkBuyers", eladok: "wkSellers", hirdetesek: "wkProps", kezeles: "wkProps", naptar: "wsNav_naptar", feladatok: "wsNav_feladatok", csapat: AgencyPage.vezeto() ? "wsNav_csapat" : "wsNav_profil", iroda: "wsNav_iroda" };
        const cim = AgencyPage.box().querySelector("[data-cim]");
        if (lap) {
            // vissza oda, ahonnan nyílt (a lista ugyanott áll, ahol volt)
            const h = AgencyPage.honnan, elozoLap = h === "lap";
            const hova = elozoLap || !h ? (lap.mit === "ugyfel" ? "vevok" : "hirdetesek") : h;
            cim.innerHTML = `<a class="wkVissza" href="#iroda/${ir.id}:${hova}"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${I18n.t(elozoLap ? "wkBack" : CIM[hova])}</a>`;
            if (h) cim.querySelector("a").onclick = e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); history.back(); };
        } else {
            const ma = tab === "attekintes" ? new Date().toLocaleDateString(Utils.locale(), { weekday: "long", month: "long", day: "numeric" }) : I18n.t("wkSub_" + (tab === "csapat" && !AgencyPage.vezeto() ? "profil" : tab));
            cim.innerHTML = `<h1>${I18n.t(CIM[tab])}</h1><p>${esc(ma)}</p>`;
        }
        AgencyPage.alfulek();
        AgencyPage.menuRajz();
        AgencyPage.szamok();
        AgencyPage.nezet();
    }

    // Az összetartozó oldalak a cím mellett: Naptár | Feladatok, Csapat | Adatok, Ügyfelekkel | Kezelés
    static alfulek() {
        const ir = AgencyPage.iroda, tab = AgencyPage.tab;
        const el = AgencyPage.box().querySelector("[data-al]");
        const L = AgencyPage.lap ? null : [
            [["naptar", "wsNav_naptar"], ["feladatok", "wsNav_feladatok"]],
            [["hirdetesek", "wkPropsClients"], ["kezeles", "wkPropsManage"]],
            AgencyPage.vezeto() ? [["csapat", "wsNav_csapat"], ["iroda", "wsNav_iroda"]] : []
        ].find(l => l.some(([k]) => k === tab));
        el.innerHTML = L ? `<nav class="wkSzeg" aria-label="${Utils.escape(I18n.t("wkView"))}">${L.map(([k, c]) => `<a class="${k === tab ? "active" : ""}" href="#iroda/${ir.id}:${k}" ${k === tab ? 'aria-current="page"' : ""}>${I18n.t(c)}</a>`).join("")}</nav>` : "";
    }

    static nezet() {
        const ir = AgencyPage.iroda, tab = AgencyPage.tab, lap = AgencyPage.lap, vezeto = AgencyPage.vezeto();
        const regi = document.getElementById("agBody");
        // új, üres doboz: a régi oldal még úton lévő válasza ne írhasson bele
        const body = regi.cloneNode(false);
        regi.replaceWith(body);
        Crm.lapUjra = null;

        // Csomaghoz kötött, még nem aktív iroda: csak a Ma oldal és az iroda adatai
        if (AgencyPage.zarolt() && (lap || !["attekintes", "iroda"].includes(tab))) {
            body.innerHTML = `<div class="wk"><div class="wkPanel">${Crm.ures("fa-solid fa-lock", I18n.t("agActivateTitle"), I18n.t("agLockedTab"), vezeto ? `<a class="btn btn-primary btn-sm" href="#csomagok/iroda">${I18n.t("agActivateBtn")}</a>` : "")}</div></div>`;
            return;
        }
        if (lap) return Crm.lap(body, { ter: ir.id, mit: lap.mit, id: lap.id });
        if (AgencyPage.CRM_NEZET[tab]) return Crm.mount(body, { ter: ir.id, nezet: AgencyPage.CRM_NEZET[tab], beagyazott: true });
        ({
            attekintes: () => AgencyPage.attekintesTab(body, vezeto),
            hirdetesek: () => AgencyPage.hirdetesOldal(body),
            kezeles: () => AgencyPage.hirdetesOldal(body),
            csapat: () => AgencyPage.csapatOldal(body, vezeto),
            iroda: () => AgencyPage.csapatOldal(body, vezeto)
        })[tab]();
    }

    // Csomaghoz kötött iroda, amelynek még nincs kifizetett csomagja
    static zarolt() {
        const c = AgencyPage.iroda && AgencyPage.iroda.csomag;
        return !!(c && c.kell && !c.aktiv) && !AuthManager.isAdmin();
    }

    // ---------- áttekintés ----------

    // Mire kell figyelni (a Hirdetések fül szűrője is ezt használja)
    static FIGYELEM = {
        fuggo: i => AgencyPage.statuszOf(i) === "fuggo",
        ugynok: i => AgencyPage.statuszOf(i) === "aktiv" && !i.ugynok_id,
        foto: i => AgencyPage.statuszOf(i) === "aktiv" && !Utils.photoUrl(i),
        ar: i => AgencyPage.statuszOf(i) === "aktiv" && !(Number(i.ar) > 0),
        regi: i => AgencyPage.statuszOf(i) === "aktiv" && (Date.now() - new Date(i.updated_at || i.created_at || 0).getTime()) > 60 * 86400000
    };

    // Ma: az első lépések (a vezetőnek, amíg nincs kész) és a nap teendői (js/crm/crmMa.js)
    static attekintesTab(el, vezeto) {

        el.innerHTML = `<div class="wk"><div data-lepesek></div></div><div data-crm></div>`;
        if (AgencyPage.zarolt()) el.querySelector("[data-crm]").innerHTML = `<div class="wk"><div class="wkPanel">${Crm.ures("fa-solid fa-lock", I18n.t("agActivateTitle"), I18n.t("agLockedTab"))}</div></div>`;
        else Crm.mount(el.querySelector("[data-crm]"), { ter: AgencyPage.iroda.id, nezet: "ma", beagyazott: true });

        if (!vezeto) return;
        const ir = AgencyPage.iroda, L = AgencyPage.hirdetesek;
        const rajz = csapat => {
            const lepesek = [
                { ok: !!(ir.telefon && (ir.email || ir.weboldal) && ir.leiras), cim: "agStep_details", tab: "iroda" },
                { ok: !!ir.van_logo, cim: "agStep_logo", tab: "iroda" },
                { ok: csapat, cim: "wsStep_team", tab: "csapat" },
                { ok: L.length > 0, cim: "agStep_listing", tab: "hirdetesek" }
            ];
            if (ir.csomag && ir.csomag.kell) lepesek.unshift({ ok: !!ir.csomag.aktiv, cim: "agStep_package", link: "#csomagok/iroda" });
            const box = el.querySelector("[data-lepesek]"), kell = lepesek.filter(l => !l.ok);
            if (!box || !kell.length) return;
            // az induló irodának felül; ha már csak egy apróság maradt, a napi teendők alá kerül
            const alul = kell.length === 1 && L.length > 0;
            if (alul) el.append(box.parentElement);
            box.innerHTML = `<section class="wkPanel wkLepcso ${alul ? "mt-3" : "mb-3"}"><h2>${I18n.t("wkStepsLeft")}</h2>${kell.map(l => `<a class="wkChip" href="${l.link || `#iroda/${ir.id}:${l.tab}`}"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i> ${I18n.t(l.cim)}</a>`).join("")}</section>`;
        };
        if (AgencyPage._csapatDb > 1) return rajz(true);
        AgencyPage.api(`/api/irodak/${ir.id}/csapat`).catch(() => null).then(cs => {
            AgencyPage._csapatDb = cs ? cs.csapat.filter(a => a.allapot !== "kapcsolattarto").length : 0;
            rajz(!cs || AgencyPage._csapatDb > 1);
        });

    }

    // A hirdetések gondjai a Ma oldalon (nincs fotó, nincs ár, régi…) – a számra kattintva a szűrt táblázat
    static gondok() {
        const el = document.getElementById("maHird");
        if (!el) return;
        const ir = AgencyPage.iroda, L = AgencyPage.hirdetesek;
        const fig = Object.entries(AgencyPage.FIGYELEM).map(([k, f]) => [k, L.filter(f).length]).filter(([, n]) => n);
        el.hidden = !fig.length;
        el.innerHTML = fig.length ? `
            <section class="wkPanel" aria-labelledby="maGond"><header><h2 id="maGond">${I18n.t("wkListingIssues")}</h2><a href="#iroda/${ir.id}:hirdetesek">${I18n.t("wkProps")}</a></header>
                <div class="wkGond">${fig.map(([k, n]) => `<button type="button" data-gond="${k}" title="${Utils.escape(I18n.t("agAttnHint_" + k))}"><span>${I18n.t("agAttn_" + k)}</span><b>${n}</b></button>`).join("")}</div></section>` : "";
        el.querySelectorAll("[data-gond]").forEach(b => b.onclick = () => {
            Object.assign(AgencyPage.szuro, { statusz: "", figyelem: b.dataset.gond, q: "", ugynok: "", mappa: null, tipus: "" });
            location.hash = `#iroda/${ir.id}:kezeles`;
        });
    }

    // ---------- ingatlanok: ügyfelekkel (js/crm/crmIngatlan.js) / kezelés (táblázat) ----------
    //  Ügyfelekkel: minden ingatlannál kié, hol tart az eladása, hányan érdeklődnek.
    //  Kezelés: mappák, tömeges műveletek, belső adatok, kiemelt hirdetés a profilon.

    static hirdetesOldal(el) {
        el.innerHTML = `<div id="propBody"></div>`;
        const body = el.querySelector("#propBody");
        if (AgencyPage.tab === "kezeles") return AgencyPage.hirdetesTab(body);
        Crm.mount(body, { ter: AgencyPage.iroda.id, nezet: "ingatlanok", beagyazott: true });
    }

    // ---------- hirdetések (kezelés) ----------

    static statuszOf(i) {
        if (i.statusz === "archiv") return "archiv";
        if (i.eladva) return "eladva";
        if (i.statusz === "fuggo" || i.ellenorzott === false) return "fuggo";
        if (i.statusz === "nem_elerheto") return "nem_elerheto";
        return "aktiv";
    }

    static mappak() {
        const m = new Map();
        AgencyPage.hirdetesek.forEach(i => {
            const k = i.iroda_mappa || "";
            m.set(k, (m.get(k) || 0) + 1);
        });
        return [...m.entries()].filter(([k]) => k).sort((a, b) => a[0].localeCompare(b[0], "hu"));
    }

    static szurt() {

        const f = AgencyPage.szuro;
        const q = f.q.toLowerCase();

        const lista = AgencyPage.hirdetesek.filter(i => {
            if (f.statusz && AgencyPage.statuszOf(i) !== f.statusz) return false;
            if (f.figyelem && AgencyPage.FIGYELEM[f.figyelem] && !AgencyPage.FIGYELEM[f.figyelem](i)) return false;
            if (f.ugynok === "nincs" && i.ugynok_id) return false;
            if (f.ugynok && f.ugynok !== "nincs" && String(i.ugynok_id) !== f.ugynok) return false;
            if (f.mappa !== null && (i.iroda_mappa || "") !== f.mappa) return false;
            if (f.tipus && i.tipus !== f.tipus) return false;
            if (q) {
                const hay = [i.cim, i.iroda_ref, "#" + i.id, i.kerulet, i.telepules, i.iroda_megjegyzes].filter(Boolean).join(" ").toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        const cmp = {
            uj: (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0),
            regi: (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0),
            arNo: (a, b) => (a.ar || 0) - (b.ar || 0),
            arCsokken: (a, b) => (b.ar || 0) - (a.ar || 0),
            ref: (a, b) => String(a.iroda_ref || "~").localeCompare(String(b.iroda_ref || "~"), "hu", { numeric: true }),
            erdeklodes: (a, b) => ((b.uzenet_db || 0) + (b.kedvenc_db || 0)) - ((a.uzenet_db || 0) + (a.kedvenc_db || 0))
        }[AgencyPage.rendezes];

        return lista.sort(cmp);

    }

    static hirdetesTab(el) {

        const esc = Utils.escape;
        const ir = AgencyPage.iroda, L = AgencyPage.hirdetesek, f = AgencyPage.szuro;
        const vezeto = AgencyPage.vezeto();
        const szam = s => L.filter(i => !s || AgencyPage.statuszOf(i) === s).length;
        const mappak = AgencyPage.mappak();
        if (f.mappa && !mappak.some(([m]) => m === f.mappa)) f.mappa = null;
        const val = (id, cimke, lista, most, alap = "") => `<label class="wkValaszt ${most !== alap ? "active" : ""}"><span class="visually-hidden">${I18n.t(cimke)}</span><select id="${id}">${lista.map(([k, c]) => `<option value="${esc(k)}" ${String(most) === String(k) ? "selected" : ""}>${c}</option>`).join("")}</select></label>`;

        el.innerHTML = `
            ${typeof AgencyFeatured !== "undefined" ? AgencyFeatured.kezeloHtml(ir, L, vezeto) : ""}
            <div class="wk">
                <div class="wkLFej ${L.length ? "" : "nulla"}">
                    <div class="wkEszkoz">
                        <div class="wkValKer"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><input type="search" class="form-control" id="agQ" autocomplete="off" spellcheck="false" placeholder="${esc(I18n.t("agSearchPh"))}" value="${esc(f.q)}" aria-label="${esc(I18n.t("agSearchPh"))}"></div>
                        <button type="button" class="wkIk keret csakkicsi" data-szurok aria-expanded="false" title="${esc(I18n.t("wkFilters"))}" aria-label="${esc(I18n.t("wkFilters"))}"><i class="fa-solid fa-sliders" aria-hidden="true"></i></button>
                        <button type="button" class="btn btn-primary csaknagy" data-uj="hirdetes"><i class="fa-solid fa-plus" aria-hidden="true"></i> ${I18n.t("wkNewListing")}</button>
                    </div>
                    <div class="wkFulek" role="group" aria-label="${esc(I18n.t("agColStatus"))}">
                        ${[["", "wkEveryone"], ["aktiv", "agStatus_aktiv"], ["fuggo", "agStatus_fuggo"], ["eladva", "agStatus_eladva"], ["archiv", "agStatus_archiv"]].map(([k, c]) => `<button type="button" class="wkFul ${f.statusz === k ? "active" : ""}" data-stat="${k}" aria-pressed="${f.statusz === k}">${I18n.t(c)} <b>${szam(k)}</b></button>`).join("")}
                    </div>
                    <div class="wkSzurok"><div class="wkChipek">${f.figyelem ? `<button type="button" class="wkChip active" id="agFigClear">${I18n.t("agAttn_" + f.figyelem)} <i class="fa-solid fa-xmark" aria-hidden="true"></i><span class="visually-hidden">${I18n.t("agFilterClear")}</span></button>` : ""}</div>
                        <div class="wkValasztok">
                            ${val("agFFolder", "agFolders", [["__mind", I18n.t("agAllListings")], ...mappak.map(([m, n]) => [m, `${esc(m)} (${n})`]), ["", I18n.t("agNoFolder")]], f.mappa === null ? "__mind" : f.mappa, "__mind")}
                            ${vezeto ? val("agFAgent", "agAgent", [["", I18n.t("agAnyAgent")], ...ir.ugynokok.map(u => [u.id, esc(u.nev)]), ["nincs", I18n.t("agNoAgent")]], f.ugynok) : ""}
                            ${val("agFType", "agType", [["", I18n.t("agAnyType")], ...Types.LIST.map(t => [t.key, I18n.t(t.label)])], f.tipus)}
                            ${val("agSort", "agSort", ["uj", "regi", "arNo", "arCsokken", "ref", "erdeklodes"].map(k => [k, I18n.t("agSort_" + k)]), AgencyPage.rendezes, "uj")}
                        </div></div>
                </div>
                <div class="wkTomeg" id="agBulk" role="region" aria-label="${esc(I18n.t("wkBulk"))}" hidden></div>
                <div class="wkLTest" id="agList"></div>
            </div>`;

        if (typeof AgencyFeatured !== "undefined") AgencyFeatured.kot(el);
        Crm.ujMenuKot(el);
        const $ = q => el.querySelector(q), ujra = () => AgencyPage.hirdetesTab(el);
        el.querySelectorAll("[data-stat]").forEach(b => b.onclick = () => { f.statusz = b.dataset.stat; f.figyelem = ""; ujra(); });
        const nyitva = $(".wkSzurok"), sz = $("[data-szurok]");
        if (AgencyPage._szNyitva) nyitva.classList.add("nyitva");
        sz.onclick = () => { AgencyPage._szNyitva = nyitva.classList.toggle("nyitva"); sz.setAttribute("aria-expanded", String(AgencyPage._szNyitva)); };
        if ($("#agFigClear")) $("#agFigClear").onclick = () => { f.figyelem = ""; ujra(); };
        let t = null;
        $("#agQ").oninput = e => { clearTimeout(t); t = setTimeout(() => { f.q = e.target.value; AgencyPage.lista(); }, 200); };
        $("#agFFolder").onchange = e => { f.mappa = e.target.value === "__mind" ? null : e.target.value; ujra(); };
        if ($("#agFAgent")) $("#agFAgent").onchange = e => { f.ugynok = e.target.value; ujra(); };
        $("#agFType").onchange = e => { f.tipus = e.target.value; ujra(); };
        $("#agSort").onchange = e => { AgencyPage.rendezes = e.target.value; ujra(); };
        AgencyPage.lista();

    }

    static lista() {

        const esc = Utils.escape;
        const box = document.getElementById("agList");
        const lista = AgencyPage.szurt();
        const vezeto = AgencyPage.vezeto();
        const ugynokNev = id => (AgencyPage.iroda.ugynokok.find(x => x.id === id) || {}).nev || "";

        // A már nem látható kijelöléseket elengedjük
        const lathato = new Set(lista.map(i => i.id));
        [...AgencyPage.kijelolt].forEach(id => { if (!lathato.has(id)) AgencyPage.kijelolt.delete(id); });

        if (!lista.length) {
            const ures = !AgencyPage.hirdetesek.length;
            box.innerHTML = ures ? Crm.ures("fa-solid fa-house", I18n.t("agEmpty"), I18n.t("agEmptyHint"), `<button type="button" class="btn btn-sm btn-outline-primary" id="agTakeOver"><i class="fa-solid fa-right-to-bracket" aria-hidden="true"></i> ${I18n.t("agTakeOver")}</button>`)
                : Crm.ures("fa-solid fa-filter-circle-xmark", I18n.t("currentNoResults"));
            if (ures) document.getElementById("agTakeOver").onclick = () => AgencyPage.atvetel();
            AgencyPage.bulkBar();
            return;
        }

        const mind = lista.every(i => AgencyPage.kijelolt.has(i.id));
        const sor = i => {
            const st = AgencyPage.statuszOf(i), be = AgencyPage.kijelolt.has(i.id);
            return `
                <li class="wkR ${be ? "kijelolt" : ""}">
                    <label class="c jel"><input class="form-check-input" type="checkbox" data-sel="${i.id}" ${be ? "checked" : ""}><span class="visually-hidden">${I18n.t("wkSelect")}: ${esc(i.cim || "IP-" + i.id)}</span></label>
                    <div class="c nev">${Crm.ingKep(i)}
                        <div><a class="wkNevL" href="#listing/${i.id}">${esc(i.cim || Types.label(i.tipus))}</a>
                            <small>${[`IP-${i.id}`, i.iroda_ref ? esc(i.iroda_ref) : "", esc(CityManager.helyLabel(i))].filter(Boolean).join(", ")}</small>
                            ${i.iroda_megjegyzes ? `<small><i class="fa-regular fa-note-sticky" aria-hidden="true"></i> ${esc(i.iroda_megjegyzes)}</small>` : ""}</div></div>
                    <div class="c ugynok"><span>${vezeto ? (i.ugynok_id ? esc(ugynokNev(i.ugynok_id)) : `<span class="figyel">${I18n.t("agNoAgent")}</span>`) : ""}</span>${i.iroda_mappa ? `<small><i class="fa-regular fa-folder" aria-hidden="true"></i> ${esc(i.iroda_mappa)}</small>` : ""}</div>
                    <div class="c ar"><b>${Utils.price(i)}</b><em class="st-${st}">${I18n.t("agStatus_" + st)}</em></div>
                    <div class="c erd"><button type="button" class="wkSzovegGomb" data-erd="${i.id}">${I18n.f("wkNInterested", { n: i.erdeklodo_db || 0 })}</button><small title="${esc(I18n.t("agInterestHint"))}"><i class="fa-regular fa-star" aria-hidden="true"></i> ${i.kedvenc_db || 0} <i class="fa-regular fa-envelope" aria-hidden="true"></i> ${i.uzenet_db || 0}</small></div>
                    <div class="c gomb"><button type="button" class="wkIk" data-internal="${i.id}" title="${esc(I18n.t("agInternal"))}" aria-label="${esc(I18n.t("agInternal"))}: ${esc(i.cim)}"><i class="fa-regular fa-note-sticky" aria-hidden="true"></i></button>
                        <button type="button" class="wkIk" data-edit="${i.id}" title="${esc(I18n.t("detailEdit"))}" aria-label="${esc(I18n.t("detailEdit"))}: ${esc(i.cim)}"><i class="fa-solid fa-pen" aria-hidden="true"></i></button></div>
                </li>`;
        };

        box.innerHTML = `
            <div class="wkRacs kezeles">
                <div class="wkRFej"><label class="jel"><input class="form-check-input" type="checkbox" id="agAll" ${mind ? "checked" : ""}><span class="visually-hidden">${I18n.t("agSelectAll")}</span></label>${["agColListing", vezeto ? "agAgent" : "agFolder", "detailAr", "wkInterested", ""].map(k => `<span>${k ? I18n.t(k) : ""}</span>`).join("")}</div>
                <ul>${lista.map(sor).join("")}</ul>
            </div>
            <p class="wkApro mt-2">${I18n.f("agShowing", { n: lista.length, ossz: AgencyPage.hirdetesek.length })}</p>`;

        document.getElementById("agAll").onchange = e => {
            lista.forEach(i => e.target.checked ? AgencyPage.kijelolt.add(i.id) : AgencyPage.kijelolt.delete(i.id));
            AgencyPage.lista();
        };
        box.querySelectorAll("[data-sel]").forEach(cb => {
            cb.onchange = () => {
                const id = Number(cb.dataset.sel);
                cb.checked ? AgencyPage.kijelolt.add(id) : AgencyPage.kijelolt.delete(id);
                cb.closest("li").classList.toggle("kijelolt", cb.checked);
                document.getElementById("agAll").checked = lista.every(i => AgencyPage.kijelolt.has(i.id));
                AgencyPage.bulkBar();
            };
        });
        // szerkesztés után ide tér vissza
        box.querySelectorAll("[data-edit]").forEach(b => { b.onclick = () => { const h = location.hash; NewPropertyManager.utana = () => { location.hash = h; }; NewPropertyManager.startEdit({ id: Number(b.dataset.edit) }); }; });
        // Érdeklődők: az ingatlan oldala (js/crm/crmIngatlan.js)
        box.querySelectorAll("[data-erd]").forEach(b => { b.onclick = () => Crm.ingatlanNyit(Number(b.dataset.erd)); });
        box.querySelectorAll("[data-internal]").forEach(b => { b.onclick = () => AgencyPage.belsoAdatok(AgencyPage.hirdetesek.find(i => i.id === Number(b.dataset.internal))); });

        AgencyPage.bulkBar();

    }

    // Tömeges műveletek a kijelölt hirdetéseken
    static bulkBar() {

        const bar = document.getElementById("agBulk");
        if (!bar) return;
        const n = AgencyPage.kijelolt.size;
        bar.hidden = !n;
        if (!n) return;

        const esc = Utils.escape;
        const ir = AgencyPage.iroda;
        const muv = (k, ikon, c, o = "") => `<button type="button" class="btn btn-sm btn-outline-primary ${o}" data-bulk="${k}"><i class="${ikon}" aria-hidden="true"></i> ${I18n.t(c)}</button>`;

        bar.innerHTML = `
            <b>${I18n.f("agSelected", { n })}</b>
            ${AgencyPage.vezeto() ? `<label class="wkValaszt"><span class="visually-hidden">${I18n.t("agAssignAgent")}</span><select id="agBulkAgent"><option value="">${I18n.t("agAssignAgent")}…</option>${ir.ugynokok.map(u => `<option value="${u.id}">${esc(u.nev)}</option>`).join("")}<option value="0">${I18n.t("agNoAgent")}</option></select></label>` : ""}
            <form class="input-group input-group-sm" id="agBulkFolderF"><input class="form-control" id="agBulkFolder" list="agFolderList" maxlength="60" placeholder="${esc(I18n.t("agMoveToFolder"))}" aria-label="${esc(I18n.t("agMoveToFolder"))}"><datalist id="agFolderList">${AgencyPage.mappak().map(([m]) => `<option value="${esc(m)}">`).join("")}</datalist><button type="submit" class="btn btn-outline-primary" aria-label="${esc(I18n.t("agMoveToFolder"))}"><i class="fa-regular fa-folder" aria-hidden="true"></i></button></form>
            ${muv("archival", "fa-solid fa-box-archive", "agArchive")}${muv("aktival", "fa-solid fa-rotate-left", "agActivate")}${muv("eladva", "fa-solid fa-handshake", "agMarkSold")}${muv("nem_eladva", "fa-solid fa-xmark", "agUnmarkSold")}${muv("torles", "fa-regular fa-trash-can", "detailDelete", "veszely")}
            <button type="button" class="wkSzovegGomb" id="agBulkClear">${I18n.t("agClearSel")}</button>`;

        const futtat = (muvelet, ertek) => (muvelet === "torles" ? Crm.kerdez(I18n.f("agDeleteConfirm", { n }), { ok: I18n.t("detailDelete"), veszely: true }) : Promise.resolve(true)).then(ok => {
            if (!ok) return;
            AgencyPage.api(`/api/irodak/${ir.id}/hirdetesek`, "PATCH", { ids: [...AgencyPage.kijelolt], muvelet, ertek })
                .then(v => {
                    Crm.jelez(I18n.f("agBulkDone", { n: v.db }));
                    if (muvelet === "torles") AgencyPage.kijelolt.clear();
                    DataManager.init();
                    return AgencyPage.hirdetesFrissit().then(() => AgencyPage.nezet());
                })
                .catch(e => Crm.jelez(AgencyPage.hibaSzoveg(e), { hiba: true }));
        });

        const ba = document.getElementById("agBulkAgent");
        if (ba) ba.onchange = e => { if (e.target.value !== "") futtat("ugynok", Number(e.target.value) || null); };
        document.getElementById("agBulkFolderF").onsubmit = e => { e.preventDefault(); futtat("mappa", document.getElementById("agBulkFolder").value.trim()); };
        bar.querySelectorAll("[data-bulk]").forEach(b => b.onclick = () => futtat(b.dataset.bulk));
        document.getElementById("agBulkClear").onclick = () => { AgencyPage.kijelolt.clear(); AgencyPage.lista(); };

    }

    // Belső adatok egy hirdetéshez: hivatkozási szám, mappa, ügynök, megjegyzés
    static belsoAdatok(i, utana) {
        const esc = Utils.escape, ir = AgencyPage.iroda, vezeto = AgencyPage.vezeto();
        const a = Crm.ablak("agInternalModal", {
            cim: I18n.t("agInternal"),
            test: `
                <p class="wkApro">${esc(i.cim || Types.label(i.tipus))}. ${I18n.t("agInternalHelp")}</p>
                <div class="wkUrlap">
                    <div class="wkMezo"><label for="aiRef">${I18n.t("agRef")}</label><input class="form-control" id="aiRef" maxlength="40" autocomplete="off" value="${esc(i.iroda_ref || "")}"></div>
                    <div class="wkMezo"><label for="aiFolder">${I18n.t("agFolder")}</label><input class="form-control" id="aiFolder" maxlength="60" list="aiFolderList" autocomplete="off" value="${esc(i.iroda_mappa || "")}"><datalist id="aiFolderList">${AgencyPage.mappak().map(([m]) => `<option value="${esc(m)}">`).join("")}</datalist></div>
                    ${vezeto ? `<div class="wkMezo teli"><label for="aiAgent">${I18n.t("agAgent")}</label><select class="form-select" id="aiAgent"><option value="">${I18n.t("agNoAgent")}</option>${ir.ugynokok.map(u => `<option value="${u.id}" ${u.id === i.ugynok_id ? "selected" : ""}>${esc(u.nev)}</option>`).join("")}</select></div>` : ""}
                    <div class="wkMezo teli"><label for="aiNote">${I18n.t("agNote")}</label><textarea class="form-control" id="aiNote" rows="3" maxlength="2000">${esc(i.iroda_megjegyzes || "")}</textarea></div>
                </div>${Crm.hibaSor()}`,
            lab: Crm.mentGomb(),
            form: () => {
                const adat = { iroda_ref: a.$("#aiRef").value, iroda_mappa: a.$("#aiFolder").value, ugynok_id: vezeto ? a.$("#aiAgent").value || null : i.ugynok_id || null, iroda_megjegyzes: a.$("#aiNote").value };
                a.$("#wkMent").disabled = true;
                AgencyPage.api(`/api/irodak/${ir.id}/hirdetesek/${i.id}`, "PUT", adat).then(() => {
                    Object.assign(i, adat, { ugynok_id: adat.ugynok_id ? Number(adat.ugynok_id) : null });
                    a.modal.hide();
                    Crm.jelez(I18n.t("crmSaved"));
                    if (utana) utana(); else AgencyPage.hirdetesTab(document.getElementById("propBody"));
                }).catch(e => { a.$("#wkMent").disabled = false; a.$("#wkHiba").textContent = AgencyPage.hibaSzoveg(e); a.$("#wkHiba").hidden = false; });
            }
        });
    }

    static atvetel() {
        Crm.kerdez(I18n.t("agTakeOverConfirm"), { ok: I18n.t("agTakeOver") }).then(ok => {
            if (!ok) return;
            AgencyPage.api(`/api/irodak/${AgencyPage.iroda.id}/atvetel`, "POST", {}).then(v => {
                Crm.jelez(I18n.f("agTakeOverDone", { n: v.db }));
                DataManager.init();
                AgencyPage.hirdetesFrissit().then(() => AgencyPage.nezet());
            }).catch(e => Crm.jelez(AgencyPage.hibaSzoveg(e), { hiba: true }));
        });
    }

    // Csapat, profil, az iroda adatai: js/agency/agencyTeam.js

}
