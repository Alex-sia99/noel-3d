#!/usr/bin/env node
/** Fait défiler la page dans une taille donnée et photographie chaque écran : node outils/visite.mjs 390x844 <dossier> [y1,y2,…|ids] [--echelle 1] [--ferme] */
import path from "node:path"; import { servir, navigateur } from "./voir.mjs";
const [, , t = "390x844", d = ".", quoi = "", ...o] = process.argv, [w, h] = t.split("x").map(Number), e = +(o[o.indexOf("--echelle") + 1] ?? 1) || 1, s = await servir(), b = await navigateur(); await b.cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: o.includes("--echelle") ? e : 1, mobile: w < 700 }); if (w < 900) await b.cdp("Emulation.setTouchEmulationEnabled", { enabled: true });
await b.cdp("Page.navigate", { url: `http://127.0.0.1:${s.address().port}/index.html` }); await b.attendre("window.__page"); if (!o.includes("--ferme")) await b.js("document.getElementById('passer').click()"); await new Promise((r) => setTimeout(r, 1500));
console.log("largeur de page :", await b.js("document.documentElement.scrollWidth"), "/", w, "· hauteur", await b.js("document.documentElement.scrollHeight"));
for (const q of quoi.split(",").filter(Boolean)) { await b.js(/^\d+$/.test(q) ? `scrollTo({top:${q},behavior:'instant'})` : `document.getElementById(${JSON.stringify(q)}).scrollIntoView({behavior:'instant'})`); await new Promise((r) => setTimeout(r, 2600)); console.log(await b.photo(path.resolve(d, `v-${w}-${q}.png`))); }
if (b.journal.length) console.log([...new Set(b.journal)].join("\n")); b.fin(); s.close(); setTimeout(() => process.exit(0), 400);
