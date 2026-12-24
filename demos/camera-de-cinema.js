/** CAMÉRA DE CINÉMA — une caméra de surveillance, fixe et loin ; puis elle part du sol, glisse en arc et finit sur le visage émerveillé. */
export default {
  mode: "boucle", duree: 5.2, pose: 3.6,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 36, pos: [0, 2.3, 7.2], vise: [0, 0.8, 0], etendue: 5 });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.5, 0, 0); b.rotation.y = 0.95;
    const c = p.ajouter(k.cadeau(0.62)); c.position.set(0.62, 0, 0.45); c.rotation.y = -0.35; const lu = new T.PointLight("#ffcf6e", 0, 5, 1.5); lu.position.set(0.62, 0.75, 0.45); p.scene.add(lu); const h = p.ajouter(k.halo(0.8, "#ffd98a", 0)); h.position.set(0.62, 0.62, 0.45);
    [[-2.4, -1.5, 2.7], [2.6, -1.4, 2.5], [-1.0, -3, 2.9], [1.3, -3.2, 2.6], [-4, -2.8, 3], [4.2, -2.9, 3]].forEach(([x, z, s], i) => { const o = p.ajouter(k.sapin(s, { guirlande: i < 2, etoile: i < 2 })); o.position.set(x, 0, z); o.rotation.y = i; });
    const l = p.ajouter(k.lampadaire(2.5, { lampe: false })); l.position.set(-1.7, 0, -0.5); l.allumer(1); const n = p.ajouter(k.neige({ n: 220 })), v = new T.Vector3(), w = new T.Vector3();
    const C = [[0, [-1.5, 0.35, 2.7], [0.35, 0.5, 0.2], 44], [0.3, [0.6, 0.62, 3.2], [0.0, 0.75, 0.2], 38], [0.62, [1.55, 1.05, 2.0], [-0.42, 1.2, 0], 32], [1, [1.15, 1.24, 1.25], [-0.45, 1.33, 0.03], 27]];
    return {
      plateau: p,
      image(a, t) {
        const u = t / 5.2, o = k.doux(0.34, 0.5, u), j = k.doux(0.5, 0.66, u); p.contre.intensity = 1.6; p.contre.color.set("#9fc4ff");
        const pr = { ...k.poses.repos(t), torse: [0.3 * (1 - j) * k.doux(0.1, 0.3, u), 0, 0], tete: [0.25 * k.doux(0.1, 0.3, u) - 0.12 * j, 0, 0], brasG: [-0.75 * j, 0, 0.4], brasD: [-0.75 * j, 0, 0.4], coudeG: 0.3 + 1.5 * j, coudeD: 0.3 + 1.5 * j };
        b.poser(pr); b.visage({ sourire: k.mix(0.1, 1, j), regard: [0, -0.5 + 0.2 * j], ouverts: 1 + 0.25 * j, bouche: 0.55 * j, large: 0.7 });
        c.couvercle.position.set(-0.3 * o, c.h + 0.34 * k.ease.back(o) * (o > 0 ? 1 : 0) - 0.02 * o, -0.1 * o); c.couvercle.rotation.set(0, 0, 0.7 * o); lu.intensity = 3.2 * o; h.material.opacity = 0.6 * o * (1 - 0.8 * a * k.doux(0.55, 0.75, u)); h.scale.setScalar(0.6 + 0.8 * o); n.image(t);
        const s = k.ease.inOut(k.borne(u * 1.12)); let i = 0; while (i < 2 && s > C[i + 1][0]) i++; const q = k.doux(0, 1, (s - C[i][0]) / (C[i + 1][0] - C[i][0])) * 0.45 + ((s - C[i][0]) / (C[i + 1][0] - C[i][0])) * 0.55;
        v.set(...C[i][1]).lerp(w.set(...C[i + 1][1]), q); const P = [k.mix(0, v.x, a), k.mix(2.3, v.y, a), k.mix(7.2, v.z, a)]; v.set(...C[i][2]).lerp(w.set(...C[i + 1][2]), q); const V = [k.mix(0, v.x, a), k.mix(0.8, v.y, a), k.mix(0, v.z, a)];
        p.camera.placer(P, V, k.mix(36, k.mix(C[i][3], C[i + 1][3], q), a)); this.fx.flou = 0.85 * a * k.doux(0.25, 0.7, s); this.fx.nettete = p.camera.position.distanceTo(w.set(-0.42, 1.33, 0.1)); this.fx.bloom = 0.35; this.fx.vignette = 0.15 + 0.25 * a;
      },
    };
  },
};
