/**
 * Photographier la page, de l'ouverture à la case 25.
 *   node outils/captures.mjs <dossier> [--tailles 390x844,1440x900] [--vues ouverture,entree,calendrier,moitie,complet,sequence,case,skill,calme] [--mot rim-light] [--echelle 1]
 */
import path from "node:path"; import { servir, navigateur, ecran } from "./voir.mjs";
const a = process.argv.slice(2), opt = (n, d) => (a.includes("--" + n) ? a[a.indexOf("--" + n) + 1] : d), dossier = path.resolve(a[0] ?? "."), tailles = opt("tailles", "390x844,1440x900").split(","), vues = opt("vues", "ouverture,entree,calendrier,moitie,complet,sequence,case,skill").split(","), mot = opt("mot", "rim-light"), instants = opt("instants", "250,900,1300,1480,1580,1700,1900,2500,3300").split(",").map(Number), echelle = +opt("echelle", 1);
const s = await servir(), base = `http://127.0.0.1:${s.address().port}/`, b = await navigateur(); let code = 0;
const aller = async (stock, ancre = "") => { await b.cdp("Page.navigate", { url: "about:blank" }); await b.dormir(60); await b.cdp("Page.navigate", { url: base + "404.html" }); await b.attendre("document.readyState==='complete'"); await b.js(`localStorage.clear();${stock ? `localStorage.setItem("noel24", ${JSON.stringify(JSON.stringify(stock))})` : ""}`); await b.cdp("Page.navigate", { url: base + ancre }); await b.attendre("document.readyState==='complete' && window.__page"); await b.js("document.fonts.ready.then(()=>1)"); await b.dormir(500); };
try {
  const { mots } = await (await fetch(base + "data/mots.json")).json(), ids = mots.map((m) => m.id);
  for (const t of tailles) {
    await ecran(b, t, { echelle, calme: vues.includes("calme") }); const f = (n) => b.photo(path.join(dossier, `${t}-${n}.jpg`)).then((x) => console.log(x));
    if (vues.includes("ouverture")) { await aller(null); await f("ouverture"); }
    if (vues.includes("entree")) { await aller(null); await b.dormir(1500); await b.js("document.querySelector('#ouvrir').click()"); for (const x of [700, 1500, 1200, 350, 350]) { await b.dormir(x); await f("entree-" + x + "-" + Date.now() % 100000); } }
    if (vues.includes("calendrier")) { await aller({ ouvert: 1 }); await f("calendrier"); }
    if (vues.includes("moitie")) { await aller({ ouvert: 1, vus: ids.filter((_, i) => i % 3 === 0) }); await f("moitie"); }
    if (vues.includes("complet")) { await aller({ ouvert: 1, vus: ids }); await f("complet"); }
    if (vues.includes("sequence")) for (const ms of instants) { // une photo = un nouveau départ : la photo elle-même ralentit la page
      await aller({ ouvert: 1, vus: ids.slice(0, 6) }); await b.js(`document.querySelector('[data-ancre="${mot}"]').click()`); await b.attendre("window.__page.J.t0>0"); await b.js(`new Promise(r=>{const f=(n)=>n-window.__page.J.t0>=${ms}?r(1):requestAnimationFrame(f);requestAnimationFrame(f)})`); await f("seq-" + String(ms).padStart(4, "0")); }
    if (vues.includes("case")) { await aller({ ouvert: 1, vus: ids.slice(0, 6) }, "#" + mot); await b.attendre("window.__page.J.pose && !window.__page.J.glisse"); await b.dormir(500); await f("case"); }
    if (vues.includes("skill")) { await aller({ ouvert: 1, vus: ids.slice(0, 6) }, "#skill"); await b.attendre("window.__page.J.pose && !window.__page.J.glisse"); await b.dormir(700); await f("skill"); }
  }
  if (b.journal.length) { code = 1; console.log([...new Set(b.journal)].join("\n")); }
} catch (e) { console.error(e); code = 1; } finally { b.fin(); s.close(); setTimeout(() => process.exit(code), 500); }
