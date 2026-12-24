/** IMAGES CLÉS — cinq poses posées sur la frise, et rien entre elles : il se téléporte ; puis l'ordinateur calcule toutes les images entre deux clés. */
export default {
  mode: "boucle", duree: 3, pose: 1.12,
  creer(k) {
    const p = k.plateau({ ambiance: "studio", fov: 30, pos: [0, 1.25, 5.55], vise: [0, 0.87, 0], etendue: 3.4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: "#2f7d9a" })); b.rotation.y = Math.PI / 2; const c = p.ajouter(k.cadeau(0.42)); c.rotation.y = 0.3;
    [[-2.0, -2.2, 2.1], [2.0, -2.4, 2.2]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h)); s.position.set(x, 0, z); s.rotation.y = i; }); const om = p.ajouter(k.ombreContact(0.32, 0.4));
    const debout = { ...k.poses.repos(0) }, bas = { y: -0.24, bassin: [0.3, 0, 0], torse: [0.42, 0, 0], tete: [-0.5, 0, 0], jambeG: [-1.35, 0, 0.06], jambeD: [-1.35, 0, 0.06], genouG: 1.75, genouD: 1.75, piedG: -0.7, piedD: -0.7, brasG: [1.0, 0, 0.12], brasD: [1.0, 0, 0.12], coudeG: 0.2, coudeD: 0.2 }, air = { y: 0, bassin: [0.12, 0, 0], torse: [0.2, 0, 0], tete: [-0.25, 0, 0], jambeG: [-1.5, 0, 0.06], jambeD: [-1.3, 0, 0.06], genouG: 1.75, genouD: 1.6, piedG: 0.1, piedD: 0.1, brasG: [-2.2, 0, 0.3], brasD: [-2.2, 0, 0.3], coudeG: 0.3, coudeD: 0.3 };
    const X0 = -0.92, C = [[0.3, X0, 0, debout, 0], [0.85, X0, 0, bas, 1], [1.35, 0, 0.5, air, 2], [1.85, -X0, 0, bas, 1], [2.4, -X0, 0, debout, 0]], IC = [{ bras: [0.3, 0.3], jambes: [0.12, 0.12] }, { bras: [0.9, -0.5], jambes: [0.5, 0.5] }, { bras: [2.5, 2.5], jambes: [0.75, 0.75] }];
    return {
      plateau: p,
      image(a, t) {
        const T = t % 3; let i = 0; while (i < 4 && T >= C[i + 1][0]) i++; const A = C[i], B = C[Math.min(4, i + 1)], u = T < C[0][0] || i === 4 ? 0 : k.lin(A[0], B[0], T), m = i === 0 || i === 3 ? k.ease.inOut(u) : u, vol = i === 1 || i === 2; let x = k.mix(A[1], B[1], u), y = 0; if (vol) y = 0.5 * (1 - (x / X0) ** 2); const M = vol ? (i === 1 ? k.ease.out(u) : k.ease.in(u)) : m; // entre deux clés : la moyenne, calculée
        const q = k.melPose(A[3], B[3], M * a); b.position.x = k.mix(A[1], x, a); b.position.y = k.mix(A[2], y, a); b.poser(q); if (!vol || a < 0.5) { b.updateWorldMatrix(true, true); if (b.position.y < 0.01) for (const [s, z] of [["G", -0.1], ["D", 0.1]]) b.piedVers(s, [b.position.x + 0.03, 0, z], 1); } b.visage({ sourire: vol ? 1 : 0.5, bouche: vol ? 0.5 * a : 0, sourcils: 0.3 }); om.position.x = b.position.x; om.scale.setScalar(k.mix(0.32, 0.22, b.position.y / 0.66)); om.force(0.45 - 0.25 * (b.position.y / 0.66)); this.i = T < C[0][0] ? 0 : i;
      },
      dessus(g, a, t) {
        const X = (v) => 48 + (v / 3) * 304, Y = 276; k.d2.rect(g, 34, 242, 332, 52, 12, "rgba(6,30,22,.84)"); k.d2.ligne(g, [[44, Y], [356, Y]], "rgba(255,255,255,.3)", 2); if (a > 0.02) for (let i = 0; i < 4; i++) for (let j = 1; j < 7; j++) { const v = k.mix(C[i][0], C[i + 1][0], j / 7); k.d2.rond(g, X(v), Y, 2.6 * a, t >= v ? "#facc15" : "rgba(253,230,138,.55)"); }
        C.forEach((c2, i) => { const ici = i === this.i, x = X(c2[0]); g.save(); g.translate(x, Y); g.rotate(Math.PI / 4); k.d2.rect(g, -6.5, -6.5, 13, 13, 2, ici ? "#facc15" : "#fff8ec", "#0b3b2a", 1.5); g.restore(); k.d2.bonhomme(g, x, 266 - (i === 2 ? 3 : 0), 20, { ...IC[c2[4]], plat: ici ? "#facc15" : "#9fb8ab" }); }); k.d2.ligne(g, [[X(t), 245], [X(t), 291]], "#fff", 2.2);
      },
    };
  },
};
