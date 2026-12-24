/** IMAGE DE RÉFÉRENCE — à gauche l'image donnée, à droite le résultat : au hasard, puis fidèle à la référence, avec notre personnage dedans. */
export default {
  mode: "fondu", glisse: 1.8, pose: 1,
  creer(k) {
    const d = k.d2, T = k.teinte, mx = k.mix;
    // deux jeux de réglages du même paysage : au hasard / comme la référence
    const A = { haut: "#7fd0f2", bas: "#f7ff9e", sol: "#ff9ed2", sapin: "#3b56d6", s1: [64, 74], s2: [112, 58], chalet: "#30d6b0", toit: "#ff7a1a", cx: 26, ce: 0.62, lune: "#ff4d4d", lx: 108, ly: 66, fen: "#26313a" }, B = { haut: "#3a1030", bas: "#c4553f", sol: "#f0dfe0", sapin: "#1f6b48", s1: [28, 96], s2: [52, 66], chalet: "#7a4326", toit: "#fff6ee", cx: 106, ce: 1, lune: "#ffe9a8", lx: 124, ly: 30, fen: "#ffc454" };
    const paysage = (g, x, y, m, t, heros) => { const c = (n) => T(A[n], B[n], m), v = (n) => mx(A[n], B[n], m); g.save(); g.beginPath(); g.roundRect(x, y, 160, 168, 6); g.clip(); g.translate(x, y); const e = g.createLinearGradient(0, 0, 0, 130); e.addColorStop(0, c("haut")); e.addColorStop(1, c("bas")); g.fillStyle = e; g.fillRect(0, 0, 160, 168); g.globalAlpha = 0.25; d.rond(g, v("lx"), v("ly"), 24, c("lune")); g.globalAlpha = 1; d.rond(g, v("lx"), v("ly"), 13, c("lune")); g.fillStyle = c("sol"); g.beginPath(); g.moveTo(0, 124); g.quadraticCurveTo(50, 112, 90, 122); g.quadraticCurveTo(130, 130, 160, 118); g.lineTo(160, 168); g.lineTo(0, 168); g.fill();
      for (const s of ["s2", "s1"]) d.sapin(g, mx(A[s][0], B[s][0], m), 132 + (s === "s1" ? 8 : 0), mx(A[s][1], B[s][1], m), { couleur: c("sapin"), guirlande: m > 0.6 && s === "s1", t, etoile: s === "s1" });
      g.save(); g.translate(v("cx"), 134); g.scale(v("ce"), v("ce")); d.rect(g, -22, -30, 44, 30, 2, c("chalet")); g.beginPath(); g.moveTo(-29, -28); g.lineTo(0, -54); g.lineTo(29, -28); g.closePath(); g.fillStyle = c("toit"); g.fill(); d.rect(g, -14, -22, 11, 11, 1.5, c("fen")); d.rect(g, 4, -22, 11, 22, 1.5, T("#5522aa", "#5b1220", m)); g.restore(); if (heros > 0) { g.globalAlpha = heros; d.bonhomme(g, 74, 158, 62, { bras: [0.4, 2.4 + Math.sin(t * 6) * 0.2], pull: T("#9a9a9a", k.PAL.rouge, m), bonnet: T("#707070", k.PAL.sapin, m) }); g.globalAlpha = 1; } g.restore(); };
    return { dessiner(g, a, t) {
      d.fond(g, "#0b3527", "#12543b"); const cadre = (x, y, r, titre) => { g.save(); g.translate(x + 85, y + 105); g.rotate(r); g.translate(-85, -105); d.rect(g, 3, 6, 170, 210, 6, "rgba(0,0,0,.28)"); d.rect(g, 0, 0, 170, 210, 6, "#fffaf0"); d.texte(g, titre, 85, 193, { taille: 15.5, couleur: "#14251d" }); return () => g.restore(); };
      let f = cadre(18, 46, -0.035, "ta référence"); paysage(g, 5, 5, 1, t, 0); d.rond(g, 85, 2, 8, "#c62f3b"); d.rond(g, 82.5, -0.5, 2.6, "#ffb9b4"); f();
      f = cadre(212, 46, 0.02, "l'image de l'IA"); paysage(g, 5, 5, k.doux(0, 1, a), t, 1); f();
      // les fils qui relient chaque élément à sa copie
      const pts = [[49, 101, 246, 99], [128, 141, 323, 142], [144, 80, 342, 82]], m = k.doux(0.55, 1, a); g.globalAlpha = m; for (const [x, y, u, v] of pts) { d.ligne(g, [[x, y], [k.mix(x, u, m), k.mix(y, v, m)]], k.PAL.or, 2, [2, 7]); d.rond(g, x, y, 4.5, null, k.PAL.or, 2); d.rond(g, k.mix(x, u, m), k.mix(y, v, m), 4.5, null, k.PAL.or, 2); } g.globalAlpha = 1;
    } };
  },
};
