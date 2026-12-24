/** EASING — la luge part et s'arrête d'un coup, à vitesse constante ; puis elle démarre doucement, file, freine et se cale. Les points d'or : sa place tous les dixièmes de seconde. */
export default {
  mode: "boucle", duree: 3, pose: 1.5,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 30, pos: [0, 1.5, 5.0], vise: [0, 0.72, 0], etendue: 3.6 }), L = p.ajouter(new T.Group()), bois = k.mat("#a8744a"), rouge = k.mat(k.PAL.rouge, { rugosite: 0.5 });
    for (const z of [-0.2, 0.2]) { const s = k.maille(k.tube([[-0.5, 0.035, z], [0, 0.03, z], [0.42, 0.035, z], [0.6, 0.12, z], [0.62, 0.28, z], [0.5, 0.33, z]], 0.028, 40, 10), rouge); L.add(s); for (const x of [-0.32, 0.26]) { const q = k.maille(k.boite(0.05, 0.15, 0.05, 0.012), bois); q.position.set(x, 0.12, z); L.add(q); } } for (const z of [-0.17, 0, 0.17]) { const q = k.maille(k.boite(0.98, 0.04, 0.14, 0.014), bois); q.position.set(-0.02, 0.215, z); L.add(q); } const c = k.cadeau(0.42, { papier: k.PAL.sapin, ruban: k.PAL.or }); c.position.set(-0.06, 0.235, 0); c.rotation.y = 0.2; L.add(c);
    [[-2, -2.1, 2.5], [2.1, -2.3, 2.7], [0.3, -3.4, 2.7]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; }); const n = p.ajouter(k.neige({ n: 160 }));
    const D = 1.7, T0 = 0.45, F = (u) => { const s = 1.05, w = u * 2; return u < 0.5 ? (w * w * w) / 2 : u >= 1 ? 1 : 1 + ((w - 2) ** 3 * (s + 1) + s * (w - 2) ** 2) / 2; }, f = (u, a) => { u = k.borne(u); return k.mix(u, F(u), a); }, X = (v) => -1.2 + 2.32 * v, K = 18, I = new T.InstancedMesh(new T.CylinderGeometry(0.062, 0.062, 0.024, 22), k.mat("#ffffff", { rugosite: 0.4, lueur: "#ffffff", force: 0.35 }), K), o = new T.Object3D(), or = new T.Color("#ffc21a"), gris = new T.Color("#5d759c"); p.scene.add(I); I.frustumCulled = false;
    return {
      plateau: p,
      image(a, t) { n.image(t); const u = (t - T0) / D; L.position.set(X(f(u, a)), 0, -0.1); L.rotation.z = 0; for (let i = 0; i < K; i++) { const v = i / (K - 1); o.position.set(X(f(v, a)), 0.012, 0.62); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, u >= v ? or : gris); } I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; },
      dessus(g, a, t) { k.d2.rect(g, 134, 12, 132, 88, 12, "rgba(6,26,38,.82)"); k.d2.courbe(g, (v) => f(v, a) * 0.92, 148, 22, 104, 66, "#facc15", k.borne((t - T0) / D)); k.d2.texte(g, "temps", 232, 95, { taille: 10, couleur: "rgba(255,255,255,.6)" }); },
    };
  },
};
