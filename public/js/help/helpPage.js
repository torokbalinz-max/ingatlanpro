// ============================================================
//  Súgó oldal
//    #sugo          kezdőlap: gyors útmutatók és minden téma, csoportosítva
//    #sugo/<téma>   egy téma: balra a témák, jobbra a tartalomjegyzék
//
//  A kereső mindkét nézetben fent van, és minden téma szövegében keres.
//  Tartalom: helpContent-v9.js (sorrend, csoportok, szövegek HU / RO / EN),
//  képek: helpImages.js.
// ============================================================

class HelpPage {

    static tema = null;         // null: a kezdőlap
    static kereses = "";

    // Az oldalak "Hogyan működik?" gombjaihoz: melyik súgótéma tartozik hozzájuk
    static OLDAL_TEMA = {
        properties: "kereses",
        map: "terkep",
        market: "piac",
        valuation: "ertekbecslo",
        favorites: "kedvencek",
        new: "feladas",
        igenyek: "keresek",
        csomagok: "csomagok",
        eladjuk: "eladjuk",
        irodak: "iroda",
        fiok: "fiok"
    };

    static temak() {
        const lista = HELP_CONTENT[I18n.current] || HELP_CONTENT.en;
        return lista.filter(t => !t.admin || AuthManager.isAdmin());
    }

    // Témák csoportonként (üres csoport nélkül)
    static csoportok() {
        const temak = HelpPage.temak();
        return HELP_REND
            .map(g => ({ cim: g.cim, temak: temak.filter(t => t.csoport === g.cim) }))
            .filter(g => g.temak.length);
    }

    static show(param) {
        HelpPage.tema = param || null;
        HelpPage.kereses = "";
        HelpPage.render();
    }

    static rerender() {
        if (PageManager.current === "sugo") HelpPage.render();
    }

    static tiszta(html) {
        return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    }

    // ---------- Szakaszok ----------
    // A szöveg a saját tartalmunk, megbízható HTML

    static kerdesek(qa) {
        return `<div class="hpQa">${qa.map(([k, v]) => `<details><summary>${k}</summary><p>${v}</p></details>`).join("")}</div>`;
    }

    static szakaszHtml(s, idx) {
        if (s.tip) return `<div class="hpTip"><i class="fa-regular fa-lightbulb" aria-hidden="true"></i><p>${s.tip}</p></div>`;
        return `
            <section class="hpSec" id="hp-${idx}">
                ${s.h ? `<h3>${s.h}</h3>` : ""}
                ${s.p ? `<p>${s.p}</p>` : ""}
                ${s.ul ? `<ul class="hpList">${s.ul.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}
                ${s.steps ? `<ol class="hpSteps">${s.steps.map(x => `<li><div>${x}</div></li>`).join("")}</ol>` : ""}
                ${s.qa ? HelpPage.kerdesek(s.qa) : ""}
            </section>`;
    }

    // Egy képernyőkép: kattintásra nagyban (a képnagyító ablakban)
    static kepHtml(k) {
        const nyelv = ["hu", "ro", "en"].includes(I18n.current) ? I18n.current : "en";
        const src = `img/sugo/${nyelv}/${k.kep}.webp`;
        const felirat = (k.f && (k.f[nyelv] || k.f.en)) || "";
        const meret = k.mobil ? [780, 1520] : [1600, 1000];
        return `
            <figure class="hpFig${k.mobil ? " mobil" : ""}">
                <button type="button" data-help-zoom="${Utils.escape(src)}" aria-label="${Utils.escape(I18n.t("helpZoom"))}">
                    <img src="${Utils.escape(src)}" alt="${Utils.escape(HelpPage.tiszta(felirat))}" width="${meret[0]}" height="${meret[1]}" loading="lazy" decoding="async">
                </button>
                ${felirat ? `<figcaption>${felirat}</figcaption>` : ""}
            </figure>`;
    }

    // ---------- Kezdőlap ----------

    static kezdolapHtml() {
        const t = I18n.t;
        return `
            <section class="hpHome">
                <h3 class="hpHomeTitle">${t("helpQuickTitle")}</h3>
                <div class="hpQuick">
                    ${HELP_GYORS.map(g => `
                        <a href="#sugo/${g.tema}">
                            <i class="${g.icon}" aria-hidden="true"></i>
                            <span>${t(g.cim)}</span>
                        </a>`).join("")}
                </div>

                <h3 class="hpHomeTitle">${t("helpAllTopics")}</h3>
                <div class="hpGroups">
                    ${HelpPage.csoportok().map(g => `
                        <section>
                            <h4>${t(g.cim)}</h4>
                            <ul>
                                ${g.temak.map(x => `<li><a href="#sugo/${x.id}"><b>${x.title}</b><span>${x.lead}</span></a></li>`).join("")}
                            </ul>
                        </section>`).join("")}
                </div>
                ${HelpPage.segitsegHtml()}
            </section>`;
    }

    // Ha a súgó nem segített: elérhetőség
    static segitsegHtml() {
        return `<p class="hpContact">${I18n.t("helpContact")} <a href="#jogi/impresszum">${I18n.t("helpContactLink")}</a></p>`;
    }

    // ---------- Egy téma ----------

    static temaHtml(t) {

        const tt = I18n.t;
        const esc = Utils.escape;

        const kepek = (typeof HELP_KEPEK !== "undefined" && HELP_KEPEK[t.id]) || [];
        const kepHtml = utan => kepek.filter(k => Math.min(k.utan, t.sections.length - 1) === utan).map(HelpPage.kepHtml).join("");

        // A "Gyakori kérdések" alján a kezdőlapról ideköltözött fogalmak
        const szakaszok = t.id !== "jo-tudni" ? t.sections : [...t.sections, {
            h: tt("homeGoodTitle"),
            qa: [1, 2, 3, 4, 5, 6].map(n => [esc(tt(`homeGood${n}Title`)), esc(tt(`homeGood${n}Text`))])
        }];

        const oldal = Object.entries(HelpPage.OLDAL_TEMA).find(([, v]) => v === t.id);
        const cimek = szakaszok.map((s, n) => ({ n, h: s.h })).filter(x => x.h);

        const temak = HelpPage.temak();
        const i = temak.findIndex(x => x.id === t.id);
        const lapozo = (x, irany) => x ? `<a class="${irany}" href="#sugo/${x.id}"><small>${tt(irany === "elozo" ? "helpPrev" : "helpNext")}</small><b>${x.title}</b></a>` : "<span></span>";

        return `
            <div class="hpLayout">
                <nav class="hpNav" aria-label="${esc(tt("helpAllTopics"))}">
                    ${HelpPage.csoportok().map(g => `
                        <h3>${tt(g.cim)}</h3>
                        <ul>${g.temak.map(x => `<li><a href="#sugo/${x.id}"${x.id === t.id ? ` class="active" aria-current="page"` : ""}>${x.title}</a></li>`).join("")}</ul>`).join("")}
                </nav>

                <article class="hpBody">
                    <a class="hpBack" href="#sugo"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${tt("helpAllTopics")}</a>
                    <header class="hpHead">
                        <div>
                            <h2>${t.title}</h2>
                            ${t.lead ? `<p>${t.lead}</p>` : ""}
                        </div>
                        ${oldal ? `<a class="btn btn-outline-primary btn-sm" href="#${oldal[0]}">${tt("helpGoToPage")}</a>` : ""}
                    </header>
                    ${cimek.length > 2 ? `<div class="hpJump">${cimek.map(x => `<button type="button" data-hp-ugras="${x.n}">${x.h}</button>`).join("")}</div>` : ""}
                    ${kepHtml(-1)}
                    ${szakaszok.map((s, n) => HelpPage.szakaszHtml(s, n) + kepHtml(n)).join("")}
                    <nav class="hpPager" aria-label="${esc(tt("helpTitle"))}">${lapozo(temak[i - 1], "elozo")}${lapozo(temak[i + 1], "kov")}</nav>
                    ${HelpPage.segitsegHtml()}
                </article>
            </div>`;

    }

    // Kép nagyítása: a meglévő képnagyító ablak (photoModal)
    static zoom(src) {
        const body = document.getElementById("photoModalBody");
        const el = document.getElementById("photoModal");
        if (!body || !el || typeof bootstrap === "undefined") { window.open(src, "_blank", "noopener"); return; }
        body.innerHTML = `<img src="${Utils.escape(src)}" alt="" style="width:100%;height:auto;display:block;border-radius:6px">`;
        bootstrap.Modal.getOrCreateInstance(el).show();
    }

    // ---------- Keresés (HTML nélkül, ékezetfüggetlenül) ----------

    static norm(s) {
        return HelpPage.tiszta(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }

    static talalatok(q) {

        const norm = HelpPage.norm;
        const szavak = norm(q).split(/\s+/).filter(w => w.length >= 2);
        if (!szavak.length) return [];

        const eredmeny = [];

        HelpPage.temak().forEach(t => {
            // a téma címére illő keresés az első
            if (szavak.every(w => norm(t.title + " " + t.lead).includes(w))) eredmeny.push({ t, d: t.lead, pont: 2 });
            t.sections.forEach(s => {
                const darabok = [s.p, s.tip, ...(s.ul || []), ...(s.steps || []), ...(s.qa || []).map(x => `<b>${x[0]}</b> ${x[1]}`)].filter(Boolean);
                darabok.forEach(d => {
                    const cimben = szavak.every(w => norm(s.h).includes(w));
                    if (szavak.every(w => norm((s.h || "") + " " + d).includes(w))) eredmeny.push({ t, h: s.h, d, pont: cimben ? 1 : 0 });
                });
            });
        });

        return eredmeny.sort((a, b) => b.pont - a.pont).slice(0, 30);

    }

    // A keresett szavak kiemelése a (HTML nélküli) szövegben
    static kiemel(szoveg, q) {
        const sima = HelpPage.tiszta(szoveg);
        const szavak = HelpPage.norm(q).split(/\s+/).filter(w => w.length >= 2);
        // betűnként normalizálva, hogy a helyek ékezetesen is egyezzenek
        const n = [...sima].map(c => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()[0] || " ").join("");
        const jel = new Array(sima.length).fill(false);
        szavak.forEach(w => { for (let i = n.indexOf(w); i >= 0; i = n.indexOf(w, i + w.length)) jel.fill(true, i, i + w.length); });
        let ki = "", nyitva = false;
        [...sima].forEach((c, i) => {
            if (jel[i] !== nyitva) { ki += jel[i] ? "<mark>" : "</mark>"; nyitva = jel[i]; }
            ki += Utils.escape(c);
        });
        return ki + (nyitva ? "</mark>" : "");
    }

    static talalatHtml(q) {
        const tal = HelpPage.talalatok(q);
        return `
            <section class="hpResults">
                <h3 class="hpHomeTitle">${tal.length ? I18n.f("helpResults", { q: Utils.escape(q) }) : I18n.t("helpNoResults")}</h3>
                ${tal.length ? `<ul>${tal.map(r => `
                    <li><a href="#sugo/${r.t.id}"><small>${r.t.title}${r.h ? `, ${r.h}` : ""}</small><span>${HelpPage.kiemel(r.d, q)}</span></a></li>`).join("")}</ul>` : HelpPage.segitsegHtml()}
            </section>`;
    }

    // ---------- Megjelenítés ----------

    static render() {

        const box = document.getElementById("sugoContent");
        if (!box) return;

        const temak = HelpPage.temak();
        const aktiv = temak.find(t => t.id === HelpPage.tema) || null;
        const esc = Utils.escape;

        box.innerHTML = `
            <div class="pageHeader hpHeader${aktiv ? " kicsi" : ""}">
                <div>
                    ${aktiv ? `<p class="h2">${I18n.t("helpTitle")}</p>` : `<h2>${I18n.t("helpHello")}</h2><p class="text-body-secondary mb-0">${I18n.t("helpSubtitle")}</p>`}
                </div>
                <div class="hpSearch" role="search">
                    <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
                    <input type="search" id="helpSearch" autocomplete="off" placeholder="${esc(I18n.t("helpSearchPh"))}" aria-label="${esc(I18n.t("helpSearchPh"))}" value="${esc(HelpPage.kereses)}">
                </div>
            </div>
            <div id="helpMain" aria-live="polite"></div>`;

        const cel = document.getElementById("helpMain");

        const rajzol = () => {
            const q = HelpPage.kereses.trim();
            cel.innerHTML = q.length >= 2 ? HelpPage.talalatHtml(q) : aktiv ? HelpPage.temaHtml(aktiv) : HelpPage.kezdolapHtml();
            cel.querySelectorAll("[data-help-zoom]").forEach(b => { b.onclick = () => HelpPage.zoom(b.dataset.helpZoom); });
            cel.querySelectorAll("[data-hp-ugras]").forEach(b => {
                b.onclick = () => {
                    const s = document.getElementById("hp-" + b.dataset.hpUgras);
                    if (s) s.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
                };
            });
            // Ha a találat ugyanarra a témára visz, amelyik nyitva van, a cím nem változik: itt zárjuk a keresést
            cel.querySelectorAll(`.hpResults a`).forEach(a => a.addEventListener("click", () => {
                if (aktiv && a.getAttribute("href") === "#sugo/" + aktiv.id) HelpPage.show(aktiv.id);
            }));
        };

        rajzol();

        const kereso = document.getElementById("helpSearch");
        kereso.addEventListener("input", () => { HelpPage.kereses = kereso.value; rajzol(); });

    }

}
