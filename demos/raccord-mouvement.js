/** RACCORD DANS LE MOUVEMENT — il tire le ruban : après la coupe le geste repart de zéro ; puis il continue exactement où il en était. */
export default {
  mode: "boucle", duree: 4, pose: 2.4,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "interieur", fov: 32, etendue: 3.2 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.12, 0, -0.42);
    const tb = p.ajouter(k.maille(k.boite(1.5, 0.5, 0.7, 0.04), k.mat("#7a4a2c"))); tb.position.set(0, 0.25, 0.32); const c = p.ajouter(k.cadeau(0.42)); c.position.set(0.05, 0.5, 0.32); c.noeud.visible = false;
    const mur = p.ajouter(k.maille(new T.PlaneGeometry(9, 5), k.mat("#a65a4e", { rugosite: 1 }))); mur.position.set(0, 2.5, -2); const s = p.ajouter(k.sapin(2.1)); s.position.set(1.7, 0, -1.2);
    // le nœud : deux boucles qui rétrécissent, un brin que la main tire
    const N = p.ajouter(new T.Group()), mr = c.ruban, B = [-1, 1].map((q) => { const m = k.maille(new T.TorusGeometry(0.066, 0.018, 10, 26), mr); m.rotation.z = q * 0.4; N.add(m); return m; }); const cn = k.maille(new T.SphereGeometry(0.03, 16, 12), mr); N.add(cn); N.position.set(0.05, 0.5 + c.h + 0.1, 0.32);
    const brin = p.ajouter(k.maille(new T.PlaneGeometry(1, 0.05, 14, 1), mr.clone())); brin.material.side = T.DoubleSide; brin.frustumCulled = false; const Q = brin.geometry.attributes.position, A = new T.Vector3(), M = new T.Vector3();
    const geste = (u) => k.ease.inOut(k.borne(u)); // 0 = main sur le nœud, 1 = ruban défait
    return {
      plateau: p,
      image(a, t) {
        const plan = t < 2 ? 0 : 1, u = plan ? k.mix((t - 2) / 1.75, 0.5 + (t - 2) / 3.5, a > 0.5 ? 1 : 0) : t / 4 + 0.0, g = geste(u * 1.02); this.u = u; this.plan = plan;
        const mx = 0.05 - 0.05 - 0.44 * g, my = 0.5 + c.h + 0.13 + 0.26 * Math.sin(g * 1.4), mz = 0.36 + 0.06 * g; b.poser({ ...k.poses.repos(t), torse: [0.16, 0.1 - 0.22 * g, 0], tete: [0.16, 0, 0], y: 0 }); b.updateWorldMatrix(true, true); b.mainVers("D", [mx, my, mz], 1); b.mainVers("G", [0.27, 0.5 + c.h * 0.8, 0.3], 1); b.visage({ sourire: 0.8, regard: [0.1, -0.6] });
        b.updateWorldMatrix(true, true); b.os.mainD.getWorldPosition(M); const e = 1 - k.doux(0.55, 0.95, g); B.forEach((m, i) => { m.scale.set(1.25 * Math.max(0.05, e), 0.82 * Math.max(0.05, e), 1.4); m.position.set((i ? 1 : -1) * 0.075 * e, 0.035 * e, 0); m.visible = e > 0.06; }); A.set(0.05, 0.5 + c.h + 0.1, 0.33);
        for (let i = 0; i <= 14; i++) { const q = i / 14, x = k.mix(A.x, M.x, q), y = k.mix(A.y, M.y - 0.03, q) - Math.sin(q * Math.PI) * 0.06 * (1 - g), z = k.mix(A.z, M.z + 0.02, q); Q.setXYZ(i, x, y + 0.022, z); Q.setXYZ(i + 15, x, y - 0.022, z + 0.01); } Q.needsUpdate = true; brin.geometry.computeVertexNormals();
        if (plan) p.camera.placer([-0.25, 1.28, 1.75], [-0.1, 1.0, 0.3], 30); else p.camera.placer([0.5, 1.5, 4.5], [0.12, 0.92, 0], 32); s.guirlande(t);
      },
      dessus(g, a, t) { const X = 60, W = 280, y = 268, bon = a > 0.5; k.d2.rect(g, 46, 250, 308, 40, 10, "rgba(8,24,20,.82)"); for (const i of [0, 1]) k.d2.rect(g, X + i * (W / 2) + 2, y - 8, W / 2 - 4, 18, 4, i ? "#22577a" : "#1f7a5c"); g.save(); g.beginPath(); for (let i = 0; i <= 60; i++) { const T0 = (i / 60) * 4, u = T0 < 2 ? T0 / 4 : bon ? 0.5 + (T0 - 2) / 3.5 : (T0 - 2) / 1.75; const yy = y + 8 - 14 * k.borne(u); if (i === 31 && !bon) g.moveTo(X + (W * i) / 60, yy); else g[i ? "lineTo" : "moveTo"](X + (W * i) / 60, yy); } g.strokeStyle = bon ? "#ffe39a" : "#ff8a7a"; g.lineWidth = 3; g.stroke(); g.restore(); k.d2.ligne(g, [[X + W / 2, 253], [X + W / 2, 287]], "#fff", 2, [3, 3]); k.d2.rond(g, X + (W * t) / 4, y + 8 - 14 * k.borne(this.u), 5, "#fff", k.PAL.or, 2); },
    };
  },
};
