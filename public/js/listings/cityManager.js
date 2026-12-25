class CityManager {

    static varosok = [];

    // Az alapvárosok ékezetes megjelenítése (az adatbázisban ékezet nélkül vannak)
    static DISPLAY = {
        "Sepsiszentgyorgy": "Sepsiszentgyörgy",
        "Kezdivasarhely": "Kézdivásárhely",
        "Csikszereda": "Csíkszereda",
        "Brasso": "Brassó",
        "Marosvasarhely": "Marosvásárhely"
    };

    // Egy város neve a felület nyelvén: magyarul a magyar neve, románul és angolul a román
    // (hivatalos) – mint a városrészeknél (keruletLabel) és a megyéknél (megyeNev)
    static displayName(nev) {
        if (typeof I18n !== "undefined" && I18n.current !== "hu") {
            // "<város> és környéke": lefordítva
            const anya = CityManager.parentOf(nev);
            if (anya) return I18n.f("kornyekCityName", { varos: CityManager.displayName(anya) });
            const v = CityManager.varosAdat(nev);
            if (v && v.nev_ro) return v.nev_ro;
        }
        return CityManager.DISPLAY[nev] || nev || "";
    }

    // A magyar neve (a városkeresőben másodlagos névként, ha a felület nem magyar)
    static magyarNev(nev) {
        return CityManager.DISPLAY[nev] || nev || "";
    }

    // ---------- Város és környéke ----------
    //  A "<város> és környéke" városban vannak a város falvaiban lévő hirdetések
    //  (a városok listájában: anyavaros = melyik város környéke)

    static varosAdat(nev) {
        return CityManager.varosok.find(v => v.nev === nev) || null;
    }

    // Ez egy környék-város? -> az anyaváros neve, különben null
    static parentOf(nev) {
        const v = CityManager.varosAdat(nev);
        return v && v.anyavaros ? v.anyavaros : null;
    }

    static isKornyek(nev) {
        return !!CityManager.parentOf(nev);
    }

    // A város környék-városa (ha van)
    static kornyekOf(nev) {
        return CityManager.varosok.find(v => v.anyavaros && v.anyavaros === nev) || null;
    }

    // ---------- A városon belüli részek neve ----------
    //  Városonként az admin választja ki (Admin → Városok → Szerkesztés):
    //  kerület / negyed / városrész. Ugyanazt jelenti, csak más a neve
    //  (románul: cartier / cartier / zonă). Üres = az alap szövegek.

    static RESZ_ALAP = {
        label: "kerulet", form: "newKerulet", plural: "keruletekLabel", choose: "bulkKeruletChoose",
        col: "colKerulet", factor: "valF_kerulet", medOld: "valDistrictMedianOld", medNew: "valDistrictMedianNew", m4: "valM4Districts"
    };

    static reszTipus(varos) {
        const v = CityManager.varosAdat(varos);
        return v && v.resz_nev ? v.resz_nev : null;
    }

    // CityManager.reszT("label", "Sepsiszentgyorgy") -> "Negyed" / "Cartier" / "Neighbourhood"
    static reszT(kind, varos) {
        const tipus = CityManager.reszTipus(varos);
        if (tipus) {
            const k = ["form", "col", "factor"].includes(kind) ? "label" : kind;
            const key = `resz_${tipus}_${k}`;
            const s = I18n.t(key);
            if (s !== key) return s;
        }
        return I18n.t(CityManager.RESZ_ALAP[kind] || kind);
    }

    // A [data-resz] feliratok (kereső, hirdetésfeladás, értékbecslő, tömeges szerkesztés)
    //  data-resz-varos: melyik városválasztóhoz tartozik ("current" = a kiválasztott város)
    static applyReszLabels() {
        document.querySelectorAll("[data-resz]").forEach(el => {
            const forras = el.dataset.reszVaros;
            const sel = forras && forras !== "current" ? document.getElementById(forras) : null;
            const v = sel ? sel.value : DataManager.currentCity;
            // megye kiválasztva: a fő városa szerint
            const varos = String(v || "").startsWith("megye:") ? DataManager.currentCity : v;
            el.innerText = CityManager.reszT(el.dataset.resz, varos) + (el.dataset.reszSuffix || "");
        });
    }

    static reszFigyel = false;

    static watchReszLabels() {
        if (CityManager.reszFigyel) return;
        CityManager.reszFigyel = true;
        document.addEventListener("change", e => {
            const id = e.target && e.target.id;
            if (!["citySelect", "ujVaros", "valVaros"].includes(id)) return;
            // A város-váltás többi kezelője előbb lefut (DataManager.currentCity)
            setTimeout(() => {
                CityManager.applyReszLabels();
                if (id === "citySelect" && typeof TableManager !== "undefined") TableManager.refreshColumns();
            }, 0);
        });
    }

    // ---------- Kerületek: magyar és román név ----------
    //  Az adatbázisban a "nev" a magyar név, a "nev_ro" a román.
    //  Magyarul a magyar név látszik, angolul és románul a román.

    static keruletek = [];

    static loadAllKeruletek() {
        return fetch("/api/keruletek")
            .then(r => r.json())
            .then(lista => { CityManager.keruletek = Array.isArray(lista) ? lista : []; })
            .catch(err => console.error("Kerületek betöltése sikertelen:", err));
    }

    static keruletLabelOf(k) {
        if (!k) return "";
        return I18n.current === "hu" ? k.nev : (k.nev_ro || k.nev);
    }

    static keruletLabel(nev, varos) {
        if (!nev) return "";
        const k = CityManager.keruletek.find(x => x.nev === nev && (!varos || x.varos === varos))
            || CityManager.keruletek.find(x => x.nev === nev);
        return k ? CityManager.keruletLabelOf(k) : nev;
    }

    // Település (háznál, teleknél): magyarul magyar, máshol román név
    static telepulesLabel(nev) {
        return Telepulesek.nev(nev, I18n.current);
    }

    // "Sepsiszentgyörgy · Csíki negyed" / "Uzon, Sepsiszentgyörgy mellett"
    static helyLabel(i) {

        const anya = CityManager.parentOf(i.varos);
        const varos = CityManager.displayName(i.varos);
        const f = Types.fieldsOf(i);

        if (f.telepules) {
            // A környék-városban a falu az anyaváros mellett van ("Uzon, Sepsiszentgyörgy mellett")
            if (i.telepules) {
                const d = CityManager.telepulesTav(i.varos, i.telepules);
                return I18n.f("nearCity", { hely: CityManager.telepulesLabel(i.telepules), varos: anya ? CityManager.displayName(anya) : varos }) +
                    (d !== null ? ` (${CityManager.tavLabel(d)})` : "");
            }
            // A városban lévő ház / telek: a kerület, ha megvan
            return [varos, i.kerulet ? CityManager.keruletLabel(i.kerulet, i.varos) : null].filter(Boolean).join(" · ");
        }

        return [varos, CityManager.keruletLabel(i.kerulet, i.varos)].filter(Boolean).join(" · ");

    }

    // ---------- Távolság a várostól (légvonalban, km) ----------
    //  A falu távolsága: a falu hirdetéseinek középső pontja (medián) és a
    //  város közepe között (Admin → Városok: a város közepe). Így egy faluban
    //  minden hirdetés ugyanazt a távolságot kapja.

    static kozpontOf(varos) {
        const v = CityManager.varosAdat(CityManager.parentOf(varos) || varos);
        return v && v.x && v.y ? [Number(v.x), Number(v.y)] : null;
    }

    static km(x1, y1, x2, y2) {
        const r = Math.PI / 180;
        const a = Math.sin((y2 - y1) * r / 2) ** 2 +
            Math.cos(y1 * r) * Math.cos(y2 * r) * Math.sin((x2 - x1) * r / 2) ** 2;
        return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    static tavCache = { forras: null, map: new Map() };

    // varos|telepules -> km (a betöltött hirdetésekből, a lista változásakor újraszámolva)
    static telepulesTavok() {
        const lista = (typeof DataManager !== "undefined" && DataManager.ingatlanok) || [];
        const c = CityManager.tavCache;
        if (c.forras === lista) return c.map;
        const pontok = new Map();
        lista.forEach(i => {
            if (!i.telepules || !i.x || !i.y || i.hely_pontossag === "nincs") return;
            const k = i.varos + "|" + i.telepules;
            if (!pontok.has(k)) pontok.set(k, []);
            pontok.get(k).push([Number(i.x), Number(i.y)]);
        });
        const med = a => { const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; };
        const map = new Map();
        pontok.forEach((p, k) => {
            const kozep = CityManager.kozpontOf(k.split("|")[0]);
            if (!kozep) return;
            map.set(k, CityManager.km(kozep[0], kozep[1], med(p.map(x => x[0])), med(p.map(x => x[1]))));
        });
        c.forras = lista;
        c.map = map;
        return map;
    }

    static telepulesTav(varos, telepules) {
        const d = CityManager.telepulesTavok().get(varos + "|" + telepules);
        return d === undefined ? null : d;
    }

    // Egy hirdetés távolsága a várostól (km), vagy null, ha nem tudjuk
    static tavOf(i) {
        if (!i) return null;
        if (i.telepules) {
            const d = CityManager.telepulesTav(i.varos, i.telepules);
            if (d !== null) return d;
        } else if (!CityManager.isKornyek(i.varos)) {
            return 0; // magában a városban
        }
        const kozep = CityManager.kozpontOf(i.varos);
        if (kozep && i.x && i.y && i.hely_pontossag !== "nincs") return CityManager.km(kozep[0], kozep[1], Number(i.x), Number(i.y));
        return null;
    }

    static tavLabel(d) {
        if (d === null || d === undefined) return "";
        return (d < 10 ? Utils.num(Math.round(d * 10) / 10, 1) : Utils.num(Math.round(d))) + " km";
    }

    // A kerület vagy a település (táblázat oszlopához)
    static helyReszLabel(i) {
        const f = Types.fieldsOf(i);
        if (f.telepules) {
            if (i.telepules) {
                const d = CityManager.telepulesTav(i.varos, i.telepules);
                return CityManager.telepulesLabel(i.telepules) + (d !== null ? " · " + CityManager.tavLabel(d) : "");
            }
            if (i.kerulet) return CityManager.keruletLabel(i.kerulet, i.varos);
            return CityManager.isKornyek(i.varos) ? I18n.t("kornyekNoVillage") : I18n.t("telepulesVarosban");
        }
        return CityManager.keruletLabel(i.kerulet, i.varos);
    }

    static init() {

        return Promise.all([CityManager.loadVarosok(), CityManager.loadAllKeruletek()]).then(() => {

            // Keresőben lévő városválasztó
            CityManager.fillCitySelect(document.getElementById("citySelect"), DataManager.currentCity);
            CityManager.loadSearchKeruletek(DataManager.currentCity);

            // Új ingatlan űrlap
            const ujVaros = document.getElementById("ujVaros");

            if (ujVaros) {

                CityManager.fillCitySelect(ujVaros, DataManager.currentCity);
                CityManager.loadKeruletek(ujVaros.value);

                ujVaros.onchange = () => CityManager.loadKeruletek(ujVaros.value);

            }

            // Értékbecslő
            const valVaros = document.getElementById("valVaros");

            if (valVaros) {

                CityManager.fillCitySelect(valVaros, DataManager.currentCity);
                CityManager.loadKeruletekInto("valKerulet", valVaros.value, "", "allapotMindegy");

                valVaros.onchange = () => CityManager.loadKeruletekInto("valKerulet", valVaros.value, "", "allapotMindegy");

            }

            CityManager.initButtons();

            // A városon belüli részek neve (kerület / negyed / városrész)
            CityManager.watchReszLabels();
            CityManager.applyReszLabels();
            if (typeof TableManager !== "undefined") TableManager.refreshColumns();

            // A városok listája megvan: a "<város> és környéke" városban más mezők látszanak
            if (typeof FilterManager !== "undefined") FilterManager.onTypeChange();
            if (typeof ValuationManager !== "undefined") ValuationManager.applyLocationFields();
            if (typeof NewPropertyManager !== "undefined") NewPropertyManager.applyType();

        });

    }

    static initButtons() {

        // "+ Új város" gomb
        const btnUjVaros = document.getElementById("btnUjVaros");

        if (btnUjVaros) {

            btnUjVaros.onclick = () => {

                const nev = prompt(I18n.t("alertNewCityPrompt"));

                if (!nev || !nev.trim()) return;

                fetch("/api/varosok", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nev: nev.trim() })
                })
                .then(r => r.json())
                .then(() => CityManager.loadVarosok())
                .then(() => {

                    CityManager.fillCitySelect(document.getElementById("citySelect"), DataManager.currentCity);
                    CityManager.fillCitySelect(document.getElementById("valVaros"));
                    CityManager.fillCitySelect(document.getElementById("ujVaros"), nev.trim());
                    CityManager.loadKeruletek(nev.trim());

                })
                .catch(err => {
                    console.error(err);
                    alert(I18n.t("alertNewCityError"));
                });

            };

        }

        // "+ Új kerület" gomb
        const btnUjKerulet = document.getElementById("btnUjKerulet");

        if (btnUjKerulet) {

            btnUjKerulet.onclick = () => {

                const varos = document.getElementById("ujVaros").value;

                if (!varos) {
                    alert(I18n.t("alertChooseCityFirst"));
                    return;
                }

                const nev = prompt(I18n.t("alertNewDistrictPrompt"));

                if (!nev || !nev.trim()) return;

                fetch("/api/keruletek", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ varos: varos, nev: nev.trim() })
                })
                .then(r => r.json())
                .then(() => {

                    CityManager.loadKeruletek(varos, nev.trim());

                    if (varos === DataManager.currentCity) {
                        CityManager.loadSearchKeruletek(varos);
                    }

                })
                .catch(err => {
                    console.error(err);
                    alert(I18n.t("alertNewDistrictError"));
                });

            };

        }

    }

    static loadVarosok() {

        return fetch("/api/varosok")
            .then(r => r.json())
            .then(lista => {
                CityManager.varosok = lista;
            })
            .catch(err => console.error("Városok betöltése sikertelen:", err));

    }

    // ---------- Megyék (2026-12-16) ----------
    //  A városok megyéje (az adatbázis "megye" mezője, románul), ékezettől függetlenül
    //  csoportosítva. Egy megye kiválasztásakor a megye összes városa együtt látszik.

    static MEGYE_HU = {
        covasna: "Kovászna", harghita: "Hargita", mures: "Maros", brasov: "Brassó", cluj: "Kolozs",
        bihor: "Bihar", timis: "Temes", sibiu: "Szeben", alba: "Fehér", arad: "Arad", hunedoara: "Hunyad",
        "satu mare": "Szatmár", maramures: "Máramaros", salaj: "Szilágy", "bistrita nasaud": "Beszterce-Naszód",
        bucuresti: "Bukarest", ilfov: "Ilfov", bacau: "Bákó", neamt: "Neamț", iasi: "Jászvásár", suceava: "Szucsáva",
        prahova: "Prahova", constanta: "Konstanca", "caras severin": "Krassó-Szörény"
    };

    static megyeKulcs(m) {
        return String(m || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^judetul\s+/, "").replace(/[^a-z]+/g, " ").trim();
    }

    // -> [{ megye (a név, ahogy az adatbázisban van), kulcs, varosok: [nev], db }]
    static megyek() {
        const m = new Map();
        (CityManager.varosok || []).forEach(v => {
            if (!v.megye || v.anyavaros) return;
            const k = CityManager.megyeKulcs(v.megye);
            if (!k) return;
            const o = m.get(k) || { megye: v.megye, kulcs: k, varosok: [], db: 0 };
            o.varosok.push(v.nev);
            m.set(k, o);
        });
        // a hirdetések száma a környék-városokkal együtt
        m.forEach(o => {
            o.db = (CityManager.varosok || []).filter(v => o.varosok.includes(v.nev) || (v.anyavaros && o.varosok.includes(v.anyavaros)))
                .reduce((s, v) => s + (Number(v.db) || 0), 0);
        });
        return [...m.values()].sort((a, b) => CityManager.megyeNev(a.megye).localeCompare(CityManager.megyeNev(b.megye), I18n.current));
    }

    static megyeAdat(megye) {
        const k = CityManager.megyeKulcs(megye);
        return CityManager.megyek().find(o => o.kulcs === k) || null;
    }

    // "Kovászna megye" / "Județul Covasna" / "Covasna County"
    static megyeNev(megye) {
        const k = CityManager.megyeKulcs(megye);
        const lang = typeof I18n !== "undefined" ? I18n.current : "hu";
        if (lang === "hu") return (CityManager.MEGYE_HU[k] || megye) + " megye";
        if (lang === "ro") return "Județul " + megye;
        return megye + " County";
    }

    // A megye fő városa (a legtöbb hirdetéssel) – ami egy várost kér (értékbecslő stb.)
    static megyeFoVarosa(megye) {
        const o = CityManager.megyeAdat(megye);
        if (!o) return null;
        return [...o.varosok].sort((a, b) => (Number((CityManager.varosAdat(b) || {}).db) || 0) - (Number((CityManager.varosAdat(a) || {}).db) || 0))[0] || null;
    }

    // Egy hely (város vagy "megye:<név>") megjelenített neve
    static helyNev(ertek) {
        const s = String(ertek || "");
        return s.startsWith("megye:") ? CityManager.megyeNev(s.slice(6)) : CityManager.displayName(s);
    }

    // A select teljes újratöltése a városlistával
    //  (a keresőben, a kezdőlapon és az adminban a megyék is: value = "megye:<név>")
    static fillCitySelect(select, value) {

        if (!select) return;

        const megyekkel = select.id === "citySelect" || select.dataset.megyek === "1";
        const current = value || select.value || (megyekkel && DataManager.megye ? "megye:" + DataManager.megye : DataManager.currentCity);

        const nevek = CityManager.varosok.map(v => v.nev);

        if (current && !nevek.includes(current) && !String(current).startsWith("megye:")) nevek.push(current);

        // A környék-város közvetlenül a városa után
        const alap = n => CityManager.displayName(CityManager.parentOf(n) || n);
        nevek.sort((a, b) => alap(a).localeCompare(alap(b), "hu") || (CityManager.isKornyek(a) - CityManager.isKornyek(b)));

        const megyeOpciok = megyekkel
            ? CityManager.megyek().map(o => `<option value="megye:${Utils.escape(o.megye)}" data-megye="1">${Utils.escape(CityManager.megyeNev(o.megye))}</option>`).join("")
            : "";

        select.innerHTML = megyeOpciok + nevek
            .map(n => `<option value="${Utils.escape(n)}">${Utils.escape(CityManager.displayName(n))}</option>`)
            .join("");

        select.value = current;

    }

    // Általános kerület-betöltő egy selectbe
    static loadKeruletekInto(selectId, varos, selectNev, emptyKey) {

        const select = document.getElementById(selectId);

        if (!select) return Promise.resolve();

        return fetch("/api/keruletek?varos=" + encodeURIComponent(varos))
            .then(r => r.json())
            .then(lista => {

                const cimke = k => {
                    const fo = CityManager.keruletLabelOf(k);
                    const masik = I18n.current === "hu" ? k.nev_ro : k.nev;
                    return masik && masik !== fo ? `${fo} (${masik})` : fo;
                };

                lista.sort((a, b) => CityManager.keruletLabelOf(a).localeCompare(CityManager.keruletLabelOf(b), I18n.current));

                select.innerHTML = `<option value="">${I18n.t(emptyKey)}</option>` +
                    lista.map(k => `<option value="${Utils.escape(k.nev)}">${Utils.escape(cimke(k))}</option>`).join("");

                if (selectNev) select.value = selectNev;

            })
            .catch(err => console.error("Kerületek betöltése sikertelen:", err));

    }

    // A kereső kerületei (több is kiválasztható: FilterManager.renderKeruletek)
    static keruletCache = {};

    static loadSearchKeruletek(varos) {
        return fetch("/api/keruletek?varos=" + encodeURIComponent(varos))
            .then(r => r.json())
            .then(lista => { CityManager.keruletCache[varos] = Array.isArray(lista) ? lista : []; })
            .catch(err => console.error("Kerületek betöltése sikertelen:", err))
            .then(() => {
                if (typeof FilterManager !== "undefined") {
                    FilterManager.renderKeruletek();
                    FilterManager.renderKornyekHint();
                }
            });
    }

    static searchKeruletek(varos) {
        return CityManager.keruletCache[varos] || CityManager.keruletek.filter(k => k.varos === varos);
    }

    static loadKeruletek(varos, selectNev) {
        return CityManager.loadKeruletekInto("ujKerulet", varos, selectNev, "newKeruletNincs");
    }

    // Nyelvváltáskor az "üres" opciók szövege frissüljön
    static refreshLabels() {

        CityManager.applyReszLabels();

        if (typeof FilterManager !== "undefined") {
            FilterManager.renderTelepulesek();
            FilterManager.renderKeruletek();
            FilterManager.renderKornyekHint();
        }

        // A városnevek (a környék-város neve nyelvfüggő)
        ["citySelect", "valVaros", "ujVaros"].forEach(id => {
            const sel = document.getElementById(id);
            if (sel && sel.options.length) CityManager.fillCitySelect(sel, sel.value);
        });

        const uj = document.getElementById("ujKerulet");
        const ujVaros = document.getElementById("ujVaros");
        if (uj && ujVaros) CityManager.loadKeruletek(ujVaros.value, uj.value);

        const val = document.getElementById("valKerulet");
        const valVaros = document.getElementById("valVaros");
        if (val && valVaros) CityManager.loadKeruletekInto("valKerulet", valVaros.value, val.value, "allapotMindegy");

    }

}
