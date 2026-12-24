/** RELIEF DU TERRAIN — un carré plat comme une table ; l'image en gris le soulève : collines, vallée, neige en haut, sapins qui montent avec le sol. */
export default {
  mode: "fondu", pose: 1.2,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 28, pos: [0, 3.9, 6.6], vise: [0, 0.35, 0], etendue: 3.4 }), n = 96, L = 4;
    const H = (u, v) => { const d = Math.hypot(u - 0.5, v - 0.42), m = Math.exp(-((d / 0.2) ** 2)) * 0.62 + Math.exp(-(((u - 0.18) / 0.15) ** 2 + ((v - 0.25) / 0.2) ** 2)) * 0.36 + Math.exp(-(((u - 0.86) / 0.14) ** 2 + ((v - 0.6) / 0.24) ** 2)) * 0.32, r = (k.bruit(u * 6 + 3, v * 6) - 0.5) * 0.2 + (k.bruit(u * 15, v * 15 + 4) - 0.5) * 0.09, val = Math.exp(-(((u - 0.42 - v * 0.3 + Math.sin(v * 7) * 0.05) / 0.06) ** 2)) * 0.16 * k.doux(0.45, 0.75, v); return k.borne(0.16 + m * 1.02 + r - val); };
    const g = new T.PlaneGeometry(L, L, n, n); g.rotateX(-Math.PI / 2); const P = g.attributes.position, h = new Float32Array(P.count), col = new Float32Array(P.count * 3), sol = new Float32Array(P.count * 3), c = new T.Color(); g.setAttribute("color", new T.BufferAttribute(new Float32Array(P.count * 3), 3));
    for (let i = 0; i < P.count; i++) { const u = P.getX(i) / L + 0.5, v = P.getZ(i) / L + 0.5; h[i] = H(u, v); const b = k.bruit(u * 20, v * 20) * 0.1; c.set("#4a9a58").lerp(new T.Color("#2f7a49"), k.doux(0.15, 0.35, h[i] + b)).lerp(new T.Color("#8a7a68"), k.doux(0.42, 0.52, h[i] + b)).lerp(new T.Color("#fbfdff"), k.doux(0.56, 0.64, h[i] + b)); if (h[i] < 0.1) c.lerp(new T.Color("#4fa3de"), k.doux(0.1, 0.06, h[i])); c.toArray(col, i * 3); c.set("#5aa564").toArray(sol, i * 3); }
    const m = p.ajouter(k.maille(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))); m.position.y = 0.32; m.frustumCulled = false; const socle = p.ajouter(k.maille(k.boite(L + 0.14, 0.3, L + 0.14, 0.03), k.mat("#6d4327"))); socle.position.y = 0.15;
    // jupe : la tranche du terrain sur les quatre côtés
    const J = [0, 1, 2, 3].map((q) => { const w = new T.PlaneGeometry(L, 1, n, 1), x = k.maille(w, k.mat("#8a5a3a", { rugosite: 1 })); x.material.side = T.DoubleSide; x.rotation.y = (q * Math.PI) / 2; x.position.set(Math.sin(x.rotation.y) * (L / 2), 0.32, Math.cos(x.rotation.y) * (L / 2)); x.frustumCulled = false; p.scene.add(x); return x; });
    const al = k.hasard(6), S = []; while (S.length < 46) { const u = 0.04 + al() * 0.92, v = 0.04 + al() * 0.92, y = H(u, v); if (y > 0.13 && y < 0.47 && !S.some((s) => Math.hypot(s.u - u, s.v - v) < 0.045)) S.push({ u, v, y, h: 0.3 + al() * 0.22, r: al() * 6 }); }
    // sapin allégé (≈ 250 triangles) pour en poser beaucoup
    const leger = (neige) => { const V = new T.Color("#0f6b46"), F = new T.Color("#0a4630"), W = new T.Color("#f4f8ff"), G = [{ geo: new T.CylinderGeometry(0.05, 0.07, 0.24, 7), couleur: k.PAL.ecorce, pos: [0, 0.12, 0] }]; const g = k.fusion([...G, ...[[0.42, 0.2, 0.5], [0.33, 0.48, 0.46], [0.22, 0.74, 0.42]].map(([r, y, h]) => ({ geo: new T.ConeGeometry(r, h, 15, 2), couleur: "#ffffff", pos: [0, y + h / 2, 0] }))]), P = g.attributes.position, C = g.attributes.color, c = new T.Color(); for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i), z = P.getZ(i); if (C.getX(i) < 0.9) continue; const q = k.bruit(Math.atan2(z, x) * 2.6 + y * 5, y * 6); c.copy(F).lerp(V, k.borne(Math.hypot(x, z) * 3.2 + 0.25)); if (neige) c.lerp(W, k.doux(0.45, 0.62, q)); C.setXYZ(i, c.r, c.g, c.b); } return g; };
    const I = new T.InstancedMesh(leger(false), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), S.length), o = new T.Object3D(); I.castShadow = true; I.frustumCulled = false; p.scene.add(I);
    const mini = document.createElement("canvas"); mini.width = mini.height = 64; { const q = mini.getContext("2d"), im = q.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const w = H(x / 63, y / 63) * 255, i = (y * 64 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = w; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); } let vu = -1;
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("studio"); p.soleil.position.set(-4.5, 4, 2.2); p.soleil.intensity = 3.2; const E = 1.75 * a;
        if (Math.abs(vu - a) > 1e-4) { vu = a; const C = g.attributes.color; for (let i = 0; i < P.count; i++) { P.setY(i, h[i] * E); for (let j = 0; j < 3; j++) C.array[i * 3 + j] = k.mix(sol[i * 3 + j], col[i * 3 + j], k.doux(0.05, 0.6, a)); } P.needsUpdate = C.needsUpdate = true; g.computeVertexNormals();
          J.forEach((x) => { const Q = x.geometry.attributes.position, r = x.rotation.y; for (let i = 0; i <= n; i++) { const X = -L / 2 + (L * i) / n, wx = X * Math.cos(r) + (Math.sin(r) * L) / 2, wz = -X * Math.sin(r) + (Math.cos(r) * L) / 2; Q.setY(i, H(wx / L + 0.5, wz / L + 0.5) * E); Q.setY(i + n + 1, -0.01); } Q.needsUpdate = true; x.geometry.computeVertexNormals(); });
          S.forEach((s, i) => { o.position.set((s.u - 0.5) * L, 0.31 + s.y * E, (s.v - 0.5) * L); o.rotation.y = s.r; o.scale.setScalar(s.h * 0.9); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true; }
        const w = Math.sin(t * 0.4) * 0.42; p.camera.placer([Math.sin(w) * 8.1, 4.4, Math.cos(w) * 8.1], [0, 0.42, 0], 30);
      },
      dessus(g2) { g2.save(); g2.beginPath(); g2.roundRect(14, 208, 78, 78, 8); g2.clip(); g2.imageSmoothingEnabled = true; g2.drawImage(mini, 14, 208, 78, 78); g2.restore(); k.d2.rect(g2, 14, 208, 78, 78, 8, null, "#ffd98a", 2); k.d2.etiquette(g2, "blanc = haut", 53, 194, { taille: 12 }); },
    };
  },
};
