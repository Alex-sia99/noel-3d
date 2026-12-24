/** VALEUR DE PLAN — toujours le même cadre ; puis trois tailles de cadre : large pour le lieu, moyen pour le geste, gros plan pour l'émotion. */
export default {
  mode: "boucle", duree: 6, pose: 4.9,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", etendue: 5, fov: 32 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.35, 0, 0); b.rotation.y = 0.75;
    const c = p.ajouter(k.cadeau(0.6)); c.position.set(0.35, 0, 0.42); c.rotation.y = 0.2; const lu = new T.PointLight("#ffcf6e", 0, 4.5, 1.5); lu.position.set(0.35, 0.8, 0.5); p.scene.add(lu); const h = p.ajouter(k.halo(0.7, "#ffd98a", 0)); h.position.set(0.35, 0.6, 0.42);
    const ch = p.ajouter(k.chalet(1.7)); ch.position.set(2.7, 0, -2.4); ch.rotation.y = -0.45; const S = [[-2.1, -1.3, 2.9], [-3.6, -2.6, 3.2], [-0.3, -3.6, 3], [5, -3.4, 3.4]].map(([x, z, s], i) => { const o = p.ajouter(k.sapin(s, { guirlande: i === 0, etoile: i === 0 })); o.position.set(x, 0, z); return o; }); const n = p.ajouter(k.neige({ n: 240 }));
    const Q = [["plan large", [0.6, 1.7, 8.2], [0.55, 1.25, 0], 36], ["plan moyen", [0.75, 1.15, 3.6], [-0.05, 0.8, 0.15], 32], ["gros plan", [0.85, 1.42, 1.35], [-0.31, 1.36, 0.05], 30]];
    return {
      plateau: p,
      image(a, t) {
        const o = k.doux(2.3, 3.2, t), j = k.doux(3.0, 3.6, t), g = k.doux(0.6, 1.8, t); const i = (this.i = a < 0.5 ? 1 : Math.min(2, Math.floor(t / 2))); p.camera.placer(Q[i][1], Q[i][2], Q[i][3]); p.contre.intensity = 1.4; p.contre.color.set("#9fc4ff");
        const th = 1.25 * o; c.couvercle.position.set(0, c.h + 0.3 * Math.sin(th), -0.3 + 0.3 * Math.cos(th)); c.couvercle.rotation.set(-th, 0, 0); lu.intensity = 2.6 * o; h.material.opacity = 0.4 * o; S[0].guirlande(t); n.image(t);
        b.poser({ ...k.poses.repos(t), torse: [0.32 * g * (1 - j * 0.7), 0, 0], tete: [0.15 * g - 0.1 * j, 0, 0] }); b.updateWorldMatrix(true, true); const m = g * (1 - j); const by = c.h + 0.05 + 0.6 * Math.sin(th), bz = 0.12 + 0.62 * Math.cos(th); b.mainVers("G", [0.5, by, bz], m * (1 - k.doux(0.5, 0.9, o))); b.mainVers("D", [0.1, by, bz], m);
        b.visage({ sourire: k.mix(0.3, 1, j), regard: [0, -0.5], ouverts: (t > 4.9 && t < 5.02 ? 0.1 : 1) * (1 + 0.2 * j), bouche: 0.6 * j, large: 0.8 }); this.fx.bloom = 0.35; this.fx.vignette = 0.2;
      },
      dessus(g) { k.d2.etiquette(g, Q[this.i][0], 62, 276, { taille: 14 }); },
    };
  },
};
