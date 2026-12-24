/** BLOOM — les mêmes ampoules, juste blanches, puis avec la lumière qui déborde. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", fov: 30, pos: [0, 1.2, 5.0], vise: [0, 0.92, 0], etendue: 4 }), s = p.ajouter(k.sapin(2.05, { guirlande: false })), ch = p.ajouter(k.chalet(0.9)), l = p.ajouter(k.lampadaire(1.75)), n = p.ajouter(k.neige({ n: 160, zone: [6, 4, 5] })); s.position.set(-0.05, 0, 0); ch.position.set(1.45, 0, -1.7); ch.rotation.y = -0.45; l.position.set(-1.35, 0, -0.35);
    // des ampoules bien plus lumineuses que le blanc : c'est ce que le bloom fait déborder
    const cou = ["#ff5a4d", "#ffd24a", "#6dff9a", "#7ab8ff"], A = [], N = 24; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, h = 0.32 + u * 1.42, ra = 0.7 * (1 - u) + 0.07, an = i * 2.4, m = k.maille(new k.THREE.SphereGeometry(0.05, 14, 10), new k.THREE.MeshBasicMaterial()); m.castShadow = false; m.position.set(Math.cos(an) * ra, h, Math.sin(an) * ra); m.c = new k.THREE.Color(cou[i % 4]); m.i = i; s.add(m); A.push(m); }
    const lum = p.ajouter(new k.THREE.PointLight("#ffd58a", 0, 5, 1.6)); lum.position.set(0, 1.0, 1.0);
    return { plateau: p, image(a, t) { for (const m of A) { const e = 0.62 + 0.38 * Math.sin(t * 2.6 + m.i * 1.7); m.material.color.copy(m.c).multiplyScalar(5 + e * 7); } n.image(t); lum.intensity = 0.25 + a * 0.5; this.fx.bloom = a * 0.85; this.fx.seuilBloom = 1.2; this.fx.rayonBloom = 0.42; this.fx.exposition = 0.85; } };
  },
};
