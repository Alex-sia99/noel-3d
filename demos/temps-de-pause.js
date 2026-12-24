/** TEMPS DE PAUSE — le cadeau s'ouvre d'un coup, on n'a rien attendu ; puis il frémit, tout s'arrête une seconde, et l'éclat arrive. */
export default {
  mode: "boucle", duree: 5, pose: 3.6,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 30, pos: [0.15, 1.2, 4.3], vise: [0.1, 0.86, 0], etendue: 3.6 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.55, 0, 0); b.rotation.y = 0.7; const c = p.ajouter(k.cadeau(0.6)); c.position.set(0.6, 0, 0.3); c.rotation.y = -0.25;
    const lu = new T.PointLight("#ffcf6e", 0, 5, 1.4); lu.position.set(0.6, 0.85, 0.4); p.scene.add(lu); const h = p.ajouter(k.halo(1, "#ffd98a", 0)); h.position.set(0.6, 0.75, 0.3); [[-2, -2, 2.6], [2.1, -2.2, 2.8], [0.2, -3.4, 2.7]].forEach(([x, z, s], i) => { const o = p.ajouter(k.sapin(s, { guirlande: false, etoile: false })); o.position.set(x, 0, z); o.rotation.y = i; });
    const n = 90, al = k.hasard(12), I = new T.InstancedMesh(k.etoileGeo(1, 0.3), k.mat(k.PAL.or, { lueur: k.PAL.or, force: 0.9 }), n), o = new T.Object3D(), E = Array.from({ length: n }, () => ({ a: al() * 6.283, v: 0.25 + al() * 0.95, y: 2.2 + al() * 2.6, r: 0.018 + al() * 0.03, w: (al() - 0.5) * 14 })); I.frustumCulled = false; I.castShadow = false; p.scene.add(I);
    return {
      plateau: p,
      image(a, t) {
        const lent = a > 0.5, T1 = lent ? 2.6 : 0.55, tr = lent ? k.doux(0.5, 0.7, t) * (1 - k.doux(1.45, 1.5, t)) : 0, d = t - T1, x = Math.max(0, d), ou = d < 0 ? 0 : k.ease.out(k.borne(d / 0.5)), w = Math.sin(t * 40) * tr; // frémissement, silence de 1,1 s, éclat
        c.rotation.set(0, -0.25 + w * 0.05, w * 0.045); c.couvercle.position.set(0.55 * ou, c.h + (d < 0 ? Math.abs(Math.sin(t * 19)) * 0.03 * tr : Math.max(-c.h + 0.06, 3.1 * x - 4.6 * x * x)), -0.55 * ou); c.couvercle.rotation.set(-x * 2.6 * (x < 0.8 ? 1 : 0) - (x >= 0.8 ? 2.08 + 0.95 : 0) + (x >= 0.8 ? 3.03 : 0), 0, w * 0.06);
        const f = d < 0 ? 0 : 0.35 + 0.65 * Math.exp(-2.5 * d); lu.intensity = 5.5 * f; h.material.opacity = 0.7 * f; h.scale.setScalar(1.1 + 1.3 * k.ease.out(k.borne(d * 2)));
        E.forEach((e, i) => { const y = 0.45 + e.y * x - 2.4 * x * x; o.position.set(0.6 + Math.cos(e.a) * e.v * x, Math.max(0.02, y), 0.3 + Math.sin(e.a) * e.v * x); o.rotation.set(e.w * x * (y > 0.02 ? 1 : 0), e.w * x * 0.6 * (y > 0.02 ? 1 : 0), 0); o.scale.setScalar(d < 0 ? 0.0001 : e.r); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true;
        const gele = lent && t > 1.5 && t < 2.6, cu = lent ? k.doux(0.7, 1.3, t) : 0, j = d < 0 ? 0 : k.doux(0.05, 0.3, d), T2 = gele ? 1.5 : t; b.poser(k.melPose({ ...k.poses.repos(T2), torse: [0.34 * cu, 0, 0], tete: [0.05 * cu, 0, 0] }, k.poses.joie(t), j)); b.visage({ sourire: j ? 1 : 0.2, regard: [0.2, -0.4], ouverts: 1 + 0.25 * (cu + j) * (j ? 1 : 1), bouche: j * 0.7, large: 0.8 }); this.fx.bloom = 0.35; this.fx.flash = d > 0 ? 0.5 * Math.exp(-14 * d) : 0; this.fx.vignette = 0.2 + (gele ? 0.35 : 0);
      },
      dessus(g, a, t) { const X = 60, W = 280, l = a > 0.5; k.d2.rect(g, 48, 260, 304, 30, 9, "rgba(8,24,30,.82)"); if (l) { k.d2.rect(g, X + (W * 1.5) / 5, 266, (W * 1.1) / 5, 18, 4, "rgba(159,224,255,.9)"); k.d2.texte(g, "pause", X + (W * 2.05) / 5, 275.5, { taille: 13, couleur: "#0b2a33" }); } k.d2.etoile(g, X + (W * (l ? 2.6 : 0.55)) / 5 + 9, 275, 9); k.d2.ligne(g, [[X + (W * t) / 5, 263], [X + (W * t) / 5, 287]], "#fff", 2.5); },
    };
  },
};
