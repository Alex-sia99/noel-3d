/** RAYONS ET BRUME — la même forêt la nuit : l'air est vide, puis la lumière de la lune se voit dans la brume. */
export default {
  mode: "fondu", pose: 2,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", fov: 34, pos: [0, 1.15, 6], vise: [0, 1.45, 0], etendue: 6 });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.55, 0, 1.2);
    [[-2.5, 0.2, 3.4], [2.4, 0.4, 3.7], [-1.7, -2.2, 3.6], [1.35, -2.4, 3.3], [3.3, -2.6, 4.2], [-3.7, -2.2, 4.3], [-0.2, -4.6, 4]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; });
    const lune = k.maille(new k.THREE.SphereGeometry(0.62, 32, 20), new k.THREE.MeshBasicMaterial({ color: "#f4f8ff", fog: false })); lune.position.set(1.0, 5.2, -9); lune.castShadow = false; p.scene.add(lune);
    const h = p.ajouter(k.halo(3.4, "#a8cdf5", 0)); h.position.set(1.0, 5.2, -8.8); h.material.fog = false;
    const F = [[-1.5, 0.5], [-0.5, 1.3], [0.45, 0.8], [1.5, 1.6], [2.5, 0.4]].map(([x, z], i) => p.ajouter(k.faisceau({ pos: [0.7 + x * 0.35, 5, -3.4], cible: [x * 1.25, 0, z], rayon: 0.5 + (i % 2) * 0.22, rayonHaut: 0.12, couleur: "#bcd9ff", force: 0 })));
    const n = p.ajouter(k.neige({ n: 220, taille: 0.035, zone: [7, 4, 5] }));
    // nappes de brume au ras du sol
    const B = [-2.6, -0.9, 0.5].map((z, i) => { const m = p.ajouter(k.halo(1, "#6f93bd", 0)); m.scale.set(9, 2.1, 1); m.position.set(i - 1, 0.75, z); return m; });
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("nuit"); p.soleil.position.set(1.4, 5, -4); p.soleil.intensity = 1.6; p.contre.intensity = 1.2; p.contre.position.set(1, 5, -6); p.contre.color.set("#bcd9ff");
        F.forEach((f, i) => f.force(a * (0.34 + 0.08 * Math.sin(t * 0.7 + i * 1.9)))); h.material.opacity = 0.7 * a;
        B.forEach((m, i) => { m.material.opacity = 0.34 * a; m.position.x = (i - 1) * 1.1 + Math.sin(t * 0.25 + i * 2) * 0.7; });
        p.scene.fog.near = k.mix(9, 4.5, a); p.scene.fog.far = k.mix(26, 14, a);
        b.poser(k.poses.repos(t)); b.rotation.y = 2.75; n.image(t * 0.5); this.fx.bloom = 0.35 * a; this.fx.vignette = 0.3;
      },
    };
  },
};
