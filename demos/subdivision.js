/** SUBDIVISION — un ourson en cubes ; à chaque niveau les faces se divisent et la forme s'arrondit. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 27, pos: [0, 1.25, 4.6], vise: [0, 0.86, 0] }), g = p.ajouter(new T.Group());
    const P = [["#b9774a", 0.92, 0.8, 0.74, 0, 1.12, 0], ["#b9774a", 0.3, 0.3, 0.16, -0.4, 1.55, 0], ["#b9774a", 0.3, 0.3, 0.16, 0.4, 1.55, 0], ["#e8c79a", 0.46, 0.34, 0.26, 0, 1.0, 0.36], ["#23312b", 0.15, 0.11, 0.1, 0, 1.09, 0.5], ["#c1272d", 0.72, 0.66, 0.52, 0, 0.45, 0], ["#b9774a", 0.25, 0.5, 0.26, -0.44, 0.5, 0.06], ["#b9774a", 0.25, 0.5, 0.26, 0.44, 0.5, 0.06], ["#b9774a", 0.3, 0.28, 0.42, -0.2, 0.14, 0.12], ["#b9774a", 0.3, 0.28, 0.42, 0.2, 0.14, 0.12], ["#23312b", 0.1, 0.12, 0.06, -0.21, 1.24, 0.37], ["#23312b", 0.1, 0.12, 0.06, 0.21, 1.24, 0.37]];
    // niveau n : chaque face du cube coupée en 2ⁿ × 2ⁿ, points tirés vers la forme ronde (limite de Catmull-Clark approchée)
    const N = [0, 1, 2, 3].map((n) => { const s = 2 ** n, m = 1 - 0.36 ** n, L = [], G = new T.Group(); let f = 0; for (const [c, w, h, d, x, y, z] of P) { const b = new T.BoxGeometry(1, 1, 1, s, s, s), q = b.attributes.position, v = new T.Vector3(), r = new T.Vector3(); const rond = (o) => { r.copy(o).normalize().multiplyScalar(0.56); const e = 2.6, S = (Math.abs(o.x * 2) ** e + Math.abs(o.y * 2) ** e + Math.abs(o.z * 2) ** e) ** (1 / e); r.lerp(o.clone().multiplyScalar(0.94 / Math.max(S, 1e-5)), 0.55); return o.lerp(r, m); }; for (let i = 0; i < q.count; i++) { rond(v.fromBufferAttribute(q, i)); q.setXYZ(i, v.x * w, v.y * h, v.z * d); }
        for (let F = 0; F < 6; F++) for (let i = 0; i <= s; i++) for (let j = 0; j < s; j++) { const a0 = F * (s + 1) ** 2; for (const [A, B] of [[a0 + i * (s + 1) + j, a0 + i * (s + 1) + j + 1], [a0 + j * (s + 1) + i, a0 + (j + 1) * (s + 1) + i]]) L.push(q.getX(A) + x, q.getY(A) + y, q.getZ(A) + z, q.getX(B) + x, q.getY(B) + y, q.getZ(B) + z); } f += 6 * s * s; const me = k.maille(b.toNonIndexed(), new T.MeshStandardMaterial({ color: c, roughness: 0.7, flatShading: true })); me.position.set(x, y, z); G.add(me); }
      const lg = new T.BufferGeometry(); lg.setAttribute("position", new T.Float32BufferAttribute(L, 3)); const li = new T.LineSegments(lg, new T.LineBasicMaterial({ color: n > 2 ? "#6a4630" : "#fff4d6", transparent: true, opacity: n > 2 ? 0.5 : 0.85 })); li.scale.setScalar(1.002); G.add(li); G.f = f; g.add(G); return G; });
    return {
      plateau: p,
      image(a, t) { const x = a * 3.999, n = Math.min(3, Math.floor(x)), u = x - n; this.n = n; N.forEach((G, i) => (G.visible = i === n)); const s = 1 + (n ? 0.06 * Math.exp(-u * 9) * Math.cos(u * 18) : 0); g.scale.set(s, 1 / s, s); g.rotation.y = Math.sin(t * 0.55) * 0.75; },
      dessus(g2) { k.d2.etiquette(g2, `niveau ${this.n}`, 58, 262, { taille: 15 }); k.d2.etiquette(g2, `${N[this.n].f} faces`, 346, 262, { taille: 13 }); },
    };
  },
};
