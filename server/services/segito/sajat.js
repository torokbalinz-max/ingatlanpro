// ============================================================
//  A segítő válaszaihoz a saját és az élő adatok
//
//  Belépve a saját fiókjáról is mond valamit („Most ez az előfizetésed aktív: …”),
//  mindenkinek pedig az aktuális árakat, fizetési módokat, elérhetőséget.
//  Csak a kérdező saját adata kerül a válaszba, és a beszélgetést nem tároljuk.
//
//  Egy függvény: async (c, ny) => { elol, utan, helyett, gombok, valaszok, tema }
//    elol / utan   a téma szövege elé / után kerül;   helyett: a szöveg helyett
//    tema          inkább ezt a témát válaszoljuk
//  c: { user, belepve, iroda, irodak, admin, … } (index.js: kornyezet)
// ============================================================

const db = require("../../db/database");

const LOKALIS = { hu: "hu-HU", ro: "ro-RO", en: "en-GB" };
const datum = (d, ny) => new Date(d).toLocaleDateString(LOKALIS[ny], { year: "numeric", month: "long", day: "numeric", timeZone: "Europe/Bucharest" });
const idopont = (s, ny) => {
    // "2026-12-30T17:00" – helyi idő, időzóna nélkül
    const [n, o] = String(s).split("T");
    const [e, h, d] = n.split("-").map(Number);
    return `${new Date(Date.UTC(e, h - 1, d, 12)).toLocaleDateString(LOKALIS[ny], { month: "long", day: "numeric", weekday: "long", timeZone: "UTC" })}, ${o}`;
};
const szam = (n, ny) => Number(n).toLocaleString(LOKALIS[ny]).replace(/[\u00a0\u202f]/g, " ");
const penz = (v, p, ny) => `${szam(Math.round(v * 100) / 100, ny)} ${p === "EUR" ? "€" : p || "RON"}`;
const V = (ny, hu, ro, en) => (ny === "hu" ? hu : ny === "ro" ? ro : en);

const rendeles = () => require("../rendeles");
const csomagNev = (e, ny) => String((ny === "ro" && e.nev_ro) || (ny === "en" && e.nev_en) || e.csomag_nev || e.nev || e.megnevezes || "").replace(/\s*\((havi|lunar|monthly)\)\s*$/i, "");
const eddig = e => e.vege || e.fizetve_ig;

async function elofizetesek(c) {
    const d = await rendeles().sajat(c.user);
    const ma = new Date(Date.now() - 86400000);
    return {
        d,
        aktiv: d.elofizetesek.filter(e => e.statusz === "aktiv" && (!e.vege || new Date(e.vege) >= ma)),
        fuggo: d.rendelesek.filter(r => r.statusz === "fizetesre_var"),
        kifizetetlen: d.szamlak.filter(s => s.tipus === "dijbekero" && s.statusz === "kiallitva")
    };
}

const felsorol = l => l.map(x => `- ${x}`).join("\n");

// „mennyibe kerül a kiemelés?”: nem kell az egész árlista, csak az az egy
const EGY_AR = [
    [["kiemeles"], /\b(kiemel\w*|emel\w* ki|promov\w*|evidentiat\w*|featur\w*|promot\w*|boost\w*|highlight\w*)/],
    [["reklammentes"], /\b(reklammentes\w*|reklam nelkul\w*|fara reclam\w*|ad free|without ads)/],
    [["pro_statisztika"], /\b(statisztik\w*|statistic\w*)/],
    [["extra_ugynok"], /\b(ugynok\w*|kollega\w*|un agent|agent in plus|agents?)\b/],
    [["iroda_elofizetes", "extra_ugynok"], /\b(iroda\w*|agenti[aei]\w*|agency|agencies|ceg\w*)/],
    [["extra_hirdetes"], /\b(tobb hirdetes\w*|plusz hirdetes\w*|extra hirdetes\w*|maganszemely\w*|magan\w*|mai multe anunturi|particular\w*|persoan\w* fizic\w*|more listings|private)/]
];

const FN = {

    // ---------- csomag, számla ----------

    async elofizetesLemond(c, ny) {
        if (!c.user) return null;
        const { aktiv, fuggo } = await elofizetesek(c);
        const vezet = (c.irodak || []).some(i => i.szerep === "vezeto");
        if (!aktiv.length && fuggo.length) return {
            tema: "rendeles-visszavon",
            elol: V(ny, "Aktív előfizetésed nincs, csak egy még ki nem fizetett rendelésed.", "Nu ai un abonament activ, doar o comandă încă neplătită.", "You have no active subscription, only an order you have not paid yet.")
        };
        if (!aktiv.length) return {
            // a „hol” kérdésre így is választ kap
            elol: V(ny, "Most nincs aktív előfizetésed, így nincs mit lemondani, és nem is vonunk le semmit.", "Acum nu ai niciun abonament activ, deci nu ai ce anula și nu îți luăm niciun ban.", "You have no active subscription right now, so there is nothing to cancel and nothing will be charged.")
                + (c.iroda && !vezet ? V(ny, " Az irodád csomagját az iroda vezetője mondhatja le.", " Pachetul agenției îl poate anula managerul agenției.", " Your agency's plan can be cancelled by the agency's manager.") : "")
                + V(ny, " Ha később lesz, így mondhatod le:", " Dacă vei avea unul, îl anulezi așa:", " If you get one later, this is how to cancel it:"),
            valaszok: ["elofizetes-rendel", "szamlak", "kapcsolat"]
        };
        const el = aktiv.filter(e => !e.vege);
        if (!el.length) return {
            helyett: V(ny, `Már le van mondva: **${csomagNev(aktiv[0], ny)}**. ${datum(eddig(aktiv[0]), ny)}-ig még működik, több teendőd nincs.`, `Este deja anulat: **${csomagNev(aktiv[0], ny)}**. Mai funcționează până pe ${datum(eddig(aktiv[0]), ny)}, nu mai ai nimic de făcut.`, `It is already cancelled: **${csomagNev(aktiv[0], ny)}**. It keeps working until ${datum(eddig(aktiv[0]), ny)}, there is nothing more to do.`)
        };
        return {
            elol: V(ny, "Az aktív előfizetésed: ", "Abonamentul tău activ: ", "Your active subscription: ") + el.map(e => `**${csomagNev(e, ny)}**${eddig(e) ? V(ny, `, kifizetve eddig: ${datum(eddig(e), ny)}`, `, plătit până pe ${datum(eddig(e), ny)}`, `, paid until ${datum(eddig(e), ny)}`) : ""}`).join("; ") + "."
        };
    },

    async csomagVege(c, ny) {
        if (!c.user) return null;
        const { aktiv } = await elofizetesek(c);
        const l = aktiv.filter(eddig);
        if (!l.length) return null;
        return { elol: l.map(e => V(ny, `**${csomagNev(e, ny)}**: ${datum(eddig(e), ny)}-ig érvényes.`, `**${csomagNev(e, ny)}**: valabil până pe ${datum(eddig(e), ny)}.`, `**${csomagNev(e, ny)}**: valid until ${datum(eddig(e), ny)}.`)).join("\n") };
    },

    async rendelesVisszavon(c, ny) {
        if (!c.user) return null;
        const { fuggo } = await elofizetesek(c);
        if (!fuggo.length) return { elol: V(ny, "Most nincs kifizetetlen rendelésed.", "Acum nu ai nicio comandă neplătită.", "You have no unpaid orders right now.") };
        return { elol: V(ny, "Fizetésre vár: ", "Așteaptă plata: ", "Waiting for payment: ") + fuggo.slice(0, 3).map(r => `**${csomagNev(r, ny)}** (${penz(r.ar, r.penznem, ny)})`).join(", ") + "." };
    },

    async elallas(c, ny) {
        if (!c.user) return null;
        const d = await rendeles().sajat(c.user);
        if (!(d.elallhato || []).length) return null;
        return { elol: d.elallhato.slice(0, 3).map(r => V(ny, `**${csomagNev(r, ny)}**: ettől ${datum(r.hatarido, ny)}-ig még elállhatsz.`, `**${csomagNev(r, ny)}**: te mai poți retrage până pe ${datum(r.hatarido, ny)}.`, `**${csomagNev(r, ny)}**: you can still withdraw until ${datum(r.hatarido, ny)}.`)).join("\n") };
    },

    async szamlak(c, ny) {
        if (!c.user) return null;
        const { kifizetetlen, d } = await elofizetesek(c);
        if (kifizetetlen.length) return { elol: V(ny, "Kifizetetlen díjbekérőd: ", "Proformă neplătită: ", "Unpaid proforma: ") + kifizetetlen.slice(0, 3).map(s => `**${s.sorszam}**, ${penz(s.brutto, s.penznem, ny)}${s.esedekes ? V(ny, `, határidő: ${datum(s.esedekes, ny)}`, `, scadență: ${datum(s.esedekes, ny)}`, `, due ${datum(s.esedekes, ny)}`) : ""}`).join("; ") + "." };
        if (!d.szamlak.length) return { elol: V(ny, "Neked még nincs számlád, mert nem vásároltál semmit.", "Încă nu ai facturi, pentru că nu ai cumpărat nimic.", "You have no invoices yet because you have not bought anything.") };
        return null;
    },

    async arak(c, ny) {
        const a = await rendeles().arlista();
        const PER = { havi: ["hó", "lună", "month"], negyedeves: ["negyedév", "trimestru", "quarter"], eves: ["év", "an", "year"] };
        const sor = p => `${csomagNev(p, ny)}: **${penz(p.ar, p.penznem, ny)}**${PER[p.idoszak] ? "/" + PER[p.idoszak][ny === "hu" ? 0 : ny === "ro" ? 1 : 2] : ""}`;
        const egy = EGY_AR.find(x => x[1].test(c.kerdes || "")), egyek = egy ? a.csomagok.filter(p => egy[0].includes(p.kategoria) && p.ar > 0) : [];
        if (egyek.length) {
            const leir = p => (ny === "ro" ? p.leiras_ro : ny === "en" ? p.leiras_en : p.leiras) || "";
            return { helyett: `${egyek.length === 1 ? `${sor(egyek[0])}. ${leir(egyek[0])}` : felsorol(egyek.map(p => `${sor(p)}. ${leir(p)}`))}\n\n${V(ny, "A többi ár a **{menuCsomagok}** oldalon van.", "Celelalte prețuri sunt pe pagina **{menuCsomagok}**.", "The other prices are on the **{menuCsomagok}** page.")}` };
        }
        const iroda = a.csomagok.filter(p => p.celcsoport === "iroda" && p.ar > 0), magan = a.csomagok.filter(p => p.celcsoport !== "iroda" && p.ar > 0);
        if (!iroda.length && !magan.length) return null;
        const ki = [];
        const sorrend = c.iroda ? [["iroda", iroda], ["magan", magan]] : [["magan", magan], ["iroda", iroda]];
        sorrend.forEach(([k, l]) => { if (l.length) ki.push(`**${k === "iroda" ? V(ny, "Irodáknak", "Pentru agenții", "For agencies") : V(ny, "Magánszemélyeknek", "Pentru persoane fizice", "For private sellers")}**`, felsorol(l.slice(0, 6).map(sor))); });
        ki.push(V(ny, "Hogy melyik mit ad pontosan, azt a **{menuCsomagok}** oldalon látod.", "Ce conține exact fiecare vezi pe pagina **{menuCsomagok}**.", "See exactly what each one includes on the **{menuCsomagok}** page."));
        if (!a.ingyenes.korlatok_be) ki.push(V(ny, "Az indulási időszakban minden alapfunkció ingyenes, a csomagok csak extrákat adnak.", "În perioada de lansare toate funcțiile de bază sunt gratuite, pachetele oferă doar extra.", "During the launch period all basic features are free; plans only add extras."));
        return { helyett: ki.join("\n\n") };
    },

    async ingyenes(c, ny) {
        const { ingyenes: i } = await rendeles().arlista();
        if (!i.korlatok_be) return { utan: V(ny, "Most, az indulási időszakban a hirdetések száma sincs korlátozva. Fizetni csak az extrákért kell, például a kiemelésért.", "Acum, în perioada de lansare, nici numărul anunțurilor nu este limitat. Plătești doar pentru extra, de exemplu promovare.", "During the launch period even the number of listings is not limited. You only pay for extras such as promoting a listing.") };
        return { utan: V(ny, `Magánszemélyként egyszerre **${i.maganszemely}** aktív hirdetésed lehet ingyen, irodaként **${i.iroda}**. Ha több kell, arra van csomag.`, `Ca persoană fizică poți avea gratuit **${i.maganszemely}** anunțuri active, ca agenție **${i.iroda}**. Pentru mai multe există pachete.`, `As a private person you can have **${i.maganszemely}** active listings for free, as an agency **${i.iroda}**. There are plans if you need more.`) };
    },

    async fizetes(c, ny) {
        const [a, b] = await Promise.all([require("../fizetes").allapot().catch(() => ({})), require("../penzugy").beallitas()]);
        const m = [];
        if (a.elerheto) m.push(V(ny, "**bankkártyával** az oldalon, ez azonnali", "cu **cardul** pe site, imediat", "by **card** on the site, instantly"));
        if (b.revolut_link) m.push(V(ny, "**Revoluttal**", "prin **Revolut**", "with **Revolut**"));
        if (b.iban || !m.length) m.push(V(ny, "**banki átutalással**, a díjbekérőn lévő számlaszámra", "prin **transfer bancar**, în contul de pe proformă", "by **bank transfer** to the account on the proforma"));
        const { fuggo } = c.user ? await elofizetesek(c) : { fuggo: [] };
        return {
            elol: V(ny, "Így fizethetsz:", "Poți plăti:", "You can pay:") + "\n\n" + felsorol(m)
                + (fuggo.length ? "\n\n" + V(ny, "Most ez vár fizetésre: ", "Acum așteaptă plata: ", "Waiting for payment now: ") + `**${csomagNev(fuggo[0], ny)}**, ${penz(fuggo[0].ar, fuggo[0].penznem, ny)}.` : "")
        };
    },

    async kiemelesAr(c, ny) {
        const a = await rendeles().arlista();
        const l = a.csomagok.filter(p => p.kategoria === "kiemeles" && p.ar > 0);
        return l.length ? { utan: V(ny, "Ára: ", "Preț: ", "Price: ") + l.slice(0, 3).map(p => `${csomagNev(p, ny)}, **${penz(p.ar, p.penznem, ny)}**`).join("; ") + "." } : null;
    },

    async statZarolt(c, ny) {
        const b = await require("../penzugy").beallitas();
        if (!b.stat_fizetos || c.admin) return null;
        if (c.user) { const j = await require("../penzugy").jogosultsag(c.user.id).catch(() => null); if (j && j.pro_statisztika) return null; }
        return { utan: V(ny, "A részletes nézetekhez csomag kell, a **{menuCsomagok}** oldalon találod.", "Pentru vederile detaliate ai nevoie de un pachet, îl găsești pe pagina **{menuCsomagok}**.", "The detailed views need a plan; see the **{menuCsomagok}** page.") };
    },

    // ---------- fiók, hirdetések ----------

    async fiokTorles(c, ny) {
        if (!c.user) return null;
        if (c.admin) return { helyett: V(ny, "Admin fiókot itt nem lehet törölni.", "Contul de administrator nu poate fi șters aici.", "An admin account cannot be deleted here.") };
        const { aktiv } = await elofizetesek(c);
        const el = aktiv.filter(e => !e.vege);
        return el.length ? { utan: V(ny, `Van egy aktív előfizetésed is (**${csomagNev(el[0], ny)}**): előbb azt érdemes lemondani.`, `Ai și un abonament activ (**${csomagNev(el[0], ny)}**): anulează-l mai întâi.`, `You also have an active subscription (**${csomagNev(el[0], ny)}**): cancel it first.`) } : null;
    },

    async hirdeteseim(c, ny) {
        if (!c.user) return null;
        const r = (await db.query(`SELECT statusz, (ellenorzott IS FALSE) AS ell, COUNT(*)::int AS n FROM ingatlanok WHERE owner_id = $1 GROUP BY 1, 2`, [c.user.id])).rows;
        const n = f => r.filter(f).reduce((a, x) => a + x.n, 0);
        const db1 = [
            [n(x => x.statusz === "aktiv" && !x.ell), "{accStatusLive}"], [n(x => x.statusz === "aktiv" && x.ell), "{accStatusReview}"],
            [n(x => x.statusz === "fuggo"), "{accStatusPending}"], [n(x => x.statusz === "nem_elerheto"), "{accStatusUnavailable}"]
        ].filter(x => x[0]);
        if (!db1.length) return { elol: V(ny, "A fiókodban most nincs hirdetés.", "În contul tău nu există anunțuri acum.", "There are no listings in your account right now.") };
        return { elol: V(ny, "A te hirdetéseid most: ", "Anunțurile tale acum: ", "Your listings now: ") + db1.map(([k, l]) => `${k} ${V(ny, "db", "buc.", "×")} „${l}”`).join(", ") + "." };
    },

    async uzenetek(c, ny) {
        if (!c.user) return null;
        const n = (await db.query("SELECT COUNT(*)::int AS n FROM uzenetek WHERE cimzett_id = $1 AND NOT olvasva", [c.user.id])).rows[0].n;
        return n ? { elol: V(ny, `**${n} olvasatlan üzeneted** van.`, `Ai **${n} mesaje necitite**.`, `You have **${n} unread messages**.`) } : null;
    },

    async megtekintesek(c, ny) {
        if (!c.user) return null;
        const l = (await require("../megtekintes").sajat(c.user)).filter(k => ["uj", "javasolt", "elfogadva"].includes(k.statusz));
        if (!l.length) return { elol: V(ny, "Most nincs élő foglalásod.", "Acum nu ai nicio programare activă.", "You have no active bookings right now.") };
        const most = new Date().toISOString().slice(0, 16);
        const jon = l.filter(k => k.statusz === "elfogadva" && k.valasztott && k.valasztott > most).sort((a, b) => a.valasztott.localeCompare(b.valasztott))[0];
        const var1 = l.filter(k => k.statusz !== "elfogadva").length;
        const ki = [];
        if (jon) ki.push(V(ny, `A következő megtekintésed: **${idopont(jon.valasztott, ny)}**.`, `Următoarea vizionare: **${idopont(jon.valasztott, ny)}**.`, `Your next viewing: **${idopont(jon.valasztott, ny)}**.`));
        if (var1) ki.push(V(ny, `Válaszra vár: ${var1} kérésed.`, `Așteaptă răspuns: ${var1}.`, `Waiting for a reply: ${var1}.`));
        return ki.length ? { elol: ki.join(" ") } : null;
    },

    // ---------- az oldal ----------

    async sikerdij(c, ny) {
        const a = await require("../megbizas").ajanlat();
        if (!a.aktiv || !(a.jutalek > 0)) return null;
        const min = a.minimum_dij > 0 ? penz(a.minimum_dij, a.penznem, ny) : "";
        return { elol: V(ny,
            `A végleges ár **${szam(a.jutalek, ny)}%-a**${a.jutalek_kizarolagos && a.jutalek_kizarolagos !== a.jutalek ? `, kizárólagos megbízásnál **${szam(a.jutalek_kizarolagos, ny)}%**` : ""}${min ? `, legalább ${min}` : ""}.`,
            `**${szam(a.jutalek, ny)}%** din prețul final${a.jutalek_kizarolagos && a.jutalek_kizarolagos !== a.jutalek ? `, la mandat exclusiv **${szam(a.jutalek_kizarolagos, ny)}%**` : ""}${min ? `, minimum ${min}` : ""}.`,
            `**${szam(a.jutalek, ny)}%** of the final price${a.jutalek_kizarolagos && a.jutalek_kizarolagos !== a.jutalek ? `, or **${szam(a.jutalek_kizarolagos, ny)}%** with an exclusive mandate` : ""}${min ? `, at least ${min}` : ""}.`) };
    },

    async uzemelteto(c, ny) {
        const a = c.oldal || {};
        return a.nev ? { elol: V(ny, `Az IngatlanProt **${a.nev}** üzemelteti.`, `IngatlanPro este administrat de **${a.nev}**.`, `IngatlanPro is run by **${a.nev}**.`) } : null;
    },

    async kapcsolat(c, ny) {
        const e = elerhetoseg(c, ny);
        return e ? { utan: e } : { utan: V(ny, "Az elérhetőségünk az **{legalImpresszum}** oldalon van.", "Datele de contact sunt pe pagina **{legalImpresszum}**.", "Our contact details are on the **{legalImpresszum}** page."), gombok: [["{legalImpresszum}", "jogi/impresszum"]] };
    },

    async hanyHirdetes(c, ny) {
        const r = (await db.query("SELECT COUNT(*)::int AS n, COUNT(DISTINCT varos)::int AS v FROM ingatlanok WHERE statusz = 'aktiv'")).rows[0];
        const ki = [V(ny, `Most **${szam(r.n, ny)} aktív hirdetés** van fent.`, `Acum sunt **${szam(r.n, ny)} anunțuri active**.`, `There are **${szam(r.n, ny)} active listings** right now.`)];
        if (c.varos && !String(c.varos).startsWith("megye:")) {
            const { varosCim } = require("./kereso");
            const n = (await db.query("SELECT COUNT(*)::int AS n FROM ingatlanok WHERE statusz = 'aktiv' AND varos = $1", [c.varos])).rows[0].n;
            if (n) { const nev = await varosCim(c.varos, ny); ki.push(V(ny, `Ebből ${nev}: **${szam(n, ny)}**.`, `Din acestea, ${nev}: **${szam(n, ny)}**.`, `Of these, ${nev}: **${szam(n, ny)}**.`)); }
        }
        return { helyett: ki.join(" ") };
    },

    async varosok(c, ny) {
        const { varosCim } = require("./kereso");
        const r = (await db.query("SELECT i.varos, COUNT(*)::int AS n FROM ingatlanok i JOIN varosok v ON v.nev = i.varos WHERE i.statusz = 'aktiv' AND v.anyavaros IS NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 8")).rows;
        if (!r.length) return null;
        const l = [];
        for (const x of r) l.push(`${await varosCim(x.varos, ny)} (${szam(x.n, ny)})`);
        return { utan: V(ny, "A legtöbb hirdetés most itt van: ", "Cele mai multe anunțuri sunt acum în: ", "Most listings right now are in: ") + l.join(", ") + "." };
    }

};

// „E-mail: … Telefon: …” – az Admin → Webhely adatai alapján
function elerhetoseg(c, ny) {
    const a = c.oldal || {}, ki = [];
    if (a.email) ki.push(`${V(ny, "E-mail", "E-mail", "E-mail")}: [${a.email}](mailto:${a.email})`);
    if (a.telefon) ki.push(`${V(ny, "Telefon", "Telefon", "Phone")}: [${a.telefon}](tel:${a.telefon.replace(/[^+\d]/g, "")})`);
    return ki.join("\n");
}

async function sajat(nev, c, ny) {
    if (!nev || !FN[nev]) return null;
    // A segítő akkor is válaszol, ha az élő adat épp nem érhető el
    try { return await FN[nev](c, ny); } catch (e) { console.error("Segítő, saját adat:", nev, e.message); return null; }
}

module.exports = { sajat, elerhetoseg, FN };
