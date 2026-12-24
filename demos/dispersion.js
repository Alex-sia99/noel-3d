/** DISPERSION — des sapins rangés en grille, tous pareils ; puis un semis irrégulier, tailles et angles variés, le chemin reste libre. */
export default {
  mode: "fondu", pose: 1.5,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 34, pos: [0, 6.2, 7.6], vise: [0, 0.2, 0.2], etendue: 6 });
    const al = k.hasard(11), chemin = (z) => Math.sin(z * 0.62) * 1.15; // le passage qui doit rester vide
    // un modèle fusionné par sorte, répété en instances
    // sapin allégé (≈ 250 triangles) pour en poser beaucoup
    const leger = (neige) => { const V = new T.Color("#0f6b46"), F = new T.Color("#0a4630"), W = new T.Color("#f4f8ff"), G = [{ geo: new T.CylinderGeometry(0.05, 0.07, 0.24, 7), couleur: k.PAL.ecorce, pos: [0, 0.12, 0] }]; const g = k.fusion([...G, ...[[0.42, 0.2, 0.5], [0.33, 0.48, 0.46], [0.22, 0.74, 0.42]].map(([r, y, h]) => ({ geo: new T.ConeGeometry(r, h, 15, 2), couleur: "#ffffff", pos: [0, y + h / 2, 0] }))]), P = g.attributes.position, C = g.attributes.color, c = new T.Color(); for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i), z = P.getZ(i); if (C.getX(i) < 0.9) continue; const q = k.bruit(Math.atan2(z, x) * 2.6 + y * 5, y * 6); c.copy(F).lerp(V, k.borne(Math.hypot(x, z) * 3.2 + 0.25)); if (neige) c.lerp(W, k.doux(0.45, 0.62, q)); C.setXYZ(i, c.r, c.g, c.b); } return g; };
    const modele = leger(true), roc = new T.IcosahedronGeometry(0.9, 1), mv = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
    const libre = [], prend = (r, zone) => { for (let e = 0; e < 400; e++) { const x = (al() - 0.5) * 12, z = -5.5 + al() * 9.6; if (Math.abs(x - chemin(z)) < 0.62 + r + (zone ? 0.3 : 0)) continue; if (libre.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r)) continue; libre.push([x, z, r]); return [x, z]; } return [9, -9]; };
    const S = Array.from({ length: 78 }, (_, i) => { const h = 0.42 + al() ** 1.6 * 0.85, [x, z] = prend(h * 0.55, true); return { x, z, h, r: al() * 6.28, g: i < 20 ? [(i % 5 - 2) * 1.7, Math.floor(i / 5) * 1.7 - 3] : null }; });
    const R = Array.from({ length: 60 }, () => { const h = 0.05 + al() ** 2 * 0.24, [x, z] = prend(h * 0.7); return { x, z, h, r: al() * 6.28 }; });
    const I = new T.InstancedMesh(modele, mv, S.length), J = new T.InstancedMesh(roc, new T.MeshStandardMaterial({ color: "#7f8b8c", roughness: 0.95, flatShading: true }), R.length); for (const m of [I, J]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; p.scene.add(m); }
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.scale.setScalar(0.62); const o = new T.Object3D();
    const g = new T.PlaneGeometry(1, 1, 1, 40); g.rotateX(-Math.PI / 2); { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i) * 11; P.setXYZ(i, chemin(z) + P.getX(i) * 0.72, 0.006, z); } } const ch = new T.Mesh(g, k.mat("#cfd9e6", { rugosite: 1 })); ch.material.transparent = true; ch.receiveShadow = true; p.scene.add(ch);
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.jour, brume: [14, 34] });
        S.forEach((s, i) => { const d = (i / S.length) * 0.4, u = k.doux(0.1 + d, 0.6 + d, a); o.position.set(s.g ? k.mix(s.g[0], s.x, u) : s.x, 0, s.g ? k.mix(s.g[1], s.z, u) : s.z); o.rotation.set(0, s.r * u, 0); o.scale.setScalar(Math.max(0.0001, 1.65 * (s.g ? k.mix(0.8, s.h, u) : s.h * k.ease.out(u)))); o.updateMatrix(); I.setMatrixAt(i, o.matrix); });
        R.forEach((s, i) => { const u = k.doux(0.45 + (i / R.length) * 0.35, 0.75 + (i / R.length) * 0.25, a); o.position.set(s.x, s.h * 0.35, s.z); o.rotation.set(0, s.r, 0); o.scale.setScalar(Math.max(0.0001, s.h * u)); o.updateMatrix(); J.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = J.instanceMatrix.needsUpdate = true;
        ch.material.opacity = 0.9 * k.doux(0.4, 0.9, a); const v = 0.62, z = 3.3 - ((t * v) % 6.4), m = k.doux(0.3, 0.8, a), x = chemin(z); b.visible = true; b.poser(k.poses.marche((t * v) / 0.62)); b.position.set(k.mix(0.85, x, m), 0, z); b.rotation.y = Math.PI + Math.atan(Math.cos(z * 0.62) * 0.71) * m;
      },
    };
  },
};
