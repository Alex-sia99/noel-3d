/** LA VIDÉO. Première visite : elle part avec le cadeau ; on ne saute pas plus loin que ce qu'on a vu, « Cacher la vidéo » mène au calendrier et elle compte comme vue.
 *  Ensuite, « Regarder la vidéo » la rouvre dans le même lecteur, où l'on se déplace librement. Pas un octet du film avant le premier geste.
 *  Un seul drapeau : <html data-film="oui"> dans index.html, quand clips/vingt-mots.mp4, -720.mp4, .webp et -p.webp sont là. */
const $ = (s) => document.querySelector(s), racine = document.documentElement, borne = (x) => Math.min(1, Math.max(0, x));
export const FILM = racine.dataset.film === "oui";
const projo = $("#projo"), v = $("#bobine"), barre = $(".commandes"), avance = $("#avance"), temps = $("#temps"), heure = $("#heure"), volume = $("#volume"), bJouer = $("#jouer"), bSon = $("#son"), bVite = $("#vitesse"), bPlein = $("#plein"), bLancer = $("#lancer");
const BLOQUE = 20; // secondes sans avancer, hors pause : on n'enferme personne devant un écran noir
const VITESSES = [1, 1.5, 2], virgule = (x) => String(x).replace(".", ",") + "x", minutes = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

/** petit : téléphone, petite fenêtre ou machine lente ; garde : ce que le visiteur a vu et réglé, retenu d'une visite à l'autre ; quitter : fermer la salle quand on revoit */
export function monter({ garde, retenir, petit, quitter }) {
  let mode = 0, fini = null, sources = [], loin = 0, note = 0, retenu = 0, fige = 0, dernier = -1, veille = 0, cache = 0, depart = 0, souris = false; // mode 0 : rangée, 1 : première visite, 2 : on la revoit
  const nom = (p) => `clips/vingt-mots${p ? "-720" : ""}.mp4`, poids = () => petit() || navigator.connection?.saveData || Math.min(innerWidth, (innerHeight * 16) / 9) * devicePixelRatio < 1300;
  const poser = (f, t) => { depart = t; v.poster = "clips/vingt-mots.webp"; v.preload = "auto"; v.volume = garde.vol ?? 1; v.muted = false; v.src = f; accelerer(garde.vitesse ?? 1); };
  const sortir = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); else if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen(); } catch { /* déjà sorti */ } };

  /* ------------------------------------------------ la barre */
  const montrer = () => { projo.classList.remove("discret"); clearTimeout(cache); cache = setTimeout(() => { if (!mode || v.paused) return; if ((souris && barre.matches(":hover")) || barre.querySelector(":focus-visible")) montrer(); else projo.classList.add("discret"); }, 2600); }; // jamais sous la souris
  const etat = () => {
    const muet = v.muted || !v.volume, x = muet ? 0 : Math.round(v.volume * 100); projo.classList.toggle("arret", !!mode && v.paused && !(mode === 1 && v.ended)); projo.classList.toggle("muet", muet); volume.value = x; volume.style.setProperty("--x", x + "%");
    bJouer.setAttribute("aria-label", v.paused ? "Lecture" : "Pause"); bSon.setAttribute("aria-label", muet ? "Remettre le son" : "Couper le son"); if (mode) montrer();
  };
  const peindre = (t) => { const d = v.duration || 0; avance.style.transform = `scaleX(${borne(t / d || 0)})`; heure.textContent = d ? `${minutes(t)} / ${minutes(d)}` : ""; temps.max = d; temps.value = t; temps.setAttribute("aria-valuetext", heure.textContent); };
  const lire = () => { projo.classList.remove("arret"); v.play().then(etat, etat); }; // refusé sans geste : le gros bouton reste, un toucher suffit
  const basculer = () => { if (v.paused) lire(); else v.pause(); };
  /** x de 0 à 1 ; à zéro, le son est coupé. Le haut-parleur rend le niveau d'avant, jamais un son qu'on n'entendrait pas */
  const doser = (x, tenir = true) => { x = Math.round(borne(x) * 100) / 100; if (x && tenir) { garde.vol = x; retenir(); } v.volume = x; v.muted = !x; };
  const taire = () => { if (v.muted || !v.volume) { v.volume = Math.max(0.2, garde.vol ?? 1); v.muted = false; } else v.muted = true; };
  const accelerer = (x) => { v.defaultPlaybackRate = v.playbackRate = x; bVite.textContent = virgule(x); bVite.setAttribute("aria-label", "Vitesse " + virgule(x)); };
  const aller = (t) => { v.currentTime = Math.min(mode === 1 ? loin : v.duration || 0, Math.max(0, t)); };
  v.preservesPitch = v.webkitPreservesPitch = true; { const e = document.createElement("video"); e.volume = 0.5; if (e.volume !== 0.5) volume.hidden = true; } // iPhone et iPad : le volume ne se règle qu'aux boutons de l'appareil

  /* ------------------------------------------------ première visite */
  const noter = (force) => { if (mode !== 1 || (!force && performance.now() - retenu < 3000)) return; retenu = performance.now(); garde.t = Math.round(v.currentTime * 10) / 10; garde.loin = Math.round(loin * 10) / 10; retenir(); };
  const clore = (vu) => { if (mode !== 1) return; mode = 0; clearInterval(veille); clearTimeout(cache); if (vu) { garde.film = 1; delete garde.t; delete garde.loin; retenir(); } sortir(); v.pause(); etat(); fini(vu); };
  const cacher = () => { if (mode === 1) clore(true); else if (mode) quitter(); };
  const finir = () => { if (mode === 2 && v.ended && !temps.matches(":active")) quitter(); }; // terminée : elle se ferme toute seule, sauf si on tient encore la réglette
  const suivre = () => { // ce qui avance tout seul est vu, à la vitesse choisie ; ce qui saute plus loin revient au dernier instant vu
    if (!mode || v.seeking) return; const t = v.currentTime;
    if (mode === 1) { const passe = (performance.now() - note) / 1000; note = performance.now(); if (t > loin + Math.max(1, passe * 2.4 + 0.5)) { v.currentTime = loin; return; } loin = Math.max(loin, t); noter(); }
    peindre(t);
  };
  v.addEventListener("timeupdate", suivre); v.addEventListener("seeked", suivre); v.addEventListener("seeking", () => { if (mode === 1 && v.currentTime > loin + 1.2) v.currentTime = loin; }); v.addEventListener("ratechange", () => { if (mode === 1 && v.playbackRate !== v.defaultPlaybackRate) v.playbackRate = v.defaultPlaybackRate; });
  v.addEventListener("ended", () => { if (mode === 1) { if (loin >= v.duration - 3) clore(true); else { v.currentTime = loin; lire(); } } else if (mode) { garde.film = 1; retenir(); finir(); } });
  v.addEventListener("loadedmetadata", () => { if (depart > v.duration - 4) depart = mode === 2 ? 0 : Math.max(0, v.duration - 8); if (depart > 2) v.currentTime = depart; }); // reprise ; parti juste avant la fin : les dernières secondes
  v.addEventListener("error", () => { if (!v.getAttribute("src")) return; const f = sources.shift(); if (f) { poser(f, depart); if (mode) lire(); } else if (mode === 1) clore(false); else if (mode) quitter(); });
  for (const e of ["play", "pause", "volumechange"]) v.addEventListener(e, etat); for (const [e, oui] of [["waiting", true], ["playing", false], ["pause", false]]) v.addEventListener(e, () => projo.classList.toggle("charge", oui && !!mode));
  addEventListener("pagehide", () => noter(true)); document.addEventListener("visibilitychange", () => { if (document.hidden) noter(true); });

  const pleinEcran = projo.requestFullscreen ?? projo.webkitRequestFullscreen; bPlein.hidden = !pleinEcran && !v.webkitEnterFullscreen;
  const agrandir = () => { if (document.fullscreenElement || document.webkitFullscreenElement) return sortir(); if (!pleinEcran) return v.webkitEnterFullscreen?.(); Promise.resolve(pleinEcran.call(projo)).then(() => screen.orientation?.lock?.("landscape").catch(() => {})).catch(() => {}); };
  bJouer.onclick = bLancer.onclick = basculer; bSon.onclick = taire; bPlein.onclick = agrandir; $("#cacher").onclick = cacher; bVite.onclick = () => { garde.vitesse = VITESSES[(VITESSES.indexOf(v.defaultPlaybackRate) + 1) % 3]; retenir(); accelerer(garde.vitesse); };
  volume.oninput = () => doser(volume.value / 100, false); volume.onchange = () => doser(volume.value / 100); temps.oninput = () => { aller(+temps.value); peindre(+temps.value); }; temps.onchange = () => setTimeout(finir, 60);
  $(".voix").addEventListener("wheel", (e) => { if (volume.hidden) return; e.preventDefault(); doser((v.muted ? 0 : v.volume) - Math.sign(e.deltaY) * 0.05); }, { passive: false });
  projo.addEventListener("pointermove", (e) => { souris = e.pointerType === "mouse"; if (mode && souris) montrer(); }); projo.addEventListener("pointerdown", (e) => { souris = e.pointerType === "mouse"; });
  projo.addEventListener("click", (e) => { // au doigt, en paysage : un premier toucher montre la barre
    if (!mode) return; if (e.target.closest("button")) { if (e.detail) projo.focus({ preventScroll: true }); return; } // après un clic, Espace reste la pause
    if (e.target.closest(".commandes")) return; if (!souris && projo.classList.contains("discret") && matchMedia("(min-aspect-ratio: 1/1)").matches) montrer(); else basculer();
  });
  addEventListener("keydown", (e) => {
    if (!mode || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), ou = document.activeElement, pas = { arrowleft: -5, arrowright: 5 }[k], cran = { arrowup: 0.05, arrowdown: -0.05 }[k];
    if (k === "escape") { if (document.fullscreenElement) return; cacher(); } else if ((k === " " && !ou?.closest?.("button")) || k === "k") basculer(); else if (pas && ou !== volume) aller(v.currentTime + pas); else if (cran && !volume.hidden) doser((v.muted ? 0 : v.volume) + cran); else if (k === "m") taire(); else if (k === "f") agrandir(); else { montrer(); return; } e.preventDefault(); if (mode) montrer();
  });

  const ouvrir = (m) => { mode = m; temps.hidden = m === 1; note = performance.now(); peindre(depart); projo.classList.toggle("charge", v.readyState < 3); projo.focus({ preventScroll: true }); lire(); };
  return {
    /** dans le geste même du clic : iPhone et Safari n'autorisent le son plus tard que si la lecture a été demandée ici */
    armer() { const p = poids(); sources = p ? [] : [nom(true)]; loin = Math.max(garde.loin ?? 0, garde.t ?? 0); poser(nom(p), garde.t ?? 0); v.play().catch(() => {}); v.pause(); racine.classList.add("prete"); },
    seance(suite) {
      fini = suite; fige = 0; dernier = -1; racine.classList.add("seance"); if (!v.getAttribute("src") || v.error) { const f = sources.shift(); if (!f) { mode = 1; return clore(false); } poser(f, garde.t ?? 0); }
      veille = setInterval(() => { if (v.paused || document.hidden || v.currentTime !== dernier) { dernier = v.currentTime; fige = 0; } else if (++fige >= BLOQUE) clore(false); }, 1000); ouvrir(1);
    },
    /** revoir : le même lecteur, on va où on veut ; on reprend où on en était pendant la visite */
    revoir(t) { const p = poids(); sources = p ? [] : [nom(true)]; mode = 2; poser(nom(p), t); ouvrir(2); },
    ranger() { const t = v.ended ? 0 : v.currentTime; mode = 0; clearTimeout(cache); sortir(); sources = []; v.pause(); v.removeAttribute("src"); v.load(); racine.classList.remove("seance", "prete"); projo.classList.remove("arret", "charge", "discret"); return t; },
  };
}
