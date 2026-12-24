/** PROMPT — la phrase s'allonge, et chaque mot ajouté apparaît dans l'image. */
export default {
  mode: "fondu", glisse: 4.2, pose: 2,
  creer(k) {
    const p = k.plateau({ ambiance: "gris", fov: 30, pos: [0, 1.5, 5.6], vise: [0, 0.62, 0] });
    const b = p.ajouter(k.bonhomme()); b.position.set(-0.25, 0, 0.2); b.rotation.y = 0.35; const peindre = k.peinture(b, "#b4bcb8");
    const n = p.ajouter(k.neige({ n: 320, zone: [7, 4, 7] })), c = p.ajouter(k.cadeau(0.52)), h = p.ajouter(k.halo(1.1, "#ffc45c", 0)); c.position.set(0.72, 0, 0.55); c.rotation.y = 0.4; h.position.set(0.72, 0.5, 0.35);
    const lampe = p.ajouter(new k.THREE.PointLight("#ffb14d", 0, 5, 1.6)); lampe.position.set(0.72, 0.85, 0.9);
    const L1 = [["Un bonhomme", 0], [" en pull rouge,", 0.2], [" la nuit,", 0.4]], L2 = [["sous la neige,", 0.6], [" avec un cadeau qui brille.", 0.8]], tout = (l) => l.map((x) => x[0]).join("").length;
    return {
      plateau: p,
      image(a, t) {
        const m = (d) => k.doux(d + 0.02, d + 0.15, a); peindre(m(0.2)); p.ambiance("gris", "nuit", m(0.4)); n.image(t, 0, m(0.6));
        const g = k.ease.back(k.borne(m(0.8))); c.scale.setScalar(Math.max(0.001, g)); h.material.opacity = m(0.8) * (0.55 + Math.sin(t * 3) * 0.08); lampe.intensity = m(0.8) * 4.2; b.poser(k.melPose(k.poses.repos(t), k.poses.salut(t), m(0.2))); b.visage({ regard: [m(0.8) * 0.6, -m(0.8) * 0.4], sourire: 0.9, ouverts: t % 3.2 < 0.12 ? 0.1 : 1 }); this.fx.bloom = m(0.8) * 0.4;
      },
      dessus(g, a, t) {
        const d = k.d2, y = 236; d.rect(g, 14, y, 372, 54, 14, "#fffdf6", k.PAL.or, 2.5); const nb = Math.max(11, Math.round(a * 1.04 * (tout(L1) + tout(L2)))); let reste = nb, fin = null;
        g.font = "600 15.5px Fredoka, Figtree, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle"; for (const [l, yy] of [[L1, y + 17], [L2, y + 37]]) { let x = 28; for (const [s, deb] of l) { const v = s.slice(0, Math.max(0, reste)); reste -= s.length; if (!v) continue; const neuf = 1 - k.doux(deb + 0.16, deb + 0.3, a); g.fillStyle = k.teinte("#14251d", "#b3202e", deb ? neuf : 0); g.fillText(v, x, yy); x += g.measureText(v).width; fin = [x, yy]; } }
        if (fin && t % 1 < 0.6) d.rect(g, fin[0] + 2, fin[1] - 9, 2.4, 18, 1, k.PAL.rouge);
      },
    };
  },
};
