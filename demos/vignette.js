/** VIGNETTE — l'œil part dans les coins ; les bords s'assombrissent et il revient au sujet. */
export default {
  mode: "fondu", pose: 1.3,
  creer(k) {
    const p = k.plateau({ ambiance: "jour", fov: 32, pos: [0, 1.5, 5.4], vise: [0, 1.02, 0], etendue: 5 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(0, 0, 0.6); const s = p.ajouter(k.sapin(2.5)); s.position.set(0.95, 0, -0.6);
    [[-2.0, 0.4, 0.5, k.PAL.bleu], [2.1, 0.7, 0.55, k.PAL.or], [-1.55, 1.3, 0.36, k.PAL.rouge], [1.75, 1.6, 0.34, k.PAL.sapin]].forEach(([x, z, c, q], i) => { const g = p.ajouter(k.cadeau(c, { papier: q, ruban: i % 2 ? k.PAL.rouge : "#fff" })); g.position.set(x, 0, z); g.rotation.y = i; }); const n1 = p.ajouter(k.bonhommeDeNeige(1.2)); n1.position.set(-1.9, 0, -0.9); const ch = p.ajouter(k.chalet(1.2)); ch.position.set(-2.6, 0, -3.2); ch.rotation.y = 0.5; const c2 = p.ajouter(k.chalet(1.2)); c2.position.set(3.4, 0, -3.4); c2.rotation.y = -0.5; const su = p.ajouter(k.sucreOrge(1.1)); su.position.set(2.35, 0, -0.4);
    const COINS = [[44, 210], [345, 60], [352, 222], [60, 80]];
    return {
      plateau: p,
      image(a, t) { p.ambiance("jour"); b.poser(k.melPose(k.poses.repos(t), k.poses.salut(t), 0.95)); b.visage({ sourire: 1 }); s.guirlande(t); this.fx.vignette = 0.95 * a; this.fx.exposition = 1 + 0.05 * a; },
      dessus(g, a, t) { // le regard du spectateur : il erre d'un coin à l'autre, puis se pose sur le visage
        const u = (t * 0.55) % 4, i = Math.floor(u), q = k.ease.inOut(k.borne((u - i) * 1.7)), A = COINS[i], B = COINS[(i + 1) % 4], e = k.ease.inOut(a), P = (d) => { const uu = (((t - d) * 0.55) % 4 + 4) % 4, j = Math.floor(uu), r = k.ease.inOut(k.borne((uu - j) * 1.7)); return [k.mix(k.mix(COINS[j][0], COINS[(j + 1) % 4][0], r), 200 + Math.sin(t * 2.1) * 4, e), k.mix(k.mix(COINS[j][1], COINS[(j + 1) % 4][1], r), 102 + Math.cos(t * 1.7) * 3, e)]; };
        for (let j = 12; j > 0; j--) { const [x, y] = P(j * 0.035); g.globalAlpha = 0.16 * (1 - j / 13); k.d2.rond(g, x, y, 9, "#ffef9a"); } g.globalAlpha = 1; const [x, y] = P(0); g.save(); g.globalAlpha = 0.9; k.d2.rond(g, x, y, 15, null, "#fff", 3); k.d2.rond(g, x, y, 5, "#ffd43b", "#14251d", 1.5); g.restore(); if (A && B && q < 0) return; k.d2.etiquette(g, "ton regard", x, y + 28, { taille: 12, alpha: 1 - k.doux(0.45, 0.85, a) });
      },
    };
  },
};
