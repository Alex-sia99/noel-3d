/** CHANFREIN — une caisse aux arêtes coupantes ; les bords s'adoucissent et accrochent un trait de lumière. */
export default {
  mode: "fondu", pose: 0.6,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 26, pos: [0, 1.75, 4.1], vise: [0, 0.6, 0] }), g = p.ajouter(new T.Group()), N = 10, m = k.mat("#2a7fb8", { rugosite: 0.28, metal: 0.25 }), mr = k.mat(k.PAL.or, { rugosite: 0.25, metal: 0.45 }), R = (i) => (i / (N - 1)) ** 1.35 * 0.11;
    const V = Array.from({ length: N }, (_, i) => { const r = Math.max(0.0015, R(i)), G = new T.Group(), a = (w, h, d, x, y, z, mm) => { const o = k.maille(i ? k.boite(w, h, d, Math.min(r, w / 2.05, h / 2.05, d / 2.05), 5) : new T.BoxGeometry(w, h, d), mm); o.position.set(x, y, z); G.add(o); }; a(1.1, 0.92, 1.1, 0, 0.46, 0, m); a(1.2, 0.24, 1.2, 0, 1.0, 0, m); a(0.22, 0.925, 1.13, 0, 0.46, 0, mr); a(0.22, 0.26, 1.23, 0, 1.0, 0, mr); G.visible = false; g.add(G); return G; });
    return {
      plateau: p,
      image(a, t) { const i = Math.min(N - 1, Math.round(a * (N - 1))); V.forEach((o, j) => (o.visible = j === i)); g.rotation.y = 0.55 + Math.sin(t * 0.6) * 0.45; p.soleil.intensity = 2.2; p.soleil.position.set(-3, 5, 3.5); p.contre.position.set(3, 3.6, -2.4); p.contre.intensity = 3.2; p.contre.color.set("#fff1d0"); p.scene.environmentIntensity = 0.75; },
      dessus(g2, a) { // loupe sur une arête
        const x = 336, y = 74, r = a ** 1.35 * 34; g2.save(); g2.beginPath(); g2.arc(x, y, 46, 0, 7); g2.clip(); g2.fillStyle = "#0b3527"; g2.fillRect(x - 50, y - 50, 100, 100); g2.beginPath(); g2.moveTo(x - 60, y - 14); g2.lineTo(x + 16 - r, y - 14); g2.quadraticCurveTo(x + 16, y - 14, x + 16, y - 14 + r); g2.lineTo(x + 16, y + 60); g2.lineTo(x - 60, y + 60); g2.closePath(); const d = g2.createLinearGradient(x - 40, y - 20, x + 20, y + 40); d.addColorStop(0, "#4aa6e0"); d.addColorStop(1, "#1a5f90"); g2.fillStyle = d; g2.fill(); if (a > 0.03) { g2.beginPath(); g2.moveTo(x + 13 - r, y - 12); g2.quadraticCurveTo(x + 14, y - 12, x + 14, y - 11 + r); g2.strokeStyle = `rgba(255,255,255,${0.95 * k.doux(0.03, 0.3, a)})`; g2.lineWidth = 4.5; g2.lineCap = "round"; g2.stroke(); } g2.restore(); k.d2.rond(g2, x, y, 46, null, "#ffe39a", 3.5); k.d2.ligne(g2, [[x + 33, y + 33], [x + 54, y + 54]], "#ffe39a", 6);
      },
    };
  },
};
