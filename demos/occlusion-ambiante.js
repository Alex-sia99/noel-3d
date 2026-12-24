/** OCCLUSION AMBIANTE — des paquets empilés dans un coin, lumière très douce ; les creux et les joints s'assombrissent. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "gris", ombres: false, fov: 30, pos: [0.3, 1.75, 4.3], vise: [0.02, 0.62, 0] });
    const M = k.mat("#eadfca", { rugosite: 1 }), m1 = p.ajouter(k.maille(new T.PlaneGeometry(8, 5), M)), m2 = p.ajouter(k.maille(new T.PlaneGeometry(8, 5), M)); m1.position.set(2.55, 2.5, -1.35); m1.rotation.y = -0.35; m2.position.set(-3.55, 2.5, 0.4); m2.rotation.y = 0.95;
    const C = [[0.72, k.PAL.rouge, -0.55, 0, -0.35, 0.2], [0.78, k.PAL.sapin, 0.35, 0, -0.45, -0.12], [0.5, "#f3ead8", 0.12, 0, 0.32, 0.3], [0.52, k.PAL.bleu, -0.42, 0.7, -0.38, -0.2], [0.42, k.PAL.or, 0.36, 0.76, -0.4, 0.35], [0.4, "#f3ead8", 1.05, 0, 0.12, 0.5], [0.34, k.PAL.rouge, -1.08, 0, 0.32, -0.3]];
    const G = C.map(([s, c, x, y, z, r]) => { const g = p.ajouter(k.cadeau(s, { papier: c, ruban: c === k.PAL.or ? k.PAL.rouge : k.PAL.or })); g.position.set(x, y, z); g.rotation.y = r; if ([0, 1].includes(C.findIndex((q) => q[2] === x))) g.noeud.visible = false; return g; });
    const o = [[0.16, k.PAL.rouge, 0.62, 0.55], [0.13, k.PAL.or, -0.42, 0.62], [0.1, k.PAL.bleu, -0.68, 0.72]].map(([r, c, x, z]) => { const b = p.ajouter(k.balle(r, c, { rugosite: 0.6 })); b.position.set(x, r, z); return b; });
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("gris"); p.sol.material.color.set("#e4d7bf"); p.hemi.intensity = 2.7; p.hemi.groundColor.set("#cfc6b4"); p.soleil.intensity = 0.55; p.scene.environmentIntensity = 0.1;
        const w = Math.sin(t * 0.45) * 0.24; p.camera.placer([Math.sin(w) * 4.3 + 0.25, 1.75, Math.cos(w) * 4.3], [0.02, 0.62, 0], 30); this.fx.ao = 2.1 * a; this.fx.aoRayon = 0.46;
      },
    };
  },
};
