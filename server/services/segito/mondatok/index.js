// ============================================================
//  A segítő tanító mondatai: ahogy az emberek kérdezni szokták
//
//  Ezekből (és a témák „pelda” sorából) tanulja meg a tanul.js, mire gondolhat egy
//  olyan mondat is, amit szó szerint senki nem írt le neki.
//    hu.js, ro.js, en.js   téma: mondatok, | jellel elválasztva
//  Ékezet nem kell bele, a segítő sem figyeli. Új mondat: a megfelelő sorba, utána
//      npm run segito-tanit
//  A „*mas” sor az, ami NEM az oldalról szól – abból tanulja meg, mire ne válaszoljon.
// ============================================================

const NYELV = { hu: require("./hu"), ro: require("./ro"), en: require("./en") };

// { téma: { hu, ro, en } }
module.exports = {};
Object.entries(NYELV).forEach(([n, m]) => Object.entries(m).forEach(([id, s]) => { (module.exports[id] = module.exports[id] || {})[n] = s; }));
