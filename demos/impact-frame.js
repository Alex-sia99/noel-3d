/** IMPACT FRAME — au contact, l'image s'inverse en noir et blanc pendant quelques images. */
export default {
  mode: "boucle", duree: 3, pose: 0.66,
  creer(k) {
    const p = k.plateau({ ambiance: "studio", fov: 30, pos: [0.5, 1.15, 4.7], vise: [0.42, 0.78, 0] }), c = k.coup(p);
    return {
      plateau: p,
      image(a, t) { const u = Math.min(t % 3, 2.9), on = a > 0.5, v = u - c.TC, img = on && v >= 0 && v < 0.2 ? 1 + Math.floor(v / 0.0667) : 0, τ = !on ? u : v < 0 ? u : v < 0.2 ? c.TC : u - 0.2; c.jouer(τ, { ecrase: img ? 1 : 0 }); this.fx.impact = img === 1 || img === 2 ? 1 : 0; this.fx.inverse = img === 2 ? 1 : 0; this.fx.exposition = img === 1 || img === 2 ? 2.6 : 1; this.img = img; p.camera.placer([0.5, 1.15, 4.7 - (img ? 0.35 : 0)], [0.42 - (img ? 0.12 : 0), 0.78 + (img ? 0.05 : 0), 0]); },
      dessus(g) { if (!this.img || this.img > 2) return; const q = k.versEcran(p.camera, c.contact), r = k.hasard(this.img * 7), noir = this.img === 2; g.save(); g.translate(q[0], q[1]); for (let i = 0; i < 34; i++) { const A = i / 34 * 6.283 + (r() - 0.5) * 0.14, l = 74 + r() * 60, w = 0.012 + r() * 0.03; g.beginPath(); g.moveTo(Math.cos(A) * l, Math.sin(A) * l); g.lineTo(Math.cos(A - w) * 520, Math.sin(A - w) * 520); g.lineTo(Math.cos(A + w) * 520, Math.sin(A + w) * 520); g.closePath(); g.fillStyle = noir ? "#0a0a0a" : "#ffffff"; g.fill(); } g.restore(); },
    };
  },
};
