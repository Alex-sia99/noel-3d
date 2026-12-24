/** OMBRES PORTÉES — tout semble collé sur le fond ; les ombres arrivent et chaque chose trouve sa place au sol. */
export default {
  mode: "fondu", pose: 1.3,
  creer(k) {
    const p = k.plateau({ ambiance: "jour", fov: 30, pos: [0.4, 2.5, 5.9], vise: [0, 0.75, 0], etendue: 4.6 });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.15, 0, 0.75);
    [[-1.9, -0.4, 2.3], [1.75, -1.1, 2.7], [-0.5, -2.2, 2.2], [3.1, -2.6, 2.6], [-3.4, -2.4, 2.9]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: i === 1 })); s.position.set(x, 0, z); s.rotation.y = i * 1.3; });
    const c1 = p.ajouter(k.cadeau(0.5)); c1.position.set(1.15, 0, 0.75); c1.rotation.y = 0.4; const c2 = p.ajouter(k.cadeau(0.36, { papier: k.PAL.bleu })); c2.position.set(1.65, 0, 0.2); c2.rotation.y = -0.3;
    const bn = p.ajouter(k.bonhommeDeNeige(1.0)); bn.position.set(-1.35, 0, 1.0); bn.rotation.y = 0.5;
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("jour"); const w = -0.75 + Math.sin(t * 0.55) * 0.5; p.soleil.position.set(Math.sin(w) * 5.2, 3.7, Math.cos(w) * 3.4); p.soleil.shadow.intensity = a; p.soleil.intensity = 3.2; p.hemi.intensity = 1.05;
        b.poser(k.poses.marche(t * 0.95)); b.rotation.y = 0.45; b.visage({ sourire: 0.8, regard: [0.2, 0] });
      },
    };
  },
};
