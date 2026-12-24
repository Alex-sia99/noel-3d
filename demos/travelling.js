/** TRAVELLING — la caméra regarde passer le coureur, il sort du cadre ; puis elle roule à côté de lui et c'est la rue qui défile. */
export default {
  mode: "boucle", duree: 4, pose: 2.9,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 34, etendue: 7.5, brume: 1.3 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.rotation.y = Math.PI / 2;
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 2.6; if (i % 2) { const c = p.ajouter(k.chalet(1.35)); c.position.set(x, 0, -2.8); } else { const s = p.ajouter(k.sapin(2.7, { guirlande: i % 4 === 0, etoile: false })); s.position.set(x, 0, -2.4); } } for (const x of [-5, -1.6, 1.8, 5.2]) { const l = p.ajouter(k.lampadaire(2.3, { lampe: false })); l.position.set(x, 0, -0.9); l.allumer(1); }
    for (const x of [-4.3, -0.7, 3, 6]) { const c = p.ajouter(k.sucreOrge(0.95)); c.position.set(x, 0, 1.7); } const n = p.ajouter(k.neige({ n: 420, zone: [18, 5, 7] }));
    const E = new T.PlaneGeometry(1, 0.11, 12, 1), ec = p.ajouter(k.maille(E, k.mat(k.PAL.or))); ec.material.side = T.DoubleSide; ec.frustumCulled = false; const Q = E.attributes.position;
    return {
      plateau: p,
      image(a, t) {
        const x = -5 + t * 2.5; this.x = x; b.position.x = x; b.poser(k.poses.course((t * 2.5) / 1.25)); b.visage({ sourire: 0.8, bouche: 0.3 }); p.camera.placer([x * a, 1.15, 5.4], [x * a, 0.95, 0], 34); n.image(t);
        for (let i = 0; i <= 12; i++) { const u = i / 12, X = x - 0.1 - u * 0.62, Y = 1.03 + 0.07 * u * Math.sin(u * 6 + t * 15) - 0.05 * u, Z = -0.05 * u + 0.05 * u * Math.sin(u * 5 + t * 12); Q.setXYZ(i, X, Y + 0.055, Z); Q.setXYZ(i + 13, X, Y - 0.055, Z); } Q.needsUpdate = true; E.computeVertexNormals(); this.fx.bloom = 0.3;
      },
      dessus(g, a) { const X = (v) => 60 + ((v + 5) / 10) * 280; k.d2.rect(g, 46, 262, 308, 30, 10, "rgba(6,22,28,.8)"); for (const y of [283, 288]) k.d2.ligne(g, [[56, y], [344, y]], "rgba(255,255,255,.45)", 1.5); for (let i = 0; i < 19; i++) k.d2.ligne(g, [[60 + i * 15.6, 281], [60 + i * 15.6, 290]], "rgba(255,255,255,.28)", 1.5); k.d2.rond(g, X(this.x), 272, 4.5, k.PAL.rouge, "#fff", 1.3); const c = X(this.x * a); k.d2.rect(g, c - 8, 279, 16, 10, 2.5, k.PAL.or); k.d2.rect(g, c - 3, 275, 6, 5, 1, k.PAL.or); },
    };
  },
};
