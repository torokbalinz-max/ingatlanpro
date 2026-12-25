// ============================================================
//  Megtekintett ingatlanok + az eredeti hirdetés megnyitása (2026-12-25)
//
//  Bejelentkezve minden megnyitott ingatlan "Megtekintve" jelölést kap – fiókonként,
//  tehát telefonon és gépen is ugyanaz látszik (szerver: services/megnezett.js).
//  A jelölés: a kártyákon, a térkép ártábláin, a táblázatban; a "Több szűrő" között
//  el is rejthetők; a Fiókom → Kereséseim → Megnézett ingatlanok fülön törölhetők.
//
//  Az eredeti hirdetésre a saját szerverünkön át megyünk (/megnyit/<azonosító>): az
//  megnézi, él-e még. Ha levették, nem a forrásoldal keresője / térképe nyílik meg,
//  hanem nálunk egy "már nem elérhető" lap hasonló ingatlanokkal. Ha nem derül ki,
//  visszatéréskor megkérdezzük a látogatót (szerver: services/elerhetoseg.js).
// ============================================================

class Viewed {

    static ido = new Map();          // hirdetés → mikor nézte meg utoljára (ms)
    static kerdes = null;            // { i, ido }: visszatéréskor megkérdezzük, megvolt-e
    static uzenet = null;            // visszatéréskor megjelenő rövid üzenet
    static kerdezve = new Set();     // ebben a munkamenetben már kérdeztük
    static voltTavol = false;
    static kapcsolat = Date.now();   // mikor beszéltünk utoljára a szerverrel

    static t(k, p) { return p ? I18n.f(k, p) : I18n.t(k); }

    // ---------- jelölések ----------

    static load() {
        if (!AuthManager.loggedIn()) {
            Viewed.ido = new Map();
            Viewed.frissit();
            return Promise.resolve();
        }
        return fetch("/api/megnezett/ids")
            .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then(lista => {
                Viewed.kapcsolat = Date.now();
                Viewed.ido = new Map(lista.map(([id, t]) => [id, new Date(t).getTime()]));
                Viewed.frissit();
            })
            .catch(err => console.error("Megnézett ingatlanok:", err));
    }

    static van(id) {
        return Viewed.ido.has(Number(id));
    }

    // Mikor: "ma 14:20", "tegnap", különben a dátum
    static mikor(id) {
        const t = Viewed.ido.get(Number(id));
        if (!t) return "";
        const d = new Date(t), ma = new Date();
        const nap = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
        const kul = Math.round((nap(ma) - nap(d)) / 86400000);
        if (kul === 0) return Viewed.t("vwToday", { t: d.toLocaleTimeString(Utils.locale(), { hour: "2-digit", minute: "2-digit" }) });
        if (kul === 1) return Viewed.t("vwYesterday");
        return d.toLocaleDateString(Utils.locale(), { year: d.getFullYear() === ma.getFullYear() ? undefined : "numeric", month: "short", day: "numeric" });
    }

    // A kártya képének bal alsó sarkába
    static jel(id) {
        if (!Viewed.van(id)) return "";
        return `<span class="vwMark" title="${Utils.escape(Viewed.t("vwTitle", { d: Viewed.mikor(id) }))}"><i class="fa-solid fa-eye" aria-hidden="true"></i> ${Utils.escape(Viewed.t("vwChip"))}</span>`;
    }

    // A jelölés egy (már kint lévő) kártyán
    static kartyan(k) {
        const id = Number(k.dataset.id);
        const van = Viewed.van(id);
        k.classList.toggle("isViewed", van);
        const regi = k.querySelector(".vwMark");
        if (regi) regi.remove();
        const kep = k.querySelector(".listingThumb");
        if (van && kep) kep.insertAdjacentHTML("beforeend", Viewed.jel(id));
    }

    // Egy hirdetés jelölése mindenhol, ahol éppen látszik
    static frissitEgy(id) {
        document.querySelectorAll(`.listingCard[data-id="${Number(id)}"]`).forEach(Viewed.kartyan);
        if (typeof MapManager !== "undefined") {
            const m = MapManager.markerMap.get(Number(id));
            if (m && m._ipI) m.setIcon(MapManager.priceIcon(m._ipI));
        }
        if (TableManager.grid) {
            const sor = TableManager.grid.getRowNode(String(id));
            if (sor) TableManager.grid.refreshCells({ rowNodes: [sor], columns: ["megnezve"], force: true });
        }
    }

    // Minden (belépés / kilépés / törlés után)
    static frissit() {
        document.querySelectorAll(".listingCard[data-id]").forEach(Viewed.kartyan);
        if (typeof MapManager !== "undefined") MapManager.markerMap.forEach(m => { if (m._ipI) m.setIcon(MapManager.priceIcon(m._ipI)); });
        // A táblázat "Megnézve" oszlopa csak bejelentkezve van
        if (TableManager.grid) {
            if (!!TableManager.grid.getColumn("megnezve") !== AuthManager.loggedIn()) TableManager.refreshColumns();
            else TableManager.grid.refreshCells({ columns: ["megnezve"], force: true });
        }
        // Ha éppen a megtekintésre szűr, a lista is változik
        if (DataManager.filter && DataManager.filter.megnezett) FilterManager.apply();
    }

    // Megnézte: jelölés (bejelentkezve), és ha a forrásoldalra megy, él-e még ott a hirdetés
    static megnezte(id, forras) {
        id = Number(id);
        const bent = AuthManager.loggedIn();
        if (bent) {
            Viewed.ido.set(id, Date.now());
            Viewed.frissitEgy(id);
        }
        if (!bent && !forras) return Promise.resolve(null);
        return fetch(`/api/ingatlanok/${id}/megnyitas`, {
            method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ forras: !!forras }), keepalive: true
        })
            .then(r => { Viewed.kapcsolat = Date.now(); return r.ok ? r.json() : null; })
            .catch(() => null);
    }

    // ---------- az eredeti hirdetés megnyitása ----------

    // A szerver ingyenes tárhelyen negyedóra csend után elalszik; ha rég beszéltünk vele, ne várassuk a
    // látogatót: a hirdetés közvetlenül nyílik (a kérés közben felébreszti)
    static ebren() {
        return Date.now() - Viewed.kapcsolat < 10 * 60 * 1000;
    }

    // Hova vigyen a kattintás. A fő link a szerveren át (él-e még), a többi közvetlenül
    static cim(i, url) {
        return i && i.id && url && url === i.link && !i.sajat_feltoltes && Viewed.ebren() ? "/megnyit/" + i.id : url;
    }

    // Átkattintott az eredeti hirdetésre
    static forrasra(i) {
        const nev = Sources.label(Sources.kulcs(i));
        Viewed.voltTavol = false;
        Viewed.megnezte(i.id, true).then(v => {
            if (!v) return;
            if (v.el === false) {
                Viewed.levettek(i.id);
                Viewed.uzenet = Viewed.t("vwGoneToast", { s: nev });
            } else if (v.kerdezzuk && !Viewed.kerdezve.has(i.id) && !Viewed.nemKerdezunk()) {
                Viewed.kerdes = { i, ido: Date.now() };
            }
            if (Viewed.voltTavol && document.visibilityState === "visible") Viewed.visszajott();
        });
    }

    // A lapon lévő "eredeti hirdetés" linkek: <a href="…" data-megnyit="123"> – a href a valódi cím marad
    // (másolható), csak a kattintás pillanatára cseréljük a szerveren át vezetőre
    static linkek() {
        const kezel = e => {
            if (e.type === "auxclick" && e.button !== 1) return;
            const a = e.target.closest && e.target.closest("a[data-megnyit]");
            if (!a) return;
            const i = ListingPage.keres(Number(a.dataset.megnyit));
            if (!i) return;
            const eredeti = a.getAttribute("href");
            const uj = Viewed.cim(i, eredeti);
            if (uj !== eredeti) {
                a.setAttribute("href", uj);
                setTimeout(() => a.setAttribute("href", eredeti), 0);
            }
            Viewed.forrasra(i);
        };
        document.addEventListener("click", kezel, true);
        document.addEventListener("auxclick", kezel, true);
    }

    // Kiderült, hogy levették: a listából kikerül, a látható kártyán jelölve marad (ne ugráljon az oldal)
    static levettek(id) {
        const i = ListingPage.keres(id);
        if (i) i.statusz = "nem_elerheto";
        DataManager.ingatlanok = DataManager.ingatlanok.filter(x => x.id !== id);
        document.querySelectorAll(`.listingCard[data-id="${id}"]`).forEach(k => {
            if (k.classList.contains("isGone")) return;
            k.classList.add("isGone");
            const c = k.querySelector(".ipChips");
            if (c) c.insertAdjacentHTML("afterbegin", CardsView.megszuntJel());
        });
    }

    // ---------- "Megvolt még a hirdetés?" ----------

    static KULCS = "vwKerdes";

    // Ha háromszor becsukta válasz nélkül, egy hónapig nem kérdezzük
    static nemKerdezunk() {
        try { return Number(localStorage.getItem(Viewed.KULCS + "Szunet") || 0) > Date.now(); } catch (e) { return false; }
    }

    static visszajott() {
        if (Viewed.uzenet) {
            Utils.toast(Viewed.uzenet);
            Viewed.uzenet = null;
            Viewed.kerdes = null;
            return;
        }
        const k = Viewed.kerdes;
        Viewed.kerdes = null;
        if (!k || Date.now() - k.ido > 15 * 60 * 1000) return;
        Viewed.kerdezve.add(k.i.id);
        Viewed.sav(k.i);
    }

    static sav(i) {

        let sav = document.getElementById("vwSav");
        if (!sav) {
            sav = document.createElement("div");
            sav.id = "vwSav";
            sav.className = "favUndo vwSav";
            sav.setAttribute("role", "status");
            document.body.appendChild(sav);
        }

        const nev = Sources.label(Sources.kulcs(i));
        sav.innerHTML = `
            <span class="vwSavSzoveg">${Utils.escape(Viewed.t("vwAsk", { s: nev }))}</span>
            <span class="vwSavGombok">
                <button type="button" class="btn btn-sm" data-vw="igen">${Utils.escape(Viewed.t("vwAskYes"))}</button>
                <button type="button" class="btn btn-sm" data-vw="nem">${Utils.escape(Viewed.t("vwAskNo"))}</button>
            </span>
            <button type="button" class="vwSavZar" data-vw="zar" aria-label="${Utils.escape(I18n.t("close"))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`;
        requestAnimationFrame(() => sav.classList.add("isOn"));

        const el = () => { clearTimeout(Viewed.savIdo); sav.classList.remove("isOn"); };
        clearTimeout(Viewed.savIdo);
        Viewed.savIdo = setTimeout(el, 20000);

        const szamlal = n => { try { localStorage.setItem(Viewed.KULCS, String(n)); if (n >= 3) { localStorage.setItem(Viewed.KULCS + "Szunet", String(Date.now() + 30 * 86400000)); localStorage.setItem(Viewed.KULCS, "0"); } } catch (e) { /* nem kritikus */ } };
        sav.querySelectorAll("[data-vw]").forEach(b => {
            b.onclick = () => {
                el();
                if (b.dataset.vw === "zar") {
                    let n = 0;
                    try { n = Number(localStorage.getItem(Viewed.KULCS) || 0); } catch (e) { /* nem kritikus */ }
                    return szamlal(n + 1);
                }
                szamlal(0);
                if (b.dataset.vw === "nem") Viewed.jelez(i);
            };
        });

    }

    // „Már nincs fent”: a szerver megnézi / feljegyzi (az admin szava azonnal érvényes)
    static jelez(i) {
        return fetch(`/api/ingatlanok/${i.id}/jelzes`, { method: "POST" })
            .then(r => r.json().then(v => ({ ok: r.ok, v })))
            .then(({ ok, v }) => {
                if (!ok) throw new Error(v.error);
                if (v.ok === "fent_van" || v.ok === "masik_oldal") { Utils.toast(Viewed.t("vwReportedAlive")); return v; }
                Viewed.levettek(i.id);
                Utils.toast(Viewed.t(v.ok === "admin" ? "vwAdminGoneDone" : v.levett ? "vwReportedGone" : "vwReported"));
                return v;
            })
            .catch(() => { Utils.toast(I18n.t("alertSaveError")); return null; });
    }

    // Az admin / munkatárs gombja a kártyán és az adatlapon
    static adminLevesz(i) {
        if (!confirm(Viewed.t("vwAdminGoneConfirm"))) return Promise.resolve(null);
        return Viewed.jelez(i);
    }

    // ---------- a megszűnt hirdetés lapja ----------

    // Hasonló, elérhető ingatlanok: ugyanaz a típus és ügylet, közeli ár és méret, lehetőleg ugyanott
    static hasonlok(i, lista, n = 6) {
        const tav = x => {
            const ar = i.ar > 0 && x.ar > 0 ? Math.abs(x.ar - i.ar) / i.ar : 0.5;
            const nm = i.nm > 0 && x.nm > 0 ? Math.abs(x.nm - i.nm) / i.nm : 0.5;
            const sz = i.szobak > 0 && x.szobak > 0 ? Math.abs(x.szobak - i.szobak) * 0.12 : 0.1;
            const hely = (i.kerulet || i.telepules) && (x.kerulet || "") === (i.kerulet || "") && (x.telepules || "") === (i.telepules || "") ? 0 : 0.18;
            return ar + nm + sz + hely + (Utils.hasPhoto(x) ? 0 : 0.1);
        };
        return lista
            .filter(x => x.id !== i.id && (x.tipus || "lakas") === (i.tipus || "lakas") && (x.ugylet || "elado") === (i.ugylet || "elado")
                && x.statusz === "aktiv" && !x.dup && !x.eladva && x.ar > 0 && !(i.ar > 0 && Math.abs(x.ar - i.ar) > i.ar * 0.5))
            .sort((a, b) => tav(a) - tav(b))
            .slice(0, n);
    }

    static megszunt(i) {

        const box = document.getElementById("listingContent");
        const nev = Sources.label(Sources.kulcs(i));
        const atvett = !i.sajat_feltoltes && i.link;

        box.innerHTML = `
            <div class="mb-3"><button class="btn btn-link px-0" id="lpBack"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${I18n.t("backToResults")}</button></div>
            <div class="vwMegszunt">
                <span class="vwMegszuntIkon" aria-hidden="true"><i class="fa-solid fa-house-circle-xmark"></i></span>
                <div>
                    <h2>${Utils.escape(Viewed.t("goneTitle"))}</h2>
                    <p>${Utils.escape(atvett ? Viewed.t("goneTextSrc", { s: nev }) : Viewed.t("goneTextOwn"))}</p>
                </div>
            </div>
            <div class="row g-4">
                <div class="col-lg-4">
                    <div class="row g-0" id="vwRegi">${CardsView.cardHtml(i, { col: "col-12" })}</div>
                </div>
                <div class="col-lg-8">
                    <h3 class="vwHasonloCim">${Utils.escape(Viewed.t("goneSimilar"))}</h3>
                    <div class="row g-3" id="vwHasonlo"><div class="emptyState"><div class="spinner-border text-primary"></div></div></div>
                </div>
            </div>`;

        CardsView.bindCards(document.getElementById("vwRegi"));
        document.getElementById("lpBack").onclick = () => PageManager.show(PageManager.lastListPage || "properties");

        // A betöltött lista, ha ugyanaz a város; különben a hirdetés városáé
        const itt = DataManager.ingatlanok.some(x => x.varos === i.varos);
        (itt ? Promise.resolve(DataManager.ingatlanok)
            : fetch("/api/ingatlanok?city=" + encodeURIComponent(i.varos || DataManager.currentCity)).then(r => r.ok ? r.json() : []).then(l => DataManager.prepare(l)))
            .catch(() => [])
            .then(lista => {
                const hely = document.getElementById("vwHasonlo");
                if (!hely) return;
                const h = Viewed.hasonlok(i, lista);
                hely.innerHTML = h.length
                    ? h.map(x => CardsView.cardHtml(x, { col: "col-sm-6 col-xl-4" })).join("")
                    : `<div class="col-12"><div class="emptyState"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><h5>${Utils.escape(Viewed.t("goneNoSimilar"))}</h5><a class="btn btn-primary btn-sm mt-2" href="#properties">${Utils.escape(Viewed.t("goneAll"))}</a></div></div>`;
                CardsView.bindCards(hely);
            });

    }

    // ---------- Fiókom → Kereséseim → Megnézett ingatlanok ----------

    static LAP = 12;

    static fiok(el) {

        el.innerHTML = `
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <p class="sectionNote mb-0">${Utils.escape(Viewed.t("vwAccNote"))}</p>
                <button type="button" class="btn btn-sm btn-outline-danger" id="vwTorol" hidden><i class="fa-regular fa-trash-can" aria-hidden="true"></i> ${Utils.escape(Viewed.t("vwClear"))}</button>
            </div>
            <div class="row g-3" id="vwLista"><div class="emptyState"><div class="spinner-border text-primary"></div></div></div>
            <div class="text-center mt-3"><button type="button" class="btn btn-outline-primary" id="vwTobb" hidden></button></div>`;

        const lista = document.getElementById("vwLista"), tobb = document.getElementById("vwTobb"), torol = document.getElementById("vwTorol");
        let db = 0;

        const ures = () => {
            lista.innerHTML = `<div class="col-12"><div class="emptyState"><i class="fa-regular fa-eye" aria-hidden="true"></i><h5>${Utils.escape(Viewed.t("vwEmpty"))}</h5><p>${Utils.escape(Viewed.t("vwEmptyHint"))}</p><a class="btn btn-primary btn-sm" href="#properties">${Utils.escape(Viewed.t("goneAll"))}</a></div></div>`;
            tobb.hidden = true;
            torol.hidden = true;
        };

        const tolt = () => {
            tobb.disabled = true;
            return fetch(`/api/megnezett?limit=${Viewed.LAP}&tol=${db}`)
                .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
                .then(v => {
                    DataManager.prepare(v.lista);
                    if (!db) lista.innerHTML = "";
                    if (!db && !v.lista.length) return ures();
                    v.lista.forEach(i => Viewed.ido.set(i.id, new Date(i.megnezve).getTime()));
                    lista.insertAdjacentHTML("beforeend", v.lista.map(i => `
                        <div class="col-sm-6 col-xl-4 vwTetel" data-vw-id="${i.id}">
                            <div class="vwTetelFej">
                                <span><i class="fa-regular fa-clock" aria-hidden="true"></i> ${Utils.escape(Viewed.mikor(i.id))}</span>
                                <button type="button" class="btn btn-sm btn-link" data-vw-del="${i.id}">${Utils.escape(Viewed.t("vwRemove"))}</button>
                            </div>
                            <div class="row g-0">${CardsView.cardHtml(i, { col: "col-12" })}</div>
                        </div>`).join(""));
                    CardsView.bindCards(lista);
                    db += v.lista.length;
                    const marad = v.osszes - db;
                    tobb.hidden = !(marad > 0 && v.lista.length);
                    tobb.disabled = false;
                    tobb.textContent = Viewed.t("vwMore", { n: Utils.num(marad) });
                    torol.hidden = false;
                    lista.querySelectorAll("[data-vw-del]").forEach(b => {
                        b.onclick = () => {
                            const id = Number(b.dataset.vwDel);
                            b.disabled = true;
                            fetch("/api/megnezett/" + id, { method: "DELETE" })
                                .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); })
                                .then(() => {
                                    Viewed.ido.delete(id);
                                    const t = lista.querySelector(`[data-vw-id="${id}"]`);
                                    if (t) t.remove();
                                    db--;
                                    Viewed.frissitEgy(id);
                                    if (!lista.querySelector(".vwTetel")) (tobb.hidden ? ures() : tolt());
                                })
                                .catch(() => { b.disabled = false; Utils.toast(I18n.t("alertSaveError")); });
                        };
                    });
                })
                .catch(() => { lista.innerHTML = `<div class="col-12"><div class="alert alert-danger">${I18n.t("alertLoadError")}</div></div>`; });
        };

        tobb.onclick = tolt;
        torol.onclick = () => {
            if (!confirm(Viewed.t("vwClearConfirm"))) return;
            fetch("/api/megnezett", { method: "DELETE" })
                .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); })
                .then(() => {
                    Viewed.ido = new Map();
                    ures();
                    Viewed.frissit();
                    Utils.toast(Viewed.t("vwCleared"));
                })
                .catch(() => Utils.toast(I18n.t("alertSaveError")));
        };

        tolt();

    }

    // ---------- indítás ----------

    static init() {
        Viewed.linkek();
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") { Viewed.voltTavol = true; return; }
            // Hosszabb szünet után felébresztjük a szervert, mire a látogató kattint
            if (!Viewed.ebren()) fetch("/healthz").then(r => { if (r.ok) Viewed.kapcsolat = Date.now(); }).catch(() => { });
            Viewed.visszajott();
        });
    }

}

Viewed.init();
