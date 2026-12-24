/** ÉTALONNAGE — l'image sort terne ; puis contraste, ombres bleu-vert et lumières dorées lui donnent son ambiance. */
export default {
  mode: "fondu", pose: 1.4,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 32, pos: [0.1, 1.4, 5.4], vise: [0.1, 1.05, 0], etendue: 5 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(-0.35, 0, 0.8); b.rotation.y = 0.3; const ch = p.ajouter(k.chalet(1.5)); ch.position.set(1.75, 0, -1.4); ch.rotation.y = -0.4; const l = p.ajouter(k.lampadaire(2.5, { lampe: false })); l.position.set(-1.35, 0, 0.2); l.allumer(1); const lu = new T.PointLight("#ffbf70", 10, 6, 1.5); lu.position.set(-1.2, 2.1, 0.6); p.scene.add(lu); const h = p.ajouter(k.halo(0.9, "#ffca80", 0.6)); h.position.set(-1.35, 2.3, 0.3);
    const S = [[-2.7, -1.4, 2.8], [-0.7, -3, 3], [3.9, -2.8, 3.2]].map(([x, z, s], i) => { const o = p.ajouter(k.sapin(s, { guirlande: i === 0 })); o.position.set(x, 0, z); return o; }); const n = p.ajouter(k.neige({ n: 220 }));
    return {
      plateau: p,
      image(a, t) { b.poser(k.poses.repos(t)); b.visage({ sourire: 0.8, ouverts: t % 3.5 < 0.12 ? 0.1 : 1 }); n.image(t); S[0].guirlande(t); this.fx.saturation = k.mix(0.5, 1.18, a); this.fx.contraste = k.mix(0.72, 1.16, a); this.fx.exposition = k.mix(1.12, 1.02, a); this.fx.ombres = a > 0.001 ? new T.Color(1, 1, 1).lerp(new T.Color("#5fc7d6"), 0.42 * a) : null; this.fx.hautes = a > 0.001 ? new T.Color(1, 1, 1).lerp(new T.Color("#ffc46a"), 0.4 * a) : null; this.fx.bloom = 0.35 * a; this.fx.vignette = 0.35 * a; },
      dessus(g, a) { [["ombres", "#7d8384", "#1f8d9c"], ["contraste", "#8b8f90", "#1a2326"], ["lumières", "#a9aaa6", "#ffc35c"]].forEach(([s, c1, c2], i) => { const x = 118 + i * 82, d = new T.Color(c1).lerp(new T.Color(c2), a); k.d2.rond(g, x, 262, 14, "rgba(8,20,26,.8)", "rgba(255,255,255,.5)", 1.5); k.d2.rond(g, x, 262, 10, "#" + d.getHexString()); if (i === 1) { g.save(); g.beginPath(); g.arc(x, 262, 10, -Math.PI / 2, Math.PI / 2); g.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * a})`; g.fill(); g.restore(); } k.d2.texte(g, s, x, 286, { taille: 12, contour: "rgba(8,20,26,.85)" }); }); },
    };
  },
};
