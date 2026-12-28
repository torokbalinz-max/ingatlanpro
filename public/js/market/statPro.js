// ============================================================
//  Részletes statisztika és PDF-export
//
//  Amíg az admin nem kapcsolja be, hogy a részletes statisztika csak
//  csomaggal jár (Admin → Pénzügy → Beállítások → Fizetős funkciók),
//  mindenki mindent lát. Bekapcsolva:
//    - alap (mindenkinek): a jelenlegi piac fő számai
//    - részletes (csomaggal): bontások, legjobb ár/m², előzmények,
//      ártrend és összevetés, PDF-export; a hirdetések részletes
//      látogatottsága
//  A szerver is ellenőriz (/api/statistics/jog, 402 pro_required).
//
//  PDF: a kiválasztott rész (fejléccel, a szűréssel, dátummal) valódi
//  PDF-fájlként. A böngészőben készül: egy rejtett, fix szélességű keretben
//  kirakjuk a lapot, részenként lefényképezzük (html2canvas-pro) és A4-es
//  oldalakra tesszük (jsPDF). Így telefonon, tableten is ugyanaz a fájl jön ki;
//  a window.print() ott nem megbízható. Gépen azonnal letöltődik, érintős
//  eszközön egy sáv jelenik meg (megosztás / megnyitás). Ha a két könyvtár
//  nem töltődik be, marad a nyomtatási ablak.
// ============================================================

class StatPro {

    static jog = { fizetos: false, pro: true };
    static betoltve = 0;

    // A jogosultság (30 mp-ig gyorsítótárazva; belépéskor / kilépéskor újra)
    static betolt(friss = false) {
        if (!friss && Date.now() - StatPro.betoltve < 30000) return Promise.resolve(StatPro.jog);
        return fetch("/api/statistics/jog")
            .then(r => r.ok ? r.json() : StatPro.jog)
            .then(j => { StatPro.jog = { fizetos: !!j.fizetos, pro: j.pro !== false }; StatPro.betoltve = Date.now(); return StatPro.jog; })
            .catch(() => StatPro.jog);
    }

    static pro() {
        return StatPro.jog.pro !== false;
    }

    // A zárolt rész helyén: mi van benne, és hogyan érhető el
    static zar(cimKulcs, szovegKulcs) {
        const belepve = typeof AuthManager !== "undefined" && AuthManager.loggedIn();
        return `
            <div class="statLock">
                <span class="statLockIcon" aria-hidden="true"><i class="fa-solid fa-lock"></i></span>
                <div class="flex-fill">
                    <b>${I18n.t(cimKulcs || "spLockTitle")}</b>
                    <p class="small mb-2">${I18n.t(szovegKulcs || "spLockText")}</p>
                    <ul class="small mb-0 statLockList">
                        <li>${I18n.t("spLockItem1")}</li>
                        <li>${I18n.t("spLockItem2")}</li>
                        <li>${I18n.t("spLockItem3")}</li>
                        <li>${I18n.t("spLockItem4")}</li>
                    </ul>
                </div>
                <div class="d-flex flex-column gap-2">
                    <a class="btn btn-primary btn-sm" href="#csomagok">${I18n.t("spLockBtn")} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>
                    ${belepve ? "" : `<button type="button" class="btn btn-outline-secondary btn-sm" data-sp-login>${I18n.t("spLockLogin")}</button>`}
                </div>
            </div>`;
    }

    static zarKot(root) {
        (root || document).querySelectorAll("[data-sp-login]").forEach(b => {
            b.onclick = () => AuthManager.open("login");
        });
    }

    // PDF gomb (zárolt állapotban lakat, a Csomagokra visz)
    static gomb(id, kulcs = "spPdf") {
        if (!StatPro.pro()) {
            return `<a class="btn btn-sm btn-outline-secondary" href="#csomagok" title="${Utils.escape(I18n.t("spPdfLocked"))}"><i class="fa-solid fa-lock" aria-hidden="true"></i> ${I18n.t(kulcs)}</a>`;
        }
        return `<button type="button" class="btn btn-sm btn-outline-primary" id="${id}" title="${Utils.escape(I18n.t("spPdfHint"))}"><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> ${I18n.t(kulcs)}</button>`;
    }

    // ---------- PDF ----------

    static LAP = { w: 595.28, h: 841.89, margo: 34, lab: 20 };   // A4, pontban
    static SZELES = 760;                                           // a lap szélessége a keretben (px)
    static pdfKeszul = false;
    static pdfLibek = null;

    static konyvtarak() {
        if (window.html2canvas && window.jspdf) return Promise.resolve();
        if (StatPro.pdfLibek) return StatPro.pdfLibek;
        const tolt = src => new Promise((ok, hiba) => {
            const s = document.createElement("script");
            s.src = src;
            s.onload = ok;
            s.onerror = () => { s.remove(); hiba(new Error(src)); };
            document.head.appendChild(s);
        });
        StatPro.pdfLibek = Promise.all([tolt("js/vendor/html2canvas-pro.min.js"), tolt("js/vendor/jspdf.umd.min.js")])
            .catch(e => { StatPro.pdfLibek = null; throw e; });
        return StatPro.pdfLibek;
    }

    // Egy grafikon képe a lap szélességére rajzolva (telefonon is olvasható arányban)
    // és világos felületre való színekkel (sötét módban is) – utána visszaáll
    static grafikonKep(canvas) {
        const g = typeof Chart !== "undefined" && Chart.getChart ? Chart.getChart(canvas) : null;
        if (!g || !canvas.clientHeight) return canvas.toDataURL("image/png");
        const o = g.config.options;
        const sotet = ChartStatistics.sotet();
        const vissza = [];
        const allit = (obj, k, v) => {
            const volt = Object.prototype.hasOwnProperty.call(obj, k), regi = obj[k];
            vissza.push(() => { if (volt) obj[k] = regi; else delete obj[k]; });
            obj[k] = v;
        };
        try {
            allit(o, "devicePixelRatio", 2);
            if (sotet) {
                Object.values(o.scales || {}).forEach(t => {
                    allit(t, "grid", Object.assign({}, t.grid, { color: "#e0e7e1" }));
                    allit(t, "ticks", Object.assign({}, t.ticks, { color: "#55635c" }));
                    if (t.title) allit(t, "title", Object.assign({}, t.title, { color: "#55635c" }));
                });
                const jel = o.plugins && o.plugins.legend;
                if (jel && jel.labels) allit(jel, "labels", Object.assign({}, jel.labels, { color: "#55635c" }));
                g.data.datasets.forEach(d => { if ((d.type || g.config.type) !== "bar") allit(d, "pointBorderColor", "#ffffff"); });
            }
            g.resize(canvas.closest(".statKepek") ? 310 : 690, canvas.clientHeight);
            g.update("none");
            return canvas.toDataURL("image/png");
        } finally {
            vissza.reverse().forEach(f => f());
            g.resize();
            g.update("none");
        }
    }

    // A lap tartalma: fejléc + a kiválasztott rész másolata + lábjegyzet
    static lap(opts) {

        const forras = opts.el;
        const esc = Utils.escape;
        const masolat = forras.cloneNode(true);

        // A grafikonok (canvas) képként – a klónban üres lenne
        const eredeti = forras.querySelectorAll("canvas");
        masolat.querySelectorAll("canvas").forEach((c, n) => {
            const o = eredeti[n];
            if (!o) return;
            try {
                const img = document.createElement("img");
                img.src = StatPro.grafikonKep(o);
                img.alt = o.getAttribute("aria-label") || "";
                img.className = "spChartImg";
                c.replaceWith(img);
            } catch (e) { c.remove(); }
        });

        // Az Előzmények mentéslistája gombokból áll: a lapon sima sorok
        masolat.querySelectorAll("button.histItem").forEach(b => {
            const sor = document.createElement("div");
            sor.className = "histItem";
            sor.innerHTML = b.innerHTML;
            b.replaceWith(sor);
        });

        // Ami a lapon felesleges: gombok, űrlapok, reklám, lakatos dobozok
        masolat.querySelectorAll("button, .btn, select, input, textarea, .adMount, .statLock, details:not([open]), [data-noprint]").forEach(x => x.remove());

        const box = document.createElement("div");
        box.id = "spPrint";
        const ido = new Date().toLocaleString(I18n.current === "hu" ? "hu-HU" : I18n.current === "en" ? "en-GB" : "ro-RO");
        box.innerHTML = `
            <header class="spPrintHead">
                <div>
                    <div class="spPrintBrand">IngatlanPro</div>
                    <h1>${esc(opts.cim || I18n.t("statsTitle"))}</h1>
                    ${opts.alcim ? `<p>${esc(opts.alcim)}</p>` : ""}
                </div>
                <div class="spPrintMeta">${esc(ido)}<br>${esc(location.host)}</div>
            </header>
            <div class="spPrintBody"></div>
            <footer class="spPrintFoot">${esc(opts.megjegyzes || I18n.t("spPdfFooter"))}</footer>`;
        box.querySelector(".spPrintBody").appendChild(masolat);
        return box;

    }

    // opts: { cim, alcim, el: a lapra kerülő elem, megjegyzes, gomb: a megnyomott gomb }
    static async pdf(opts) {

        if (!opts.el || StatPro.pdfKeszul) return;
        StatPro.pdfKeszul = true;

        const gomb = opts.gomb;
        const felirat = gomb ? gomb.innerHTML : "";
        if (gomb) {
            gomb.disabled = true;
            gomb.innerHTML = `<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> ${I18n.t("spPdfBusy")}`;
        }

        const box = StatPro.lap(opts);

        try {
            await StatPro.konyvtarak();
            const blob = await StatPro.keszit(box, opts.cim);
            StatPro.atad(blob, StatPro.fajlnev(opts.cim));
        } catch (e) {
            console.error("PDF:", e);
            StatPro.nyomtat(box);
        } finally {
            StatPro.pdfKeszul = false;
            if (gomb) { gomb.disabled = false; gomb.innerHTML = felirat; }
        }

    }

    static fajlnev(cim) {
        const d = new Date();
        const nap = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const nev = String(cim || I18n.t("statsTitle")).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
        return `ingatlanpro-${nev}-${nap}.pdf`;
    }

    // Rejtett keret az oldal stílusaival, mindig világos témával és azonos szélességgel
    static async keret(box) {

        const f = document.createElement("iframe");
        f.setAttribute("aria-hidden", "true");
        f.tabIndex = -1;
        f.style.cssText = "position:fixed;left:-3000px;top:0;width:1000px;height:1400px;border:0;pointer-events:none";
        document.body.appendChild(f);

        const doc = f.contentDocument;
        doc.open();
        doc.write("<!doctype html><html><head></head><body></body></html>");
        doc.close();
        doc.documentElement.lang = I18n.current;
        doc.documentElement.setAttribute("data-bs-theme", "light");
        const alap = doc.createElement("base");
        alap.href = document.baseURI;
        doc.head.appendChild(alap);

        const stilusok = [...document.querySelectorAll('link[rel="stylesheet"], style')].map(s => {
            const m = doc.importNode(s, true);
            const kesz = m.tagName === "LINK" ? new Promise(ok => { m.onload = m.onerror = ok; setTimeout(ok, 8000); }) : null;
            doc.head.appendChild(m);
            return kesz;
        });

        doc.body.style.cssText = "margin:0;background:#fff;min-height:0";
        const lap = doc.importNode(box, true);
        lap.classList.add("spPdfLap");
        lap.style.width = StatPro.SZELES + "px";
        doc.body.appendChild(lap);

        await Promise.all(stilusok);
        await Promise.all([...doc.images].map(i => i.complete ? null : new Promise(ok => { i.onload = i.onerror = ok; setTimeout(ok, 8000); })));
        if (doc.fonts && doc.fonts.ready) await Promise.race([doc.fonts.ready, new Promise(ok => setTimeout(ok, 4000))]);

        return { f, lap };

    }

    static async keszit(box, cim) {

        const L = StatPro.LAP;
        const { f, lap } = await StatPro.keret(box);

        try {

            const pdf = new window.jspdf.jsPDF({ unit: "pt", format: "a4", compress: true });
            pdf.setProperties({ title: String(cim || ""), creator: "IngatlanPro" });

            const arany = (L.w - 2 * L.margo) / StatPro.SZELES;                 // px → pont
            const oldalPx = (L.h - 2 * L.margo - L.lab) / arany;                 // egy oldal magassága px-ben
            const bal = lap.getBoundingClientRect().left;

            // Részek: ami kifér egy oldalra, egyben marad; a hasábokat, dobozok sorát szétszedjük
            const reszek = [];
            const gyujt = el => {
                const r = el.getBoundingClientRect();
                if (r.height < 1 || r.width < 1) return;
                const bonthato = el.matches(".spPrintBody, .spPrintBody > *, .statCols, .statCols > div, .histLayout")
                    || (r.height > oldalPx && !el.matches(".card, table") && el.children.length > 1);
                if (bonthato && el.children.length) [...el.children].forEach(gyujt);
                else reszek.push(el);
            };
            [...lap.children].forEach(gyujt);

            let y = 0;

            for (const el of reszek) {

                const r = el.getBoundingClientRect();
                const kep = await window.html2canvas(el, {
                    scale: 2, backgroundColor: "#ffffff", logging: false, useCORS: true,
                    windowWidth: 1000, windowHeight: 1400
                });
                const lepes = kep.height / r.height;

                // Egy oldalnál magasabb rész (hosszú táblázat): sorhatárnál vágjuk
                const hatarok = [...el.querySelectorAll("tbody tr, li, .histItem")].map(x => x.getBoundingClientRect().bottom - r.top);
                let tol = 0;

                while (r.height - tol > 0.5) {
                    const maradt = r.height - tol;
                    if (y > 0 && maradt > oldalPx - y && (tol > 0 || maradt <= oldalPx || oldalPx - y < oldalPx * 0.4)) { pdf.addPage(); y = 0; }
                    let ig = r.height;
                    if (maradt > oldalPx - y) {
                        const h = hatarok.filter(b => b > tol + 40 && b <= tol + oldalPx - y);
                        ig = h.length ? Math.max(...h) : tol + oldalPx - y;
                    }
                    const szelet = document.createElement("canvas");
                    szelet.width = kep.width;
                    szelet.height = Math.max(1, Math.round((ig - tol) * lepes));
                    const c = szelet.getContext("2d");
                    c.fillStyle = "#fff";
                    c.fillRect(0, 0, szelet.width, szelet.height);
                    c.drawImage(kep, 0, -Math.round(tol * lepes));
                    pdf.addImage(szelet.toDataURL("image/jpeg", 0.92), "JPEG",
                        L.margo + (r.left - bal) * arany, L.margo + y * arany, r.width * arany, (ig - tol) * arany);
                    szelet.width = szelet.height = 0;        // iPhone: a rajzvászon-memória szűkös
                    y += ig - tol;
                    tol = ig;
                }

                kep.width = kep.height = 0;
                y += 14;

            }

            const db = pdf.getNumberOfPages();
            pdf.setFontSize(8);
            pdf.setTextColor(110);
            for (let n = 1; n <= db; n++) {
                pdf.setPage(n);
                pdf.text(`${n} / ${db}`, L.w - L.margo, L.h - L.margo + 6, { align: "right" });
            }

            return pdf.output("blob");

        } finally {
            f.remove();
        }

    }

    // Kész fájl átadása: gépen letöltés; telefonon, tableten sáv a gombokkal
    // (a megosztáshoz és a megnyitáshoz ott friss koppintás kell)
    static atad(blob, nev) {

        const regi = document.getElementById("spPdfReady");
        if (regi) regi.remove();

        const url = URL.createObjectURL(blob);
        const erinto = navigator.maxTouchPoints > 0 && window.matchMedia("(any-pointer: coarse)").matches;

        if (!erinto) {
            const a = document.createElement("a");
            a.href = url;
            a.download = nev;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 60000);
            return;
        }

        const fajl = new File([blob], nev, { type: "application/pdf" });
        let oszthato = false;
        try { oszthato = !!(navigator.canShare && navigator.canShare({ files: [fajl] })); } catch (e) { /* nem tudja */ }

        const sav = document.createElement("div");
        sav.id = "spPdfReady";
        sav.className = "spPdfReady";
        sav.setAttribute("role", "status");
        sav.innerHTML = `
            <b><i class="fa-solid fa-file-pdf" aria-hidden="true"></i> ${I18n.t("spPdfReady")}</b>
            <button type="button" class="btn-close" aria-label="${Utils.escape(I18n.t("spIntroClose"))}"></button>
            <div class="spPdfReadyBtns">
                ${oszthato ? `<button type="button" class="btn btn-primary" data-sp-share>${I18n.t("spPdfShare")}</button>` : ""}
                <a class="btn ${oszthato ? "btn-outline-primary" : "btn-primary"}" href="${url}" download="${Utils.escape(nev)}">${I18n.t("spPdfDownload")}</a>
            </div>`;
        document.body.appendChild(sav);
        sav.querySelector(".btn-close").onclick = () => { sav.remove(); URL.revokeObjectURL(url); };
        const oszt = sav.querySelector("[data-sp-share]");
        if (oszt) oszt.onclick = () => navigator.share({ files: [fajl], title: nev }).catch(() => { /* mégse */ });

    }

    // Tartalék: a böngésző nyomtatási ablaka
    static nyomtat(box) {

        const regi = document.getElementById("spPrint");
        if (regi) regi.remove();
        document.body.appendChild(box);
        document.body.classList.add("spPrinting");

        const vege = () => {
            document.body.classList.remove("spPrinting");
            box.remove();
            window.removeEventListener("afterprint", vege);
        };
        window.addEventListener("afterprint", vege);

        setTimeout(() => {
            try { window.print(); } catch (e) { vege(); }
        }, 150);

    }

    // A szűrés szövegesen (a PDF alcíméhez)
    static szuresSzoveg() {
        try {
            const tmp = document.createElement("div");
            tmp.innerHTML = FilterManager.describe().join(" · ");
            return tmp.textContent;
        } catch (e) { return ""; }
    }

}
