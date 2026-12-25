/** LES SONS. Rien avant le premier geste, tout reste doux : une planche de petits bruits, un son par clip (il arrive avec le mot : « sans » est muet, « avec » ne l'est plus)
 *  et, tout au fond, une musique d'hiver feutrée. La réglette de la barre dose l'ensemble, le haut-parleur (ou la touche M) coupe tout, et on s'en souvient. */
const racine = document.documentElement, $ = (s) => document.querySelector(s);
/** la planche : [départ, durée, volume] */
const BRUITS = { lame: [0.15, 1.5, 0.15], touche: [1.8, 0.16, 0.2], frappe: [2.11, 0.05, 0.11], porte: [2.31, 0.75, 0.3], referme: [3.21, 0.6, 0.24], vol: [3.96, 0.42, 0.17], eclat: [4.53, 1.7, 0.24], page: [6.38, 0.34, 0.2], remue: [6.87, 1, 0.26], grelots: [8.02, 2.2, 0.17], cadeau: [10.37, 3.6, 0.42] };
const CLIP = 0.3, MUSIQUE = 0.14, BOUCLE = [0.25, 110.1965], DEPART = 60, GAMME = [-5, -3, 0, 2, 4, 7, 9, 12, 14, 16], ton = (i) => 2 ** (GAMME[i % 10] / 12);

export function sonner({ garde, retenir, clip }) {
  const bouton = $("#sourdine"), jauge = $("#niveau"), boite = $("#reglage-son"), eco = navigator.connection?.saveData, prendre = (f) => fetch(`sons/${f}.mp3`, { priority: "low" }).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)));
  let c = null, sortie = null, fond = null, pli = 0, brut = null, planche = null, demandee = false, dodo = 0, nom = "", piste = null, voix = null, survol = null, note = 0;
  /** la réglette, 0 à 100 ; au milieu tout est discret, à fond la musique reste derrière les bruits */
  const dose = () => garde.son ?? DEPART, force = () => 2 * (dose() / 100) ** 2;
  const muet = () => !!garde.muet || !dose(), film = () => /\b(seance|projete)\b/.test(racine.className), dormir = () => muet() || document.hidden || film();
  const decoder = (b, ou = c) => new Promise((ok, non) => ou.decodeAudioData(b, ok, non)); // l'ancienne forme, que tous les Safari connaissent
  /** la musique ne monte pas au-dessus de 5 kHz : décodée à 22 kHz et en mono, elle prend 10 Mo au lieu de 40 */
  const alleger = (b) => { try { return decoder(b, new (window.OfflineAudioContext ?? window.webkitOfflineAudioContext)(1, 1, 22050)); } catch { return decoder(b); } };

  /** un navigateur ne laisse sortir le son qu'après un geste : chaque geste réveille le nôtre s'il dort */
  const reveiller = () => {
    if (dormir()) return; const A = window.AudioContext ?? window.webkitAudioContext; if (!A) return;
    if (!c) { c = new A(); sortie = c.createGain(); fond = c.createGain(); fond.gain.value = 0; fond.connect(sortie); sortie.connect(c.destination); planche = (brut ?? prendre("ui")).then((b) => decoder(b)).catch(() => null); }
    if (c.state !== "running") c.resume().catch(() => {}); ambiance();
  };
  const jouer = (tampon, volume, vers, quand, depart, duree, vitesse = 1) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = tampon; s.playbackRate.value = vitesse; g.gain.value = volume; s.connect(g); g.connect(vers); if (duree) s.start(quand, depart, duree); else s.start(quand, depart); return s; };
  const bruit = (n, volume = 1, vitesse = 1) => { if (!c || dormir()) return; const t = performance.now(), [a, d, v] = BRUITS[n]; planche.then((b) => { if (b && performance.now() - t < 400 && !dormir()) jouer(b, v * volume, sortie, c.currentTime, a, d, vitesse); }); };

  /* la musique : après le calendrier, jamais sous la vidéo, plus basse encore quand une case est ouverte */
  const ambiance = () => {
    if (!c) return; const t = c.currentTime, la = racine.classList.contains("offert") && !dormir(); clearTimeout(dodo);
    if (dormir()) dodo = setTimeout(() => c.suspend().catch(() => {}), 1200); else if (c.state !== "running") c.resume().catch(() => {});
    sortie.gain.setTargetAtTime(dormir() ? 0 : force(), t, 0.14); fond.gain.setTargetAtTime(la ? MUSIQUE * (racine.classList.contains("dedans") ? 0.45 : 1) : 0, t, la ? 1.2 : 0.3);
    if (la && !demandee && !eco) { demandee = true; prendre("musique").then(alleger).then((b) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = BOUCLE[0]; s.loopEnd = Math.min(b.duration, BOUCLE[1]); s.connect(fond); s.start(0, BOUCLE[0]); }).catch(() => { demandee = false; }); }
  };

  /* le son d'un clip : calé sur l'image, deux passages, puis on laisse le clip tourner en silence */
  const arreter = () => { if (!voix) return; const v = voix; voix = null; v.g.gain.setTargetAtTime(0, c.currentTime, 0.05); setTimeout(() => { for (const s of v.l) try { s.stop(); } catch { /* déjà fini */ } }, 300); };
  const poser = (id) => { arreter(); nom = id; piste = c && !muet() ? prendre(id).then((b) => decoder(b)).catch(() => null) : null; };
  const passer = () => {
    if (!c || dormir() || !nom) return; const n = nom; piste ??= prendre(n).then((b) => decoder(b)).catch(() => null); piste.then((b) => {
      if (!b || n !== nom || dormir() || clip().paused || !clip().duration) return; arreter(); const g = c.createGain(), t = c.currentTime + 0.01, u = clip().currentTime; g.connect(sortie);
      voix = { g, l: [...(u < b.duration ? [jouer(b, CLIP, g, t, u)] : []), jouer(b, CLIP * 0.55, g, t + clip().duration - u, 0)] };
    });
  };
  for (const v of document.querySelectorAll("#clip, #relais")) v.addEventListener("pause", () => { if (v === clip()) arreter(); });

  const peindre = () => { const x = muet() ? 0 : dose(); racine.classList.toggle("silence", muet()); bouton.setAttribute("aria-label", muet() ? "Remettre le son" : "Couper le son"); jauge.value = x; jauge.style.setProperty("--x", x + "%"); jauge.setAttribute("aria-valuetext", x + " %"); };
  const taire = () => { if (muet()) { garde.muet = 0; if (dose() < 10) garde.son = DEPART; } else garde.muet = 1; retenir(); if (muet()) arreter(); peindre(); reveiller(); ambiance(); bruit("touche"); };
  /* au doigt, la barre est trop courte pour la réglette : un toucher la déplie sous le haut-parleur, le suivant coupe */
  const plier = (oui) => { clearTimeout(pli); boite.classList.toggle("deplie", oui); if (oui) pli = setTimeout(() => plier(false), 4000); }, replie = () => getComputedStyle(jauge).position === "absolute" && !boite.classList.contains("deplie");
  bouton.onclick = () => { if (replie()) { plier(true); if (!muet()) return; } taire(); if (boite.classList.contains("deplie")) plier(true); }; peindre();
  jauge.oninput = () => { garde.son = +jauge.value; garde.muet = 0; if (muet()) arreter(); peindre(); reveiller(); ambiance(); if (boite.classList.contains("deplie")) plier(true); }; jauge.onchange = () => { if (!garde.son) { garde.muet = 1; garde.son = DEPART; } retenir(); peindre(); bruit("touche"); };
  boite.addEventListener("wheel", (e) => { e.preventDefault(); jauge.value = (muet() ? 0 : dose()) - Math.sign(e.deltaY) * 5; jauge.oninput(); retenir(); }, { passive: false });
  addEventListener("pointerdown", (e) => { if (!boite.contains(e.target)) plier(false); }, { passive: true });
  for (const e of ["pointerdown", "touchend", "click", "keydown"]) addEventListener(e, reveiller, { capture: true, passive: true });
  addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "m" && !e.ctrlKey && !e.metaKey && !e.altKey && !film() && racine.classList.contains("offert")) taire(); });
  document.addEventListener("visibilitychange", ambiance); new MutationObserver(ambiance).observe(racine, { attributeFilter: ["class"] });
  addEventListener("click", (e) => { const b = e.target.closest?.("button, a"); if (b && b !== bouton && b.id !== "fermer" && b.id !== "maison" && !b.matches(".case") && !b.closest(".projo")) bruit("touche"); });
  /* la souris passe sur les cases comme sur les lames d'une boîte à musique */
  $("#cases").addEventListener("pointerover", (e) => { const k = e.target.closest(".case"), t = performance.now(); if (!k || k === survol) return; survol = k; if (e.pointerType !== "mouse" || t - note < 70) return; note = t; bruit("lame", 0.42, ton([...$("#cases").children].indexOf(k.parentNode) * 3)); });
  $("#cases").addEventListener("pointerleave", () => { survol = null; });
  if (!muet() && !eco) addEventListener("load", () => setTimeout(() => { brut ??= prendre("ui"); brut.catch(() => { brut = null; }); }, 400), { once: true });

  return { bruit, poser, passer, arreter, gagner: (n) => { bruit("lame", 1, ton(n - 1)); setTimeout(() => bruit("lame", 0.8, ton(n - 1) * 1.5), 130); }, etat: () => ({ contexte: c?.state ?? "", musique: demandee, niveau: fond?.gain.value ?? 0, dose: dose(), sortie: sortie?.gain.value ?? 0, voix: voix?.l.length ?? 0, muet: muet() }) };
}
