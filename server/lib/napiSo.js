// ============================================================
//  Naponta cserélődő titkos só: a vendégek visszafejthetetlen, csak aznap érvényes
//  azonosítójához (látogatottsági statisztika, „már nincs fent” jelzés).
//  IP-címet nem tárolunk; másnap ugyanaz a látogató már nem ismerhető fel.
// ============================================================

const crypto = require("crypto");
const db = require("../db/database");

const TZ = "Europe/Bucharest";

let so = null;      // { nap: "2026-09-28", ertek: "..." }

function maiNap() {
    return new Date().toLocaleDateString("en-CA", { timeZone: TZ });   // ÉÉÉÉ-HH-NN
}

async function napiSo() {

    const nap = maiNap();

    if (so && so.nap === nap) return so.ertek;

    // Több szerver / újraindulás esetén is ugyanaz a só egész nap
    const r = await db.query("SELECT ertek FROM beallitasok WHERE kulcs = 'stat_so'");
    let t = null;
    try { t = r.rowCount ? JSON.parse(r.rows[0].ertek) : null; } catch (e) { t = null; }

    if (!t || t.nap !== nap) {
        // Új nap: új só, a régi felülíródik (törlődik)
        t = { nap, ertek: crypto.randomBytes(32).toString("hex") };
        await db.query(
            `INSERT INTO beallitasok (kulcs, ertek, updated_at) VALUES ('stat_so', $1, NOW())
             ON CONFLICT (kulcs) DO UPDATE SET ertek = EXCLUDED.ertek, updated_at = NOW()`,
            [JSON.stringify(t)]
        );
    }

    so = t;
    return t.ertek;

}

const ip = req => req.ip || (req.socket && req.socket.remoteAddress) || "?";

// A kérés küldőjének aznapi azonosítója
async function latogatoKulcs(req, cel = "") {
    return crypto.createHash("sha256")
        .update(await napiSo() + "|" + ip(req) + "|" + String(req.headers["user-agent"] || "") + (cel ? "|" + cel : ""))
        .digest("hex").slice(0, 16);
}

module.exports = { napiSo, maiNap, latogatoKulcs, ip, TZ };
