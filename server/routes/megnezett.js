// ============================================================
//  Megnézett ingatlanok + az eredeti hirdetés megnyitása
//
//   GET    /megnyit/:id                    az eredeti hirdetésre visz – de előbb megnézi, él-e még.
//                                          Ha levették, nem a forrásoldal keresőjére / térképére,
//                                          hanem a mi adatlapunkra (hasonló ingatlanokkal)
//   POST   /api/ingatlanok/:id/megnyitas   megnézte: jelölés (bejelentkezve), { forras: true } esetén
//                                          a válaszban, hogy él-e még az eredeti hirdetés
//   POST   /api/ingatlanok/:id/jelzes      „már nincs fent” (vendég is jelezheti)
//   GET    /api/megnezett/ids, /api/megnezett · DELETE /api/megnezett(/:id)
// ============================================================

const express = require("express");
const acc = require("../services/accounts");
const megnezett = require("../services/megnezett");
const elerhetoseg = require("../services/elerhetoseg");
const csapat = require("../services/csapat");
const { nyilvanosMod } = require("../middleware/auth");
const { ip } = require("../lib/napiSo");
const { hiba, csakBelepve } = require("../lib/http");
const { nyilvanosSorok } = require("../lib/sql");

const router = express.Router();

const jogos = req => !!req.user || nyilvanosMod();
// A forrásoldal megkérdezése: egy címről 10 percenként legfeljebb ennyi (az admin korlátlanul)
const surun = req => req.valodiSzerep !== "admin" && acc.korlat("megnyit:" + ip(req), 90, 10 * 60 * 1000);

router.get("/megnyit/:id", async (req, res) => {

    res.set({ "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" });

    try {
        const id = /^\d{1,9}$/.test(req.params.id) ? Number(req.params.id) : 0;
        if (!id || !jogos(req)) return res.redirect(302, "/");
        // Legfeljebb 5 másodpercig várunk: ha addig nem derül ki, megnyitjuk (a vizsgálat a háttérben végigmegy)
        const k = await elerhetoseg.kattintas(id, surun(req) ? 1 : 5000);
        res.redirect(302, k.link && k.el !== false ? k.link : `/#listing/${id}`);
    } catch (err) {
        console.error("Megnyitás:", err.message);
        res.redirect(302, "/");
    }

});

router.post("/api/ingatlanok/:id/megnyitas", async (req, res) => {

    try {

        if (!jogos(req)) return res.status(401).json({ error: "login_required" });
        if (!/^\d{1,9}$/.test(req.params.id)) return res.status(400).json({ error: "bad_request" });

        const id = Number(req.params.id);
        const m = req.user ? await megnezett.felvesz(req.user.id, id) : null;

        if (!(req.body && req.body.forras)) return res.json({ megnezve: m ? m.utolso : null });

        const k = surun(req) ? { el: null } : await elerhetoseg.kattintas(id);
        res.json({ megnezve: m ? m.utolso : null, el: k.el, kerdezzuk: !!k.kerdezzuk });

    } catch (err) {
        hiba(res, err);
    }

});

router.post("/api/ingatlanok/:id/jelzes", async (req, res) => {

    try {

        if (!jogos(req)) return res.status(401).json({ error: "login_required" });
        if (!/^\d{1,9}$/.test(req.params.id)) return res.status(400).json({ error: "bad_request" });

        // Az admin és a hirdetések ellenőrzésével megbízott munkatárs szava elég
        const dontheto = req.szerep === "admin" || (!!req.user && await csapat.hirdetesJog(req, Number(req.params.id), "ellenorzes"));
        if (!dontheto && acc.korlat("jelzes:" + ip(req), 20, 60 * 60 * 1000)) return res.status(429).json({ error: "too_many" });

        res.json(await elerhetoseg.jelzes(req, Number(req.params.id), dontheto));

    } catch (err) {
        hiba(res, err);
    }

});

router.get("/api/megnezett/ids", async (req, res) => {
    try {
        res.json(req.user ? await megnezett.azonositok(req.user.id) : []);
    } catch (err) {
        hiba(res, err);
    }
});

router.get("/api/megnezett", csakBelepve, async (req, res) => {
    try {
        const v = await megnezett.lista(req.user.id, { limit: req.query.limit, tol: req.query.tol, teszt: require("../services/teszt").lat(req) });
        res.json({ osszes: v.osszes, lista: nyilvanosSorok(v.lista, req) });
    } catch (err) {
        hiba(res, err);
    }
});

router.delete("/api/megnezett/:id", csakBelepve, async (req, res) => {
    try {
        if (!/^\d{1,9}$/.test(req.params.id)) return res.status(400).json({ error: "bad_request" });
        res.json({ torolve: await megnezett.torol(req.user.id, Number(req.params.id)) });
    } catch (err) {
        hiba(res, err);
    }
});

router.delete("/api/megnezett", csakBelepve, async (req, res) => {
    try {
        res.json({ torolve: await megnezett.torol(req.user.id) });
    } catch (err) {
        hiba(res, err);
    }
});

module.exports = router;
