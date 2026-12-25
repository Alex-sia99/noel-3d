/** LE CALENDRIER — 24 cases, 24 mots de 3D, et une 25e : le skill. Aucune bibliothèque, aucune 3D calculée ici : des vidéos déjà rendues.
 *  Un clip = une seule vidéo, le plan « sans » en haut, le même plan « avec » en bas. On dessine l'une, l'autre, ou les deux dans un canvas. */
import { FILM, monter } from "./film.js"; import { sonner } from "./son.js";
const $ = (s, r = document) => r.querySelector(s), racine = document.documentElement, calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const debout = matchMedia("(max-width: 899px), (max-aspect-ratio: 1/1), (max-height: 480px)"), affiche = matchMedia("(max-aspect-ratio: 1/1)");
const borne = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k, sortie = (u) => 1 - (1 - borne(u)) ** 3, hz = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
const typo = (s) => s.replace(/ ([:;!?»÷])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (\d{3}|[%°a-z]{1,3}\b)/gi, "$1\u00a0$2"), ech = (s) => typo(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------------------------------------------------------- ce que le visiteur a déjà ouvert */
const CLE = "noel24", garde = (() => { try { return JSON.parse(localStorage.getItem(CLE)) ?? {}; } catch { return {}; } })(), vus = new Set(garde.vus ?? []);
if (vus.size < 24) delete garde.skill; garde.v = 2; // le nom du cadeau ne se montre qu'une fois ouvert
const retenir = () => { try { localStorage.setItem(CLE, JSON.stringify({ ...garde, vus: [...vus] })); } catch { /* navigation privée */ } };

/** deux lecteurs qui se relaient : pendant qu'on regarde un clip, l'autre prépare déjà la première image du suivant */
let clip = $("#clip"), relais = $("#relais");
const son = sonner({ garde, retenir: () => retenir(), clip: () => clip });

/* ---------------------------------------------------------------- les cases */
const ORDRE = [7, 19, 2, 14, 23, 10, 5, 16, 21, 12, 1, 8, 24, 3, 17, 9, 20, 6, 13, 22, 4, 15, 18, 11];
const PAPIERS = ["vert", "creme", "bordeaux", "dore", "vert", "bordeaux", "dore", "bordeaux", "creme", "vert", "bordeaux", "creme", "dore", "vert", "creme", "dore", "vert", "bordeaux", "creme", "dore", "vert", "bordeaux", "dore", "creme"];
const MOTIFS = ["etoiles", "rayures", "flocons", "pois", "sapins", "croisillons", "flocons", "etoiles", "sapins", "pois", "rayures", "flocons", "rayures", "croisillons", "etoiles", "sapins", "flocons", "pois", "croisillons", "etoiles", "rayures", "sapins", "flocons", "pois"];
const FINAL = { n: 25, id: "final", ancre: "skill", mot: "Le skill", tape: "+ les 24 d'un coup", effet: "creation-3d, pour Claude Code.", cotes: ["Niveau 4", "Niveau 19"] };
/* étoiles, flocons et sapins, peints une fois par papier directement dans le fond de la porte */
{ const PLEIN = "<path fill='E' d='M12 3l2.6 5.6 6 .800-4.4 4.2 1.1 6L12 16.7l-5.3 2.9 1.100-6L3.4 9.4l6-.8zM35 28l1.9 4 4.400.600-3.2 3 .8 4.400-3.900-2.100-3.9 2.100.800-4.400-3.200-3 4.400-.6z'/>", dessins = { etoiles: [46, 46, PLEIN], flocons: [52, 52, "<path fill='none' stroke='E' stroke-width='2.2' stroke-linecap='round' d='M15 4v22M5.5 9.5l19 11M24.5 9.5l-19 11M12 6l3 3 3-3M12 24l3-3 3 3M39 32v14M33 35.5l12 7M45 35.5l-12 7'/>"], sapins: [48, 52, "<path fill='E' d='M13 3l7 10h-4l6 9H4l6-9H6zM11.5 22h3v4h-3zM36 29l6 8.5h-3.5l5 7.5h-15l5-7.5H30zM34.7 45h2.6v3.5h-2.6z'/>"] };
  const encres = [[".vert", "#d8ffe6", 0.2], [".bordeaux", "#ffd9c9", 0.2], [".dore", "#a34e00", 0.23], [".creme", "#1d6a48", 0.3], [".grand", "#ffc93c", 0.55]], feuille = document.createElement("style");
  feuille.textContent = encres.map(([q, e, o]) => Object.entries(dessins).map(([m, [w, h, d]]) => `${q} .${m}{--mo:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><g opacity='${o}'>${d.replace("E", e)}</g></svg>`)}")}`).join("")).join(""); document.head.append(feuille); }
const { mots } = await (await fetch("data/mots.json")).json(), TOUS = [...mots, FINAL], par = new Map(TOUS.map((m) => [m.ancre ?? m.id, m])), allure = new Map([[25, ["bordeaux", "etoiles"]]]);
const nomDe = (m) => `<b style="--l:${Math.max(...m.mot.split(/[ -]/).map((x) => x.length))}">${ech(m.mot)}</b>`;
const NOEUD = '<svg viewBox="0 0 420 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="or" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ffe48a"/><stop offset=".5" stop-color="#ffc93c"/><stop offset="1" stop-color="#e8981a"/></linearGradient></defs><g fill="url(#or)" stroke="#05060f" stroke-width="6" stroke-linejoin="round"><path d="M-10 142h440v58H-10z"/><path fill="#ffc93c" d="M181-10h58v420h-58z"/><path d="M204 178l-56 84 38-5 15 30 33-108zM216 178l56 84-38-5-15 30-33-108z"/><path d="M206 172C150 172 84 160 82 116 80 72 150 74 206 160zM214 172c56 0 122-12 124-56 2-44-68-42-124 44z"/><path fill="#c97d10" d="M186 158c-30-6-66-20-66-38 0-16 34-8 66 38zM234 158c30-6 66-20 66-38 0-16-34-8-66 38z"/><rect x="184" y="146" width="52" height="50" rx="14"/></g></svg>';
const porte = (n, motif) => `<span class="porte ${motif}"><span class="num">${n}</span></span>`;

$("#cases").innerHTML = ORDRE.map((n, i) => {
  const m = mots[n - 1], vu = vus.has(m.id); allure.set(n, [PAPIERS[i], MOTIFS[i]]);
  return `<li class="${[1, 4, 9, 12, 18, 21].includes(i) ? "neigeux" : ""}" style="--r:${((hz(i, 3) - 0.5) * 3.4).toFixed(2)}deg;--i:${i}"><button type="button" class="case ${PAPIERS[i]}${vu ? " vue" : ""}" data-ancre="${m.id}" aria-label="${vu ? ech(m.mot) + ", case " + n : "Case " + n}"><span class="dedans-case">${vu ? `<img src="clips/${m.id}-p.webp" alt="" decoding="async">${nomDe(m)}` : ""}</span>${porte(n, MOTIFS[i])}</button></li>`;
}).join("") + `<li class="grand" style="--i:26"><button type="button" class="case bordeaux" data-ancre="skill" ><span class="dedans-case"></span><span class="porte etoiles">${NOEUD}<span class="carte-skill"><b class="titre"></b></span></span></button></li>`;
const caseDe = (ancre) => $(`#cases [data-ancre="${ancre}"]`);
/** 24 cases et la surprise : 25 cadeaux */
const gagnes = () => vus.size + (garde.skill ? 1 : 0);
/** le grand cadeau : fermé tant qu'il reste une case, puis il s'illumine et s'ouvre */
const cadeau = caseDe("skill"), etiquette = $(".titre", cadeau), pret = () => !!garde.skill || vus.size >= 24, reste = () => `ncore ${24 - vus.size}\u00a0case${vus.size < 23 ? "s" : ""}`, suite = () => (pret() ? TOUS : mots);
const emballer = () => { if (garde.skill && !cadeau.classList.contains("vue")) { $(".dedans-case", cadeau).innerHTML = `<img src="clips/final.webp" alt="" decoding="async">${nomDe(FINAL)}`; cadeau.classList.add("vue"); } etiquette.textContent = "Surprise"; cadeau.classList.remove("dit"); cadeau.setAttribute("aria-label", garde.skill ? "Le skill creation-3d" : pret() ? "Ta surprise est prête" : `Surprise, e${reste()} à ouvrir`); $("#vers-skill").hidden = !garde.skill; };
const remuer = (images, ms) => (calme ? null : cadeau.animate(images, { duration: ms, easing: "ease-in-out" }));
const attendre25 = () => { son.bruit("remue"); etiquette.textContent = "E" + reste(); cadeau.classList.add("dit"); remuer([0, -4, 4, -3.5, 3, -1.5, 0].map((d) => ({ transform: `rotate(${d}deg)` })), 520); clearTimeout(cadeau._m); cadeau._m = setTimeout(emballer, 2400); };
const feter = () => { son.bruit("grelots"); remuer([0, -3, 3, -4, 4, -5, 5, 0].map((d, i) => ({ transform: `scale(${1 + i * 0.012}) rotate(${d}deg)` })), 1300); setTimeout(() => { if (!racine.classList.contains("dedans")) pousser(FINAL); }, calme ? 600 : 1300); };
const viser = () => { const m = par.get(decodeURIComponent(location.hash.slice(1))); return m === FINAL && !pret() ? undefined : m; };

$("#blocs").innerHTML = "<i></i>".repeat(25); const blocs = [...$("#blocs").children];
const compter = (saut) => { const n = gagnes(), s = n > 1 ? "x" : ""; $("#nb").textContent = n; $("#legende").innerHTML = `Cadeau${s}<em> ouvert${s && "s"}</em>`; blocs.forEach((b, i) => b.classList.toggle("on", i < 24 ? i < vus.size : !!garde.skill)); racine.classList.toggle("complet", vus.size >= 24); racine.classList.toggle("tout", !!garde.skill); emballer(); if (saut) son.gagner(n); if (saut && !calme) for (const e of [blocs[garde.skill && vus.size >= 24 ? 24 : vus.size - 1], $("#nb")]) e.animate([{ transform: "scale(1)" }, { transform: "scale(1.7)", offset: 0.3 }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,1.8,.4,1)" }); };
compter();

/* ---------------------------------------------------------------- ce qui coûte : une neige en un seul petit canvas, des boucles à 60 images/s, et un mode léger que la page prend seule */
const cadence = { n: 0, somme: 0, avant: 0, fini: false }, leger = () => racine.classList.contains("leger");
const alleger = () => { racine.classList.add("leger"); try { sessionStorage.setItem("leger", "1"); } catch { /* navigation privée */ } }; try { if (sessionStorage.getItem("leger")) { alleger(); cadence.fini = true; } } catch { /* navigation privée */ }
/** pendant chaque animation, par paquets de 40 images : au-delà de 22 ms de moyenne, la machine peine et la page s'allège (un iPhone en économie d'énergie se limite à 30 images/s sans peiner) */
const LENT = CSS.supports("-webkit-touch-callout", "none") ? 40 : 22, sonder = (now) => { if (cadence.fini) return; const e = now - cadence.avant; cadence.avant = now; if (e <= 0 || e > 400) return; cadence.somme += Math.min(e, 50); /* un accroc isolé ne compte pas pour une machine lente */ if (++cadence.n < 40) return; if (cadence.somme / 40 > LENT) { cadence.fini = true; alleger(); } cadence.n = cadence.somme = 0; };
const veiller = (now) => { sonder(now); if (!cadence.fini && racine.classList.contains("arrive")) requestAnimationFrame(veiller); };
const ciel = document.createElement("canvas"), gc = ciel.getContext("2d"), flocon = document.createElement("canvas"), FLOCONS = Array.from({ length: innerWidth < 700 ? 11 : 16 }, (_, i) => ({ x: hz(i, 1), d: (hz(i, 4) - 0.5) * 170, r: 5 + hz(i, 2) * 10, v: 1 / (8 + hz(i, 5) * 8), o: hz(i, 6) })); let tombe = 0, tarit = 0;
{ flocon.width = flocon.height = 32; const f = flocon.getContext("2d"), d = f.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0.35, "#fff"); d.addColorStop(1, "rgba(255,255,255,0)"); f.fillStyle = d; f.fillRect(0, 0, 32, 32); $("#neige").append(ciel); }
/** elle tombe 15 s, puis chaque flocon finit sa chute : au repos, la page ne calcule plus rien */
const neige = () => { tarit = performance.now() + 15000; if (!tombe && !calme) tombe = requestAnimationFrame(neiger); };
function neiger(now) { // 30 images par seconde ; elle s'arrête d'elle-même dès qu'on ne la voit plus
  tombe = 0; if (document.hidden || leger() || !racine.classList.contains("offert") || racine.classList.contains("dedans")) return;
  const w = innerWidth >> 1, h = innerHeight >> 1; if (ciel.width !== w || ciel.height !== h) { ciel.width = w; ciel.height = h; } gc.clearRect(0, 0, w, h);
  let reste = 0; for (const f of FLOCONS) { const tour = now / 1000 * f.v + f.o, u = tour % 1, t = f.r / 2; if (now > tarit && Math.floor(tour) > Math.floor(tarit / 1000 * f.v + f.o)) continue; reste++; gc.drawImage(flocon, f.x * w + (f.d * u) / 2, u * (h + 2 * t) - t * 1.5, t, t); }
  if (!reste) return;
  tombe = setTimeout(() => { tombe = requestAnimationFrame(neiger); }, 26);
}

/* ---------------------------------------------------------------- l'ouverture : le paquet, la lumière, le calendrier dedans */
const film = $("#film"), boucle = $("#boucle"), lumiere = $("#lumiere"), cinema = monter({ garde, retenir, petit: () => debout.matches || leger(), quitter: () => fermer() }); let parti = false, premiere = FILM && !garde.film, plusTard = null;
const eclairer = (images, ms, fill = "none") => (calme ? null : lumiere.animate(images, { duration: ms, easing: "ease-out", fill }));
const vider = (v) => { if (!v.hasAttribute("src")) return; v.onerror = v.onplaying = v.ontimeupdate = null; v.pause(); v.removeAttribute("src"); v.load(); }, calmer = () => { vider(boucle); racine.classList.remove("vivante"); }, eteindre = () => { vider(film); calmer(); };
const eclair = (suite) => { const plein = eclairer([{ opacity: 0 }, { opacity: 1 }], 350, "forwards"); setTimeout(() => { suite(); eclairer([{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }], 810); plein?.cancel(); }, calme ? 0 : 440); }; // la lumière tient tant que la page d'après n'est pas posée
/** le paquet est ouvert : la vidéo la première fois, le calendrier ensuite */
const entrer = () => { if (!premiere) return arriver(true); premiere = false; eteindre(); $("#accueil").inert = true; cinema.seance(() => eclair(() => arriver(true))); };
const arriver = (avecPluie) => {
  garde.ouvert = 1; retenir(); racine.classList.remove("ferme", "joue", "elan"); racine.classList.add("offert"); eteindre(); if (FILM) reprise = cinema.ranger(); if (plusTard) setTimeout(() => pousser(plusTard), 1500);
  if (avecPluie && !calme) { racine.classList.add("arrive"); requestAnimationFrame(veiller); setTimeout(() => racine.classList.remove("arrive"), 1700); } neige(); $("#cases .case").focus({ preventScroll: true, focusVisible: false }); amorcer();
};
const clipDe = (n) => `clips/${n}${affiche.matches ? "-v" : ""}.mp4`, preparer = () => { if (!film.src && racine.classList.contains("ferme")) { film.src = clipDe("ouverture"); film.preload = "auto"; } };
/** avant le clic la scène vit : une boucle posée sur l'image. L'ouverture ne se charge qu'une fois la boucle arrivée ; lecture refusée, l'image suffit */
const vivre = () => {
  if (parti) return; if (calme || leger() || navigator.connection?.saveData) return preparer(); boucle.src = clipDe("attente"); boucle.onplaying = () => { if (!parti) racine.classList.add("vivante"); }; boucle.onerror = preparer; setTimeout(preparer, 8000);
  boucle.ontimeupdate = () => { const b = boucle.buffered; if (b.length && b.end(b.length - 1) > boucle.duration - 0.3) preparer(); }; boucle.play().catch(preparer);
};
document.addEventListener("visibilitychange", () => { if (parti || !boucle.hasAttribute("src")) return; if (document.hidden) boucle.pause(); else boucle.play().catch(() => {}); });
$("#accueil").onclick = () => { // quoi que fasse le réseau, l'image bouge tout de suite et la lumière part au plus tard à 1,7 s
  if (parti) return; parti = true; if (!racine.classList.contains("vivante")) calmer(); if (premiere) cinema.armer(); if (calme) return entrer(); preparer(); racine.classList.add("elan"); let fait = false, joue = false;
  const finir = () => { if (fait) return; fait = true; eclair(entrer); setTimeout(() => { lumiere.style.background = ""; }, 1300); }; // la vidéo finit sur ce crème uni
  film.onplaying = () => { if (fait || joue) return; joue = true; son.bruit("cadeau"); lumiere.style.background = "#fff3d6"; racine.classList.add("joue"); setTimeout(calmer, 300); setTimeout(finir, ((film.duration || 3.5) - film.currentTime - 0.6) * 1000); if (!premiere) amorcer(); };
  film.onerror = finir; setTimeout(() => { if (!joue) finir(); }, 1700); film.play().catch(() => {});
};
if (racine.classList.contains("ferme")) (document.readyState === "complete" ? Promise.resolve() : new Promise((r) => addEventListener("load", r, { once: true }))).then(() => setTimeout(vivre, 100));

/* ---------------------------------------------------------------- le lecteur : une seule vidéo, deux moitiés, un canvas */
const calendrier = $("#calendrier"), salle = $("#salle"), plan = $("#plan"), secousse = $("#secousse"), toile = $("#toile"), g = toile.getContext("2d", { alpha: false }), regle = $("#regle"), dosage = $("#dosage"), eclats = $("#eclats"), gx = eclats.getContext("2d"), tapee = $("#tapee");
const VOL = 340, OUV = 550; // la mécanique de la vidéo, en millisecondes
/** mots où tout se joue à un instant du clip : le geste entier sans, puis il repart du début avec. Durées en secondes [sans, avec] avant la réglette */
const COUPS = { anticipation: [2.1, 2.7], "hit-stop": [1.45, 2], "impact-frame": [1.4, 2], "camera-shake": [1.3, 2.2], debris: [1.5, 2.2], ralenti: [1.4, 3.2], travelling: [1.6, 3], "dolly-zoom": [1.2, 3] };
/** le mot qui ne dure que quelques images : le film s'arrête dessus dès qu'on touche à la réglette, puis il repart */
const ARRET = { "impact-frame": 1.03 };
const relacher = () => { clearTimeout(J.repart); J.repart = 0; };
const figer = (ms) => { const a = ARRET[J.mot?.id]; if (!a || J.fixe) return; if (!J.repart) { clip.pause(); clip.currentTime = a; } clearTimeout(J.repart); J.repart = setTimeout(() => { J.repart = 0; if (J.ouverte) clip.play().catch(() => {}); }, ms); };
const montrer = (oui) => { J.ouverte = oui; salle.classList.toggle("ouverte", oui); };
const J = { ouverte: false, mot: null, jeton: 0, mode: "", k: 0, p: 0.5, anime: false, fixe: null, W: 0, H: 0, t0: 0 };
const suivant = { ancre: null, url: null, jeton: 0 };

let enCours = null;
/** le clip d'après arrive en entier pendant qu'on regarde celui-ci */
async function precharger(m) {
  if (enCours === null && clip.src.endsWith(`/${m.id}.mp4`)) return; if (navigator.connection?.saveData || suivant.ancre === m.id) return; oublier(); suivant.ancre = m.id; const j = ++suivant.jeton;
  try { const r = await fetch(`clips/${m.id}.mp4`, { priority: "low" }); if (!r.ok) return; const b = await r.blob(); if (j !== suivant.jeton) return; suivant.url = URL.createObjectURL(b); if (!leger()) { relais.preload = "auto"; relais.src = suivant.url; } } catch { /* il se chargera à l'ouverture */ }
}
/** la souris ou le doigt se pose sur une case : son clip part tout de suite */
const flairer = (e) => { const b = e.target.closest?.(".case"); clearTimeout(flairer.t); if (!b) return; flairer.t = setTimeout(() => { const m = b.id ? J.mot && voisin(J.mot, b.id) : par.get(b.dataset.ancre); if (m && m !== J.mot && (m !== FINAL || pret()) && (!J.ouverte || J.pose)) precharger(m); }, e.pointerType === "mouse" ? 90 : 0); };
const oublier = () => { vider(relais); if (suivant.url) URL.revokeObjectURL(suivant.url); suivant.url = suivant.ancre = null; suivant.jeton++; };
/** le clip de la première case fermée est prêt avant qu'on la choisisse */
let amorce = 0; const amorcer = () => { if (amorce++ || leger()) return; const m = mots.find((x) => !vus.has(x.id)); if (m && !J.ouverte && !J.jeton) precharger(m); };
const charger = (m) => {
  decharger(); son.poser(m.id); J.fixe = null; g.fillStyle = "#0a0e24"; g.fillRect(0, 0, toile.width, toile.height); if (suivant.ancre === m.id && suivant.url) { enCours = suivant.url; suivant.url = suivant.ancre = null; if (relais.src === enCours) { [clip, relais] = [relais, clip]; [clip.id, relais.id] = ["clip", "relais"]; } else clip.src = enCours; } else { oublier(); clip.src = `clips/${m.id}.mp4`; }
  const image = () => { if (!clip.getAttribute("src") || J.mot !== m) return; const i = new Image(); i.onload = () => { if (J.mot === m) { J.fixe = i; dessiner(); } }; i.src = `clips/${m.id}.webp`; };
  const lire = () => clip.play().catch((e) => { if (e.name === "NotAllowedError") image(); }); // téléphone en économie d'énergie : l'image et la fiche
  const secours = () => { if (J.mot !== m) return; if (!enCours) return image(); URL.revokeObjectURL(enCours); enCours = null; clip.src = `clips/${m.id}.mp4`; lire(); }; // Safari iOS 15 et 17.4 lisent mal une vidéo déjà en mémoire : on la reprend au réseau
  clip.onerror = secours; if (enCours) { const u = enCours; setTimeout(() => { if (enCours === u && clip.readyState < 3) secours(); }, 900); } lire();
};
const decharger = () => { relacher(); clip.onerror = null; clip.pause(); if (clip.hasAttribute("src")) { clip.removeAttribute("src"); clip.load(); } if (enCours) { URL.revokeObjectURL(enCours); enCours = null; } };

const moitie = (bas, x0, x1) => {
  const { W, H } = J, vw = clip.videoWidth, vh = clip.videoHeight / 2; let sh = vh - 2, sw = (sh * W) / H; if (sw > vw) { sw = vw; sh = (sw * H) / W; }
  g.drawImage(clip, (vw - sw) / 2 + sw * x0, (vh - sh) / 2 + (bas ? vh : 0), sw * (x1 - x0), sh, W * x0, 0, W * (x1 - x0), H);
};
function dessiner() {
  const { W, H } = J; if (!W) return;
  if (J.fixe) { const i = J.fixe, sw = Math.min(i.width, (i.height * W) / H); g.drawImage(i, (i.width - sw) / 2, 0, sw, i.height, 0, 0, W, H); return; }
  if (clip.readyState < 2 || !clip.videoWidth) return;
  if (J.mode === "avec") { const p = J.p; if (p < 0.999) moitie(true, p, 1); if (p > 0.001) moitie(false, 0, p); return; }
  moitie(false, 0, 1); if (J.mode !== "bulle") return;
  // la bulle : départ sec, arrivée douce, un bord de lumière qui s'éteint
  const k = J.k, x = W * 0.5, y = H * 0.46, r = (Math.hypot(W / 2, H * 0.54) + 40) * (1 - (1 - k) ** 2.2); if (r < 2) return;
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.clip(); moitie(true, 0, 1); g.restore(); const o = Math.min(1, 1.5 * (1 - k)), e = W / 1280;
  g.beginPath(); g.arc(x, y, r, 0, 6.2832); for (const [l, c] of [[46, `rgba(255,190,60,${0.25 * o})`], [22, `rgba(255,214,110,${0.6 * o})`], [8, `rgba(255,255,240,${o})`]]) { g.lineWidth = l * e * (1.25 - 0.6 * k); g.strokeStyle = c; g.stroke(); }
}
const placerRegle = () => { regle.style.transform = `translateX(${(J.p * J.lw).toFixed(1)}px)`; };
/** la réglette et son image, ensemble, 60 fois par seconde au plus, et seulement si elle a bougé */
let prevu = 0, peint = 0; const peindre = () => { if (!prevu) prevu = requestAnimationFrame(peins); }, peins = (now) => { if (now - peint < 14) { prevu = requestAnimationFrame(peins); return; } prevu = 0; peint = now; placerRegle(); if (!J.anime) dessiner(); };
const regler = (p, main) => { J.p = borne(p); if (J.anime) placerRegle(); else peindre(); if (main) { J.glisse = 0; dosage.value = Math.round(J.p * 100); figer(1200); } dosage.setAttribute("aria-valuetext", `avec sur ${Math.round(100 - J.p * 100)} % de l'image`); };

const compte = clip.requestVideoFrameCallback ? (v, f) => v.requestVideoFrameCallback(f) : (v, f) => requestAnimationFrame(f);
/** une boucle par lecteur : elle s'arrête dès que l'autre a pris le relais */
const suivre = () => { const v = clip; if (J.suit === v) return; J.suit = v; const image = () => { if (J.suit !== v || v !== clip) return; J.pair = !J.pair; J.neuve = true; if (!J.anime && (J.pair || v.requestVideoFrameCallback)) dessiner(); if (J.ouverte) compte(v, image); else J.suit = null; }; compte(v, image); };

/* ---------------------------------------------------------------- le mot qui part, l'éclat */
/** le canvas des éclats n'existe que pendant le spectacle */
const ouvrirEclats = () => { J.e = Math.min(1, 960 / innerWidth); const w = Math.round(innerWidth * J.e), h = Math.round(innerHeight * J.e); if (eclats.width !== w || eclats.height !== h) { eclats.width = w; eclats.height = h; } }, fermerEclats = () => { eclats.style.visibility = "hidden"; if (eclats.width) eclats.width = eclats.height = 0; };
const viderEclats = () => { gx.setTransform(1, 0, 0, 1, 0, 0); gx.clearRect(0, 0, eclats.width, eclats.height); };
function vol(u) {
  const { de: a, vers: b, S } = J, m = [mix(a[0], b[0], 0.45) - 120 * S, Math.min(a[1], b[1]) - 60 * S], en = (k) => { const q = borne(k) ** 1.5, p = 1 - q; return [p * p * a[0] + 2 * p * q * m[0] + q * q * b[0], p * p * a[1] + 2 * p * q * m[1] + q * q * b[1]]; };
  const [x, y] = en(u), R = mix(26, 42, u) * S, T = []; for (let i = 1; i < 17; i++) if (u - i * 0.03 > -0.02) T.push([...en(u - i * 0.03), 1 - i / 17]);
  gx.lineCap = "round"; T.forEach(([tx, ty, f], i) => { const [px, py] = i ? T[i - 1] : [x, y]; for (const [l, c] of [[3.6, `rgba(255,171,31,${0.28 * f})`], [1.6, `rgba(255,217,107,${0.85 * f})`]]) { gx.lineWidth = R * l * f; gx.strokeStyle = c; gx.beginPath(); gx.moveTo(px, py); gx.lineTo(tx, ty); gx.stroke(); } gx.fillStyle = `rgba(255,244,201,${0.9 * f})`; gx.beginPath(); gx.arc(tx + (hz(i, 1) - 0.5) * 90 * S, ty + (hz(i, 41) - 0.5) * 90 * S, (2 + 6 * f * hz(i, 9)) * S, 0, 6.2832); gx.fill(); });
  const d = gx.createRadialGradient(x, y, 0, x, y, R * 2.6); d.addColorStop(0, "rgba(255,226,138,.95)"); d.addColorStop(1, "rgba(255,178,30,0)"); gx.fillStyle = d; gx.beginPath(); gx.arc(x, y, R * 2.6, 0, 6.2832); gx.fill();
  gx.fillStyle = "#ffdf7e"; gx.strokeStyle = "#05060f"; gx.lineWidth = 5 * S; gx.beginPath(); gx.arc(x, y, R, 0, 6.2832); gx.fill(); gx.stroke(); gx.lineWidth = 9 * S; gx.beginPath(); gx.moveTo(x - R / 2, y); gx.lineTo(x + R / 2, y); gx.moveTo(x, y - R / 2); gx.lineTo(x, y + R / 2); gx.stroke();
}
function eclat(u) {
  const { vers: [x, y], S } = J, k = sortie(u), o = (1 - u) ** 1.4, r = mix(80, 300, k) * S, d = gx.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(255,255,255,${o})`); d.addColorStop(0.4, `rgba(255,242,189,${0.8 * o})`); d.addColorStop(1, "rgba(255,194,46,0)"); gx.fillStyle = d; gx.beginPath(); gx.arc(x, y, r, 0, 6.2832); gx.fill(); gx.lineCap = "round"; gx.globalAlpha = o; gx.lineWidth = (8 * (1 - k) + 2) * S;
  for (let i = 0; i < 18; i++) { const h = ((i + hz(i, 8) * 0.7) / 18) * 6.2832, a = mix(70, 250 + 170 * hz(i, 15), k) * S, l = (30 + 70 * hz(i, 11) * (1 - k)) * S; gx.strokeStyle = i % 3 ? "#ffe07a" : "#fff"; gx.beginPath(); gx.moveTo(x + Math.cos(h) * a, y + Math.sin(h) * a); gx.lineTo(x + Math.cos(h) * (a + l), y + Math.sin(h) * (a + l)); gx.stroke(); } gx.globalAlpha = 1;
}

/* ---------------------------------------------------------------- le déroulé d'une case */
const geo = () => innerWidth + "x" + innerHeight + (J.mot === FINAL);
const recadrer = () => { mesurer(); plan.style.transform = salle.classList.contains("cinema") ? J.large : "none"; void plan.offsetWidth; plan.style.transition = ""; };
const mesurer = () => { // la place finale du plan, puis de quoi l'étirer à tout l'écran pendant le spectacle : une fois par taille d'écran
  plan.style.transition = "none"; plan.style.transform = "none"; const b = plan.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, h = debout.matches ? 0 : 1, s = h ? Math.min(Math.max(vw / b.width, vh / b.height), 1.25 * Math.min(vw / b.width, vh / b.height)) : 1, cy = h ? vh / 2 : vh * 0.46;
  J.large = `translate(${(vw / 2 - b.left - b.width / 2).toFixed(1)}px,${(cy - b.top - b.height / 2).toFixed(1)}px) scale(${s.toFixed(4)})`; J.vers = [vw / 2, cy - 0.04 * b.height * s]; J.S = Math.min(1.15, Math.max(0.55, Math.min(vw, vh * 1.3) / 1200));
  const e = Math.min(debout.matches ? 2 : 1.5, devicePixelRatio || 1), W = Math.min(leger() ? 960 : 1280, Math.round(b.width * e)), H = Math.round((W * b.height) / b.width); if (toile.width !== W || toile.height !== H) { toile.width = W; toile.height = H; } J.W = W; J.H = H; J.lw = b.width;
  J.tel = debout.matches && vh >= 480; J.place = J.tel ? vw - 28 : b.width * 0.9; J.geo = geo(); const haut = h ? $("#hud").offsetHeight * 1.12 : 0;
  plan.style.setProperty("--g", h ? `translate(${((22 - (vw / 2 - (b.width * s) / 2)) / s - b.width * 0.026).toFixed(1)}px,${((haut - (cy - (b.height * s) / 2)) / s - b.height * 0.04).toFixed(1)}px)` : "none");
};
const habiller = () => {
  salle.classList.toggle("cadeau", J.mot === FINAL); if (J.geo !== geo()) recadrer(); const { tel, place } = J, grand = !debout.matches && J.lw, taille = (txt, police, plus) => { gx.font = police.replace("%", "100px"); return (place - 2) / (gx.measureText(typo(txt)).width / 100 + plus); }; // la vraie largeur du texte, sans mise en page
  plan.style.setProperty("--te", Math.min(grand ? Math.max(14, grand * 0.023) : 23, taille(J.mot.effet, "600 % Barlow", 1.62 + 0.016 * J.mot.effet.length)).toFixed(1) + "px"); plan.style.setProperty("--t", Math.min(tel ? 50 : grand ? grand * 0.06 : 60, taille("+ " + J.mot.mot.toUpperCase(), "700 % Fredoka", 0.14 + 0.019 * (J.mot.mot.length + 2) + 0.12 * J.mot.mot.split(" ").length) * (tel ? 1 : 0.86)).toFixed(1) + "px");
};
const spectacle = (oui) => { salle.classList.toggle("cinema", oui); plan.style.transform = oui ? J.large : "none"; };

function lancer() {
  const coup = COUPS[J.mot.id]; J.sans = coup ? coup[0] * 1000 : 1200; J.imp = J.sans + VOL; J.fin = J.imp + (coup ? coup[1] * 1000 : debout.matches ? 1200 : 1500);
  J.t0 = 0; J.mode = "sans"; J.k = 0; J.parti = J.touche = J.pose = false; J.glisse = 0; J.lettres = -1; J.entree = false; J.prochain = 0; relacher(); if (!calme && !leger()) ouvrirEclats(); salle.classList.remove("claque", "ecrit", "entree"); salle.classList.add("avant"); spectacle(true); suivre();
  if (calme) { J.p = 0.5; return poser(); } if (!J.anime) { J.anime = true; J.jetonAnime = J.jeton; requestAnimationFrame(tic); }
}
/** un cadeau déjà ouvert s'affiche tout de suite, réglette au milieu ; « Rejouer » relance le spectacle */
function montrerVite() {
  const m = J.mot; J.t0 = performance.now(); J.k = 1; J.p = 0; J.mode = "avec"; J.parti = J.touche = true; J.pose = false; J.glisse = 0; relacher(); salle.classList.remove("avant", "ecrit", "entree"); salle.classList.add("claque"); suivre();
  if (clip.readyState < 3) { salle.classList.add("charge"); clip.addEventListener("playing", () => { if (J.mot === m) { salle.classList.remove("charge"); son.passer(); } }, { once: true }); } else { salle.classList.remove("charge"); son.passer(); } poser(0, true);
}
const connu = (m) => (m === FINAL ? !!garde.skill : vus.has(m.id));
function tic(now) {
  if (!J.ouverte) { J.anime = false; return; } const m = J.mot; sonder(now);
  if (now < J.prochain - 3) return requestAnimationFrame(tic); J.prochain = Math.max(J.prochain + 16.67, now); // un écran à 144 Hz n'a pas besoin de 144 dessins
  if (!J.t0) { // on attend la première image, puis tout part ensemble
    if (J.fixe) { J.anime = false; toucher(); return poser(); } if (clip.readyState < 3) { salle.classList.add("charge"); return requestAnimationFrame(tic); } salle.classList.remove("charge"); if (clip.currentTime > 0.6) clip.currentTime = 0; if (clip.paused) clip.play().catch(() => {}); J.t0 = now; salle.classList.add("ecrit");
  }
  const t = now - J.t0;
  if (!J.pose) {
    if (!J.parti) { const txt = m.tape ?? "+ " + m.mot.toLowerCase(), n = Math.floor(borne((t - 140) / 640) * txt.length); if (n !== J.lettres) { if (n > 0) son.bruit("frappe", 0.6 + 0.4 * hz(n, 7), 0.9 + 0.2 * hz(n, 3)); J.lettres = n; tapee.textContent = txt.slice(0, n); } if (t > J.sans - 240 && !J.entree) { J.entree = true; salle.classList.add("entree"); } }
    if (t >= J.sans && !J.parti) { J.parti = true; son.bruit("vol"); const b = $("#tape").getBoundingClientRect(); J.de = [b.left + Math.min(b.width * 0.5, 150), b.top + b.height * 0.62]; eclats.style.visibility = "inherit"; salle.classList.remove("ecrit", "entree"); }
    if (leger()) { /* sans éclats */ } else if (J.parti && t < J.imp + 360) { viderEclats(); gx.setTransform(J.e, 0, 0, J.e, 0, 0); if (t < J.imp) vol((t - J.sans) / VOL); else eclat(borne((t - J.imp) / 340)); } else if (eclats.width && t >= J.imp + 360) fermerEclats();
    if (t >= J.imp) {
      if (!J.touche) { toucher(); if (COUPS[m.id] && !J.fixe) clip.currentTime = 0; } J.k = borne((t - J.imp) / OUV); J.mode = J.k < 1 ? "bulle" : "avec"; J.p = 0;
      const a = borne(1 - (t - J.imp) / 320), f = a * a * 11 * J.S; secousse.style.transform = a > 0 && !leger() ? `translate(${(Math.sin(t * 0.09) * f).toFixed(1)}px,${(Math.cos(t * 0.117) * f).toFixed(1)}px)` : "";
    }
    if (t >= J.fin) poser(t);
  } else if (J.glisse) { const u = (t - J.glisse) / 900; if (u >= 0) regler(0.5 * (u < 1 ? 1 - (1 - borne(u)) ** 3 : 1)); if (u >= 1) { J.glisse = 0; dosage.value = 50; } }
  if (J.neuve || J.mode === "bulle" || J.glisse) { J.neuve = false; dessiner(); }
  if (J.pose && !J.glisse) { J.anime = false; return; } requestAnimationFrame(tic);
}
/** la vignette et le mot derrière la porte */
function garnir(m) { const c = caseDe(m.id), d = $(".dedans-case", c); if (d.firstChild) return; c.setAttribute("aria-label", `${typo(m.mot)}, case ${m.n}`); d.innerHTML = `<img src="clips/${m.id}-p.webp" alt="" decoding="async">${nomDe(m)}`; }
/** le mot a touché l'image : il est gagné */
function toucher() { son.bruit("eclat"); queueMicrotask(son.passer); // le clip vient de repartir du début : son bruit se cale dessus
  J.touche = true; J.mode = J.fixe ? "avec" : "bulle"; salle.classList.remove("avant"); salle.classList.add("claque"); const m = J.mot, neuf = m.n < 25 && !vus.has(m.id); if (!neuf) return;
  vus.add(m.id); retenir(); setTimeout(() => compter(true), 120); setTimeout(() => garnir(m), 900); if (vus.size === 24) voisins(m);
}
/** fin du spectacle : le plan se range, la fiche arrive, la réglette glisse jusqu'au milieu */
function poser(t = 0, vite) {
  J.pose = true; if (!J.touche) toucher(); J.mode = "avec"; secousse.style.transform = ""; fermerEclats(); salle.classList.remove("ecrit", "entree"); if (!vite) salle.classList.remove("charge"); spectacle(false); regle.style.display = J.fixe ? "none" : ""; figer(2600); if (calme || J.fixe) regler(J.fixe ? 0 : 0.5); else { J.p = 0; J.glisse = t + 420; placerRegle(); if (!J.anime) { J.anime = true; requestAnimationFrame(tic); } }
  const j = J.jeton, m = J.mot; setTimeout(() => { if (j === J.jeton && J.ouverte) precharger(voisin(m, "apres")); }, vite ? 500 : 900); // une fois le plan rangé
}
const voisin = (m, id) => { const l = suite(), k = l.length; return l[id === "avant" ? (m.n + k - 2) % k : m.n % k]; };
const voisins = (m) => { for (const id of ["avant", "apres"]) { const v = voisin(m, id), b = $("#" + id), [p, mo] = allure.get(v.n); b.className = `case mini ${p}`; b.innerHTML = porte(v.n, mo); b.setAttribute("aria-label", v.n < 25 ? `Case ${v.n}` : "La surprise"); } };
for (const id of ["avant", "apres"]) $("#" + id).onclick = () => voisine(voisin(J.mot, id));
$("#rejouer").onclick = () => { if (J.fixe) charger(J.mot); else { clip.currentTime = 0; clip.play().catch(() => {}); } lancer(); }; // après un refus, ce toucher débloque la vidéo

/* ---------------------------------------------------------------- la fiche */
const DIRE_SKILL = "Installe le skill creation-3d du dépôt https://github.com/Alex-sia99/noel-3d dans .claude/skills, puis rends-moi son film d'exemple.";
const bloc = (titre, texte) => `<section class="prompt"><h3>${titre}</h3><button type="button" class="touche petite" data-copie="${texte.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}">Copier</button><p>${ech(texte).replace(/https:\S+/, "<span>$&</span>")}</p></section>`;
function remplir(m) {
  $("#mot").textContent = "+ " + typo(m.mot); $("#effet").textContent = typo(m.effet); toile.setAttribute("aria-label", `${m.mot} : le même plan, sans à gauche de la réglette, avec à droite.`);
  $("#corps").innerHTML = m.n < 25 ? `${bloc("À dire à l'IA", m.dire)}<section class="reglages"><h3>Réglages de départ</h3><ul>${m.reglages.map((r) => { const i = r.indexOf(" : "); return `<li>${i > 0 ? `<em>${ech(r.slice(0, i))}</em> ${ech(r.slice(i + 3))}` : ech(r)}</li>`; }).join("")}</ul></section>`
    : `<div class="don"><a class="touche" href="https://github.com/Alex-sia99/noel-3d" rel="noopener">Le voir sur GitHub</a></div>${bloc(typo("Colle ce prompt dans Claude Code :"), DIRE_SKILL)}<p class="marque">Système IA</p>`;
  $("#corps").scrollTop = 0; voisins(m); if (m === FINAL && !garde.skill) { garde.skill = 1; retenir(); setTimeout(() => compter(true), 700); }
  const [sans, avec] = m.cotes ?? ["Sans", "Avec"]; $(".cote.sans").textContent = sans; $(".cote.avec").textContent = avec;
}
$("#corps").addEventListener("click", async (e) => {
  const b = e.target.closest("[data-copie]"); if (!b) return; let ok = true; try { await navigator.clipboard.writeText(b.dataset.copie); } catch { const t = document.createElement("textarea"); t.value = b.dataset.copie; t.style.cssText = "position:fixed;opacity:0"; salle.append(t); t.select(); ok = document.execCommand("copy"); t.remove(); }
  b.textContent = ok ? "Copié" : "À la main"; b.classList.toggle("fait", ok); clearTimeout(b._m); b._m = setTimeout(() => { b.textContent = "Copier"; b.classList.remove("fait"); }, 1700);
});

/* ---------------------------------------------------------------- ouvrir, changer, fermer */
const chemin = (c) => { const r = c.getBoundingClientRect(); return `translate(${r.left}px,${r.top}px) scale(${r.width / innerWidth},${r.height / innerHeight})`; };
async function ouvrir(m, { vite = false } = {}) {
  const j = ++J.jeton, c = caseDe(m.ancre ?? m.id), doux = !calme && !vite, su = connu(m); J.mot = m; charger(m); racine.classList.add("dedans"); if (!vite) son.bruit("porte"); if (doux) c.classList.add("pousse");
  await dormir(doux ? 60 : 0); if (j !== J.jeton) return; remplir(m); habiller(); if (doux) { await dormir(170); if (j !== J.jeton) return; } // un petit travail à la fois : la porte pivote sans accroc
  const d = chemin(c); plan.style.transition = "none"; montrer(true); if (vite) { J.mode = "avec"; J.p = 0; J.t0 = performance.now(); J.touche = false; suivre(); poser(0); } else if (su) montrerVite(); else lancer(); salle.focus({ preventScroll: true });
  requestAnimationFrame(() => { plan.style.transition = ""; }); if (calme) return; if (!leger()) eclairer([{ opacity: 0.95 }, { opacity: 0.8, offset: 0.35 }, { opacity: 0 }], 620); salle.animate(leger() ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: d, opacity: 0.4 }, { opacity: 1, offset: 0.3 }, { transform: "none", opacity: 1 }], { duration: leger() ? 180 : 400, easing: "cubic-bezier(.3,.8,.2,1)" });
}
async function voisine(m) {
  if (!J.ouverte) return; const j = ++J.jeton, su = connu(m), avant = J.mot, c = caseDe(avant.ancre ?? avant.id); c.classList.remove("pousse"); if (vus.has(avant.id)) { garnir(avant); c.classList.add("vue"); }
  history.replaceState({ case: 1 }, "", "#" + (m.ancre ?? m.id)); J.mot = m; charger(m); son.bruit("page"); if (!leger()) eclairer([{ opacity: su ? 0.5 : 0.9 }, { opacity: 0 }], su ? 260 : 420); if (su) { remplir(m); habiller(); montrerVite(); return; } lancer(); await dormir(30); if (j === J.jeton) { remplir(m); await dormir(0); if (j === J.jeton) habiller(); }
}
async function ranger() {
  if (!J.ouverte && !racine.classList.contains("dedans")) return; const j = ++J.jeton, m = J.mot, c = caseDe(m.ancre ?? m.id); for (const x of document.querySelectorAll(".pousse")) x.classList.remove("pousse"); if (vus.has(m.id)) { garnir(m); c.classList.add("vue"); } racine.classList.remove("dedans"); son.bruit("referme"); c.scrollIntoView({ block: "nearest" });
  clip.pause(); if (!calme && J.ouverte) await salle.animate(leger() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "none", opacity: 1 }, { opacity: 1, offset: 0.6 }, { transform: chemin(c), opacity: 0 }], { duration: leger() ? 140 : 300, easing: "cubic-bezier(.5,0,.6,1)", fill: "none" }).finished.catch(() => {});
  if (j !== J.jeton) return; montrer(false); fermerEclats(); decharger(); oublier(); neige(); salle.classList.remove("claque", "ecrit", "entree"); salle.classList.add("avant"); spectacle(true); c.focus({ preventScroll: true }); if (pret() && !garde.skill) setTimeout(feter, 350);
}
/** revoir la vidéo */
let reprise = 0, dOu = null;
const projeter = () => { oublier(); decharger(); racine.classList.add("dedans", "projete"); calendrier.inert = $("#hud").inert = true; cinema.revoir(reprise); };
const rembobiner = () => { reprise = cinema.ranger(); racine.classList.remove("dedans", "projete"); calendrier.inert = $("#hud").inert = false; neige(); (dOu ?? $("#cases .case")).focus({ preventScroll: true }); };
if (FILM) { racine.classList.add("avecfilm"); for (const b of document.querySelectorAll("[data-video]")) { b.hidden = false; b.onclick = (e) => { e.preventDefault(); if (racine.classList.contains("dedans")) return; dOu = b; history.pushState({ case: 1 }, "", "#video"); projeter(); }; } }
const pousser = (m, o) => { if (racine.classList.contains("dedans")) return; history.pushState({ case: 1 }, "", "#" + (m.ancre ?? m.id)); ouvrir(m, o); };
const fermer = () => { if (history.state?.case) history.back(); else { history.replaceState(null, "", location.pathname + location.search); ranger(); } };
addEventListener("popstate", async () => { if (racine.classList.contains("ferme")) return; const a = location.hash.slice(1), m = viser(), enSalle = racine.classList.contains("projete"); if (FILM && a === "video") { if (!enSalle) { await ranger(); projeter(); } return; } if (enSalle) { rembobiner(); if (!m) return; } if (m) { if (racine.classList.contains("dedans")) { if (m !== J.mot) voisine(m); } else ouvrir(m); } else ranger(); });
$("#cases").addEventListener("click", (e) => { const b = e.target.closest(".case"); if (b === cadeau && !pret()) attendre25(); else if (b) pousser(par.get(b.dataset.ancre)); });
$("#vers-skill").onclick = (e) => { e.preventDefault(); pousser(FINAL, { vite: true }); }; $("#fermer").onclick = $("#maison").onclick = fermer;
for (const [q, e] of [["#cases", "pointerover"], ["#pas", "pointerover"], ["#cases", "pointerdown"]]) $(q).addEventListener(e, flairer, { passive: true });

/* le doigt, la souris, le clavier */
let prise = null;
secousse.addEventListener("pointerdown", (e) => { if (e.button) return; prise = { x: e.clientX, y: e.clientY, sens: "" }; });
secousse.addEventListener("pointermove", (e) => {
  if (!prise) return; const dx = e.clientX - prise.x, dy = e.clientY - prise.y; if (!prise.sens && Math.hypot(dx, dy) > 7) { prise.sens = Math.abs(dx) > Math.abs(dy) ? "h" : "v"; if (prise.sens === "h" && J.pose) secousse.setPointerCapture(e.pointerId); }
  if (prise.sens === "h" && J.pose && !J.fixe) { const r = secousse.getBoundingClientRect(); regler((e.clientX - r.left) / r.width, true); }
});
secousse.addEventListener("pointerup", (e) => { const p = prise; prise = null; if (!p || p.sens) return; if (!J.pose) { if (J.t0) { if (!J.touche) toucher(); poser(performance.now() - J.t0); } } else if (!J.fixe) { const r = secousse.getBoundingClientRect(); regler((e.clientX - r.left) / r.width, true); } });
secousse.addEventListener("touchstart", (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // reprendre la réglette au bord gauche n'est pas un retour arrière d'iOS
secousse.addEventListener("pointercancel", () => { prise = null; }); dosage.oninput = () => regler(dosage.value / 100, true);
let doigt = null; // vers le haut : fermer ; sur le côté, hors de l'image : la case voisine
salle.addEventListener("touchstart", (e) => { doigt = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, image: secousse.contains(e.target), corps: $("#corps").contains(e.target) } : null; }, { passive: true });
salle.addEventListener("touchend", (e) => {
  if (!doigt) return; const d = doigt, dx = e.changedTouches[0].clientX - d.x, dy = e.changedTouches[0].clientY - d.y, k = $("#corps"); doigt = null; const bout = k.scrollHeight <= k.clientHeight + 2;
  if (dy < -70 && -dy > Math.abs(dx) * 1.5 && (!d.corps || bout)) fermer(); else if (!d.image && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.7) $(dx < 0 ? "#apres" : "#avant").click();
}, { passive: true });
addEventListener("keydown", (e) => { if (!J.ouverte || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === "Escape") { e.preventDefault(); fermer(); } else if (e.key === "Tab") { const l = [$("#fermer"), ...salle.querySelectorAll("button, a, input")], i = l.indexOf(document.activeElement); e.preventDefault(); l[i < 0 ? 0 : (i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus(); } else if (document.activeElement !== dosage && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); $(e.key === "ArrowRight" ? "#apres" : "#avant").click(); } });
addEventListener("resize", () => { if (!J.ouverte) return; J.geo = ""; habiller(); if (eclats.width) ouvrirEclats(); placerRegle(); dessiner(); });
document.addEventListener("visibilitychange", () => { neige(); if (!J.ouverte) return; if (document.hidden) clip.pause(); else clip.play().catch(() => {}); });

/* lien direct vers une case : le bouton retour du navigateur mène au calendrier */
const direct = viser(), attend = racine.classList.contains("ferme"); if (attend) plusTard = direct; if (attend || (!direct && location.hash === "#skill")) history.replaceState(null, "", location.pathname + location.search); if (direct && !attend) { history.replaceState(null, "", location.pathname + location.search); history.pushState({ case: 1 }, "", "#" + (direct.ancre ?? direct.id)); ouvrir(direct, { vite: direct === FINAL }); }
if (FILM && !attend && location.hash === "#video") { history.replaceState(null, "", location.pathname + location.search); history.pushState({ case: 1 }, "", "#video"); projeter(); }
/* au repos : polices, mise en page et traits déjà chauds avant la première case */
const repos = (f) => (window.requestIdleCallback ?? ((g) => setTimeout(g, 200)))(f, { timeout: 2500 });
if (racine.classList.contains("offert")) addEventListener("load", () => setTimeout(amorcer, 900), { once: true }); if (document.readyState === "complete" && racine.classList.contains("offert")) setTimeout(amorcer, 900);
repos(() => { if (J.mot) return; J.mot = mots[0]; remplir(J.mot); repos(() => { habiller(); repos(() => { if (!J.ouverte && !leger()) { J.de = [0, 0]; ouvrirEclats(); vol(0.5); eclat(0.3); fermerEclats(); } }); }); });
if (racine.classList.contains("offert")) neige(); performance.mark("pret"); window.__page = { J, vus, precharger, suivant, son };
