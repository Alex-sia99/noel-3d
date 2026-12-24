/** CLAIR-OBSCUR — tout éclairé pareil ; puis une seule bougie sculpte le visage, le reste plonge dans l'ombre. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "interieur", fov: 26, pos: [0.15, 1.3, 4.1], vise: [0.12, 1.02, 0] });
    const mur = p.ajouter(k.maille(new T.PlaneGeometry(12, 6), k.mat("#7d3b3a", { rugosite: 1 }))); mur.position.set(0, 3, -1.7);
    const b = p.ajouter(k.bonhomme({ pull: "#b8483f", echarpe: k.PAL.or })); b.position.set(-0.3, 0, 0);
    const table = p.ajouter(k.maille(k.boite(0.62, 0.78, 0.5, 0.04), k.mat("#6d4327"))); table.position.set(0.72, 0.39, 0.3);
    const c = p.ajouter(k.maille(new T.CylinderGeometry(0.055, 0.06, 0.26, 24), k.mat("#f6ead0", { lueur: "#ff9b3a", force: 0.1 }))); c.position.set(0.72, 0.91, 0.38);
    const f = p.ajouter(k.maille(k.tour([[0.001, 0], [0.024, 0.02], [0.03, 0.045], [0.018, 0.085], [0.001, 0.125]]), new T.MeshBasicMaterial({ color: "#ffe9a8" }))); f.position.set(0.72, 1.05, 0.38); f.castShadow = false;
    const h = p.ajouter(k.halo(0.55, "#ffae4a", 0.5)); h.position.set(0.72, 1.1, 0.4);
    const l = new T.PointLight("#ff9d45", 0, 6, 1.7); l.position.set(0.68, 1.16, 0.55); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.004; l.shadow.radius = 4; p.scene.add(l);
    const g1 = p.ajouter(k.cadeau(0.4, { papier: k.PAL.sapin })); g1.position.set(-1.2, 0, -0.3); g1.rotation.y = 0.5;
    return {
      plateau: p,
      image(a, t) {
        const v = 1 + 0.09 * Math.sin(t * 11) + 0.06 * Math.sin(t * 17.3 + 1);
        p.ambiance("interieur"); const n = 1 - a * 0.985; p.hemi.intensity = 2.1 * n + 0.05; p.soleil.intensity = 0.9 * n; p.scene.environmentIntensity = 0.25 * n; p.ciel.material.uniforms.bas.value.multiplyScalar(k.mix(1, 0.06, a));
        l.intensity = 7.5 * a * v; h.material.opacity = (0.12 + 0.6 * a) * v; f.scale.set(1, v * 1.08, 1);
        b.poser(k.poses.repos(t)); b.rotation.y = 0.32; b.visage({ sourire: 0.35, regard: [0.6, -0.4], ouverts: t % 3.3 < 0.12 ? 0.1 : 1 }); this.fx.bloom = 0.3 * a; this.fx.vignette = 0.35 * a;
      },
    };
  },
};
