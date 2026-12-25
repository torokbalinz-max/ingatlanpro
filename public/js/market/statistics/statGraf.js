// ============================================================
//  Piaci elemzés – közös grafikai elemek
//
//  A bontások sávjai az átlagtól való ELTÉRÉST mutatják (balra olcsóbb,
//  jobbra drágább): nulláról indítva minden sáv szinte egyforma lenne.
//  Minden sorban ott a szám is, így a grafikon egyben a táblázat; HTML-ből
//  van, ezért nyomtatva, sötétben és telefonon is éles.
// ============================================================

class StatGraf {

    // Az öt hirdetésnél kisebb csoport halványabb (kevés adat)
    static KEVES = 5;
    // Ennyi sor fölött a többi egy gombra nyílik (pl. Brassó 40 kerülete)
    static SOROK = 12;

    static kerek(v) {
        return Math.round(v * 10) / 10;
    }

    static tengely(bal, jobb) {
        return `<div class="sgAxis"><span>${I18n.t(bal)}</span><span>${I18n.t(jobb)}</span></div>`;
    }

    // Kártyák két oszlopban: a következő mindig a rövidebb alá kerül, így nem marad
    // üres hely a különböző hosszúságú bontások között.  elemek: [{ html, m: sorok száma }]
    static ketOszlop(elemek) {
        const o = [{ m: 0, html: "" }, { m: 0, html: "" }];
        elemek.filter(e => e.html).forEach(e => {
            const c = o[0].m <= o[1].m ? o[0] : o[1];
            c.html += e.html;
            c.m += Math.min(e.m, StatGraf.SOROK) + 2.4;
        });
        return `<div class="statCols">${o.map(c => `<div>${c.html}</div>`).join("")}</div>`;
    }

    // ---------- Bontás: eltérés az átlagtól ----------
    // rows: [{ label, count, avgArNm, avgAr }]
    static elteres(rows, atlag) {

        const esc = Utils.escape;
        const d = r => atlag && r.avgArNm ? (r.avgArNm / atlag - 1) * 100 : 0;
        // közös lépték a kártyán belül; ±8 % alatt nem nagyítunk (a zaj ne látsszon nagynak)
        const max = Math.max(8, ...rows.map(r => Math.abs(d(r))));

        const sor = (r, n) => {
            const x = d(r);
            const irany = Math.abs(x) < 0.5 ? "egyenlo" : x > 0 ? "draga" : "olcso";
            const keves = r.count < StatGraf.KEVES;
            return `
                <tr class="${keves ? "keves" : ""}" ${n >= StatGraf.SOROK ? "data-tobb hidden" : ""}>
                    <th scope="row">${esc(r.label)}<small${keves ? ` title="${esc(I18n.t("sgFew"))}"` : ""}>${I18n.f("histCount", { n: Utils.num(r.count) })}</small></th>
                    <td class="sgPlot" aria-hidden="true"><span class="sgBar ${irany}" style="--w:${StatGraf.kerek(Math.abs(x) / max * 50)}%;--n:${Math.min(n, 11)}"></span></td>
                    <td class="sgVal"><b>${Utils.eurNm(r.avgArNm)}</b>${r.avgAr ? `<small>${Utils.eur(r.avgAr)}</small>` : ""}</td>
                    <td class="sgDiff">${CurrentStatistics.diffBadge(r.avgArNm, atlag)}</td>
                </tr>`;
        };

        return `
            <table class="sgTable">
                <thead>
                    <tr>
                        <th scope="col"><span class="visually-hidden">${I18n.t("statsColCategory")}</span></th>
                        <th scope="col">${StatGraf.tengely("sgCheaper", "sgDearer")}</th>
                        <th scope="col" class="sgVal"><span class="visually-hidden">€/m²</span></th>
                        <th scope="col" class="sgDiff"><span class="visually-hidden">${I18n.t("statsColVsAvg")}</span></th>
                    </tr>
                </thead>
                <tbody>${rows.map(sor).join("")}</tbody>
            </table>
            ${rows.length > StatGraf.SOROK ? `<button type="button" class="btn btn-sm btn-link sgMore" data-sg-more>${I18n.f("sgMore", { n: rows.length - StatGraf.SOROK })}</button>` : ""}`;

    }

    // ---------- Összevetés: változás két időpont között ----------
    // rows: [{ label, a, b, info, azonos }]   (a: régi, b: új €/m²; azonos: az azonos hirdetések változása, %)
    static valtozas(rows, cimA, cimB) {

        const esc = Utils.escape;
        const v = r => r.a && r.b ? CompareStatistics.change(r.a, r.b) : null;
        const max = Math.max(5, ...rows.map(r => Math.abs(v(r) || 0)));

        const sor = (r, n) => {
            const x = v(r);
            const irany = x === null || Math.abs(x) < 0.5 ? "egyenlo" : x > 0 ? "draga" : "olcso";
            return `
                <tr ${n >= StatGraf.SOROK ? "data-tobb hidden" : ""}>
                    <th scope="row">${esc(r.label)}${r.info ? `<small>${r.info}</small>` : ""}</th>
                    <td class="sgPlot" aria-hidden="true">${x === null ? "" : `<span class="sgBar ${irany}" style="--w:${StatGraf.kerek(Math.abs(x) / max * 50)}%;--n:${Math.min(n, 11)}"></span>`}</td>
                    <td class="sgVal"><b>${r.b ? Utils.eurNm(r.b) : "-"}</b><small>${r.a ? Utils.eurNm(r.a) : "-"}</small></td>
                    <td class="sgDiff">${x === null ? "" : CompareStatistics.changeBadge(x)}${r.azonos === undefined || r.azonos === null ? "" : `<small>${I18n.f("sgSame", { v: Utils.pct(r.azonos).replace(" ", "\u00a0") })}</small>`}</td>
                </tr>`;
        };

        return `
            <table class="sgTable sgPair${rows.some(r => v(r) !== null) ? "" : " csakUj"}">
                <thead>
                    <tr>
                        <th scope="col"><span class="visually-hidden">${I18n.t("statsColCategory")}</span></th>
                        <th scope="col">${StatGraf.tengely("sgFell", "sgRose")}</th>
                        <th scope="col" class="sgVal">${esc(cimB)}<small>${esc(cimA)}</small></th>
                        <th scope="col" class="sgDiff"><span class="visually-hidden">${I18n.t("compareChange")}</span></th>
                    </tr>
                </thead>
                <tbody>${rows.map(sor).join("")}</tbody>
            </table>
            ${rows.length > StatGraf.SOROK ? `<button type="button" class="btn btn-sm btn-link sgMore" data-sg-more>${I18n.f("sgMore", { n: rows.length - StatGraf.SOROK })}</button>` : ""}`;

    }

    // Összevető számok (darab, medián …) egy panelben
    // lista: [{ label, a, b, fmt }]
    static parok(lista) {
        return `
            <div class="statKpis sgPairs mb-3">
                ${lista.map(k => `
                    <div class="statKpi">
                        <small>${k.label}</small>
                        <b>${k.fmt(k.b)}</b>
                        <span class="sgFrom">${I18n.f("sgBefore", { v: k.fmt(k.a) })}</span>
                        ${k.a && k.b ? CompareStatistics.changeBadge(CompareStatistics.change(k.a, k.b)) : ""}
                    </div>`).join("")}
            </div>`;
    }

    // ---------- Eloszlás: hány hirdetés melyik €/m² sávban ----------
    static eloszlas(ertekek) {

        const v = [...ertekek].filter(x => x > 0).sort((a, b) => a - b);
        if (v.length < 8) return "";

        const q = p => v[Math.floor((v.length - 1) * p)];
        const also = q(0.02), felso = q(0.98);
        if (!(felso > also)) return "";

        // kerek lépésköz, kb. 14 oszlop; a két szélső oszlopban a kilógók is benne vannak
        const nyers = (felso - also) / 13;
        const nagysag = Math.pow(10, Math.floor(Math.log10(nyers)));
        const lepes = [1, 2, 2.5, 5, 10].map(x => x * nagysag).find(x => x >= nyers);
        const kezd = Math.floor(also / lepes) * lepes;
        const db = Math.max(3, Math.ceil((felso - kezd) / lepes + 1e-9));
        const oszlop = Array(db).fill(0);
        v.forEach(x => { oszlop[Math.min(db - 1, Math.max(0, Math.floor((x - kezd) / lepes)))]++; });

        const max = Math.max(...oszlop);
        const q1 = q(0.25), q3 = q(0.75), med = Utils.median(v);
        const tizedes = lepes < 1 || lepes % 1 ? 1 : 0;
        const sz = x => Utils.num(x, tizedes);
        const hely = x => StatGraf.kerek(Math.min(100, Math.max(0, (x - kezd) / (lepes * db) * 100)));
        const jelol = Math.max(1, Math.ceil(db / 6));

        return `
            <div class="sgHist" role="img" aria-label="${Utils.escape(I18n.f("sgHistAria", { a: sz(q1), b: sz(q3), m: sz(med) }))}">
                <div class="sgHistPlot">
                    <span class="sgMed ${hely(med) > 70 ? "bal" : ""}" style="--x:${hely(med)}%"><em>${I18n.f("statsMedianSub", { v: Utils.eurNm(med) })}</em></span>
                    <div class="sgCols">
                        ${oszlop.map((n, i) => {
                            const a = kezd + i * lepes, b = a + lepes;
                            const szel = i === 0 && v[0] < a ? `< ${sz(b)}` : i === db - 1 && v[v.length - 1] > b ? `> ${sz(a)}` : `${sz(a)} - ${sz(b)}`;
                            const belul = (a + b) / 2 > q1 && (a + b) / 2 < q3 || (med >= a && med < b);
                            return `<span class="sgCol ${belul ? "belul" : ""}" data-tip="${szel} €/m²: ${n} ${Utils.escape(I18n.t("pcsWord"))}"><i style="--h:${StatGraf.kerek(n / max * 100)}%;--n:${i}"></i></span>`;
                        }).join("")}
                    </div>
                </div>
                <div class="sgTicks" aria-hidden="true">
                    ${oszlop.map((n, i) => i % jelol === 0 ? `<span style="--x:${StatGraf.kerek(i / db * 100)}%">${sz(kezd + i * lepes)}</span>` : "").join("")}
                </div>
            </div>
            <div class="sgKey"><span><i class="sgSwatch belul"></i>${I18n.t("sgHistMid")}</span><span><i class="sgSwatch"></i>${I18n.t("sgHistRest")}</span></div>`;

    }

    // A tipikus ársáv a teljes (2–98 %) árskálán
    static sav(rendezett) {
        const q = p => rendezett[Math.floor((rendezett.length - 1) * p)];
        const a = q(0.02), b = q(0.98);
        if (!(b > a)) return "";
        const h = v => StatGraf.kerek(Math.min(100, Math.max(0, (v - a) / (b - a) * 100)));
        return `<span class="sgRange" aria-hidden="true"><i style="--a:${h(q(0.25))}%;--b:${h(q(0.75))}%"></i><em style="--x:${h(q(0.5))}%"></em></span>`;
    }

    // Betöltés közben: a végleges elrendezés halvány váza
    static vaz(magas = 260) {
        return `<div class="sgSkel" style="--m:${magas}px" role="status"><span class="visually-hidden">${I18n.t("loading")}</span></div>`;
    }

    static kot(root) {
        (root || document).querySelectorAll("[data-sg-more]").forEach(b => {
            b.onclick = () => {
                b.previousElementSibling.querySelectorAll("[data-tobb]").forEach(tr => { tr.hidden = false; });
                b.remove();
            };
        });
    }

}
