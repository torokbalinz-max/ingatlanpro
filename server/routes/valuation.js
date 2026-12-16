// ============================================================
//  Értékbecslő
// ============================================================

const express = require("express");
const { teszt, helySzorzok } = require("../services/valuation");
// A 7. változat (a 6. + gépi tanulás + kalibrált ársáv); hiba esetén magától a 6.-ot adja
const v7 = require("../services/valuation7");
const becsles = v7.becsles;
const { hiba, csakAdmin, csakBelepve } = require("../lib/http");
const csapat = require("../services/csapat");

const router = express.Router();

// Becslés – csak bejelentkezve (mint a hirdetésfeladás); a weboldal a belépő
// ablakot hozza fel, és belépés után magától lefuttatja
router.get("/api/valuation", csakBelepve, async (req, res) => {

    try {

        const eredmeny = await becsles(req.query);

        if (eredmeny.error) return res.status(400).json(eredmeny);

        res.json(eredmeny);

    } catch (err) {
        hiba(res, err);
    }

});

// Pontosság-mérés a valós adatokon (admin): a régi és az új módszer hibája
router.get("/api/admin/ertekbecslo-teszt", csapat.csakResz("beolvasas"), async (req, res) => {
    try {
        res.json(await teszt(String(req.query.varos || ""), String(req.query.tipus || "lakas"), String(req.query.ugylet || "elado")));
    } catch (err) {
        hiba(res, err);
    }
});

// A 7. változat mérése (keresztvalidáció): a 6. és a 7. hibája, az ársáv lefedettsége
router.get("/api/admin/ertekbecslo-teszt7", csapat.csakResz("beolvasas"), async (req, res) => {
    try {
        res.json(await v7.teszt(String(req.query.varos || ""), String(req.query.tipus || "lakas"), String(req.query.ugylet || "elado")));
    } catch (err) {
        hiba(res, err);
    }
});

// A kerületek (települések) szorzója az értékbecslő modellje szerint (admin):
// ugyanaz az ingatlan itt mennyivel drágább / olcsóbb a város tipikus helyénél
router.get("/api/admin/ertekbecslo-helyek", csapat.csakResz("helyek"), async (req, res) => {
    try {
        res.json(await helySzorzok(String(req.query.varos || ""), String(req.query.tipus || "lakas"), String(req.query.ugylet || "elado")));
    } catch (err) {
        hiba(res, err);
    }
});

module.exports = router;
