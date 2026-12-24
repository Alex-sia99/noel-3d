/** CAMÉRA PORTÉE — un trépied parfait ; puis quelqu'un tient la caméra : elle respire, dérive et penche un peu. */
export default {
  mode: "fondu", pose: 1.7,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", fov: 34, etendue: 5, brume: 1.2 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })), S = [];
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const lampe = i % 2 === 1, o = p.ajouter(lampe ? k.lampadaire(2.4, { lampe: false }) : k.sapin(2.4 + ((i * 3) % 4) * 0.25, { guirlande: false, etoile: false })); if (lampe) o.allumer(1); S.push([o, s * (lampe ? 1.35 : 2.1), i * 2.2 + (s > 0 ? 0.6 : 0)]); } const n = p.ajouter(k.neige({ n: 380, zone: [9, 5, 12] })); n.position.z = -1;
    const N = (t, f, g) => (k.bruit(t * f, g) - 0.5) * 2;
    return {
      plateau: p,
      image(a, t) {
        const v = 0.95; S.forEach(([o, x, z]) => o.position.set(x, 0, 3.4 - ((((z - t * v) % 17.6) + 17.6) % 17.6))); b.poser(k.poses.marche((t * v) / 0.62)); b.visage({ sourire: 0.6, ouverts: t % 3.1 < 0.12 ? 0.1 : 1 }); n.image(t); p.contre.intensity = 1.5; p.contre.color.set("#9fc4ff");
        const pas = Math.abs(Math.sin((t * v * Math.PI) / 0.62)) * 0.016, dx = N(t, 0.8, 1) * 0.16 + N(t, 2.3, 2) * 0.035, dy = N(t, 0.8, 3) * 0.1 + N(t, 2.3, 4) * 0.03 + pas, vx = N(t, 0.8, 5) * 0.15 + N(t, 2.3, 6) * 0.045, vy = N(t, 0.8, 7) * 0.12 + N(t, 2.3, 8) * 0.035;
        p.camera.placer([dx * a, 1.3 + dy * a, 3.7 + N(t, 0.8, 9) * 0.12 * a], [vx * a, 1.0 + vy * a, 0], 34, (N(t, 0.8, 10) * 0.05 + N(t, 2.3, 11) * 0.012) * a); this.fx.bloom = 0.35; this.fx.vignette = 0.25;
      },
    };
  },
};
