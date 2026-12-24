/** ÉCHELLE — un sapin seul, taille inconnue ; un bonhomme minuscule, un chalet et des oiseaux arrivent : il est géant. Le sapin ne bouge pas. */
export default {
  mode: "fondu", pose: 1.6,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 38, pos: [0.25, 0.32, 4.6], vise: [0.1, 1.32, 0], etendue: 3.4 });
    const s = p.ajouter(k.sapin(2.9, { guirlande: false })); s.position.set(-0.15, 0, -0.6);
    const G = p.ajouter(new T.Group()); const b = k.bonhomme({ echarpe: k.PAL.or }); b.scale.setScalar(0.105); b.position.set(0.98, 0, 1.35); b.rotation.y = -2.2; const ch = k.chalet(0.155); ch.position.set(1.42, 0, 0.55); ch.rotation.y = -0.5; const l = k.lampadaire(0.27, { lampe: false }); l.position.set(0.66, 0, 1.05);
    G.add(b, ch, l); for (let i = 0; i < 16; i++) { const q = k.sapin(0.2 + (i % 4) * 0.045, { guirlande: false, etoile: false }); q.position.set(((i * 0.618) % 1) * 5.4 - 2.7, 0, -1.9 - (i % 3) * 0.55); G.add(q); }
    // oiseaux : deux ailes en V, loin derrière la pointe
    const O = Array.from({ length: 7 }, (_, i) => { const g = new T.Group(), m = new T.MeshBasicMaterial({ color: "#23413a", side: T.DoubleSide }), A = [1, -1].map((q) => { const w = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0.012), new T.Vector3(q * 0.075, 0.012, -0.012), new T.Vector3(0, 0, -0.016)]), m); g.add(w); return w; }); g.userData = { A, i }; G.add(g); return g; });
    const N = [[-0.5, 1.45, 0.35, 2.7, 0.42], [0.75, 1.72, -1.2, 2.4, 0.36]].map(([x, y, z, w, h]) => { const m = p.ajouter(k.halo(1, "#e9f3fb", 0)); m.material.blending = T.NormalBlending; m.scale.set(w, h, 1); m.position.set(x, y, z); return m; });
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.jour, brume: [5, 15] }); G.visible = a > 0.01; const e = Math.max(0.001, k.ease.out(k.lin(0, 0.6, a)));
        [ch, l].forEach((o, i) => o.scale.setScalar([0.155, 0.27 / 2.4][i] * e)); b.scale.setScalar(0.105 * e); for (const q of G.children) if (q.children.length && q.position.z < -1.5 && !q.userData.A) q.scale.setScalar(Math.max(0.001, 0.12 * e));
        O.forEach((g) => { const { A, i } = g.userData, w = t * 0.35 + i * 0.32; g.position.set(-0.15 + Math.cos(w) * (0.95 + (i % 3) * 0.12), 2.25 + (i % 4) * 0.13, -0.5 + Math.sin(w) * 0.8); g.rotation.y = -w; g.scale.setScalar(Math.max(0.001, k.doux(0.3, 0.8, a))); const f = Math.sin(t * 9 + i) * 0.55; A[0].rotation.z = f; A[1].rotation.z = -f; });
        N.forEach((m, i) => { m.material.opacity = 0.75 * k.doux(0.4, 1, a); m.position.x = [-0.5, 0.75][i] + Math.sin(t * 0.3 + i * 2) * 0.12; });
        b.poser(k.melPose(k.poses.repos(t), { ...k.poses.salut(t), tete: [-0.6, 0, 0] }, 0.9));
      },
    };
  },
};
