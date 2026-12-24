/** TISSU — l'écharpe est raide comme du carton ; puis elle se gonfle dans la course, ondule, et retombe quand il s'arrête. */
export default {
  mode: "boucle", duree: 5, pose: 2.2,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 30, pos: [-0.3, 1.1, 4.4], vise: [-0.28, 0.92, 0], etendue: 3.6 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.rouge, pull: "#2f7d9a", bonnet: k.PAL.sapin })); b.rotation.y = Math.PI / 2; b.pan.visible = false;
    const V = (t) => 3 * k.doux(0.25, 0.9, t) * (1 - k.doux(2.9, 3.5, t)), n = 250, dist = new Float32Array(n + 1), pr = new Float32Array(n + 1); { let d = 0, q = 0; for (let i = 0; i <= n; i++) { dist[i] = d; pr[i] = q; const v = V((i / n) * 5); d += (v * 5) / n; q += ((v / 3 - q) * (5 / n)) / 0.16; } } const lire = (A, t) => { const x = k.borne(t / 5) * n, i = Math.min(n - 1, Math.floor(x)); return k.mix(A[i], A[i + 1], x - i); };
    const D = p.ajouter(new T.Group()), O = [[-2.6, -2.2, 2.6], [-0.6, -3.1, 2.9], [1.9, -2.3, 2.4], [4.1, -2.9, 2.8], [6.3, -2.2, 2.5], [8.4, -3, 2.9], [10.6, -2.4, 2.6]]; O.forEach(([x, z, h], i) => { const s = k.sapin(h, { guirlande: false, etoile: false }); s.position.set(x, 0, z); s.rotation.y = i; D.add(s); }); for (let i = 0; i < 9; i++) { const c = k.sucreOrge(0.6); c.position.set(-1.6 + i * 1.35, 0, -1.05); D.add(c); }
    const N = 26, W = 0.075, L = 1.0, g = new T.PlaneGeometry(1, 1, N, 1), m = k.mat(k.PAL.rouge, { rugosite: 0.9, side: T.DoubleSide }), ec = p.ajouter(k.maille(g, m)), Q = g.attributes.position; ec.frustumCulled = false; const f2 = p.ajouter(k.maille(new T.PlaneGeometry(1, 1, 1, 1), k.mat(k.PAL.orClair, { side: T.DoubleSide }))); f2.frustumCulled = false; const Q2 = f2.geometry.attributes.position, A0 = new T.Vector3(), v3 = new T.Vector3();
    return {
      plateau: p,
      image(a, t) {
        const d = lire(dist, t), v = V(t) / 3; D.position.x = -d; b.poser(k.melPose(k.poses.repos(t), k.poses.course(d / 1.7), v)); b.visage({ sourire: 0.7, bouche: 0.3 * v }); b.updateWorldMatrix(true, true); b.os.torse.localToWorld(A0.set(0, 0.455, -0.1)); let x = A0.x, y = A0.y, z = A0.z; const pts = [];
        for (let i = 0; i <= N; i++) { const s = (i / N) * L, lf = lire(pr, Math.max(0, t - s * 0.22)), bal = Math.sin(t * 5.2 - s * 2) * 0.22 * k.doux(3.1, 3.5, t) * Math.exp(-Math.max(0, t - 3.5) * 1.6), an = k.mix(-Math.PI / 2 + 0.1 - bal, -0.1 + 0.62 * Math.sin(t * 12.5 - s * 8.5) * (0.25 + 0.75 * s) + 0.12 * Math.sin(t * 5 - s * 3), lf); // chaque tronçon répond un peu plus tard que le précédent
          v3.set(0, 0.455 - 0.62 * s, -0.1 - 0.78 * s); b.os.torse.localToWorld(v3); const libre = Math.min(x, A0.x - k.mix(0.12 * k.doux(0, 0.2, s), 0, lf)); pts.push([k.mix(v3.x, libre, a), k.mix(v3.y, y, a), k.mix(v3.z, z, a), k.mix(0, 0.55 * lf * Math.sin(t * 9 - s * 7) * s, a)]); x -= (Math.cos(an) * L) / N; y += (Math.sin(an) * L) / N; z = A0.z + 0.05 * lf * Math.sin(t * 7 - s * 5) * s; }
        const bout = (i, j, h) => { const [X, Y, Z2, tw] = pts[i], P0 = pts[Math.max(0, i - 1)], P1 = pts[Math.min(N, i + 1)], l = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1, nx = -(P1[1] - P0[1]) / l, ny = (P1[0] - P0[0]) / l, w = W * h * (0.75 + 0.25 * k.doux(0, 0.15, i / N)); return [X + nx * w * 0.55 * j, Y + ny * w * 0.55 * j, Z2 + (w * 0.83 + tw * 0.05) * j]; };
        for (let i = 0; i <= N; i++) for (const [j, r] of [[1, 0], [-1, 1]]) Q.setXYZ(r * (N + 1) + i, ...bout(i, j, 1)); Q.needsUpdate = true; g.computeVertexNormals(); [[N - 4, 1, 0], [N - 1, 1, 1], [N - 4, -1, 2], [N - 1, -1, 3]].forEach(([i, j, r]) => { const q = bout(i, j, 1.03); Q2.setXYZ(r, q[0], q[1], q[2] + 0.006); }); Q2.needsUpdate = true; f2.geometry.computeVertexNormals();
      },
    };
  },
};
