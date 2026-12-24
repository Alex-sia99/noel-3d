/** ONDE DE CHOC — l'étoile frappe le sol : rien autour, puis un anneau qui s'élargit et pousse la neige et les objets. */
export default {
  mode: "boucle", duree: 3, pose: 1.0,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "nuit", fov: 32, pos: [0, 2.3, 5.2], vise: [0, 0.45, 0], etendue: 5 }), et = p.ajouter(k.maille(k.etoileGeo(0.42, 0.14), k.mat(k.PAL.or, { lueur: k.PAL.or, force: 0.9, rugosite: 0.35 }))), T = 0.62, r = k.hasard(6);
    const ann = p.ajouter(new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 12, 90), k.mat("#fff6d8", { lueur: "#ffe6a0", force: 1.6, transparent: true }))); ann.rotation.x = Math.PI / 2; ann.castShadow = false; const an2 = p.ajouter(new THREE.Mesh(new THREE.RingGeometry(0.72, 1, 90), new THREE.MeshBasicMaterial({ color: "#ffe9b0", transparent: true, side: THREE.DoubleSide, depthWrite: false }))); an2.rotation.x = -Math.PI / 2; an2.position.y = 0.02;
    const N = 74, pou = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.1, 1), k.mat("#ffffff"), N), O = new THREE.Object3D(), D = Array.from({ length: N }, (_, i) => [i / N * 6.283, r() * 0.25, 0.5 + r() * 0.9, 0.5 + r() * 0.8]); pou.frustumCulled = false; p.ajouter(pou);
    const obj = [[k.cadeau(0.4), 1.15, 0.5], [k.cadeau(0.34, { papier: k.PAL.sapin }), -1.2, 0.35], [k.boule(0.17), -0.62, 1.05], [k.boule(0.15, k.PAL.or), 0.55, 1.15], [k.cadeau(0.3, { papier: "#2d4a6b" }), 0.75, -0.95], [k.boule(0.19, k.PAL.rouge), -0.95, -0.8]].map(([o, x, z]) => { const g = p.ajouter(new THREE.Group()); g.add(o); const h = o.position.y; return { g, o, h, d: Math.hypot(x, z), A: Math.atan2(z, x), rond: !o.papier }; }); for (const q of obj) if (q.rond) q.o.position.y = 0.17;
    return {
      plateau: p,
      image(a, t) {
        const u = t % 3, on = a > 0.5, q = Math.min(1, u / T), v = Math.max(0, u - T), V = 4.6, R = 0.3 + 3.2 * (1 - Math.exp(-v * 2.1)), f = Math.exp(-v * 2.4), vis = on && v > 0; et.position.set(0, u < T ? 3.4 - 2.95 * q * q : 0.45 - 0.04 * Math.min(1, v * 20), 0); et.rotation.set(0, u < T ? q * 7 : 7 + Math.sin(v * 2) * 0.1, u < T ? 0 : Math.sin(v * 24) * 0.1 * Math.exp(-v * 6)); et.scale.setScalar(1 - k.doux(2.75, 2.95, u));
        ann.visible = an2.visible = vis && f > 0.03; ann.scale.set(R, R, 1 + 2.4 * f); ann.position.y = 0.06 + 0.07 * f; ann.material.opacity = Math.min(1, f * 1.5); an2.scale.setScalar(R); an2.material.opacity = f * 0.5; void V;
        D.forEach((d, i) => { const m = vis ? 1 : 0, w = R * (0.9 + d[1] * 0.4), s = m * (1 - k.lin(0.05, 0.95, v)) * d[3]; O.position.set(Math.cos(d[0]) * w, 0.04 + Math.sin(Math.PI * k.lin(0, 0.9, v)) * 0.3 * d[2], Math.sin(d[0]) * w); O.scale.setScalar(Math.max(0.0001, s)); O.updateMatrix(); pou.setMatrixAt(i, O.matrix); }); pou.instanceMatrix.needsUpdate = true;
        for (const s of obj) { const tA = -Math.log(1 - Math.min(0.93, Math.max(0, (s.d - 0.3) / 3.2))) / 2.1, w = on ? Math.max(0, v - tA) : 0, e = 1 - Math.exp(-w * 4.5), av = e * 0.62, sa = Math.max(0, Math.sin(Math.min(1, w / 0.42) * Math.PI)) * 0.4, ret = 1 - k.doux(2.5, 2.9, u), d = s.d + av * ret; s.g.position.set(Math.cos(s.A) * d, sa, Math.sin(s.A) * d); s.g.rotation.set(0, s.A * 2, 0); s.o.rotation.set(s.rond ? av * 4 * ret : Math.sin(w * 12) * 0.32 * Math.exp(-w * 4), 0, s.rond ? 0 : Math.sin(w * 12 + 1) * 0.26 * Math.exp(-w * 4)); }
        const sh = vis ? Math.exp(-v * 7) * 0.05 : 0; p.camera.placer([Math.sin(v * 80) * sh, 2.3 + Math.cos(v * 67) * sh, 5.2], [Math.sin(v * 80) * sh, 0.45, 0]); this.fx.bloom = 0.35 + (vis ? f * 0.5 : 0); this.fx.flash = vis ? Math.max(0, 1 - v / 0.07) * 0.35 : 0;
      },
    };
  },
};
