/** ESPACE DU REGARD — il regarde l'étoile, le nez contre le bord ; puis le cadre lui laisse de la place devant lui. */
export default {
  mode: "fondu", pose: 1.2,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", fov: 30, etendue: 4.5, brume: 1.4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.rotation.y = 0.95; const e = p.ajouter(k.maille(k.etoileGeo(0.17, 0.05), k.mat(k.PAL.or, { lueur: k.PAL.or, force: 1.4 }))); const h = p.ajouter(k.halo(0.65, "#ffd98a", 0.7));
    [[-3.2, -2.6, 2.6], [-1.6, -3.4, 2.4], [1.4, -3, 2.3], [3.4, -2.7, 2.8], [5, -3.6, 3], [-5, -3.8, 3]].forEach(([x, z, s], i) => { const o = p.ajouter(k.sapin(s, { guirlande: false, etoile: false })); o.position.set(x, 0, z); o.rotation.y = i; }); const n = p.ajouter(k.neige({ n: 260, zone: [12, 5, 6] }));
    return {
      plateau: p,
      image(a, t) { const x = k.mix(-1.0, 1.02, k.ease.inOut(a)); this.x = x; p.camera.placer([x, 1.2, 4.9], [x, 1.08, 0], 30); e.position.set(2.0, 1.85 + Math.sin(t * 1.4) * 0.05, 0.6); e.rotation.y = Math.sin(t * 0.9) * 0.5; h.position.copy(e.position); b.poser({ ...k.poses.repos(t), tete: [-0.2, 0.1, 0] }); b.visage({ sourire: k.mix(0.2, 0.9, a), regard: [0.35, 0.35] }); n.image(t); p.contre.intensity = 1.5; p.contre.color.set("#9fc4ff"); this.fx.bloom = 0.35; },
      dessus(g, a) { const px = 200 + ((0.22 - this.x) / (4.9 * Math.tan(Math.PI / 12))) * 150, w = 392 - px; g.save(); g.globalAlpha = 0.9; k.d2.rect(g, px, 8, Math.max(6, w), 284, 10, a > 0.5 ? "rgba(255,217,138,.13)" : "rgba(255,90,80,.2)", a > 0.5 ? "rgba(255,217,138,.8)" : "rgba(255,110,96,.9)", 2); g.restore(); if (w > 90) { k.d2.fleche(g, px + 14, 268, 382, 268, k.PAL.or, 3.5); k.d2.etiquette(g, "de la place", px + w / 2, 246, { taille: 14, alpha: k.doux(0.45, 0.8, a) }); } },
    };
  },
};
