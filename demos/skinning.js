/** SKINNING — chaque point de la peau suit un seul os : le coude casse ; puis les points du milieu écoutent les deux os : il se plie en souplesse. */
export default {
  mode: "fondu", pose: 1.35,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 30, pos: [0, 1.0, 3.75], vise: [0, 0.84, 0], etendue: 2.4 }), n = 44, m = 26, R = 0.2, L1 = 0.82, L2 = 0.72, g = new T.CylinderGeometry(R, R, L1 + L2, n, m, true); g.rotateZ(Math.PI / 2); g.translate((L2 - L1) / 2, 0, 0); // le bras, à plat : l'épaule à gauche, la main à droite, le coude en 0
    const P = g.attributes.position, N = P.count, si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), col = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const x = P.getX(i), f = 1 - 0.17 * k.borne((x + L1) / (L1 + L2)) + 0.05 * Math.exp(-((x + 0.02) ** 2) * 60); P.setY(i, P.getY(i) * f); P.setZ(i, P.getZ(i) * f); si[i * 4 + 1] = 1; } g.computeVertexNormals(); g.setAttribute("skinIndex", new T.BufferAttribute(si, 4)); g.setAttribute("skinWeight", new T.BufferAttribute(sw, 4)); g.setAttribute("color", new T.BufferAttribute(col, 3));
    const mt = k.mat("#ffffff", { vertexColors: true, rugosite: 0.75 }), fil = new T.MeshBasicMaterial({ color: "#06251a", wireframe: true, transparent: true, opacity: 0.2 }), B0 = new T.Bone(), B1 = new T.Bone(); B0.add(B1); const sk = new T.Skeleton([B0, B1]), peau = new T.SkinnedMesh(g, mt), grille = new T.SkinnedMesh(g, fil), G = p.ajouter(new T.Group()); peau.castShadow = peau.receiveShadow = true; peau.frustumCulled = grille.frustumCulled = false; peau.add(B0); G.add(peau, grille); peau.bind(sk, new T.Matrix4()); grille.bind(sk, new T.Matrix4()); G.position.set(-0.12, 0.72, 0);
    const main = new T.Group(), jaune = k.mat(k.PAL.orClair); main.position.x = L2; const pa = k.maille(new T.SphereGeometry(0.23, 30, 22), jaune); pa.scale.set(1.18, 0.95, 0.8); pa.position.x = 0.17; const po = k.maille(new T.CapsuleGeometry(0.075, 0.13, 6, 14), jaune); po.position.set(0.1, 0.21, 0.03); po.rotation.z = -0.55; const bord = k.maille(new T.TorusGeometry(0.175, 0.06, 12, 30), k.mat("#fff8ec")); bord.rotation.y = Math.PI / 2; bord.position.x = -0.01; main.add(pa, po, bord); B1.add(main); const ep = k.maille(new T.SphereGeometry(R * 1.01, 30, 22), k.mat("#3f7fc4")); ep.position.x = -L1; G.add(ep);
    const A = new T.Color("#3f7fc4"), C = new T.Color("#facc15"), c = new T.Color();
    return {
      plateau: p,
      image(a, t) {
        for (let i = 0; i < N; i++) { const x = P.getX(i), dur = x < 0 ? 0 : 1, w = k.mix(dur, k.doux(-0.3, 0.3, x), a); sw[i * 4] = 1 - w; sw[i * 4 + 1] = w; c.copy(A).lerp(C, w).toArray(col, i * 3); } g.attributes.skinWeight.needsUpdate = true; g.attributes.color.needsUpdate = true; // le poids de chaque os, point par point
        const q = 0.5 - 0.5 * Math.cos(t * 2.1); B1.rotation.z = 0.12 + 1.6 * q; G.rotation.z = -0.1 - 0.42 * q; G.position.x = -0.1 + 0.02 * q; G.position.y = 0.88 - 0.24 * q; G.updateMatrixWorld(true); this.O = [[-L1, 0, 0.0], [0, 0, 0]].map((v) => G.localToWorld(new T.Vector3(...v)).toArray()); this.O.push(B1.localToWorld(new T.Vector3(L2 + 0.05, 0, 0)).toArray());
      },
      dessus(g2, a) { const q = this.O.map((v) => k.versEcran(p.camera, v)); k.d2.ligne(g2, q, "rgba(11,59,42,.85)", 7); k.d2.ligne(g2, q, "#fffaf0", 3.5); q.forEach((v) => k.d2.rond(g2, v[0], v[1], 6, "#fffaf0", "#0b3b2a", 2.2)); k.d2.etiquette(g2, a > 0.5 ? "les deux os se partagent la peau" : "un point = un seul os", q[1][0], Math.min(280, q[1][1] + 62), { taille: 15 }); },
    };
  },
};
