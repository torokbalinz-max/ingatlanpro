// ============================================================
//  Belépőkód: az egész oldal csak a kód ismeretében nyílik meg
//
//  Bekapcsolás: a Renderen (Environment) a BELEPO_KOD változó.
//  Ha nincs beállítva, a kapu ki van kapcsolva (minden úgy megy, mint eddig).
//  A kód nincs a kódban (a repó nyilvános). Kódcsere = mindenkit kilépteti.
//
//  Kivétel (kód nélkül is elérhető): /healthz (ébren tartás), a napi
//  időzítés (/api/cron/* – saját titokkal védett) és a Stripe webhook –
//  ezek a kapu előtt / itt kivételként szerepelnek.
// ============================================================

const crypto = require("crypto");

const SUTI = "ip_kapu";
const UT = "/belepokod";
const KIVETEL = [/^\/healthz$/, /^\/api\/cron\//, /^\/api\/fizetes\/stripe\/webhook$/];

// Próbálkozások korlátja: IP-nként 10 rossz kód / 15 perc
const probak = new Map();
const PROBA_MAX = 10;
const PROBA_IDO = 15 * 60 * 1000;

function kod() { return String(process.env.BELEPO_KOD || "").trim(); }

function jel(k) {
    return crypto.createHmac("sha256", k).update("ingatlanpro-kapu-v1").digest("hex");
}

function egyenlo(a, b) {
    const x = Buffer.from(String(a)), y = Buffer.from(String(b));
    return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function sutiOlvas(req) {
    const m = String(req.headers.cookie || "").match(new RegExp("(?:^|;\\s*)" + SUTI + "=([a-f0-9]{64})"));
    return m ? m[1] : null;
}

function bentVan(req) {
    const s = sutiOlvas(req);
    return !!s && egyenlo(s, jel(kod()));
}

function biztonsagosCel(c) {
    c = String(c || "/");
    return c.startsWith("/") && !c.startsWith("//") && !c.startsWith(UT) ? c : "/";
}

function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
}

function oldal(cel, hiba) {
    const uzenet = hiba === "rossz" ? "Hibás kód. · Cod greșit. · Wrong code."
        : hiba === "sok" ? "Túl sok próbálkozás – próbáld 15 perc múlva. · Prea multe încercări. · Too many attempts."
        : "";
    return `<!DOCTYPE html>
<html lang="hu">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>IngatlanPro</title>
<style>
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
         font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
         background: #eef2ee; color: #0b261e; }
  .lap { width: 100%; max-width: 380px; background: #0b261e; color: #eaf5ef; border-radius: 24px; padding: 32px 28px; }
  h1 { margin: 0 0 6px; font-size: 22px; }
  p { margin: 0 0 22px; color: #b8d4c7; font-size: 15px; line-height: 1.45; }
  label { display: block; font-size: 14px; margin-bottom: 8px; }
  input { width: 100%; font-size: 18px; padding: 12px 14px; border-radius: 12px; border: 1px solid #2f5a4b;
          background: #12352b; color: #fff; outline: none; }
  input:focus { border-color: #7fd3b0; box-shadow: 0 0 0 3px rgba(127, 211, 176, .25); }
  button { margin-top: 16px; width: 100%; font-size: 17px; font-weight: 600; padding: 12px; border: 0;
           border-radius: 12px; background: #7fd3b0; color: #0b261e; cursor: pointer; }
  .hiba { margin-top: 14px; color: #ffb4a8; font-size: 14px; }
  @media (prefers-color-scheme: dark) { body { background: #06140f; } }
</style>
</head>
<body>
<main class="lap">
  <h1>IngatlanPro</h1>
  <p>Az oldal zárt. Add meg a belépőkódot.<br>Site privat – introdu codul. · Private site – enter the code.</p>
  <form method="post" action="${UT}">
    <input type="hidden" name="cel" value="${esc(cel)}">
    <label for="kod">Belépőkód · Cod · Code</label>
    <input id="kod" name="kod" type="password" autocomplete="current-password" autofocus required>
    <button type="submit">Belépés · Intră · Enter</button>
    ${uzenet ? `<div class="hiba" role="alert">${esc(uzenet)}</div>` : ""}
  </form>
</main>
</body>
</html>`;
}

function torzsOlvas(req) {
    return new Promise(resolve => {
        let t = "";
        req.on("data", d => { t += d; if (t.length > 4000) req.destroy(); });
        req.on("end", () => resolve(new URLSearchParams(t)));
        req.on("error", () => resolve(new URLSearchParams()));
    });
}

function kapu() {
    return async (req, res, next) => {

        const k = kod();
        if (!k) return next();
        if (KIVETEL.some(r => r.test(req.path))) return next();

        // A kód beküldése
        if (req.path === UT && req.method === "POST") {
            const ip = req.ip || "?";
            const most = Date.now();
            const p = (probak.get(ip) || []).filter(t => most - t < PROBA_IDO);
            const b = await torzsOlvas(req);
            const cel = biztonsagosCel(b.get("cel"));
            res.set("Cache-Control", "no-store");
            if (p.length >= PROBA_MAX) return res.status(429).type("html").send(oldal(cel, "sok"));
            if (!egyenlo(String(b.get("kod") || "").trim(), k)) {
                p.push(most); probak.set(ip, p);
                return res.status(401).type("html").send(oldal(cel, "rossz"));
            }
            probak.delete(ip);
            const biztonsagos = req.secure || req.headers["x-forwarded-proto"] === "https";
            res.cookie
                ? res.cookie(SUTI, jel(k), { httpOnly: true, sameSite: "lax", secure: biztonsagos, maxAge: 180 * 24 * 3600 * 1000, path: "/" })
                : res.setHeader("Set-Cookie", `${SUTI}=${jel(k)}; Path=/; Max-Age=${180 * 24 * 3600}; HttpOnly; SameSite=Lax${biztonsagos ? "; Secure" : ""}`);
            return res.redirect(303, cel);
        }

        if (bentVan(req)) {
            if (req.path === UT) return res.redirect(303, "/");
            return next();
        }

        // Nincs kód: az API és a fájlok 401-et kapnak, az oldal a kódkérő lapot
        res.set("Cache-Control", "no-store");
        res.set("X-Robots-Tag", "noindex, nofollow");
        if (req.method === "GET" && !req.path.startsWith("/api/") && (req.accepts(["html", "json"]) === "html" || req.path === UT)) {
            const cel = biztonsagosCel(req.path === UT ? req.query.cel : req.originalUrl);
            return res.status(401).type("html").send(oldal(cel));
        }
        return res.status(401).json({ error: "belepokod_kell" });

    };
}

module.exports = { kapu };
