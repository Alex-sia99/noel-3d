/** LUMIÈRE DOUCE — la source grandit : l'ombre coupante se fond, le visage se modèle. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 27, pos: [0.35, 1.25, 5.3], vise: [0.1, 0.98, 0], ombres: false });
    const mur = p.ajouter(k.maille(new T.PlaneGeometry(12, 6), k.mat("#e9dcc6", { rugosite: 1 }))); mur.position.set(0, 3, -0.75); p.sol.material.color.set("#e9dcc6");
    const b = p.ajouter(k.bonhomme({ pull: k.PAL.sapin, bande: "#e9dcc6" })); b.position.set(0.15, 0, 0.05); const j = p.ajouter(k.boule(0.24, k.PAL.or)); j.position.set(1.05, 0.24, 0.35);
    // neuf lampes réparties sur la plaque : serrées = un point, écartées = une grande source (vraie pénombre, sans triche)
    const N = 9, L = Array.from({ length: N }, () => { const l = new T.DirectionalLight("#fff0d8", 3.4 / N); l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.radius = 2; l.shadow.bias = -0.001; l.shadow.normalBias = 0.03; const c = l.shadow.camera; c.left = -2.4; c.right = 2.4; c.top = 2.6; c.bottom = -1.6; c.near = 0.5; c.far = 12; p.scene.add(l, l.target); l.target.position.set(0.3, 0.8, 0); return l; });
    const plaque = p.ajouter(k.maille(k.boite(1, 1, 0.05, 0.02), new T.MeshBasicMaterial({ color: "#fff6e2" }))); plaque.castShadow = false; const C0 = new T.Vector3(-2.15, 2.0, 2.2);
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("studio"); p.sol.material.color.set("#e2d3ba"); p.soleil.intensity = 0; p.hemi.intensity = 0.55; p.hemi.groundColor.set("#c9b99c"); p.scene.environmentIntensity = 0.1;
        const e = k.mix(0.03, 1.15, a), dir = new T.Vector3(-3.6, 3.1, 4.4), u = new T.Vector3(0.77, 0, 0.63), v = new T.Vector3(-0.3, 0.85, -0.35);
        L.forEach((l, i) => l.position.copy(dir).addScaledVector(u, ((i % 3) - 1) * e).addScaledVector(v, (Math.floor(i / 3) - 1) * e));
        L.forEach((l) => { l.shadow.radius = k.mix(1.5, 6, a); }); plaque.position.copy(C0).multiplyScalar(0.98); plaque.lookAt(0.3, 0.9, 0); plaque.scale.set(k.mix(0.12, 0.95, a), k.mix(0.12, 0.95, a), 1);
        b.poser(k.poses.repos(t)); b.rotation.y = -0.28; b.visage({ sourire: 0.6, ouverts: t % 3.7 < 0.12 ? 0.1 : 1 }); this.fx.vignette = 0.2; this.fx.bloom = 0.15;
      },
    };
  },
};
