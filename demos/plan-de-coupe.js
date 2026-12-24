/** PLAN DE COUPE — un seul plan, on rate ce qu'il a vu ; puis une seconde sur le cadeau qui bouge tout seul, et retour sur sa surprise. */
export default {
  mode: "boucle", duree: 4, pose: 2,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "interieur", fov: 32, etendue: 4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.6, 0, 0); b.rotation.y = 0.75;
    const mur = p.ajouter(k.maille(new T.PlaneGeometry(11, 5), k.mat("#a65a4e", { rugosite: 1 }))); mur.position.set(0, 2.5, -2.2); const s = p.ajouter(k.sapin(2.3)); s.position.set(1.9, 0, -1.1); const c = p.ajouter(k.cadeau(0.34)); c.position.set(1.35, 0, 0.35); c.rotation.y = 0.3; const c2 = p.ajouter(k.cadeau(0.42, { papier: k.PAL.sapin })); c2.position.set(2.35, 0, -0.1); c2.rotation.y = -0.4; const c3 = p.ajouter(k.cadeau(0.3, { papier: k.PAL.bleu })); c3.position.set(2.0, 0, 0.4);
    return {
      plateau: p,
      image(a, t) {
        const r = k.doux(1.2, 1.35, t) * (1 - k.doux(2.5, 2.7, t)), w = Math.sin(t * 34) * r, sa = Math.abs(Math.sin(t * 11)) * r; c.position.y = sa * 0.05; c.rotation.set(0, 0.3 + w * 0.06, w * 0.05); c.couvercle.position.y = c.h + sa * 0.045; c.couvercle.rotation.z = w * 0.09;
        const voit = k.doux(0.7, 1.0, t), peur = k.doux(2.2, 2.4, t); b.poser(k.melPose({ ...k.poses.repos(t), tete: [0.25 * (1 - voit) + 0.12 * voit, 0.25 * voit, 0] }, { ...k.poses.repos(t), y: -0.02, torse: [-0.16, 0, 0], tete: [0.05, 0.2, 0], brasG: [-0.9, 0, 0.7], brasD: [-0.9, 0, 0.7], coudeG: 1.75, coudeD: 1.75 }, peur)); b.visage({ sourire: k.mix(0.4, 0, peur), regard: [0.6 * voit, -0.45], ouverts: 1 + 0.4 * peur, bouche: 0.85 * peur, large: 0.35, sourcils: peur }); s.guirlande(t);
        const coupe = a > 0.5; if (coupe && t >= 1.2 && t < 2.25) p.camera.placer([1.0, 0.62, 1.75], [1.36, 0.17, 0.35], 26); else if (coupe && t >= 2.25) p.camera.placer([0.35, 1.38, 1.7], [-0.52, 1.28, 0.05], 30); else p.camera.placer([-0.35, 1.3, 3.0], [-0.55, 1.12, 0], 30);
      },
      dessus(g, a, t) { const X = 60, W = 280, P = a > 0.5 ? [[0, 1.2, "#1f7a5c"], [1.2, 2.25, "#d9a441"], [2.25, 4, "#1f7a5c"]] : [[0, 4, "#1f7a5c"]]; k.d2.rect(g, 48, 262, 304, 28, 9, "rgba(8,24,20,.82)"); P.forEach(([x, y, c]) => k.d2.rect(g, X + (W * x) / 4 + 1, 269, (W * (y - x)) / 4 - 2, 14, 3, c)); k.d2.ligne(g, [[X + (W * t) / 4, 264], [X + (W * t) / 4, 288]], "#fff", 2.5); },
    };
  },
};
