/** LA VIDÉO. Première visite : elle part avec le cadeau et va jusqu'au bout, sans croix ni avance possible ; on peut mettre en pause et revenir en arrière.
 *  Ensuite, le bouton « La vidéo » la rouvre dans le lecteur du navigateur, avec la croix. Pas un octet du film avant le premier geste.
 *  Un seul drapeau : <html data-film="oui"> dans index.html, quand clips/vingt-mots.mp4, -720.mp4, .webp et -p.webp sont là. */
const $ = (s) => document.querySelector(s), racine = document.documentElement, borne = (x) => Math.min(1, Math.max(0, x));
export const FILM = racine.dataset.film === "oui";
const projo = $("#projo"), v = $("#bobine"), avance = $("#avance"), bJouer = $("#jouer"), bSon = $("#son"), bPlein = $("#plein"), bLancer = $("#lancer");
const BLOQUE = 20; // secondes sans avancer, hors pause : on n'enferme personne devant un écran noir

/** petit : téléphone, petite fenêtre ou machine lente ; garde : ce que le visiteur a déjà vu, retenu d'une visite à l'autre */
export function monter({ garde, retenir, petit }) {
  let actif = false, fini = null, sources = [], loin = 0, note = 0, retenu = 0, fige = 0, dernier = -1, veille = 0, cache = 0, depart = 0;
  const nom = (p) => `clips/vingt-mots${p ? "-720" : ""}.mp4`, poids = () => petit() || navigator.connection?.saveData || Math.min(innerWidth, (innerHeight * 16) / 9) * devicePixelRatio < 1300;
  const poser = (f, t) => { depart = t; v.poster = "clips/vingt-mots.webp"; v.preload = "auto"; v.src = f; };
  const vider = () => { v.pause(); v.removeAttribute("src"); v.load(); v.controls = false; };
  const sortir = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); else if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen(); } catch { /* déjà sorti */ } };

  /* ------------------------------------------------ première visite */
  const montrer = () => { projo.classList.remove("discret"); clearTimeout(cache); cache = setTimeout(() => { if (!v.paused) projo.classList.add("discret"); }, 2600); };
  const etat = () => { projo.classList.toggle("arret", v.paused && !v.ended); projo.classList.toggle("muet", v.muted); bJouer.setAttribute("aria-label", v.paused ? "Lecture" : "Pause"); bSon.setAttribute("aria-label", v.muted ? "Remettre le son" : "Couper le son"); if (actif && !v.ended) montrer(); };
  const lire = () => { projo.classList.remove("arret"); v.play().then(etat, etat); }; // refusé sans geste : le gros bouton reste, un toucher suffit
  const basculer = () => { if (v.paused) lire(); else v.pause(); };
  const noter = (force) => { if (!actif || (!force && performance.now() - retenu < 3000)) return; retenu = performance.now(); garde.t = Math.round(v.currentTime * 10) / 10; garde.loin = Math.round(loin * 10) / 10; retenir(); };
  const clore = (vu) => { if (!actif) return; actif = false; clearInterval(veille); clearTimeout(cache); if (vu) { garde.film = 1; delete garde.t; delete garde.loin; retenir(); } sortir(); v.pause(); fini(vu); };
  const suivre = () => { // ce qui avance tout seul est vu ; ce qui saute plus loin revient au dernier instant vu
    if (!actif || v.seeking) return; const t = v.currentTime, passe = (performance.now() - note) / 1000; note = performance.now(); if (t <= loin + Math.max(0.8, passe * 1.2 + 0.5)) loin = Math.max(loin, t); else { v.currentTime = loin; return; }
    avance.style.transform = `scaleX(${borne(t / v.duration || 0)})`; noter();
  };
  v.addEventListener("timeupdate", suivre); v.addEventListener("seeking", () => { if (actif && v.currentTime > loin + 0.4) v.currentTime = loin; }); v.addEventListener("ratechange", () => { if (actif && v.playbackRate !== 1) v.playbackRate = 1; });
  v.addEventListener("ended", () => { if (!v.controls && actif) { if (loin >= v.duration - 1.5) clore(true); else { v.currentTime = loin; lire(); } } else if (v.controls && !garde.film) { garde.film = 1; retenir(); } });
  v.addEventListener("loadedmetadata", () => { if (depart > v.duration - 4) depart = v.controls ? 0 : Math.max(0, v.duration - 8); if (depart > 2) v.currentTime = depart; }); // reprise ; parti juste avant la fin : les dernières secondes
  v.addEventListener("error", () => { if (!v.getAttribute("src") || (!actif && !sources.length)) return; const f = sources.shift(); if (f) { poser(f, garde.t ?? 0); if (actif) lire(); else if (v.controls) v.play().catch(() => {}); } else clore(false); });
  for (const e of ["play", "pause", "volumechange"]) v.addEventListener(e, etat); for (const [e, oui] of [["waiting", true], ["playing", false], ["pause", false]]) v.addEventListener(e, () => projo.classList.toggle("charge", oui && actif));
  addEventListener("pagehide", () => noter(true)); document.addEventListener("visibilitychange", () => { if (document.hidden) noter(true); });

  const pleinEcran = projo.requestFullscreen ?? projo.webkitRequestFullscreen; bPlein.hidden = !pleinEcran && !v.webkitEnterFullscreen;
  const agrandir = () => { if (document.fullscreenElement || document.webkitFullscreenElement) return sortir(); if (!pleinEcran) return v.webkitEnterFullscreen?.(); Promise.resolve(pleinEcran.call(projo)).then(() => screen.orientation?.lock?.("landscape").catch(() => {})).catch(() => {}); };
  bJouer.onclick = bLancer.onclick = basculer; bSon.onclick = () => { v.muted = !v.muted; }; bPlein.onclick = agrandir;
  projo.addEventListener("pointermove", (e) => { if (actif && e.pointerType === "mouse") montrer(); });
  projo.addEventListener("click", (e) => { if (!actif || e.target.closest("button")) return; if (projo.classList.contains("discret") && matchMedia("(hover: none) and (min-aspect-ratio: 1/1)").matches) montrer(); else basculer(); }); // au doigt : un premier toucher montre les commandes
  addEventListener("keydown", (e) => {
    if (!actif || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), bouton = document.activeElement?.closest?.("button");
    if ((k === " " && !bouton) || k === "k") basculer(); else if (k === "arrowleft") v.currentTime = Math.max(0, v.currentTime - 5); else if (k === "arrowright") v.currentTime = Math.min(loin, v.currentTime + 5); else if (k === "m") v.muted = !v.muted; else if (k === "f") agrandir(); else { if (k === "tab") montrer(); return; } e.preventDefault(); montrer();
  });

  return {
    /** dans le geste même du clic : iPhone et Safari n'autorisent le son plus tard que si la lecture a été demandée ici */
    armer() { const p = poids(); sources = p ? [] : [nom(true)]; loin = Math.max(garde.loin ?? 0, garde.t ?? 0); poser(nom(p), garde.t ?? 0); v.muted = false; v.play().catch(() => {}); v.pause(); projo.classList.remove("arret"); racine.classList.add("prete"); },
    seance(suite) {
      fini = suite; actif = true; note = performance.now(); fige = 0; dernier = -1; racine.classList.add("seance"); projo.focus({ preventScroll: true }); if (!v.getAttribute("src") || v.error) { const f = sources.shift(); if (!f) return clore(false); poser(f, garde.t ?? 0); }
      veille = setInterval(() => { if (v.paused || document.hidden || v.currentTime !== dernier) { dernier = v.currentTime; fige = 0; } else if (++fige >= BLOQUE) clore(false); }, 1000); projo.classList.toggle("charge", v.readyState < 3); lire();
    },
    /** revoir : lecteur ordinaire ; on reprend où on en était pendant la visite */
    revoir(t) { const p = poids(); sources = p ? [] : [nom(true)]; racine.classList.remove("seance", "prete"); projo.classList.remove("arret", "charge", "discret"); poser(nom(p), t); v.controls = true; v.play().catch(() => {}); v.focus({ preventScroll: true }); },
    ranger() { const t = v.ended ? 0 : v.currentTime; sortir(); sources = []; vider(); racine.classList.remove("seance", "prete"); return t; },
  };
}
