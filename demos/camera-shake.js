/** CAMERA SHAKE — une lourde caisse tombe : image fixe, puis image qui tremble une demi-seconde. */
export default {
  mode: "boucle", duree: 3, pose: 0.9,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "jour", fov: 32, pos: [0, 1.35, 5.4], vise: [0.1, 0.72, 0] }), b = p.ajouter(k.bonhomme({ echarpe: "#f0b429" })), c = p.ajouter(k.caisse(1.0)), s = p.ajouter(k.sapin(1.9, { guirlande: false })), s2 = p.ajouter(k.sapin(1.5, { guirlande: false })), ct = p.ajouter(k.ombreContact(1.3, 0.5)); b.position.set(-1.05, 0, 0.35); b.rotation.y = 0.7; s.position.set(1.9, 0, -1.6); s2.position.set(-2.0, 0, -1.9); c.rotation.y = 0.35; const T = 0.78;
    const pou = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.11, 1), k.mat("#f4f8fb", { transparent: true, opacity: 0.92 }), 26), O = new THREE.Object3D(), r = k.hasard(8), D = Array.from({ length: 26 }, (_, i) => [i / 26 * 6.283, 0.8 + r() * 1.1, 0.6 + r() * 0.9, 0.3 + r() * 0.6]); pou.frustumCulled = false; p.ajouter(pou);
    return {
      plateau: p,
      image(a, t) {
        const u = t % 3, on = a > 0.5, q = Math.min(1, u / T), v = Math.max(0, u - T), y = u < T ? 3.4 * (1 - q * q) : Math.max(0, Math.sin(v * 13) * 0.09 * Math.exp(-v * 9)), sort = k.doux(2.7, 2.95, u); c.position.set(0.45, y + sort * 4, 0); c.rotation.z = u < T ? 0.05 * (1 - q) : 0; ct.position.set(0.45, 0.01, 0); ct.force((u < T ? q * q * 0.6 : 0.6) * (1 - sort));
        D.forEach((d, i) => { const e = (1 - Math.exp(-v * 4)) / 4, w = 0.62 + d[1] * e * 2.2; O.position.set(0.45 + Math.cos(d[0]) * w, 0.06 + d[2] * e * 1.3 - v * v * 0.22, Math.sin(d[0]) * w * 0.8); O.scale.setScalar(v > 0 ? Math.max(0.001, (0.6 + d[3]) * (1 - v * 1.35)) : 0.001); O.updateMatrix(); pou.setMatrixAt(i, O.matrix); }); pou.instanceMatrix.needsUpdate = true;
        const peur = k.doux(0.45, 0.7, u) * (1 - k.doux(1.8, 2.2, u)), h = v > 0 ? Math.abs(Math.sin(Math.min(1, v / 0.32) * Math.PI)) * 0.14 : 0; b.position.y = h; b.poser(k.melPose(k.poses.repos(u), k.poses.surprise(), peur)); b.visage({ ouverts: 1 + peur * 0.4, sourire: 0.6 - peur * 0.8, bouche: peur * 0.6, regard: [0.6, u < T ? 0.9 * (1 - q) : -0.2] });
        const f = on && v > 0 ? Math.exp(-v * 5.2) * (1 - k.lin(0.5, 0.7, v)) : 0, n = (i) => Math.sin(v * 71 + i * 2.1) * 0.6 + Math.sin(v * 113 + i * 4.7) * 0.4, dx = n(1) * f * 0.17, dy = n(2) * f * 0.2; p.camera.placer([dx, 1.35 + dy, 5.4 - f * 0.12], [0.1 + dx, 0.72 + dy * 1.15, 0]); p.camera.rotateZ(n(3) * f * 0.035);
      },
    };
  },
};
