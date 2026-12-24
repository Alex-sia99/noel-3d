/** DÉPLACEMENT — une boule lisse ; l'image en gris pousse vraiment la surface : montagnes et creux, même sur le contour. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", sol: false, fov: 27, pos: [0, 0, 4.4], vise: [0, 0, 0], ombres: false }), g = new T.IcosahedronGeometry(0.92, 42), q = g.attributes.position, n = q.count, D = new Float32Array(n * 3), h = new Float32Array(n), v = new T.Vector3();
    const H = (x, y, z) => { const f = (s, o) => k.bruit(x * s + o + z * s * 0.73, y * s + o * 1.7 - z * s * 0.61), m = f(1.7, 11) * 0.5 + f(3.6, 23) * 0.27 + (1 - Math.abs(2 * f(5.2, 37) - 1)) * 0.16 + f(12, 51) * 0.07; return k.doux(0.34, 0.86, m); }; for (let i = 0; i < n; i++) { v.fromBufferAttribute(q, i).normalize(); v.toArray(D, i * 3); h[i] = H(v.x, v.y, v.z); }
    g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3), 3)); const C = g.attributes.color, c = new T.Color(), A = new T.Color("#7fa9c4"), B = [new T.Color("#1d5f8f"), new T.Color("#4f8f74"), new T.Color("#8c7a68"), new T.Color("#f7fbff")]; const b = p.ajouter(new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }))); b.rotation.z = 0.3; let vu = -1;
    // sommets confondus : normales moyennées pour garder une surface continue
    const cle = new Map(), L = new Int32Array(n); for (let i = 0; i < n; i++) { const s = `${D[i * 3].toFixed(4)},${D[i * 3 + 1].toFixed(4)},${D[i * 3 + 2].toFixed(4)}`; if (!cle.has(s)) cle.set(s, cle.size); L[i] = cle.get(s); } const S = new Float32Array(cle.size * 3);
    const et = p.ajouter(new T.Points(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(Array.from({ length: 240 }, (_, i) => { const r = k.hasard(i + 2), a = r() * 6.28, y = r() * 2 - 1, m = Math.sqrt(1 - y * y); return [Math.cos(a) * m * 20, y * 20, -Math.abs(Math.sin(a) * m) * 20 - 2]; }).flat(), 3)), new T.PointsMaterial({ color: "#dbe9ff", size: 0.09, fog: false })));
    const mini = document.createElement("canvas"); mini.width = 96; mini.height = 48; { const x = mini.getContext("2d"), im = x.createImageData(96, 48); for (let j = 0; j < 48; j++) for (let i = 0; i < 96; i++) { const la = (0.5 - j / 47) * Math.PI, lo = (i / 95) * 6.283, w = H(Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)) * 255, o = (j * 96 + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = w; im.data[o + 3] = 255; } x.putImageData(im, 0, 0); }
    return {
      plateau: p,
      image(a, t) {
        if (Math.abs(a - vu) > 1e-4) { vu = a; for (let i = 0; i < n; i++) { const r = 0.88 + a * (Math.max(0.3, h[i]) - 0.3) * 0.42, w = h[i]; q.setXYZ(i, D[i * 3] * r, D[i * 3 + 1] * r, D[i * 3 + 2] * r); c.copy(B[0]).lerp(B[1], k.doux(0.28, 0.33, w)).lerp(B[2], k.doux(0.5, 0.6, w)).lerp(B[3], k.doux(0.66, 0.78, w)); c.lerp(A, 1 - k.doux(0, 0.55, a)); c.toArray(C.array, i * 3); } q.needsUpdate = C.needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal; S.fill(0); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) S[L[i] * 3 + j] += N.array[i * 3 + j]; for (let i = 0; i < n; i++) { v.fromArray(S, L[i] * 3).normalize().toArray(N.array, i * 3); } N.needsUpdate = true; }
        b.rotation.y = t * 0.3; p.ciel.material.uniforms.haut.value.set("#050b1c"); p.ciel.material.uniforms.bas.value.set("#0a1a33"); p.soleil.position.set(-4, 2.6, 2.6); p.soleil.intensity = 3.6; p.hemi.intensity = 0.4; et.rotation.z = t * 0.01; this.fx.vignette = 0.3;
      },
      dessus(g2) { k.d2.rect(g2, 13, 231, 106, 56, 7, null, "#ffe39a", 3); g2.save(); g2.beginPath(); g2.roundRect(14, 232, 104, 54, 6); g2.clip(); g2.drawImage(mini, 14, 232, 104, 54); g2.restore(); k.d2.etiquette(g2, "blanc = pousser", 66, 216, { taille: 12 }); },
    };
  },
};
