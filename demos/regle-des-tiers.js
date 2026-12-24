/** RÈGLE DES TIERS — le sujet au milieu ; puis il glisse sur un point fort de la grille, le chalet occupe l'autre, l'horizon descend sur une ligne. */
export default {
  mode: "fondu", pose: 1.2,
  creer(k) {
    const p = k.plateau({ ambiance: "dore", etendue: 6, brume: 1.4, fov: 34 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(0, 0, 0.4); const ch = p.ajouter(k.chalet(1.9)); ch.position.set(4.2, 0, -5); ch.rotation.y = -0.5;
    [[-3.2, -5.5, 3], [7.5, -6, 3.8], [1.8, -8, 3.2], [-5.5, -7.5, 3.6]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; });
    const P = [[133.3, 100], [266.7, 100], [133.3, 200], [266.7, 200]];
    return {
      plateau: p,
      image(a, t) { p.ambiance("dore"); const e = k.ease.inOut(a); p.camera.placer([k.mix(0, 0.72, e), k.mix(1.3, 0.4, e), 5.6], [k.mix(0, 0.72, e), k.mix(0.98, 0.97, e), 0], 34); b.poser(k.melPose(k.poses.repos(t), k.poses.salut(t), k.doux(0.7, 1, a))); b.rotation.y = k.mix(0, 0.5, e); b.visage({ sourire: k.mix(0.3, 1, a), regard: [0.35 * a, 0] }); },
      dessus(g, a) { g.save(); g.globalAlpha = 0.85; for (const q of [1, 2]) { k.d2.ligne(g, [[(400 * q) / 3, 0], [(400 * q) / 3, 300]], "rgba(255,255,255,.75)", 1.4, [6, 6]); k.d2.ligne(g, [[0, 100 * q], [400, 100 * q]], "rgba(255,255,255,.75)", 1.4, [6, 6]); } g.restore(); P.forEach(([x, y], i) => { const f = i === 0 ? k.doux(0.6, 1, a) : 0; k.d2.rond(g, x, y, 5 + 4 * f, f > 0.05 ? null : "rgba(255,255,255,.55)", f > 0.05 ? k.PAL.or : "#fff", 1.5 + f); if (f > 0.05) { g.save(); g.globalAlpha = 0.5 * f; k.d2.rond(g, x, y, 17, null, k.PAL.or, 2.5); g.restore(); } }); },
    };
  },
};
