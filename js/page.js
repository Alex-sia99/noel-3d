/** LA PAGE — ouverture, lexique, guirlande, copie. La 3D (three.js) se charge après le texte : tout est lisible et cliquable avant elle. */
import { Cadence } from "./cadence.js";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], racine = document.documentElement;
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const garde = { lire(k) { try { return localStorage.getItem("noel3d." + k); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem("noel3d." + k, v); } catch { /* navigation privée */ } } };
const COULEURS = { idee: "#facc15", forme: "#ff6b61", matiere: "#ff9f4a", lumiere: "#fff1b8", decor: "#5fd394", personnage: "#6cc7ea", animation: "#f489b4", camera: "#a99bf5", montage: "#dfe9ec", impact: "#ff8a75" };

/* ------------------------------------------------------------------ copier */
const copier = async (texte, bouton, fait = "Copié") => {
  let ok = false; try { await navigator.clipboard.writeText(texte); ok = true; } catch { const t = document.createElement("textarea"); t.value = texte; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select(); try { ok = document.execCommand("copy"); } catch { /* rien */ } t.remove(); }
  const avant = bouton.dataset.texte ?? (bouton.dataset.texte = bouton.textContent); bouton.textContent = ok ? fait : "Sélectionne et copie"; bouton.classList.toggle("fait", ok); clearTimeout(bouton._m); bouton._m = setTimeout(() => { bouton.textContent = avant; bouton.classList.remove("fait"); }, 1800);
};
for (const b of $$(".copier[data-de]")) b.onclick = () => copier($("#" + b.dataset.de).textContent.trim().replace(/\u00a0/g, " "), b);

/** Un curseur sous le doigt : on attend de savoir si le geste règle (horizontal) ou fait défiler la page (vertical). */
const auDoigt = (c, regler, lire) => {
  let d = null; const finir = () => { const x = d; d = null; if (x && x.v !== null) { regler(x.v); c.value = x.v; } };
  c.oninput = () => { if (d) d.v = +c.value; else regler(+c.value); };
  c.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") d = { x: e.clientX, y: e.clientY, v: null }; });
  c.addEventListener("pointermove", (e) => { if (d && Math.abs(e.clientX - d.x) > 5 && Math.abs(e.clientX - d.x) > Math.abs(e.clientY - d.y)) finir(); });
  c.addEventListener("pointerup", finir); c.addEventListener("pointercancel", () => { if (d) setTimeout(() => { d = null; c.value = lire(); }, 60); });
};

/* ------------------------------------------------------------------ le portrait en cinq étapes */
{
  const z = $("#portrait"), vues = $$(".visage img", z), noms = $$(".noms button", z), c = $(".glisse", z), auto = $(".auto", z), dit = $("#dit-visage");
  const TEXTES = ["La forme seule\u00a0: une boule et des bosses douces.", "Une peau qui laisse passer un peu de lumière, comme la vraie.", "Des yeux en trois couches.", "Les cheveux, les sourcils, les cils et le duvet.", "Un vrai éclairage et un arrière-plan flou."];
  let n = 4, joue = false, vu = false, m = 0;
  const aller = (k) => {
    n = k; vues.forEach((x, i) => x.classList.toggle("la", i <= k)); noms.forEach((b, i) => { if (i === k) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); dit.textContent = TEXTES[k];
    c.value = k; c.setAttribute("aria-valuetext", `${k + 1} sur 5, ${noms[k].textContent}`); $(".visage", z).setAttribute("aria-label", `Portrait d'un lutin inventé, étape ${k + 1} sur 5 : ${noms[k].textContent.toLowerCase()}`);
  };
  // avance toute seule tant que le visage est à l'écran ; le premier geste arrête la lecture
  const suite = () => { clearTimeout(m); if (joue && vu) m = setTimeout(() => { const k = (n + 1) % 5; if (vues[k].complete) aller(k); suite(); }, n === 4 ? 4200 : 2300); };
  const lecture = (oui) => { joue = oui; auto.setAttribute("aria-pressed", String(oui)); suite(); }, choix = (k) => { lecture(false); aller(k); };
  auDoigt(c, choix, () => n); noms.forEach((b, i) => { b.onclick = () => choix(i); }); auto.onclick = () => { if (!joue) aller((n + 1) % 5); lecture(!joue); }; aller(calme ? 4 : 0); lecture(!calme);
  new IntersectionObserver(([e]) => { vu = e.isIntersecting; suite(); }, { threshold: 0.35 }).observe($(".visage", z));
}

/* ------------------------------------------------------------------ barre, flocons, film */
const accueil = $("#accueil"); new IntersectionObserver(([e]) => { $("#barre").classList.toggle("pleine", e.intersectionRatio < 0.9); racine.classList.toggle("dans-accueil", e.isIntersecting && e.intersectionRatio > 0.15); }, { threshold: [0, 0.15, 0.9, 1] }).observe(accueil);
if (!calme) $(".flocons").innerHTML = Array.from({ length: innerWidth < 700 ? 9 : 18 }, (_, i) => { const r = (n) => { const x = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return x - Math.floor(x); }, s = 3 + r(1) * 5; return `<i style="left:${(r(2) * 100).toFixed(1)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;--d:${((r(3) - 0.5) * 160).toFixed(0)}px;animation-duration:${(13 + r(4) * 13).toFixed(1)}s;animation-delay:-${(r(5) * 26).toFixed(1)}s"></i>`; }).join("");
const film = $("#film"), filmSon = $("#film-son");
new IntersectionObserver(([e]) => { if (e.isIntersecting && !calme) film.play().catch(() => {}); else film.pause(); }, { threshold: 0.4 }).observe(film); if (calme) film.controls = true;
filmSon.onclick = () => { film.muted = !film.muted; filmSon.setAttribute("aria-pressed", String(!film.muted)); filmSon.setAttribute("aria-label", film.muted ? "Activer le son du film" : "Couper le son du film"); if (!film.muted) { film.currentTime = 0; film.play().catch(() => {}); } };

/* ------------------------------------------------------------------ le moteur 3D, chargé une seule fois */
let promesse = null; const kit = () => (promesse ??= import("./demo-kit.js").then((m) => ({ m, moteur: m.nouveauMoteur({ calme }) })));

/* ------------------------------------------------------------------ l'ouverture */
const son = { ctx: null, actif: false,
  basculer() { this.actif = !this.actif; if (this.actif) { this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); this.ctx.resume(); this.note(1318.5, 0, 0.05); } const b = $("#son"); b.setAttribute("aria-pressed", String(this.actif)); $("span", b).textContent = this.actif ? "Son activé" : "Son coupé"; },
  /** une clochette : trois partiels qui s'éteignent */
  note(f, dt = 0, v = 0.12) { const c = this.ctx; if (!c || !this.actif) return; const t = c.currentTime + dt; for (const [r, a, d] of [[1, 1, 1.6], [2.76, 0.42, 0.8], [5.4, 0.18, 0.35]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + 0.05); } },
  souffle(dt, duree, f0, f1, v) { const c = this.ctx; if (!c || !this.actif) return; const n = Math.floor(c.sampleRate * duree), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + dt; s.buffer = b; f.type = "bandpass"; f.Q.value = 0.9; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + duree); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + duree * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + duree); s.connect(f).connect(g).connect(c.destination); s.start(t); },
  boum(dt) { const c = this.ctx; if (!c || !this.actif) return; const t = c.currentTime + dt, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.22); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.36); },
  ouverture() { this.souffle(0.05, 0.75, 900, 3200, 0.1); this.souffle(0.7, 0.8, 2600, 700, 0.09); this.boum(1.72); this.souffle(1.72, 0.9, 500, 5200, 0.16); [659.3, 784, 987.8, 1174.7, 1318.5, 1568, 1975.5, 2349.3].forEach((f, i) => this.note(f, 1.8 + i * 0.085, 0.09)); [1318.5, 1975.5, 2637].forEach((f) => this.note(f, 2.75, 0.07)); } };
$("#son").onclick = () => son.basculer();

const O = { scene: null, T: racine.classList.contains("ouvert") ? 99 : null, t0: 0, demande: false, visible: true, echelle: 0, cadence: new Cadence(4), sx: 0, sy: 0, vx: 0, vy: 0, leger: false, actif: false };
const etatOuvert = () => { racine.classList.remove("ferme", "en-cours"); racine.classList.add("ouvert"); garde.ecrire("ouvert", "1"); };
const ouvrir = async () => {
  if (O.T !== null || O.demande) return; O.demande = true;
  // la 3D finit de se préparer : on patiente un peu, le paquet frémit (6 s au plus)
  if (!calme && !O.scene) { const b = $("#ouvrir"), avant = b.textContent; b.textContent = "Je défais le nœud…"; racine.classList.add("patiente"); await Promise.race([chargerScene(), new Promise((r) => setTimeout(r, 6000))]); b.textContent = avant; racine.classList.remove("patiente"); if (O.T !== null) return; }
  son.ouverture();
  if (calme || !O.scene) { O.T = 99; etatOuvert(); $("#mot-ouvert").querySelector("a").focus({ preventScroll: true }); tourner(); return; } // sans 3D prête ou sans animations : on ouvre tout de suite
  O.T = 0; racine.classList.add("en-cours", "ouvert"); racine.classList.remove("ferme"); tourner();
};
const passer = () => { O.T = 99; O.demande = true; etatOuvert(); $("#mot-ouvert").querySelector("a").focus({ preventScroll: true }); tourner(); };
$("#ouvrir").onclick = ouvrir; $("#scene").onclick = ouvrir; $("#passer").onclick = passer; addEventListener("keydown", (e) => { if (e.key === "Escape" && O.T === null) passer(); });
$("#revoir").onclick = () => { scrollTo({ top: 0, behavior: "instant" }); O.T = null; O.demande = false; racine.classList.remove("ouvert", "en-cours"); racine.classList.add("ferme"); $("#ouvrir").focus({ preventScroll: true }); tourner(); };
addEventListener("pointermove", (e) => { O.vx = (e.clientX / innerWidth) * 2 - 1; O.vy = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
const toile = $("#scene");
const image = (now) => {
  O.actif = false; if (!O.scene || !O.visible || document.hidden) return; if (now - O.avant < 10.5 && !calme) { O.actif = true; requestAnimationFrame(image); return; }
  const dt = Math.max(0, Math.min(0.1, (now - O.avant) / 1000)), debut = performance.now(); O.avant = now; O.t = (O.t ?? 1) + dt; if (O.T !== null && O.T < 90) { O.T += dt; if (O.T > 3.1 && racine.classList.contains("en-cours")) { etatOuvert(); } if (O.T > 60) O.T = 60; }
  O.sx += (O.vx - O.sx) * 0.04; O.sy += (O.vy - O.sy) * 0.04;
  const w = toile.clientWidth, h = toile.clientHeight, n = O.cadence.n; O.echelle = Math.max(0.6, Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(1.7e6 / (w * h)) || 1) * [1, 0.8, 0.66, 0.66, 0.5][n]); O.leger = n > 2; O.scene.taille(w, h, O.echelle);
  if (O.scene.image(O.T, O.t, { sx: calme ? 0 : O.sx, sy: calme ? 0 : O.sy, calme, leger: O.leger }) && !toile.classList.contains("la")) toile.classList.add("la");
  if (calme) return; O.cadence.tic(dt, (performance.now() - debut) / 1000, now); O.actif = true; requestAnimationFrame(image);
};
const tourner = () => { if (O.actif || !O.scene || !O.visible) return; O.actif = true; O.avant = performance.now() - 16; requestAnimationFrame(image); };
new IntersectionObserver(([e]) => { O.visible = e.isIntersecting; if (O.visible) { if (!O.scene) chargerScene(); tourner(); } }).observe(accueil);
document.addEventListener("visibilitychange", tourner); addEventListener("resize", tourner);
let chargement = null; function chargerScene() { chargement ??= (async () => { try { const { moteur } = await kit(), { creerOuverture } = await import("./ouverture.js"), s = creerOuverture(moteur, toile); if (!(await s.preparer())) return; O.scene = s; tourner(); } catch (e) { console.warn("Ouverture sans 3D :", e.message); } })(); return chargement; }

/* ------------------------------------------------------------------ le lexique */
const PAQUET = '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#d63a43" d="M9 27h46v30H9z"/><path fill="#e2525a" d="M6 18h52v11H6z"/><path fill="#facc15" d="M28 18h8v39h-8z"/><path fill="none" stroke="#facc15" stroke-width="4" d="M32 18C22 2 10 10 20 16c4 2 8 2 12 2 10-16 22-8 12-2-4 2-8 2-12 2z"/></svg>';
const plat = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’']/g, " "), ech = (s) => s.replace(/ ([:;!?»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
let TERMES = [], cartes = new Map(), famille = "tout", allumees = new Set((garde.lire("vus") ?? "").split(",").filter(Boolean)); const ampoules = new Map();

const carteHTML = (t) => `<article class="carte" id="${t.id}" style="--c:${COULEURS[t.famille]}" aria-labelledby="t-${t.id}">
  <header><div><h4 id="t-${t.id}">${ech(t.mot)}</h4>${plat(t.en) !== plat(t.mot) ? `<p class="en" lang="en">${ech(t.en)}</p>` : ""}</div>${t.video ? '<p class="vu">vu dans<br>la vidéo</p>' : ""}</header>
  <div class="scene charge"><canvas width="400" height="300" role="img" aria-label="Démo de « ${ech(t.mot)} ». Sans : ${ech(t.sans)}. Avec : ${ech(t.avec)}."></canvas><div class="attente">${PAQUET}<span></span></div><span class="etat" aria-hidden="true" hidden>Sans</span></div>
  <div class="reglage"><button type="button" class="b0" aria-label="Voir sans : ${ech(t.mot)}">Sans</button><input class="glisse" type="range" min="0" max="1" step="0.01" value="0" aria-label="Dosage de l'effet « ${ech(t.mot)} »"><button type="button" class="b1" aria-label="Voir avec : ${ech(t.mot)}">Avec</button><button type="button" class="auto" aria-pressed="${!calme}" aria-label="Lecture automatique"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="jouer" d="M8 5.2v13.6L19 12z"/><path class="arreter" d="M7 5.5h3.6v13H7zm6.4 0H17v13h-3.6z"/></svg></button></div>
  <p class="legende"><b>Sans :</b> ${ech(t.sans)}</p>
  <p class="def">${ech(t.def)}</p>
  <div class="dire"><div><h5>À dire à l'IA</h5><button type="button" class="partage" aria-label="Copier le lien vers « ${ech(t.mot)} »">Lien</button><button type="button" class="copier" aria-label="Copier la phrase de « ${ech(t.mot)} »">Copier</button></div><p>${ech(t.dire)}</p></div>
</article>`;

const allumer = (id) => { if (!allumees.has(id)) { allumees.add(id); garde.ecrire("vus", [...allumees].join(",")); } ampoules.get(id)?.classList.add("allumee"); $("#allumees").textContent = [...allumees].filter((x) => cartes.has(x)).length; if (allumees.size >= 100) $(".compte").innerHTML = "<strong>100 sur 100.</strong> Toute la guirlande brille : tu parles la 3D."; };

function guirlande() {
  const z = $("#guirlande"), w = z.clientWidth; if (!w || z._w === w) return; z._w = w; const pas = w < 560 ? 27 : 36, n = Math.min(50, Math.floor((w - 6) / pas)), rangs = Math.ceil(100 / n), hr = w < 560 ? 36 : 46, fils = []; let html = ""; const P = [];
  for (let r = 0; r < rangs; r++) { const m = Math.min(n, 100 - r * n), creux = Math.max(1, Math.round(n / 9)), y = (x) => { const u = (x / n) * creux; return 8 + r * hr + Math.sin((u % 1) * Math.PI) * (w < 560 ? 9 : 13); }; let d = `M${-8} ${y(0)}`; const X = (i) => ((i + 0.5) * w) / n; for (let i = 0; i <= m * 4; i++) d += `L${((i / 4) * w / n).toFixed(1)} ${y(i / 4).toFixed(1)}`; fils.push(d); for (let i = 0; i < m; i++) P.push([X(i), y(i + 0.5)]); }
  TERMES.forEach((t, i) => { html += `<a href="#${t.id}" tabindex="-1" title="${ech(t.mot)}" data-id="${t.id}" style="left:${P[i][0].toFixed(1)}px;top:${P[i][1].toFixed(1)}px;--c:${COULEURS[t.famille]}" class="${allumees.has(t.id) ? "allumee" : ""}"></a>`; });
  z.style.height = rangs * hr + 22 + "px"; z.innerHTML = `<svg><path d="${fils.join("")}" fill="none" stroke="#062a1d" stroke-width="2.4"/></svg>` + html; ampoules.clear(); for (const a of $$("a", z)) ampoules.set(a.dataset.id, a);
}

function filtrer() {
  const q = plat($("#q").value.trim()), mots = q.split(/\s+/).filter(Boolean); let n = 0;
  for (const t of TERMES) { const c = cartes.get(t.id), ok = (famille === "tout" || (famille === "video" ? t.video : t.famille === famille)) && mots.every((m) => t.index.includes(m)); c.el.hidden = !ok; if (ok) n++; }
  for (const s of $$(".famille")) s.hidden = !$$(".carte", s).some((c) => !c.hidden);
  $("#bilan").textContent = q || famille !== "tout" ? (n ? `${n} mot${n > 1 ? "s" : ""} trouvé${n > 1 ? "s" : ""}` : "") : ""; let v = $("#vide"); if (!n) { v ??= Object.assign(document.createElement("div"), { id: "vide", className: "vide" }); v.innerHTML = `<p>Aucun mot pour « ${ech($("#q").value)} ». Essaie avec ce que tu vois : « flou », « bord », « vite ».</p><button class="bouton or" type="button">Tout afficher</button>`; $("button", v).onclick = () => { $("#q").value = ""; choisir("tout"); }; $("#grille").append(v); } else v?.remove();
}
const choisir = (f) => { famille = f; for (const b of $$("#familles button")) { const oui = b.dataset.f === f; b.setAttribute("aria-pressed", String(oui)); if (oui) b.scrollIntoView({ block: "nearest", inline: "center" }); } filtrer(); };

const viser = () => { const id = decodeURIComponent(location.hash.slice(1)), c = cartes.get(id); $$(".carte.visee").forEach((x) => x.classList.remove("visee")); if (!c) return; if (c.el.hidden) { $("#q").value = ""; choisir("tout"); } c.el.classList.add("visee"); requestAnimationFrame(() => c.el.scrollIntoView({ block: "start", behavior: "instant" })); };

async function brancher(presentes) {
  const { moteur } = await kit();
  for (const t of TERMES) {
    const { el } = cartes.get(t.id), z = $(".scene", el), canvas = $("canvas", z), curseur = $(".glisse", el), auto = $(".auto", el), leg = $(".legende", el), et = $(".etat", el); let cote = null;
    const dire = (a) => { const c = a >= 0.5; if (c === cote) return; cote = c; z.classList.toggle("avec", c); et.textContent = c ? "Avec" : "Sans"; leg.innerHTML = `<b>${c ? "Avec" : "Sans"} :</b> ${ech(c ? t.avec : t.sans)}`; };
    const absente = (texte) => { z.classList.remove("charge"); $(".attente span", z).textContent = texte; $(".reglage", el).hidden = true; };
    if (!presentes.has(t.id)) { absente("La démo arrive bientôt"); vuA.observe(el); continue; }
    const v = moteur.ajouter(canvas, t.id, { surA: (a) => { curseur.value = a; dire(a); }, surEtat: (e) => { if (e === "prete") { z.classList.remove("charge"); $(".attente", z)?.remove(); et.hidden = false; dire(v.a); curseur.value = v.a; } else if (e === "absente" || e === "erreur") absente("La démo arrive bientôt"); } });
    const regler = (a) => { v.regler(a); auto.setAttribute("aria-pressed", "false"); allumer(t.id); };
    auDoigt(curseur, regler, () => v.a);
    $(".b0", el).onclick = () => { regler(0); curseur.value = 0; }; $(".b1", el).onclick = () => { regler(1); curseur.value = 1; };
    auto.onclick = () => { if (v.auto) { v.auto = false; auto.setAttribute("aria-pressed", "false"); } else { v.relancer(); auto.setAttribute("aria-pressed", "true"); } };
    canvas.onclick = () => { if (v.etat !== "prete") return; const a = v.a >= 0.5 ? 0 : 1; regler(a); curseur.value = a; }; // toucher l'image : sans <-> avec
    canvas._v = v; proche.observe(canvas); vu.observe(canvas); vuA.observe(el);
  }
}
const proche = new IntersectionObserver((E) => kit().then(({ moteur }) => E.forEach((e) => moteur.approcher(e.target._v, e.isIntersecting))), { rootMargin: "500px 0px" });
const vu = new IntersectionObserver((E) => kit().then(({ moteur }) => E.forEach((e) => moteur.montrer(e.target._v, e.isIntersecting))), { threshold: 0.12 });
// une ampoule s'allume quand on a vraiment regardé la carte (1,2 s à l'écran)
const minuteurs = new Map(), vuA = new IntersectionObserver((E) => { for (const e of E) { const id = e.target.id; if (e.intersectionRatio >= 0.55) minuteurs.get(id) ?? minuteurs.set(id, setTimeout(() => { minuteurs.delete(id); allumer(id); }, 1200)); else { clearTimeout(minuteurs.get(id)); minuteurs.delete(id); } } }, { threshold: [0, 0.55] });

(async () => {
  const lire = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); }), [lex, dem] = await Promise.all([lire("data/lexique.json"), lire("data/demos.json").catch(() => ({ demos: [] }))]); TERMES = lex.termes; const noms = Object.fromEntries(lex.familles.map((f) => [f.id, f.nom]));
  for (const t of TERMES) t.index = plat([t.mot, t.en, t.def, t.cles, t.sans, t.avec, noms[t.famille]].join(" "));
  $("#grille").innerHTML = lex.familles.map((f) => `<section class="famille" id="famille-${f.id}" style="--c:${COULEURS[f.id]}" aria-labelledby="f-${f.id}"><header><h3 id="f-${f.id}">${ech(f.nom)}</h3><p>${ech(f.phrase)}</p></header><div class="cartes">${TERMES.filter((t) => t.famille === f.id).map(carteHTML).join("")}</div></section>`).join("");
  for (const t of TERMES) { const el = document.getElementById(t.id); cartes.set(t.id, { t, el }); $(".dire .copier", el).onclick = (e) => copier(t.dire, e.currentTarget); $(".partage", el).onclick = (e) => copier(new URL("#" + t.id, location.href.split("#")[0]).href, e.currentTarget, "Lien copié"); }
  const chips = [["tout", "Tout", "#fde68a"], ["video", "Dans la vidéo", "#d63a43"], ...lex.familles.map((f) => [f.id, f.court, COULEURS[f.id]])]; $("#familles").innerHTML = chips.map(([id, nom, c]) => `<button type="button" data-f="${id}" style="--c:${c}" aria-pressed="${id === "tout"}">${ech(nom)}</button>`).join("");
  $("#familles").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; choisir(b.dataset.f); const y = $("#outils").offsetTop - 60; if (scrollY > y) scrollTo({ top: y, behavior: "instant" }); };
  let att; $("#q").oninput = () => { clearTimeout(att); att = setTimeout(filtrer, 60); }; addEventListener("keydown", (e) => { if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); $("#q").focus(); } });
  guirlande(); new ResizeObserver(guirlande).observe($("#guirlande")); allumees.forEach((id) => cartes.has(id) && allumer(id)); $("#allumees").textContent = [...allumees].filter((x) => cartes.has(x)).length;
  addEventListener("hashchange", viser); viser(); await brancher(new Set(dem.demos)); window.__page = { TERMES, cartes, O, kit };
})().catch((e) => { console.error(e); $("#bilan").textContent = "Le lexique n'a pas pu se charger. Recharge la page."; });
