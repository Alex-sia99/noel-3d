/** DÉCOR — un personnage dans le vide ; le lieu pousse autour de lui, morceau par morceau. */
export default {
  mode: "fondu", pose: 1.2,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "gris", fov: 33, pos: [0.3, 1.7, 6.4], vise: [0.1, 1.05, 0], etendue: 5 });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(0, 0, 1.1); const X = [];
    const met = (o, x, z, d, ry = 0) => { p.ajouter(o); o.position.set(x, 0, z); o.rotation.y = ry; X.push([o, d, o.scale.x]); return o; };
    const mont = (x, z, r, h) => { const g = new T.ConeGeometry(r, h, 7, 6), P = g.attributes.position, c = new Float32Array(P.count * 3), A = new T.Color("#5c7f9e"), B = new T.Color("#f4f8fc"), q = new T.Color(); for (let i = 0; i < P.count; i++) { const n = k.bruit(P.getX(i) * 0.9 + x, P.getZ(i) * 0.9 + P.getY(i)); P.setX(i, P.getX(i) * (0.85 + n * 0.35)); q.copy(A).lerp(B, k.doux(0.38, 0.6, P.getY(i) / h + 0.5 + (n - 0.5) * 0.3)).toArray(c, i * 3); } g.setAttribute("color", new T.BufferAttribute(c, 3)); g.computeVertexNormals(); g.translate(0, h / 2 - 0.1, 0); const m = k.maille(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); m.castShadow = false; return met(m, x, z, 0.12); };
    mont(-6, -13, 5, 5.6); mont(1.5, -15, 6, 7.4); mont(8, -13, 5, 5.2);
    met(k.chalet(1.5), 1.95, -1.2, 0.3, -0.3); [[-2.2, -0.9, 2.7], [-3.6, -2.2, 3.3], [-0.6, -3, 2.9], [4.4, -2.8, 3.4]].forEach(([x, z, h], i) => met(k.sapin(h, { guirlande: i === 0, etoile: i === 0 }), x, z, 0.42 + i * 0.05, i));
    const l = met(k.lampadaire(2.4, { lampe: false }), -1.15, 0.25, 0.62); l.allumer(1);
    const cl = new T.Group(), bois = k.mat("#8a5a36"); for (let i = 0; i < 5; i++) { const q = k.maille(k.boite(0.1, 0.62, 0.08, 0.02), bois); q.position.set(i * 0.42, 0.31, 0); cl.add(q); } for (const y of [0.24, 0.46]) { const q = k.maille(k.boite(1.86, 0.07, 0.05, 0.02), bois); q.position.set(0.84, y, 0.05); cl.add(q); } met(cl, -3.2, 1.0, 0.7, 0.12);
    met(k.bonhommeDeNeige(1.1), 1.35, 1.15, 0.76, -0.4); met(k.cadeau(0.42), -0.95, 1.25, 0.82, 0.4); const n = p.ajouter(k.neige({ n: 220, zone: [10, 5, 7] }));
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.gris, haut: "#9aa6a2", bas: "#9aa6a2", sol: "#9aa6a2" }, { ...k.AMBIANCES.jour, brume: [14, 40] }, k.doux(0, 0.2, a)); p.soleil.shadow.intensity = k.doux(0, 0.2, a);
        for (const [o, d, s] of X) { const u = k.lin(d * 0.85, d * 0.85 + 0.2, a), e = u <= 0 ? 0.0001 : k.ease.back(u); o.visible = u > 0; o.scale.set(s * Math.max(0.0001, k.mix(0.6, 1, e)), s * Math.max(0.0001, e), s * Math.max(0.0001, k.mix(0.6, 1, e))); }
        n.image(t, 0, k.doux(0.8, 1, a)); b.poser(a > 0.5 ? k.melPose(k.poses.repos(t), k.poses.salut(t), k.doux(0.6, 0.9, a)) : k.poses.repos(t)); b.rotation.y = 0.12; b.visage({ sourire: k.mix(0, 1, k.doux(0.3, 0.9, a)), regard: [Math.sin(t * 0.8) * 0.5, 0.15] });
      },
    };
  },
};
