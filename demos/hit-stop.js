/** HIT-STOP — le même coup, sans puis avec : au contact, tout se fige un instant. */
export default {
  mode: "boucle", duree: 3, pose: 0.72,
  creer(k) {
    const p = k.plateau({ ambiance: "studio", fov: 30, pos: [0.5, 1.15, 4.7], vise: [0.42, 0.78, 0] }), c = k.coup(p), G = 0.3;
    return {
      plateau: p,
      image(a, t) { const u = Math.min(t % 3, 2.9), on = a > 0.5, fige = on && u > c.TC && u < c.TC + G, τ = !on ? u : u < c.TC ? u : u < c.TC + G ? c.TC : u - G; c.jouer(τ, { ecrase: fige ? 1 - (u - c.TC) / G * 0.35 : 0 }); const z = fige ? 1 : on && u >= c.TC + G ? Math.exp(-(u - c.TC - G) * 9) : 0, r = fige ? Math.sin(u * 95) * 0.012 : 0; p.camera.placer([0.5 + r, 1.15, 4.7 - z * 0.28], [0.42 + r, 0.78 + z * 0.04, 0]); this.fige = fige; },
      dessus(g, a, t) { const d = k.d2, u = t % 3, on = a > 0.5, x0 = 60, L = 280, X = (v) => x0 + v / 3 * L; d.rect(g, x0, 278, L, 5, 3, "rgba(255,255,255,.22)"); if (on) d.rect(g, X(c.TC), 273, X(c.TC + G) - X(c.TC), 15, 5, "#facc15"); else d.rect(g, X(c.TC) - 1.5, 273, 3, 15, 2, "rgba(255,255,255,.5)"); d.rond(g, X(u), 280.5, 6.5, this.fige ? "#c62f3b" : "#fff"); if (this.fige) d.texte(g, "pause", X(c.TC + G / 2), 258, { taille: 16, couleur: "#fde68a" }); },
    };
  },
};
