#!/usr/bin/env node
/** Les captures de présentation : arrivée fermée, ouverture, ouvert, skill, portrait, grille, une fiche. node outils/captures.mjs <dossier> [ordi|tel] */
import path from "node:path"; import { servir, navigateur } from "./voir.mjs"; const d = process.argv[2] ?? ".", s = await servir(), dormir = (m) => new Promise((r) => setTimeout(r, m)); let mal = 0;
for (const [nom, w, h, e] of [["ordi", 1440, 900, 1], ["tel", 390, 844, 2]].filter(([n]) => !process.argv[3] || n === process.argv[3])) {
  const b = await navigateur(), f = (x) => path.resolve(d, `${nom}-${x}.png`); await b.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: e, mobile: w < 700 }); if (w < 700) await b.cdp("Emulation.setTouchEmulationEnabled", { enabled: true }); await b.cdp("Page.navigate", { url: `http://127.0.0.1:${s.address().port}/` });
  await b.attendre("window.__page?.O.scene && document.querySelectorAll('.carte').length === 100"); await dormir(1800); await b.photo(f("1-ferme")); await b.js("document.getElementById('ouvrir').click()");
  for (const [x, T] of [["2-ouverture-a", 1.45], ["2-ouverture-b", 1.95], ["2-ouverture-c", 2.5]]) { await b.attendre(`__page.O.T >= ${T}`); await b.js(`__page.O.T = ${T}`); await b.photo(f(x)); }
  await dormir(4500); await b.photo(f("3-ouvert")); const va = async (sel, x, bloc, t = 2600) => { await b.js(`document.querySelector('${sel}').scrollIntoView({ behavior: 'instant', block: '${bloc}' })`); await dormir(t); await b.photo(f(x)); };
  await va("#skill", "4-skill", "start"); await va("#portrait", "5-portrait", "center", 900); await b.js("document.querySelectorAll('#portrait .noms button')[4].click()"); await dormir(1100); await b.photo(f("5-portrait")); await va("#lexique", "6-guirlande", "start", 1200);
  await b.js("location.hash = '#couleur'"); await dormir(700); await va("#toon-shading", "7-grille", w < 700 ? "start" : "center", 4200); await b.js("location.hash = '#profondeur-de-champ'"); await dormir(1500); await b.js("document.querySelector('#profondeur-de-champ .b1').click()"); await dormir(700); await b.photo(f("8-fiche")); if (b.journal.length) { mal++; console.log(nom, [...new Set(b.journal)].join("\n")); } b.fin(); await dormir(500);
}
console.log(mal ? "console à regarder" : "captures faites, console propre"); s.close(); setTimeout(() => process.exit(0), 300);
