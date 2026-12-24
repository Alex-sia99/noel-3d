/** STORYBOARD — une page blanche, puis six cases qui se dessinent, et une tête de lecture qui les parcourt. */
export default {
  mode: "fondu", glisse: 3.6, pose: 3,
  creer(k) {
    const d = k.d2, W = 116, HH = 74, enc = "#2a3b33", pos = (i) => [18 + (i % 3) * (W + 8), 50 + Math.floor(i / 3) * (HH + 38)], sol = (g, y = 60) => { g.fillStyle = "#dfe8ea"; g.fillRect(0, y, W, HH - y); d.ligne(g, [[0, y], [W, y]], enc, 1.5); };
    const maison = (g, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); d.rect(g, -20, -26, 40, 26, 1, "#c99b74", enc, 1.6); g.beginPath(); g.moveTo(-26, -25); g.lineTo(0, -46); g.lineTo(26, -25); g.closePath(); g.fillStyle = "#fff"; g.fill(); g.strokeStyle = enc; g.lineWidth = 1.6; g.stroke(); d.rect(g, -12, -19, 9, 9, 1, "#ffd45c", enc, 1.2); g.restore(); };
    const cases = [
      ["plan large, 3 s", (g) => { sol(g, 54); maison(g, 80, 56, 0.9); d.sapin(g, 24, 58, 36, { guirlande: false, etoile: false }); d.sapin(g, 44, 58, 26, { guirlande: false, etoile: false }); d.bonhomme(g, 56, 64, 18); }],
      ["il marche, 2 s", (g, t) => { sol(g); const s = Math.sin(t * 6); d.bonhomme(g, 50, 68, 54, { jambes: [0.5 * s, 0.5 * s], bras: [0.7 * s, 0.7 * s], regard: 1 }); d.fleche(g, 76, 40, 104, 40, "#c62f3b", 3); }],
      ["il voit le cadeau, 1 s", (g) => { sol(g); d.cadeau(g, 88, 68, 26); d.bonhomme(g, 32, 72, 60, { regard: 1.3, sourire: 0.2 }); d.ligne(g, [[48, 28], [78, 48]], "#c62f3b", 1.8, [3, 5]); }],
      ["gros plan ruban, 1 s", (g, t) => { d.rect(g, 0, 0, W, HH, 0, "#f7dcd8"); d.cadeau(g, 58, 92, 74); const x = Math.sin(t * 3) * 3; d.rond(g, 88 + x, 20, 9, k.PAL.orClair, enc, 1.6); d.ligne(g, [[95 + x, 16], [W + 4, 6]], k.PAL.rouge, 9); }],
      ["lumière, 1 s", (g, t) => { d.rect(g, 0, 0, W, HH, 0, "#fff0b8"); g.save(); g.translate(58, 44); g.rotate(t * 0.3); for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); d.ligne(g, [[20, 0], [34 + (i % 2) * 12, 0]], "#e8a200", 2.6); } g.restore(); d.cadeau(g, 58, 66, 34); }],
      ["sa joie, 2 s", (g, t) => { d.rect(g, 0, 0, W, HH, 0, "#dbeee3"); d.bonhomme(g, 58, 118 - Math.abs(Math.sin(t * 5)) * 5, 104, { bras: [2.6, 2.6], sourire: 1.3 }); }],
    ];
    return { dessiner(g, a, t) {
      d.fond(g, "#0b3527", "#134f39"); d.rect(g, 11, 15, 384, 276, 6, "rgba(0,0,0,.28)"); d.rect(g, 8, 11, 384, 276, 6, "#fffaf0"); const v = 1 - k.doux(0, 0.12, a); if (v > 0) d.texte(g, "?", 200, 160, { taille: 130, couleur: "#d9d2c0", alpha: v }); d.texte(g, "Le cadeau", 380, 32, { taille: 16, couleur: "#7c8a81", aligne: "right" });
      const T = [3, 2, 1, 1, 1, 2], tete = (t * 1.6) % 10, lu = a > 0.985; let ac = 0, cur = 0; for (let i = 0; i < 6; i++) { if (tete >= ac && tete < ac + T[i]) cur = i; ac += T[i]; }
      cases.forEach(([nom, f], i) => { const m = k.lin(0.04 + i * 0.155, 0.19 + i * 0.155, a), [x, y] = pos(i); if (m <= 0) return; g.save(); g.translate(x, y); const per = 2 * (W + HH) * Math.min(1, m * 2); g.save(); g.beginPath(); g.rect(0, 0, W, HH); g.clip(); if (m > 0.4) { g.globalAlpha = k.doux(0.4, 0.95, m); g.fillStyle = "#eef4f1"; g.fillRect(0, 0, W, HH); f(g, t); } g.restore(); g.strokeStyle = lu && cur === i ? "#c62f3b" : enc; g.lineWidth = lu && cur === i ? 4 : 2.2; g.setLineDash([per, 9999]); g.strokeRect(0, 0, W, HH); g.setLineDash([]); d.texte(g, nom, 0, HH + 12, { taille: 11.5, couleur: "#3b4a42", aligne: "left", graisse: 500, alpha: k.doux(0.6, 1, m) }); g.restore(); });
    } };
  },
};
