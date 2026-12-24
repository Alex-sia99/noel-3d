/** HEURE DORÉE — la même rue, à midi puis au soleil couchant : le soleil descend, se réchauffe, les ombres s'allongent. */
export default {
  mode: "fondu", // le réglage glisse de 0 à 1
  pose: 2,
  creer(k) {
    const p = k.plateau({ ambiance: "jour", fov: 30, pos: [0.3, 1.55, 6.2], vise: [0, 0.95, 0], etendue: 5 });
    const b = p.ajouter(k.bonhomme({ echarpe: "#f0a63a", bonnet: k.PAL.rouge, pull: "#2f7d9a" })); b.position.set(0.35, 0, 0.7); b.rotation.y = -0.5;
    const s1 = p.ajouter(k.sapin(2.3, { guirlande: false })); s1.position.set(-1.35, 0, -0.5);
    const s2 = p.ajouter(k.sapin(1.5, { guirlande: false, etoile: false })); s2.position.set(-2.4, 0, 0.6);
    const c = p.ajouter(k.chalet(1.05)); c.position.set(1.95, 0, -1.7); c.rotation.y = -0.55;
    const g = p.ajouter(k.cadeau(0.36, { papier: k.PAL.bordeaux })); g.position.set(-0.45, 0, 1.0); g.rotation.y = 0.4;
    const soleil = p.ajouter(k.halo(1.5, "#ffc27a", 0)); const disque = k.halo(0.8, "#fff1cf", 0); p.scene.add(disque);
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("jour", "dore", a);
        // le soleil passe de « haut dans le ciel » à « ras de l'horizon, sur le côté »
        p.soleil.position.set(k.mix(-3, -7.6, a), k.mix(8, 2.3, a), k.mix(4, 1.9, a));
        soleil.position.set(-3.1, k.mix(7, 1.5, a), -9); disque.position.copy(soleil.position); soleil.material.opacity = a * 0.9; disque.material.opacity = a; soleil.scale.setScalar(k.mix(3, 7, a));
        c.fenetres.emissiveIntensity = k.mix(0.1, 2.4, a);
        b.poser(k.poses.salut(t)); b.visage({ sourire: 0.9, ouverts: t % 3.1 < 0.12 ? 0.1 : 1 });
        p.camera.placer([0.3 + Math.sin(t * 0.35) * 0.25, 1.55, 6.2], [0, 0.95, 0]);
        this.fx.bloom = a * 0.35; this.fx.vignette = a * 0.25;
      },
    };
  },
};
