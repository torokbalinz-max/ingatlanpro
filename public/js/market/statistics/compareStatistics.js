// ============================================================
//  Piaci elemzés – Két mentett piaci állapot összevetése (Előzmények fül)
//  + közös segédek (változás %, jelvény). Az időszakok összevetése a
//  hirdetésekből az Ártrend fülön van (trendStatistics.js).
// ============================================================

class CompareStatistics {

    static change(regi, uj) {
        if (!regi || !uj) return null;
        return (uj / regi - 1) * 100;
    }

    static changeBadge(d) {
        if (d === null || isNaN(d)) return "-";
        const cls = d > 0.5 ? "up" : d < -0.5 ? "down" : "flat";
        const icon = d > 0.5 ? "fa-arrow-trend-up" : d < -0.5 ? "fa-arrow-trend-down" : "fa-minus";
        return `<span class="changeBadge ${cls}"><i class="fa-solid ${icon}" aria-hidden="true"></i> ${Utils.pct(d)}</span>`;
    }

    // Két mentett piaci állapot összevetése a megadott dobozba
    // (az Előzmények fülön: "Összevetés másik mentéssel")
    static renderInto(from, to, target) {

        Promise.all([
            fetch("/api/statistics/" + from).then(r => r.json()),
            fetch("/api/statistics/" + to).then(r => r.json())
        ])
        .then(([regi, uj]) => {

            const a = regi.snapshot;
            const b = uj.snapshot;

            let html = "";

            if ((a.varos || "") !== (b.varos || "")) {
                html += `<div class="alert alert-warning"><i class="fa-solid fa-triangle-exclamation"></i> ${I18n.t("compareDifferentCity")}</div>`;
            }

            html += StatGraf.parok([
                { label: I18n.t("dashLabelCount"), a: a.property_count, b: b.property_count, fmt: v => Utils.num(v) },
                { label: I18n.t("compareAvgPrice"), a: a.avg_price, b: b.avg_price, fmt: Utils.eur },
                { label: I18n.t("compareAvgPriceNm"), a: a.avg_price_nm, b: b.avg_price_nm, fmt: Utils.eurNm }
            ]);

            const kartyak = [];

            [
                ["kerulet", "compareByKerulet"],
                ["allapot", "compareByAllapot"],
                ["szobak", "compareByRooms"],
                ["emelet", "compareByFloor"]
            ].forEach(([cat, title]) => {

                const regiRows = HistoryStatistics.normalizeGroups(regi.groups, cat);
                const ujRows = HistoryStatistics.normalizeGroups(uj.groups, cat);

                const kulcsok = [...new Set([...ujRows, ...regiRows].map(r => r.key))];

                if (!kulcsok.length) return;

                kartyak.push({ m: kulcsok.length, html: `
                    <div class="card categoryCard">
                        <div class="card-body">
                            <h3 class="sgTitle">${I18n.t(title)}</h3>
                            ${StatGraf.valtozas(kulcsok.map(k => {
                                const r = regiRows.find(x => x.key === k);
                                const u = ujRows.find(x => x.key === k);
                                return { label: (u || r).label, a: r ? r.avgArNm : null, b: u ? u.avgArNm : null };
                            }), HistoryStatistics.datum(a), HistoryStatistics.datum(b))}
                        </div>
                    </div>` });

            });

            html += StatGraf.ketOszlop(kartyak);

            // A régebbi legyen elöl
            if (a && b && new Date(a.created_at) > new Date(b.created_at)) {
                return CompareStatistics.renderInto(to, from, target);
            }

            target.innerHTML = html;
            StatGraf.kot(target);

        });

    }

}
