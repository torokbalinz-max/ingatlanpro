// ============================================================
//  Városkereső (gépelésre szűrő városválasztó) – 2026-12-16
//
//  Minden városválasztó <select> fölé egy keresőmezőt tesz: gépelés közben
//  azonnal szűr, nem kell pontosan beírni a nevet:
//   - ékezet és kis/nagybetű nem számít ("sepsi", "SEPSISZENTGYORGY")
//   - a név eleje, bármelyik szava, vagy bármely része ("szentgy")
//   - a román név és a megye is ("sfantu", "covasna", "brasov")
//   - rövidítések, kezdőbetűk ("sfg", "kezdi", "cluj")
//   - elgépelés: 1–2 betű hiba ("sepsiszentgyorgi", "kolozvar")
//  A találatok jó egyezés szerint, utána a hirdetések száma szerint.
//
//  A <select> megmarad (rejtve): az app eddigi kódja ugyanúgy olvassa a
//  .value-t és kapja a "change" eseményt – semmi máshoz nem kell nyúlni.
//  Billentyűzet: ↑ ↓ választ, Enter kiválaszt, Esc bezár.
// ============================================================

class CitySearch {

    // Ezek a városválasztók alakulnak át magától (bármikor kerülnek is az oldalra)
    static IDS = ["citySelect", "valVaros", "ujVaros", "heroVaros", "admVaros", "agDirCity", "condCity"];

    // Ismert más nevek (a román név és a megye az adatbázisból is jön)
    static ALIAS = {
        Sepsiszentgyorgy: ["Sfântu Gheorghe", "Sepsi", "Szentgyörgy", "SFG"],
        Kezdivasarhely: ["Târgu Secuiesc", "Kézdi", "Kézdivásárhely"],
        Csikszereda: ["Miercurea Ciuc", "Csík", "Csíkszereda"],
        Marosvasarhely: ["Târgu Mureș", "Vásárhely", "Marosvásárhely"],
        Szekelyudvarhely: ["Odorheiu Secuiesc", "Udvarhely", "Székelyudvarhely"],
        Gyergyoszentmiklos: ["Gheorgheni", "Gyergyó"],
        Brasso: ["Brașov", "Kronstadt", "Brassó"],
        Kolozsvar: ["Cluj-Napoca", "Cluj", "Kolozsvár"],
        Kovaszna: ["Covasna", "Kovászna"],
        Barot: ["Baraolt", "Barót"],
        Nagyvarad: ["Oradea", "Nagyvárad"],
        Temesvar: ["Timișoara", "Temesvár"],
        Bukarest: ["București", "Bucharest"]
    };

    static norm(s) {
        return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    }

    // Elgépelés-távolság (Damerau–Levenshtein, szomszédos betűcserével)
    static tav(a, b) {
        const m = a.length, n = b.length;
        if (!m) return n; if (!n) return m;
        const d = Array.from({ length: m + 1 }, (_, i) => [i, ...new Array(n).fill(0)]);
        for (let j = 1; j <= n; j++) d[0][j] = j;
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                const c = a[i - 1] === b[j - 1] ? 0 : 1;
                d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
                if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
            }
        }
        return d[m][n];
    }

    // Egy szöveg mennyire illik a kereséshez (0 = nem)
    static pont(q, szoveg) {
        const t = CitySearch.norm(szoveg);
        if (!t || !q) return 0;
        if (t === q) return 100;
        if (t.startsWith(q)) return 90;
        const szavak = t.split(" ");
        if (szavak.some(w => w.startsWith(q))) return 80;
        if (t.includes(q)) return 65;
        const tk = t.replace(/ /g, ""), qk = q.replace(/ /g, "");
        if (qk.length >= 2 && tk.includes(qk)) return 60;
        // kezdőbetűk ("sfg" = Sfântu Gheorghe... és a szavak kezdete)
        const kezdo = szavak.map(w => w[0]).join("");
        if (qk.length >= 2 && kezdo.startsWith(qk)) return 55;
        // elgépelés: a név (vagy egy szava) ugyanolyan hosszú elejéhez képest
        if (qk.length >= 3) {
            const hatar = qk.length >= 7 ? 2 : 1;
            const jelolt = [tk, ...szavak];
            let legjobb = Infinity;
            jelolt.forEach(w => {
                legjobb = Math.min(legjobb, CitySearch.tav(qk, w.slice(0, qk.length)), CitySearch.tav(qk, w.slice(0, qk.length + 1)), CitySearch.tav(qk, w));
            });
            if (legjobb <= hatar) return 45 - legjobb * 8;
        }
        // a betűk sorrendben megvannak ("ssztgy")
        if (qk.length >= 3) {
            let k = 0;
            for (const ch of tk) if (ch === qk[k]) k++;
            if (k === qk.length) return 20;
        }
        return 0;
    }

    static adat(ertek) {
        // Egész megye ("megye:<név>")
        if (String(ertek).startsWith("megye:") && typeof CityManager !== "undefined") {
            const m = String(ertek).slice(6);
            const o = CityManager.megyeAdat(m);
            const hu = CityManager.MEGYE_HU[CityManager.megyeKulcs(m)];
            return {
                megyeSor: true,
                ro: null, megye: null,
                varosDb: o ? o.varosok.length : 0,
                db: o ? o.db : null,
                nevek: [m, hu, hu && hu + " megye", "Județul " + m, "judet " + m].filter(Boolean)
            };
        }
        const v = typeof CityManager !== "undefined" ? CityManager.varosAdat(ertek) : null;
        const kulcs = CitySearch.norm(ertek).replace(/ /g, "");
        const alias = Object.entries(CitySearch.ALIAS).find(([k]) => CitySearch.norm(k).replace(/ /g, "") === kulcs);
        // másodlagos név: magyar felületen a román, románul / angolul a magyar
        const magyar = typeof I18n === "undefined" || I18n.current === "hu";
        return {
            ro: !magyar && v && !v.anyavaros ? CityManager.magyarNev(ertek) : v && v.nev_ro ? v.nev_ro : null,
            megye: v && v.megye ? v.megye : null,
            db: v && Number.isFinite(Number(v.db)) ? Number(v.db) : null,
            nevek: [ertek, v && v.nev_ro, v && CityManager.magyarNev(ertek), v && v.megye, ...(alias ? alias[1] : [])].filter(Boolean)
        };
    }

    static esc(s) {
        return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
    }

    static t(kulcs, tartalek) {
        try { const v = I18n.t(kulcs); return v && v !== kulcs ? v : tartalek; } catch (e) { return tartalek; }
    }

    // ---------- egy <select> átalakítása ----------

    static enhance(sel) {

        if (!sel || sel.tagName !== "SELECT") return;
        if (sel._citySearch) { sel._citySearch.frissit(); return; }

        const kicsi = sel.classList.contains("form-select-sm");
        const doboz = document.createElement("div");
        doboz.className = "citySearch" + (kicsi ? " citySearch-sm" : "");
        const listaId = (sel.id || "cs" + Math.random().toString(36).slice(2)) + "_lista";
        doboz.innerHTML = `
            <input type="text" class="form-control${kicsi ? " form-control-sm" : ""} citySearchInput" role="combobox"
                   aria-autocomplete="list" aria-expanded="false" aria-controls="${listaId}" autocomplete="off" autocapitalize="off"
                   spellcheck="false" enterkeyhint="done">
            <i class="fa-solid fa-magnifying-glass citySearchIcon" aria-hidden="true"></i>
            <ul class="citySearchList" id="${listaId}" role="listbox" hidden></ul>`;
        sel.insertAdjacentElement("afterend", doboz);

        // a <select> rejtve marad (a régi kód ezt olvassa)
        sel.classList.add("citySearchNative");
        sel.tabIndex = -1;
        sel.setAttribute("aria-hidden", "true");

        const input = doboz.querySelector("input");
        const lista = doboz.querySelector("ul");
        const cimke = sel.getAttribute("aria-label") || (sel.id && document.querySelector(`label[for="${sel.id}"]`) ? document.querySelector(`label[for="${sel.id}"]`).textContent.trim() : "");
        if (cimke) input.setAttribute("aria-label", cimke);
        if (sel.id) {
            const l = document.querySelector(`label[for="${sel.id}"]`);
            if (l) { input.id = sel.id + "_kereso"; l.htmlFor = input.id; }
        }
        input.placeholder = CitySearch.t("citySearchPlaceholder", "Város keresése…");

        let talalatok = [], aktiv = -1, nyitva = false;

        const opciok = () => [...sel.options].map(o => ({ ertek: o.value, nev: o.textContent.trim(), ...CitySearch.adat(o.value || "") }));
        const kijelolt = () => { const o = sel.options[sel.selectedIndex]; return o ? o.textContent.trim() : ""; };

        const frissit = () => { if (!nyitva) input.value = kijelolt(); };

        const kiemel = (nev, q) => {
            if (!q) return CitySearch.esc(nev);
            // a találat kiemelése (ékezettől függetlenül, a megjelenített névben)
            const n = CitySearch.norm(nev);
            const k = n.indexOf(q);
            if (k < 0) return CitySearch.esc(nev);
            // a normalizált index -> az eredeti szövegben (betűnként haladva)
            let ni = 0, kezd = -1, veg = -1;
            for (let i = 0; i < nev.length && veg < 0; i++) {
                const c = CitySearch.norm(nev[i]);
                if (!c) { if (n[ni] === " ") ni++; continue; }
                if (ni === k) kezd = i;
                ni += c.length;
                if (kezd >= 0 && ni >= k + q.length) veg = i + 1;
            }
            if (kezd < 0 || veg < 0) return CitySearch.esc(nev);
            return CitySearch.esc(nev.slice(0, kezd)) + "<mark>" + CitySearch.esc(nev.slice(kezd, veg)) + "</mark>" + CitySearch.esc(nev.slice(veg));
        };

        const rajzol = () => {
            const q = CitySearch.norm(input.value);
            const minden = opciok();
            const ures = minden.filter(o => o.ertek === "");
            const varosok = minden.filter(o => o.ertek !== "");

            if (!q || input.value === kijelolt()) {
                // üresen: előbb a megyék, utána a városok (csoportcímmel)
                const megyek = varosok.filter(o => o.megyeSor), csak = varosok.filter(o => !o.megyeSor);
                talalatok = [...ures, ...megyek, ...csak];
            } else {
                talalatok = varosok
                    .map(o => ({ ...o, p: Math.max(CitySearch.pont(q, o.nev), ...o.nevek.map(n => CitySearch.pont(q, n)) ) }))
                    .filter(o => o.p > 0)
                    .sort((a, b) => b.p - a.p || (b.db || 0) - (a.db || 0) || a.nev.localeCompare(b.nev, "hu"));
            }

            const qKiemel = q && input.value !== kijelolt() ? q : "";
            const darab = CitySearch.t("citySearchCount", "hirdetés");
            const vanMegye = talalatok.some(o => o.megyeSor) && talalatok.some(o => !o.megyeSor && o.ertek !== "");
            let elozoTipus = null;
            lista.innerHTML = talalatok.length
                ? talalatok.map((o, k) => {
                    // csoportcím (Megyék / Városok), ha mindkettő van a listában
                    let cim = "";
                    const tipus = o.ertek === "" ? "ures" : (o.megyeSor ? "megye" : "varos");
                    if (vanMegye && !qKiemel && tipus !== elozoTipus && tipus !== "ures") {
                        cim = `<li class="csCim" role="presentation">${CitySearch.esc(CitySearch.t(tipus === "megye" ? "citySearchCounties" : "citySearchCities", tipus === "megye" ? "Megyék" : "Városok"))}</li>`;
                    }
                    elozoTipus = tipus;
                    const masik = o.megyeSor
                        ? CitySearch.t("citySearchCityCount", "{n} város").replace("{n}", o.varosDb)
                        : [o.ro && CitySearch.norm(o.ro) !== CitySearch.norm(o.nev) ? o.ro : null, o.megye && CitySearch.norm(o.megye) !== CitySearch.norm(o.ro || "") ? o.megye : null].filter(Boolean).join(" · ");
                    return `${cim}<li role="option" id="${listaId}_${k}" data-k="${k}" class="${o.ertek === sel.value ? "kivalasztott" : ""}${o.megyeSor ? " csMegye" : ""}" aria-selected="${o.ertek === sel.value}">
                        <span class="csNev">${o.megyeSor ? '<i class="fa-solid fa-map" aria-hidden="true"></i> ' : ""}${kiemel(o.nev, qKiemel)}</span>
                        ${masik ? `<span class="csMasik">${kiemel(masik, qKiemel)}</span>` : ""}
                        ${o.db ? `<span class="csDb">${o.db} ${CitySearch.esc(darab)}</span>` : ""}
                    </li>`;
                }).join("")
                : `<li class="csNincs" role="presentation">${CitySearch.esc(CitySearch.t("citySearchNone", "Nincs ilyen város"))}</li>`;

            aktiv = talalatok.length ? (qKiemel ? 0 : Math.max(0, talalatok.findIndex(o => o.ertek === sel.value))) : -1;
            jelol();
        };

        const jelol = () => {
            lista.querySelectorAll("li[data-k]").forEach(li => li.classList.toggle("aktiv", Number(li.dataset.k) === aktiv));
            const li = lista.querySelector(`li[data-k="${aktiv}"]`);
            if (li) {
                input.setAttribute("aria-activedescendant", li.id);
                // csak a listán belül görgetünk (az oldal nem ugrik)
                if (li.offsetTop < lista.scrollTop) lista.scrollTop = li.offsetTop;
                else if (li.offsetTop + li.offsetHeight > lista.scrollTop + lista.clientHeight) lista.scrollTop = li.offsetTop + li.offsetHeight - lista.clientHeight;
            }
            else input.removeAttribute("aria-activedescendant");
        };

        const nyit = () => {
            if (nyitva) return;
            nyitva = true;
            lista.hidden = false;
            input.setAttribute("aria-expanded", "true");
            doboz.classList.add("nyitva");
            rajzol();
        };

        const zar = (visszaallit = true) => {
            nyitva = false;
            lista.hidden = true;
            input.setAttribute("aria-expanded", "false");
            doboz.classList.remove("nyitva");
            if (visszaallit) input.value = kijelolt();
        };

        const valaszt = k => {
            const o = talalatok[k];
            if (!o) return;
            const valtozott = sel.value !== o.ertek;
            nativBeallit(o.ertek);
            input.value = kijelolt();
            zar(false);
            if (valtozott) sel.dispatchEvent(new Event("change", { bubbles: true }));
        };

        input.addEventListener("focus", () => { nyit(); setTimeout(() => input.select(), 0); });
        input.addEventListener("click", nyit);
        input.addEventListener("input", () => { nyit(); rajzol(); });
        input.addEventListener("keydown", e => {
            if (e.key === "ArrowDown") { e.preventDefault(); nyit(); aktiv = Math.min(talalatok.length - 1, aktiv + 1); jelol(); }
            else if (e.key === "ArrowUp") { e.preventDefault(); aktiv = Math.max(0, aktiv - 1); jelol(); }
            else if (e.key === "Enter") { if (nyitva && aktiv >= 0) { e.preventDefault(); valaszt(aktiv); } }
            else if (e.key === "Escape") { if (nyitva) { e.preventDefault(); zar(); } }
            else if (e.key === "Tab") { if (nyitva && aktiv >= 0 && input.value !== kijelolt() && input.value.trim()) valaszt(aktiv); else zar(); }
        });
        input.addEventListener("blur", () => setTimeout(() => { if (!doboz.contains(document.activeElement)) zar(); }, 150));
        // egér / ujj: a lenyomásra választ (a fókusz nem vész el előbb)
        lista.addEventListener("mousedown", e => e.preventDefault());
        lista.addEventListener("click", e => { const li = e.target.closest("li[data-k]"); if (li) valaszt(Number(li.dataset.k)); });

        // Ha a régi kód kódból állítja a select.value-t, a mező is kövesse
        const leiro = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
        const nativBeallit = v => leiro.set.call(sel, v);
        Object.defineProperty(sel, "value", {
            configurable: true,
            get() { return leiro.get.call(sel); },
            set(v) { leiro.set.call(sel, v); frissit(); }
        });
        sel.addEventListener("change", frissit);
        new MutationObserver(() => { frissit(); if (nyitva) rajzol(); }).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ["selected", "disabled"] });

        // Letiltott select -> letiltott mező
        const tiltas = () => { input.disabled = sel.disabled; };
        new MutationObserver(tiltas).observe(sel, { attributes: true, attributeFilter: ["disabled"] });
        tiltas();

        sel._citySearch = { frissit, input };
        frissit();
    }

    // Az oldalon lévő (és később megjelenő) városválasztók átalakítása
    static figyel() {
        const keres = gyoker => {
            CitySearch.IDS.forEach(id => {
                const s = (gyoker.id === id ? gyoker : null) || (gyoker.querySelector ? gyoker.querySelector("#" + id) : null);
                if (s && s.tagName === "SELECT" && !s._citySearch) CitySearch.enhance(s);
            });
            if (gyoker.querySelectorAll) gyoker.querySelectorAll("select[data-city-search]").forEach(s => { if (!s._citySearch) CitySearch.enhance(s); });
        };
        keres(document);
        new MutationObserver(lista => {
            for (const m of lista) m.addedNodes.forEach(n => { if (n.nodeType === 1) keres(n); });
        }).observe(document.body, { childList: true, subtree: true });
    }

}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => CitySearch.figyel());
else CitySearch.figyel();
