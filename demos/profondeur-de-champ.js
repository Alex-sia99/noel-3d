/** PROFONDEUR DE CHAMP — tout est net et l'œil hésite ; puis un seul plan est net, et la netteté passe du cadeau au visage. */
export default {
  mode: "fondu", pose: 3.1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 27, pos: [0.05, 1.05, 4.2], vise: [0, 0.98, 0], etendue: 4, brume: 1.6 });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(0.35, 0, 0); b.rotation.y = -0.2; const m = p.ajouter(k.maille(k.boite(1.0, 0.5, 0.4, 0.03), k.mat("#8a5a36"))); m.position.set(-0.75, 0.25, 2.1); const c = p.ajouter(k.cadeau(0.3)); c.position.set(-0.45, 0.5, 2.1); c.rotation.y = 0.5;
    const S = [[-1.5, -3, 2.8], [1.9, -3.4, 3], [0.2, -5.2, 3.2], [-3.2, -5.4, 3.6], [3.6, -6, 3.6]].map(([x, z, h], i) => { const s = p.ajouter(k.sapin(h)); s.position.set(x, 0, z); s.rotation.y = i * 2; return s; }); const n = p.ajouter(k.neige({ n: 200 })), V = [new T.Vector3(-0.45, 0.65, 2.1), new T.Vector3(0.35, 1.36, 0.25)];
    return {
      plateau: p,
      image(a, t) {
        p.contre.intensity = 1.5; p.contre.color.set("#9fc4ff"); const u = (t % 5) / 5, q = k.doux(0.28, 0.42, u) * (1 - k.doux(0.86, 0.98, u)); this.q = q; const D = V.map((v) => p.camera.position.distanceTo(v));
        this.fx.flou = a; this.fx.nettete = k.mix(D[0], D[1], q); this.fx.bloom = 0.35; b.poser(k.poses.repos(t)); b.visage({ sourire: 0.8, regard: [-0.3, -0.3], ouverts: t % 3.3 < 0.12 ? 0.1 : 1 }); S.forEach((s, i) => s.guirlande(t + i, 1)); n.image(t);
      },
      dessus(g, a) { const x = k.mix(62, 250, this.q), y = k.mix(214, 78, this.q), r = k.mix(40, 46, this.q); g.save(); g.globalAlpha = 0.95 * a; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.d2.ligne(g, [[x + i * r, y + j * (r - 13)], [x + i * r, y + j * r], [x + i * (r - 13), y + j * r]], "#ffe39a", 2.5); g.restore(); k.d2.etiquette(g, "net ici", x, y + r + 14, { taille: 12, alpha: a }); },
    };
  },
};
