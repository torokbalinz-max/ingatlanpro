// ============================================================
//  A „Kérdezz” ablak: a saját segítő (services/segito/); ha az AI külön be van
//  kapcsolva (AI_CHAT=1 és kulcs), akkor az AI asszisztens (services/chatbot.js)
//   POST /api/chat  { uzenetek: [{ role, content, tema? }], lang, varos, oldal }
//     -> { valasz, tema, hirdetesek: [hirdetés adatai a kártyákhoz], gombok: [{ cim, hova | szuro }],
//          valaszok: [{ cim, tema }], valaszokCim, nemEz, kereses }
//        gombok: odavisznek; valaszok: felkínált kérdések (a megnyomott „tema” visszajön)
//   GET  /api/chat/javaslatok?oldal=&lang=   az ablak nyitó kérdései az adott oldalhoz
//   GET / DELETE /api/admin/segito – amire a segítő nem tudott jól válaszolni (admin)
//  A beszélgetést nem tároljuk; csak annak a kérdésnek a szövegét, amelyre nem tudott
//  biztosan vagy jól válaszolni, név nélkül, 90 napig.
// ============================================================

const express = require("express");
const db = require("../db/database");
const { hiba, csakAdmin } = require("../lib/http");
const { LISTA_MEZOK, nyilvanosSorok } = require("../lib/sql");
const chatbot = require("../services/chatbot");
const segito = require("../services/segito");
const funkciok = require("../services/funkciok");

const router = express.Router();

async function bekapcsolva() {
    try { return (await funkciok.olvas()).chatbot !== false; } catch (e) { return true; }
}

router.get("/api/chat/allapot", async (req, res) => {
    res.json({ be: await bekapcsolva() });
});

router.post("/api/chat", async (req, res) => {

    try {

        if (!(await bekapcsolva())) return res.status(503).json({ error: "chat_off" });
        if (!req.user && /^(0|false|nem|no|privat|privát)$/i.test(String(process.env.NYILVANOS || "").trim())) {
            return res.status(401).json({ error: "login_required" });
        }

        const ki = req.user ? "u" + req.user.id : "ip" + String(req.ip || (req.socket && req.socket.remoteAddress) || "?");
        const k = req.valodiSzerep === "admin" ? null : chatbot.korlat(ki);
        if (k) return res.status(429).json({ error: k });

        const b = req.body || {};
        const e = await (chatbot.elerheto() ? chatbot : segito).valasz({
            uzenetek: b.uzenetek,
            lang: String(b.lang || "hu").slice(0, 2),
            varos: String(b.varos || "").slice(0, 80),
            oldal: String(b.oldal || "").slice(0, 80),
            user: req.user || null,
            admin: req.valodiSzerep === "admin",
            belepve: !!req.user
        });

        if (e.hiba) return res.status(400).json({ error: e.hiba });

        // A talált hirdetések adatai a kártyákhoz (ugyanaz, mint a listában)
        let hirdetesek = [];
        if (e.hirdetesek.length) {
            const r = await db.query(`SELECT ${LISTA_MEZOK} FROM ingatlanok i WHERE i.id = ANY($1::int[]) AND i.statusz = 'aktiv'`, [e.hirdetesek]);
            const sorrend = new Map(e.hirdetesek.map((id, n) => [id, n]));
            hirdetesek = r.rows.sort((a, c) => sorrend.get(a.id) - sorrend.get(c.id));
            nyilvanosSorok(hirdetesek, req);
        }

        // Kikapcsolt funkcióra ne mutasson gomb
        const ertekesites = await funkciok.ertekesites();
        const gombok = (e.gombok || []).filter(g => ertekesites || !/^(eladjuk|sugo\/eladjuk)$/.test(g.hova || ""));

        res.json({
            valasz: e.valasz, tema: e.tema || null, hirdetesek, gombok,
            valaszok: e.valaszok || [], valaszokCim: e.valaszokCim || null, nemEz: !!e.nemEzGomb, kereses: e.kereses || null
        });

    } catch (err) {
        if (err && err.status) {
            console.error("AI asszisztens:", err.status, err.message);
            return res.status(502).json({ error: err.status === 429 || err.status === 529 ? "ai_busy" : "ai_error" });
        }
        hiba(res, err);
    }

});

// Az ablak nyitó kérdései: ahhoz az oldalhoz, amelyiken épp van
router.get("/api/chat/javaslatok", async (req, res) => {
    try {
        if (chatbot.elerheto() || !(await bekapcsolva())) return res.json([]);
        res.json(await segito.javaslatok({
            lang: String(req.query.lang || "hu").slice(0, 2), oldal: String(req.query.oldal || "").slice(0, 80),
            user: req.user || null, admin: req.valodiSzerep === "admin"
        }));
        setImmediate(segito.melegit);
    } catch (err) { hiba(res, err); }
});

// ---------- amire nem tudott jól válaszolni (admin) ----------

router.get("/api/admin/segito", csakAdmin, async (req, res) => {
    try {
        const r = await db.query("SELECT id, kerdes, nyelv, tema, jo, db, utolso FROM segito_kerdesek WHERE utolso > NOW() - INTERVAL '90 days' ORDER BY db DESC, utolso DESC LIMIT 100");
        // tema: amit válaszolt rá, és a kérdező szerint nem az volt a jó; jo: amit ő választott
        const cim = t => (t ? segito.temaCim(t, String(req.query.lang || "hu").slice(0, 2)) : null);
        res.json(r.rows.map(x => ({ ...x, tema: cim(x.tema), jo: cim(x.jo) })));
    } catch (err) { hiba(res, err); }
});

router.delete("/api/admin/segito/:id", csakAdmin, async (req, res) => {
    try {
        if (!/^\d{1,9}$/.test(req.params.id)) return res.status(404).json({ error: "not_found" });
        await db.query("DELETE FROM segito_kerdesek WHERE id = $1", [req.params.id]);
        res.json({ siker: true });
    } catch (err) { hiba(res, err); }
});

module.exports = router;
