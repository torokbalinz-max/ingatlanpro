// ============================================================
//  Felső szűrősáv (2026-12-16)
//
//  A bal oldali kereső kiegészítői: gyors ársávok, méretsávok, szobagombok,
//  az aktív szűrők címkékként (egy kattintással törölhetők), csoportonkénti
//  törlés, és kis képernyőn az összecsukás. (Egy rövid ideig felső, lenyíló
//  sáv volt – a felhasználó a mindent egyszerre mutató oldalsávot kérte vissza.)
//
//  A mezők a régiek (ugyanazok az azonosítók), a szűrést továbbra is a
//  FilterManager végzi – ez a fájl csak a megjelenést és a gyors választókat adja.
// ============================================================

class FilterBar {

    static nyitott = null;      // a nyitott panel neve
    static idozito = null;

    static el(id) { return document.getElementById(id); }
    static t(k, alap) { try { const v = I18n.t(k); return v && v !== k ? v : alap; } catch (e) { return alap; } }
    static f(k, alap, p) { let s = FilterBar.t(k, alap); Object.entries(p || {}).forEach(([a, b]) => { s = s.split("{" + a + "}").join(b); }); return s; }

    // ---------- panelek ----------

    static nyit(nev) {
        if (FilterBar.nyitott === nev) { FilterBar.zar(); return; }
        FilterBar.zar(true);
        const panel = document.querySelector(`.fbPanel[data-panel="${nev}"]`);
        const gomb = document.querySelector(`.fbBtn[data-fb="${nev}"]`);
        if (!panel || !gomb) return;
        FilterBar.nyitott = nev;
        panel.hidden = false;
        gomb.setAttribute("aria-expanded", "true");
        gomb.classList.add("nyitva");
        FilterBar.helyez(panel, gomb);
        if (FilterBar.mobil()) { FilterBar.el("fbBackdrop").hidden = false; document.body.classList.add("fbLapNyitva"); }
        // az első mező kapja a fókuszt (billentyűzettel kényelmes), telefonon nem (ne ugorjon fel a billentyűzet)
        if (!FilterBar.mobil()) {
            const elso = panel.querySelector(".citySearchInput, input:not([type=hidden]):not([type=checkbox]):not([type=radio]), .typeBtn.active");
            if (elso && nev !== "hely") setTimeout(() => elso.focus(), 0);
        }
    }

    static zar(csendben) {
        const nev = FilterBar.nyitott;
        document.querySelectorAll(".fbPanel").forEach(p => { p.hidden = true; });
        document.querySelectorAll(".fbBtn").forEach(b => { b.setAttribute("aria-expanded", "false"); b.classList.remove("nyitva"); });
        const h = FilterBar.el("fbBackdrop"); if (h) h.hidden = true;
        document.body.classList.remove("fbLapNyitva");
        FilterBar.nyitott = null;
        if (nev && !csendben) {
            // a még várakozó (gépelés közbeni) szűrés azonnal
            if (FilterBar.idozito) { clearTimeout(FilterBar.idozito); FilterBar.idozito = null; FilterManager.apply(); }
            const g = document.querySelector(`.fbBtn[data-fb="${nev}"]`);
            if (g && !FilterBar.mobil() && document.activeElement && document.activeElement.closest && document.activeElement.closest(".fbPanel")) g.focus();
        }
    }

    static mobil() { return window.innerWidth < 768; }

    // Asztalon a gomb alá, a sáv szélességén belül
    static helyez(panel, gomb) {
        if (FilterBar.mobil()) { panel.style.left = ""; panel.style.top = ""; return; }
        const sav = document.querySelector(".filterBar");
        const s = sav.getBoundingClientRect(), g = gomb.getBoundingClientRect();
        panel.style.top = (g.bottom - s.top + 8) + "px";
        const szel = panel.offsetWidth;
        let bal = g.left - s.left;
        bal = Math.max(0, Math.min(bal, s.width - szel));
        panel.style.left = bal + "px";
    }

    // ---------- gyors választók ----------

    static arSavok() {
        const kiado = FilterManager.ugylet === "kiado", tipus = FilterManager.tipus;
        if (kiado) return [[null, 300], [300, 500], [500, 800], [800, null]];
        if (tipus === "telek") return [[null, 20000], [20000, 50000], [50000, 100000], [100000, null]];
        if (tipus === "haz") return [[null, 100000], [100000, 150000], [150000, 250000], [250000, null]];
        return [[null, 50000], [50000, 80000], [80000, 120000], [120000, null]];
    }

    static meretSavok() {
        const tipus = FilterManager.tipus;
        if (tipus === "telek") return [[null, 500], [500, 1000], [1000, 2000], [2000, null]];
        if (tipus === "haz") return [[null, 100], [100, 150], [150, 200], [200, null]];
        if (tipus === "kereskedelmi" || tipus === "iroda") return [[null, 50], [50, 100], [100, 200], [200, null]];
        return [[null, 40], [40, 60], [60, 80], [80, null]];
    }

    static tartomany(a, b, fmt) {
        if (a !== null && b !== null) return a === b ? fmt(a) : `${fmt(a)} - ${fmt(b)}`;
        if (a !== null) return FilterBar.f("fbFrom", "{v} felett", { v: fmt(a) });
        if (b !== null) return FilterBar.f("fbUpTo", "{v}-ig", { v: fmt(b) });
        return "";
    }

    static ertek(id) { const v = FilterBar.el(id).value; return v === "" ? null : Number(v); }

    static beallit(minId, maxId, a, b) {
        FilterBar.el(minId).value = a === null ? "" : a;
        FilterBar.el(maxId).value = b === null ? "" : b;
        FilterManager.apply();
    }

    static renderPresets() {
        const eur = v => Utils.eur(v);
        const nm = v => Utils.num(v) + " m²";
        const csinal = (box, savok, minId, maxId, fmt) => {
            if (!box) return;
            const a = FilterBar.ertek(minId), b = FilterBar.ertek(maxId);
            box.innerHTML = savok.map(([x, y], k) =>
                `<button type="button" class="fbPreset ${a === x && b === y ? "aktiv" : ""}" data-k="${k}" aria-pressed="${a === x && b === y}">${Utils.escape(FilterBar.tartomany(x, y, fmt))}</button>`).join("");
            box.querySelectorAll("button").forEach(btn => btn.onclick = () => {
                const [x, y] = savok[Number(btn.dataset.k)];
                const aktiv = FilterBar.ertek(minId) === x && FilterBar.ertek(maxId) === y;
                FilterBar.beallit(minId, maxId, aktiv ? null : x, aktiv ? null : y);
            });
        };
        csinal(document.querySelector('[data-fb-presets="ar"]'), FilterBar.arSavok(), "minAr", "maxAr", eur);
        csinal(document.querySelector('[data-fb-presets="meret"]'), FilterBar.meretSavok(), "minNm", "maxNm", nm);

        // Szobák: 1, 2, 3, 4, 5+
        const sz = document.querySelector("[data-fb-rooms]");
        if (sz) {
            const a = FilterBar.ertek("minSzoba"), b = FilterBar.ertek("maxSzoba");
            const gombok = [1, 2, 3, 4, 5];
            sz.innerHTML = gombok.map(n => {
                const plusz = n === 5;
                const aktiv = plusz ? (a === 5 && b === null) : (a !== null && b !== null && n >= a && n <= b);
                return `<button type="button" class="fbRoom ${aktiv ? "aktiv" : ""}" data-n="${n}" aria-pressed="${aktiv}">${plusz ? "5+" : n}</button>`;
            }).join("");
            sz.querySelectorAll("button").forEach(btn => btn.onclick = () => {
                const n = Number(btn.dataset.n);
                let a2 = FilterBar.ertek("minSzoba"), b2 = FilterBar.ertek("maxSzoba");
                if (n === 5) { const aktiv = a2 === 5 && b2 === null; FilterBar.beallit("minSzoba", "maxSzoba", aktiv ? null : 5, null); return; }
                // egy szám: pontosan annyi; egy másikra kattintva tartomány lesz belőle
                if (a2 === null || b2 === null || (a2 === 5 && b2 === null)) { a2 = n; b2 = n; }
                else if (n >= a2 && n <= b2) { if (a2 === b2) { a2 = null; b2 = null; } else if (n === a2) a2 = n + 1; else if (n === b2) b2 = n - 1; else { a2 = n; b2 = n; } }
                else { a2 = Math.min(a2, n); b2 = Math.max(b2, n); }
                FilterBar.beallit("minSzoba", "maxSzoba", a2, b2);
            });
        }
    }

    // ---------- egy panel szűrőinek törlése ----------

    static torol(nev) {
        const ures = ids => ids.forEach(id => { const e = FilterBar.el(id); if (e) e.value = ""; });
        if (nev === "ar") ures(["minAr", "maxAr"]);
        if (nev === "meret") ures(["minNm", "maxNm"]);
        if (nev === "szoba") ures(["minSzoba", "maxSzoba"]);
        if (nev === "hely") {
            FilterManager.keruletMS.clear(true);
            FilterManager.telepulesMS.clear(true);
            if (FilterManager.varosMS) FilterManager.varosMS.clear(true);
            ures(["keresoMaxTav", "keresoHely"]);
        }
        if (nev === "tobb") {
            ures(["minEmelet", "maxEmelet", "allapot", "keresoJelleg", "keresoMegnezett"]);
            FilterBar.el("onlyWithPhotos").checked = false;
            FilterBar.el("onlyReduced").checked = false;
            FilterBar.el("hideDuplicates").checked = true;
            FilterManager.selectedSources = null;
            FilterManager.renderSources();
        }
        FilterManager.apply();
    }

    // ---------- a gombok feliratai és az aktív szűrők ----------

    static update(f, n) {

        f = f || DataManager.filter || {};
        const esc = Utils.escape;
        const gomb = nev => document.querySelector(`.fbBtn[data-fb="${nev}"]`);
        const felirat = (nev, szoveg, aktiv) => {
            const g = gomb(nev);
            if (!g) return;
            g.querySelector("[data-fb-label]").textContent = szoveg;
            g.classList.toggle("aktiv", !!aktiv);
        };

        // Típus
        const tip = Types.get(f.tipus || FilterManager.tipus);
        felirat("tipus", Types.label(f.tipus || FilterManager.tipus), false);
        const ikon = gomb("tipus") && gomb("tipus").querySelector("[data-fb-icon]");
        if (ikon) ikon.className = tip.icon;

        // Hely
        const helyek = [...(f.varosok || []), ...(f.keruletek || []), ...(f.telepulesek || [])];
        felirat("hely", CityManager.helyNev(f.varos || DataManager.helyErtek()) + (helyek.length ? ` +${helyek.length}` : ""), helyek.length > 0 || f.maxTav || f.hely);

        // Ár, méret, szobák
        const eur = v => v >= 1000 ? Utils.num(v / 1000) + FilterBar.t("fbThousandEur", " e €") : Utils.eur(v);
        const arCim = FilterBar.t(FilterManager.ugylet === "kiado" ? "fbRent" : "fbPrice", FilterManager.ugylet === "kiado" ? "Bérleti díj" : "Ár");
        // "50 - 80 e €" (a közös mértékegység egyszer)
        const a1 = f.minAr ?? null, b1 = f.maxAr ?? null;
        const arSz = a1 !== null && b1 !== null && a1 >= 1000 && b1 >= 1000 && a1 !== b1
            ? `${Utils.num(a1 / 1000)} - ${Utils.num(b1 / 1000)}${FilterBar.t("fbThousandEur", " e €")}`
            : FilterBar.tartomany(a1, b1, eur);
        felirat("ar", arSz || arCim, a1 !== null || b1 !== null);
        felirat("meret", FilterBar.tartomany(f.minNm ?? null, f.maxNm ?? null, v => Utils.num(v) + " m²") || FilterBar.t(FilterManager.tipus === "telek" ? "fbPlot" : "fbSize", FilterManager.tipus === "telek" ? "Telekméret" : "Alapterület"),
            f.minNm !== null || f.maxNm !== null);
        const szoba = FilterBar.tartomany(f.minSzoba ?? null, f.maxSzoba ?? null, v => String(v));
        felirat("szoba", szoba ? FilterBar.f("fbRoomsN", "{n} szoba", { n: szoba }) : FilterBar.t("searchSzoba", "Szobák"), !!szoba);

        // Több szűrő: hány van bekapcsolva
        const tobb = [f.minEmelet !== null || f.maxEmelet !== null, !!f.allapot, !!f.jelleg, !!f.onlyPhotos, !!f.csokkent, f.hideDup === false, !!f.megnezett, f.sources !== null && f.sources !== undefined].filter(Boolean).length;
        felirat("tobb", FilterBar.t("fbMore", "Több szűrő"), tobb > 0);
        const badge = document.querySelector("[data-fb-badge]");
        if (badge) { badge.hidden = !tobb; badge.textContent = tobb; }

        // A csoport "Törlés" linkje csak akkor látszik, ha van benne beállított szűrő
        const sec = (nev, aktiv) => { const el = document.querySelector(`.fbSec[data-sec="${nev}"]`); if (el) el.classList.toggle("aktiv", !!aktiv); };
        sec("hely", helyek.length > 0 || f.maxTav || f.hely);
        sec("ar", f.minAr !== null || f.maxAr !== null);
        sec("meret", f.minNm !== null || f.maxNm !== null);
        sec("szoba", f.minSzoba !== null || f.maxSzoba !== null);
        sec("tobb", tobb > 0);

        FilterBar.renderPresets();
        const db = FilterBar.chips(f);
        const kesz = FilterBar.el("fbMobilKesz");
        if (kesz) kesz.textContent = FilterBar.f("fbShowResults", "{n} találat mutatása", { n: Utils.num(n ?? (DataManager.szurtIngatlanok || []).length) });
        const mb = FilterBar.el("fbMobilBadge");
        if (mb) { mb.hidden = !db; mb.textContent = db; }

        if (FilterBar.nyitott) {
            const p = document.querySelector(`.fbPanel[data-panel="${FilterBar.nyitott}"]`);
            if (p) FilterBar.helyez(p, gomb(FilterBar.nyitott));
        }
    }

    // Az aktív szűrők címkéi: mindegyik egy kattintással törölhető
    static chips(f) {

        const box = FilterBar.el("fbChipList");
        const wrap = FilterBar.el("fbChips");
        if (!box || !wrap) return 0;
        const esc = Utils.escape;
        const lista = [];
        const add = (szoveg, torol) => lista.push({ szoveg, torol });
        const msTorol = (ms, v) => () => { ms.values = ms.values.filter(x => x !== v); FilterManager.apply(); };

        (f.varosok || []).forEach(v => add(CityManager.displayName(v), msTorol(FilterManager.varosMS, v)));
        (f.keruletek || []).forEach(v => add(CityManager.keruletLabel(v, DataManager.currentCity), msTorol(FilterManager.keruletMS, v)));
        (f.telepulesek || []).forEach(v => add(v === "_varos" ? I18n.t("telepulesVarosban") : CityManager.telepulesLabel(v), msTorol(FilterManager.telepulesMS, v)));
        if (f.maxTav) add(I18n.f("maxTavChip", { km: f.maxTav }), () => { FilterBar.el("keresoMaxTav").value = ""; FilterManager.apply(); });
        if (f.hely) add(`${I18n.t("filterHely")}: ${I18n.t("hely_" + f.hely)}`, () => { FilterBar.el("keresoHely").value = ""; FilterManager.apply(); });

        const eur = v => Utils.eur(v);
        if (f.minAr !== null || f.maxAr !== null) add(FilterBar.tartomany(f.minAr, f.maxAr, eur), () => FilterBar.beallit("minAr", "maxAr", null, null));
        if (f.minNm !== null || f.maxNm !== null) add(FilterBar.tartomany(f.minNm, f.maxNm, v => Utils.num(v) + " m²"), () => FilterBar.beallit("minNm", "maxNm", null, null));
        if (f.minSzoba !== null || f.maxSzoba !== null) add(FilterBar.f("fbRoomsN", "{n} szoba", { n: FilterBar.tartomany(f.minSzoba, f.maxSzoba, v => String(v)) }), () => FilterBar.beallit("minSzoba", "maxSzoba", null, null));
        if (f.minEmelet !== null || f.maxEmelet !== null) add(`${I18n.t("floorWordCap")}: ${FilterBar.tartomany(f.minEmelet, f.maxEmelet, v => String(v))}`, () => FilterBar.beallit("minEmelet", "maxEmelet", null, null));
        if (f.allapot) add(Utils.allapotLabel(f.allapot), () => { FilterBar.el("allapot").value = ""; FilterManager.apply(); });
        if (f.jelleg) add(I18n.t("jelleg_" + f.jelleg), () => { FilterBar.el("keresoJelleg").value = ""; FilterManager.apply(); });
        if (f.onlyPhotos) add(I18n.t("onlyWithPhotos"), () => { FilterBar.el("onlyWithPhotos").checked = false; FilterManager.apply(); });
        if (f.csokkent) add(I18n.t("prDrop"), () => { FilterBar.el("onlyReduced").checked = false; FilterManager.apply(); });
        if (f.megnezett) add(I18n.t(f.megnezett === "igen" ? "vwFilterSeen" : "vwFilterNew"), () => { FilterBar.el("keresoMegnezett").value = ""; FilterManager.apply(); });
        if (f.hideDup === false) add(FilterBar.t("fbWithDuplicates", "Duplikáltakkal együtt"), () => { FilterBar.el("hideDuplicates").checked = true; FilterManager.apply(); });
        if (f.sources !== null && f.sources !== undefined) add(`${I18n.t("searchTabSources")}: ${[...f.sources].map(Sources.label).join(", ") || "-"}`, () => { FilterManager.selectedSources = null; FilterManager.renderSources(); FilterManager.apply(); });

        box.innerHTML = lista.map((c, k) => `<button type="button" class="fbChip" data-k="${k}" aria-label="${esc(FilterBar.f("fbRemove", "{v} törlése", { v: c.szoveg }))}"><span>${esc(c.szoveg)}</span><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`).join("");
        box.querySelectorAll(".fbChip").forEach(b => b.onclick = () => lista[Number(b.dataset.k)].torol());
        wrap.hidden = !lista.length;
        return lista.length;
    }

    // ---------- indítás ----------

    static init() {

        if (!document.getElementById("fbSide")) return;

        // Egy csoport szűrőinek törlése
        document.querySelectorAll("[data-fb-clear]").forEach(b => b.addEventListener("click", () => FilterBar.torol(b.dataset.fbClear)));

        // Kis képernyőn a kereső összecsukható
        const tg = FilterBar.el("fbMobilToggle"), side = FilterBar.el("fbSide");
        const allit = nyit => { side.classList.toggle("fbNyitva", nyit); tg.setAttribute("aria-expanded", String(nyit)); };
        if (tg && side) tg.addEventListener("click", () => allit(!side.classList.contains("fbNyitva")));
        const kesz = FilterBar.el("fbMobilKesz");
        if (kesz && tg && side) kesz.addEventListener("click", () => {
            allit(false);
            const m = FilterBar.el("mainCol");
            if (m) window.scrollTo({ top: m.getBoundingClientRect().top + window.scrollY - 80, behavior: "smooth" });
        });

        // A számmezők gépelés közben is szűrnek (kis késleltetéssel)
        ["minAr", "maxAr", "minNm", "maxNm", "minSzoba", "maxSzoba", "minEmelet", "maxEmelet"].forEach(id => {
            const e = FilterBar.el(id);
            if (!e) return;
            e.addEventListener("input", () => {
                clearTimeout(FilterBar.idozito);
                FilterBar.idozito = setTimeout(() => { FilterBar.idozito = null; FilterManager.apply(); }, 350);
            });
        });

        if (typeof I18n !== "undefined" && I18n.onChange) I18n.onChange(() => FilterBar.update(DataManager.filter, (DataManager.szurtIngatlanok || []).length));
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => FilterBar.init());
else FilterBar.init();
