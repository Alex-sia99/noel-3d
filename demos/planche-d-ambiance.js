/** PLANCHE D'AMBIANCE — neuf images éparpillées aux couleurs qui jurent, puis rangées, accordées, avec leur palette. */
export default {
  mode: "fondu", glisse: 1.8, pose: 1,
  creer(k) {
    const d = k.d2, T = k.teinte, mx = k.mix, r = k.hasard(12), cible = ["#1f8a55", "#5b1220", "#facc15", "#fff1d6", "#1b3f5c"], faux = ["#19e0ff", "#ff2fb0", "#9dff2f", "#8b8b8b", "#ff7a00", "#5a35ff", "#00d17a", "#ffe600", "#d0d0ff"];
    const W = 108, HH = 70, tuiles = Array.from({ length: 9 }, (_, i) => ({ x: 34 + (i % 3) * (W + 4), y: 14 + Math.floor(i / 3) * (HH + 4), dx: (r() - 0.5) * 110, dy: (r() - 0.5) * 90, r: (r() - 0.5) * 1.3, e: 0.72 + r() * 0.4, f: faux[i] })), but = ["#0f4d36", "#5b1220", "#f6e6c8", "#1b3f5c", "#7a4326", "#5b1220", "#0f4d36", "#c62f3b", "#1b3f5c"];
    const dessin = [
      (g, m, t) => d.sapin(g, W / 2, HH - 5, 60, { couleur: T("#ff2fb0", "#1f8a55", m), t }),
      (g, m) => { for (let y = 0; y < 7; y++) for (let x = 0; x < 11; x++) { g.beginPath(); g.moveTo(x * 11 - 4, y * 11); g.lineTo(x * 11 + 1, y * 11 + 8); g.lineTo(x * 11 + 6, y * 11); g.strokeStyle = T("#7dffef", "#a3323f", m); g.lineWidth = 4; g.stroke(); } },
      (g, m, t) => { const c = g.createRadialGradient(W / 2, HH / 2 + 4, 2, W / 2, HH / 2, 58); c.addColorStop(0, T("#ffffff", "#fff0b0", m)); c.addColorStop(0.35, T("#c8ff00", "#ffb23f", m)); c.addColorStop(1, T("#1010ff", "#5b1220", m)); g.fillStyle = c; g.fillRect(0, 0, W, HH); d.rect(g, W / 2 - 7, HH / 2 + 8, 14, 40, 3, "#fff8ea"); g.beginPath(); g.ellipse(W / 2 + Math.sin(t * 7) * 1.2, HH / 2 - 2, 4.5, 11, 0, 0, 7); g.fillStyle = "#fff6cf"; g.fill(); },
      (g, m) => { const u = r2(3); for (let i = 0; i < 16; i++) d.rond(g, u() * W, u() * HH, 1 + u() * 2.6, "#f3f7ff"); d.rond(g, 80, 20, 11, T("#ff5a00", "#ffe9a8", m)); },
      (g, m) => { for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? T("#ffb300", "#8a5230", m) : T("#a8ff5a", "#6b3b22", m); g.fillRect(0, i * 14.5, W, 13.5); g.strokeStyle = "rgba(0,0,0,.18)"; g.lineWidth = 1.2; for (let j = 0; j < 2; j++) { g.beginPath(); g.moveTo(0, i * 14.5 + 4 + j * 5); g.bezierCurveTo(30, i * 14.5 + j * 7, 70, i * 14.5 + 9, W, i * 14.5 + 5 + j * 3); g.stroke(); } } },
      (g, m) => { d.rond(g, W / 2, HH / 2 + 5, 23, T("#00e5ff", "#facc15", m)); g.globalAlpha = 0.7; d.rond(g, W / 2 - 8, HH / 2 - 4, 6, "#fff"); g.globalAlpha = 1; d.rect(g, W / 2 - 5, HH / 2 - 25, 10, 8, 2, T("#444444", "#a67a12", m)); },
      (g, m) => d.cadeau(g, W / 2, HH - 7, 46, { papier: T("#7b2fff", "#d63a43", m), ruban: T("#00ffa2", "#facc15", m) }),
      (g, m) => { for (let i = -2; i < 9; i++) { g.save(); g.translate(i * 22, 0); g.transform(1, 0, -0.6, 1, 26, 0); g.fillStyle = "#fff6ea"; g.fillRect(0, 0, 11, HH); g.restore(); } },
      (g, m, t) => d.bonhomme(g, W / 2, HH + 34, 104, { pull: T("#c8ff00", "#d63a43", m), bonnet: T("#ff00aa", "#1f8a55", m), regard: Math.sin(t) * 0.6 }),
    ];
    function r2(s) { return k.hasard(s); }
    return { dessiner(g, a, t) {
      d.fond(g, "#0a3024", "#0f4d36"); const m = k.ease.inOut(a), pl = k.doux(0.45, 1, a); g.globalAlpha = m; d.rect(g, 24, 6, 352, 236, 8, "#fffaf0"); g.globalAlpha = 1;
      tuiles.forEach((q, i) => { g.save(); g.translate(q.x + W / 2 + q.dx * (1 - m), q.y + HH / 2 + q.dy * (1 - m)); g.rotate(q.r * (1 - m)); const e = mx(q.e, 1, m); g.scale(e, e); g.translate(-W / 2, -HH / 2); d.rect(g, 2, 4, W, HH, 3, "rgba(0,0,0,.25)"); g.beginPath(); g.roundRect(0, 0, W, HH, 3); g.clip(); g.fillStyle = T(q.f, but[i], m); g.fillRect(0, 0, W, HH); dessin[i](g, m, t); g.restore(); });
      cible.forEach((c, i) => { const e = k.ease.back(k.lin(0.5 + i * 0.08, 0.72 + i * 0.07, a)); if (e > 0.01) { d.rond(g, 104 + i * 48, 269, 19 * e, "#fffaf0"); d.rond(g, 104 + i * 48, 269, 16 * e, c); } }); if (pl <= 0) d.rect(g, 0, 0, 0, 0, 0);
    } };
  },
};
