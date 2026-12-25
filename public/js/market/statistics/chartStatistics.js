// ============================================================
//  Grafikon-segéd a piaci elemzéshez (Chart.js)
// ============================================================

class ChartStatistics {

    static charts = [];

    // Kategóriaszínek rögzített sorrendben, világos és sötét felületre külön
    // (színtévesztéssel is elkülönülnek; hat szín után szaggatott vonallal ismétlődnek)
    static SZINEK = {
        light: ["#1f8a6d", "#d9730d", "#3f73d8", "#b04a92", "#8f7d14", "#1597ab"],
        dark: ["#35a884", "#d9791f", "#5b8cf0", "#c765a8", "#a8922a", "#2aa3b8"]
    };

    static sotet() {
        return document.documentElement.getAttribute("data-bs-theme") === "dark";
    }

    static szin(n) {
        const p = ChartStatistics.SZINEK[ChartStatistics.sotet() ? "dark" : "light"];
        return p[n % p.length];
    }

    static valtozo(nev, alap) {
        return getComputedStyle(document.body).getPropertyValue(nev).trim() || alap;
    }

    static attetszo(hex, a) {
        const n = parseInt(hex.slice(1), 16);
        return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    }

    // Függőleges segédvonal a kiválasztott időpontnál
    static SEGEDVONAL = {
        id: "segedvonal",
        afterDatasetsDraw(chart) {
            const a = chart.tooltip && chart.tooltip.getActiveElements();
            if (!a || !a.length || chart.config.type !== "line") return;
            const { ctx, chartArea } = chart;
            ctx.save();
            ctx.strokeStyle = ChartStatistics.valtozo("--ip-muted", "#55635c");
            ctx.globalAlpha = 0.45;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a[0].element.x, chartArea.top);
            ctx.lineTo(a[0].element.x, chartArea.bottom);
            ctx.stroke();
            ctx.restore();
        }
    };

    static destroy() {
        ChartStatistics.charts.forEach(c => c.destroy());
        ChartStatistics.charts = [];
    }

    static applyTheme() {

        const D = Chart.defaults;

        D.color = ChartStatistics.valtozo("--ip-muted", "#55635c");
        D.borderColor = ChartStatistics.valtozo("--ip-border-soft", "#e5ebe6");
        D.font.family = getComputedStyle(document.body).fontFamily;
        D.font.size = 12;
        D.locale = Utils.locale();
        // az alap objektumot bővítjük: ha lecserélnénk, a Chart.js elveszítené a színek animálásának módját
        if (window.IpMotion && window.IpMotion.csendes) D.animation = false;
        else Object.assign(D.animation, { duration: 450, easing: "easeOutQuart" });

        Object.assign(D.plugins.tooltip, {
            backgroundColor: ChartStatistics.sotet() ? "#1d2a24" : "#0b261e",
            titleColor: "#ffffff",
            bodyColor: "#dbe9e2",
            padding: 12,
            cornerRadius: 12,
            boxPadding: 6,
            usePointStyle: true,
            titleFont: { weight: "600", size: 13 }
        });

    }

    static uj(el, beall) {
        const chart = new Chart(el, beall);
        ChartStatistics.charts.push(chart);
        return chart;
    }

    // Az y tengely határai: kis ingadozás ne látsszon nagynak (legalább ±6 % a középérték körül)
    static hatar(ertekek) {
        const v = ertekek.filter(x => x !== null && x !== undefined && !isNaN(x));
        if (!v.length) return {};
        const min = Math.min(...v), max = Math.max(...v), koz = (min + max) / 2;
        return { suggestedMin: Math.min(min, koz * 0.94), suggestedMax: Math.max(max, koz * 1.06) };
    }

    static tengelyek(y = {}) {
        return {
            x: { grid: { display: false }, border: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 18 } },
            y: {
                border: { display: false },
                grid: { drawTicks: false },
                // azonos szélesség, hogy az egymás alatti grafikonok hónapjai egy vonalba essenek
                afterFit: t => { t.width = 58; },
                ...y,
                ticks: { padding: 8, maxTicksLimit: 6, callback: v => Utils.num(v, Math.abs(v) < 20 && v % 1 ? 1 : 0), ...(y.ticks || {}) }
            }
        };
    }

    // Vonalak időszakonként. datasets: [{ label, data, darab, fo }]
    //   fo: az összes hirdetés (egyedül kitöltött terület, bontásnál szaggatott viszonyítási vonal)
    //   opts.sav: { also, felso, label } – a tipikus sáv (középső 50 %) a fő vonal mögött
    //   opts.kattint(idx) – kattintás egy pontra
    // A tooltip a hirdetések számát is mutatja; 5-nél kevesebb hirdetésnél üres a pont.
    static multiLine(canvasId, labels, datasets, format, opts = {}) {

        const el = document.getElementById(canvasId);
        if (!el) return;

        ChartStatistics.applyTheme();

        const tobb = datasets.length > 1;
        const ink = ChartStatistics.valtozo("--ip-ink", "#0d1b15");
        const felulet = ChartStatistics.valtozo("--ip-surface", "#ffffff");
        const sav = !tobb && opts.sav;

        const sorok = datasets.map((d, idx) => {
            const szin = tobb ? (d.fo ? ink : ChartStatistics.szin(idx - 1)) : ChartStatistics.szin(0);
            return {
                label: d.label,
                data: d.data,
                borderColor: szin,
                backgroundColor: tobb || sav ? szin : ctx => {
                    const a = ctx.chart.chartArea;
                    if (!a) return "transparent";
                    const g = ctx.chart.ctx.createLinearGradient(0, a.top, 0, a.bottom);
                    g.addColorStop(0, ChartStatistics.attetszo(szin, 0.28));
                    g.addColorStop(1, ChartStatistics.attetszo(szin, 0));
                    return g;
                },
                fill: tobb || sav ? false : "start",
                borderWidth: tobb ? 2 : 2.5,
                borderDash: tobb && d.fo ? [2, 4] : idx > 6 ? [7, 4] : [],
                cubicInterpolationMode: "monotone",
                spanGaps: true,
                pointRadius: tobb ? 3 : 4,
                pointHoverRadius: 6,
                pointHitRadius: 14,
                pointBorderWidth: 2,
                pointBorderColor: (d.darab || []).map(n => n > 0 && n < 5 ? szin : felulet),
                pointBackgroundColor: (d.darab || []).map(n => n > 0 && n < 5 ? felulet : szin),
                pointStyle: "circle",
                darab: d.darab,
                order: d.fo ? 0 : 1
            };
        });

        if (sav) {
            const s = ChartStatistics.attetszo(ChartStatistics.szin(0), ChartStatistics.sotet() ? 0.2 : 0.13);
            const kozos = { borderWidth: 0, pointRadius: 0, pointHoverRadius: 0, cubicInterpolationMode: "monotone", spanGaps: true, savE: true, order: 2 };
            sorok.push({ ...kozos, label: sav.label, data: sav.felso, backgroundColor: s, borderColor: s, fill: "+1", also: sav.also },
                { ...kozos, label: "", data: sav.also, backgroundColor: s, borderColor: s, fill: false, rejtett: true });
        }

        ChartStatistics.uj(el, {
            type: "line",
            data: { labels, datasets: sorok },
            plugins: [ChartStatistics.SEGEDVONAL],
            options: {
                responsive: true,
                maintainAspectRatio: false,
                ...(tobb || sav ? {} : { animation: false, transitions: { active: { animation: { duration: 0 } } } }),      // a színátmenetes kitöltés nem animálható
                interaction: { mode: "index", intersect: false },
                onClick: opts.kattint ? (e, elemek) => { if (elemek.length) opts.kattint(elemek[0].index); } : undefined,
                onHover: opts.kattint ? (e, elemek) => { el.style.cursor = elemek.length ? "pointer" : ""; } : undefined,
                plugins: {
                    legend: {
                        display: tobb || !!sav,
                        position: "bottom",
                        align: "start",
                        labels: { usePointStyle: true, ...(tobb ? { pointStyle: "line" } : {}), pointStyleWidth: tobb ? 26 : 18, boxHeight: 7, padding: 16, color: ChartStatistics.valtozo("--ip-text", "#17241e"), filter: i => i.text !== "" }
                    },
                    tooltip: {
                        filter: i => !i.dataset.rejtett && i.raw !== null,
                        callbacks: {
                            label: ctx => {
                                const ds = ctx.dataset;
                                const f = v => format ? format(v) : v;
                                if (ds.savE) return ` ${ds.label}: ${f(ds.also[ctx.dataIndex])} - ${f(ctx.raw)}`;
                                const n = ds.darab ? ds.darab[ctx.dataIndex] : null;
                                return ` ${ds.label}: ${f(ctx.raw)}${n !== null && n !== undefined ? ` (${n} ${I18n.t("pcsWord")})` : ""}`;
                            }
                        }
                    }
                },
                scales: ChartStatistics.tengelyek(ChartStatistics.hatar(sorok.flatMap(s => s.data)))
            }
        });

    }

    // Kis oszlopok a fő grafikon alatt (hirdetések száma időszakonként)
    static oszlopok(canvasId, labels, ertekek, label) {

        const el = document.getElementById(canvasId);
        if (!el) return;
        ChartStatistics.applyTheme();

        const t = ChartStatistics.tengelyek({ beginAtZero: true, ticks: { maxTicksLimit: 3, precision: 0 } });
        t.x.ticks = { display: false };

        ChartStatistics.uj(el, {
            type: "bar",
            data: { labels, datasets: [{ label, data: ertekek, backgroundColor: ChartStatistics.attetszo(ChartStatistics.szin(0), 0.4), hoverBackgroundColor: ChartStatistics.szin(0), borderRadius: 4, borderSkipped: "bottom", maxBarThickness: 22 }] },
            options: {
                responsive: true, maintainAspectRatio: false,
                interaction: { mode: "index", intersect: false },
                plugins: { legend: { display: false }, tooltip: { displayColors: false, callbacks: { label: c => `${label}: ${Utils.num(c.raw)}` } } },
                scales: t
            }
        });

    }

    // Ár és alapterület: egy pont egy hirdetés, a vonal a medián €/m²
    static pontok(canvasId, lista, median, kattint) {

        const el = document.getElementById(canvasId);
        if (!el) return;
        ChartStatistics.applyTheme();

        const xy = lista.map(i => ({ x: Number(i.nm), y: Number(i.ar), i }));
        const xs = xy.map(p => p.x), ys = xy.map(p => p.y);
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        // Nagyon eltérő méreteknél (telkek) logaritmikus lépték, hogy a kicsik ne torlódjanak egybe
        const log = maxX / minX > 20 || Math.max(...ys) / Math.min(...ys) > 40;
        const szin = ChartStatistics.szin(0);
        const t = ChartStatistics.tengelyek({ type: log ? "logarithmic" : "linear" });
        t.x = { type: log ? "logarithmic" : "linear", grid: { display: false }, border: { display: false }, title: { display: true, text: "m²" },
            ticks: { maxRotation: 0, maxTicksLimit: 7, callback: v => Utils.num(v) } };
        if (log) t.y.ticks.maxTicksLimit = 5;

        ChartStatistics.uj(el, {
            type: "scatter",
            data: {
                datasets: [
                    { label: I18n.t("dashLabelCount"), data: xy, backgroundColor: ChartStatistics.attetszo(szin, 0.5), borderColor: ChartStatistics.valtozo("--ip-surface", "#fff"), borderWidth: 1, pointRadius: xy.length > 400 ? 3.5 : 5, pointHoverRadius: 8, pointHitRadius: 8, hoverBackgroundColor: szin },
                    { type: "line", label: I18n.t("trMetricMedianNm"), data: [{ x: minX, y: minX * median }, { x: maxX, y: maxX * median }], borderColor: ChartStatistics.szin(1), borderWidth: 2, pointRadius: 0, pointHitRadius: 0, pointHoverRadius: 0, fill: false }
                ]
            },
            options: {
                responsive: true, maintainAspectRatio: false,
                interaction: { mode: "nearest", intersect: true },
                onClick: (e, a) => { const p = a.find(x => x.datasetIndex === 0); if (p) kattint(xy[p.index].i); },
                onHover: (e, a) => { el.style.cursor = a.some(x => x.datasetIndex === 0) ? "pointer" : ""; },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        displayColors: false,
                        filter: c => c.datasetIndex === 0,
                        callbacks: {
                            title: c => c.length ? String(c[0].raw.i.cim || Types.label(c[0].raw.i.tipus)).slice(0, 44) : "",
                            label: c => [`${Utils.price(c.raw.i)}, ${Utils.nm(c.raw.i.nm)}`, Utils.eurNm(Utils.arNm(c.raw.i))]
                        }
                    }
                },
                scales: t
            }
        });

    }

}
