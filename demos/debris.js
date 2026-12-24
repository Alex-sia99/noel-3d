/** DÉBRIS — la caisse disparaît d'un coup, puis elle éclate : planches, échardes et poussière qui volent et retombent. */
export default {
  mode: "boucle", duree: 3.4, pose: 0.95,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "dore", fov: 31, pos: [0.3, 1.35, 5.2], vise: [0.1, 0.62, 0], etendue: 5 }), c = p.ajouter(k.caisse(0.95)), cad = p.ajouter(k.cadeau(0.46)), T = 0.6, r = k.hasard(21); cad.rotation.y = 0.5; c.rotation.y = 0.45; c.position.x = cad.position.x = 0.1;
    const bois = [k.mat("#a5713f"), k.mat("#8a5a30"), k.mat("#6d4424")], M = [];
    const lance = (m, x, y, z, f) => { const A = Math.atan2(z, x || 0.001) + (r() - 0.5) * 0.7, v = f * (0.7 + r() * 0.7); M.push({ m, x: x + 0.1, y, z, vx: Math.cos(A) * v, vy: 1.7 + r() * 2.8, vz: Math.sin(A) * v * 0.9, w: [(r() - 0.5) * 13, (r() - 0.5) * 9, (r() - 0.5) * 13], r0: [r() * 0.5, r() * 6, r() * 0.5], ep: 0.035 }); p.ajouter(m); m.visible = false; };
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; lance(k.maille(k.boite(0.13 + r() * 0.05, 0.5 + r() * 0.35, 0.05, 0.012), bois[i % 3]), Math.cos(a) * 0.4, 0.3 + r() * 0.5, Math.sin(a) * 0.4, 1.9); }
    for (let i = 0; i < 26; i++) { const a = r() * 6.283; lance(k.maille(k.boite(0.035, 0.1 + r() * 0.16, 0.03, 0.006), bois[i % 3]), Math.cos(a) * 0.4, 0.2 + r() * 0.7, Math.sin(a) * 0.4, 2.7); }
    const N = 30, pou = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 2), k.mat("#fbe9cb", { rugosite: 1 }), N), O = new THREE.Object3D(), D = Array.from({ length: N }, () => [r() * 6.283, 0.3 + r() * 1.2, r() * 1.1, 0.6 + r() * 0.9]); pou.frustumCulled = false; p.ajouter(pou);
    const sol = (o, w) => { const g = 9, tf = (o.vy + Math.sqrt(o.vy * o.vy + 2 * g * (o.y - o.ep))) / g; if (w < tf) return { y: o.y + o.vy * w - g * w * w / 2, d: w, s: w, pose: 0 }; const q = w - tf, reb = Math.max(0, Math.sin(Math.min(1, q / 0.24) * Math.PI)) * 0.09; return { y: o.ep + reb, d: tf + (1 - Math.exp(-q * 6)) * 0.13, s: tf + (1 - Math.exp(-q * 9)) * 0.06, pose: k.doux(0, 0.22, q) }; };
    return {
      plateau: p,
      image(a, t) {
        const u = t % 3.4, on = a > 0.5, v = u - T, fin = 1 - k.doux(3.05, 3.35, u), av = k.doux(0.2, T, u) * (v < 0 ? 1 : 0); c.visible = v < 0; c.scale.setScalar(1 + av * 0.05); c.position.x = 0.1 + Math.sin(u * 60) * 0.012 * av; cad.visible = v >= 0; const e = on ? k.ease.elastique(k.borne(v / 0.6)) : 1; cad.scale.setScalar(Math.max(0.001, e * (0.3 + 0.7 * fin)));
        for (const o of M) { o.m.visible = on && v >= 0 && fin > 0.01; if (!o.m.visible) continue; const q = sol(o, v); o.m.position.set(o.x + o.vx * q.d, q.y, o.z + o.vz * q.d); o.m.rotation.set(k.mix(o.r0[0] + o.w[0] * q.s, Math.PI / 2, q.pose), k.mix(o.r0[1] + o.w[1] * q.s, 0, q.pose), k.mix(o.r0[2] + o.w[2] * q.s, o.r0[1], q.pose)); o.m.scale.setScalar(fin); }
        D.forEach((d, i) => { const w = on && v > 0 ? v : 0, q = 1 - Math.exp(-w * 3.2); O.position.set(0.1 + Math.cos(d[0]) * d[1] * q * 1.1, 0.25 + d[2] * q * 0.7, Math.sin(d[0]) * d[1] * q); O.scale.setScalar(w > 0 ? Math.max(0.0001, d[3] * (0.45 + q * 0.75) * (1 - k.lin(0.12, 0.95, w))) : 0.0001); O.updateMatrix(); pou.setMatrixAt(i, O.matrix); }); pou.instanceMatrix.needsUpdate = true;
        const sh = on && v > 0 ? Math.exp(-v * 6) * 0.06 : 0; p.camera.placer([0.3 + Math.sin(v * 83) * sh, 1.35 + Math.cos(v * 71) * sh, 5.2], [0.1 + Math.sin(v * 83) * sh, 0.62, 0]);
      },
    };
  },
};
