// ============================================================
//  Ébren tartás hosszú háttérmunka alatt (Render ingyenes csomag)
//
//  A Render ingyenes szervere 15 perc bejövő forgalom nélkül leáll – a
//  futó beolvasás ilyenkor félbeszakad (a napi időzítés a kérés után
//  azonnal válaszol, utána nincs forgalom). Amíg háttérmunka fut, 4
//  percenként megszólítjuk a saját nyilvános címünket (/healthz).
//  Ha nincs RENDER_EXTERNAL_URL (helyi gép), nem csinál semmit.
// ============================================================

let fut = 0;
let idozito = null;

function cim() {
    const u = process.env.RENDER_EXTERNAL_URL || process.env.EBREN_URL || "";
    return u ? u.replace(/\/+$/, "") + "/healthz" : null;
}

function indit() {
    fut++;
    if (idozito || !cim()) return;
    idozito = setInterval(() => {
        fetch(cim(), { signal: AbortSignal.timeout(20000) }).catch(() => { });
    }, 4 * 60 * 1000);
    if (idozito.unref) idozito.unref();
}

function leall() {
    fut = Math.max(0, fut - 1);
    if (!fut && idozito) { clearInterval(idozito); idozito = null; }
}

// Egy ígéret idejére ébren tart
function alatt(promise) {
    indit();
    return Promise.resolve(promise).finally(leall);
}

module.exports = { indit, leall, alatt };
