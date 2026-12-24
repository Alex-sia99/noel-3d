/** ANTICIPATION — le pied part sans prévenir, on rate le tir ; puis il recule la jambe, tient un instant, et le ballon s'envole. Contact au même moment dans les deux cas. */
export default {
  mode: "boucle", duree: 2.8, pose: 1.0,
  creer(k) {
    const p = k.plateau({ ambiance: "jour", fov: 30, pos: [0.35, 1.15, 4.8], vise: [0.3, 0.8, 0], etendue: 3.8 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge })); b.rotation.y = Math.PI / 2; const R = 0.19, ba = p.ajouter(k.boule(R, k.PAL.sapin, { rugosite: 0.35, metal: 0.1 })); ba.children[1].visible = ba.children[2].visible = false; const bd = k.maille(new k.THREE.TorusGeometry(R * 1.004, 0.016, 10, 44), k.mat(k.PAL.orClair)); ba.add(bd); const om = p.ajouter(k.ombreContact(0.24, 0.5));
    [[-1.9, -2.5, 2.7], [2.0, -2.8, 2.9], [0.4, -4.4, 2.9]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; });
    const TC = 1.3, X0 = -0.4, repos = k.poses.repos(0), arme = { y: -0.07, bassin: [0.2, -0.3, 0], torse: [0.22, -0.2, 0], tete: [-0.12, 0.4, 0], jambeG: [-0.3, 0, 0.02], genouG: 0.42, jambeD: [1.05, 0, 0.05], genouD: 1.35, piedD: 0.5, brasG: [-1.35, 0, 0.35], coudeG: 0.25, brasD: [0.95, 0, 0.4], coudeD: 0.4 }, tir = { y: -0.03, bassin: [-0.22, 0.3, 0], torse: [0.02, 0.1, 0], tete: [0.12, -0.3, 0], jambeG: [0.1, 0, 0.02], genouG: 0.12, jambeD: [-0.95, 0, 0.02], genouD: 0.22, piedD: 0.35, brasG: [0.9, 0, 0.4], coudeG: 0.35, brasD: [-1.2, 0, 0.4], coudeD: 0.3 }, suite = { ...tir, jambeD: [-1.75, 0, 0.02], genouD: 0.12, bassin: [-0.34, 0.3, 0] };
    const sans = [[0, repos], [TC - 0.1, repos], [TC, tir, k.ease.in], [TC + 0.18, suite, k.ease.out], [TC + 0.45, suite], [TC + 0.95, repos]], avec = [[0, repos], [0.3, repos], [0.78, arme, k.ease.inOut], [TC - 0.14, { ...arme, y: -0.085, jambeD: [1.13, 0, 0.05] }], [TC, tir, k.ease.in], [TC + 0.18, suite, k.ease.out], [TC + 0.45, suite], [TC + 0.95, repos]];
    return {
      plateau: p,
      image(a, t) {
        const q = k.melPose(k.clesPose(t, sans), k.clesPose(t, avec), a); b.position.x = X0; b.poser(q); b.updateWorldMatrix(true, true); b.piedVers("G", [X0 + 0.03, 0, -0.1], 1); if (t < TC - 0.1 && a < 0.5) b.piedVers("D", [X0 + 0.03, 0, 0.1], 1 - a * 2); const m = k.doux(TC - 0.05, TC, t) * (1 - k.doux(TC, TC + 0.06, t)); if (m > 0) b.piedVers("D", [X0 + 0.38, 0.1, 0.08], m); b.visage({ sourire: 0.5, sourcils: -0.8 * a * k.doux(0.4, 0.8, t) * (1 - k.doux(1.5, 1.8, t)), bouche: k.doux(TC, TC + 0.1, t) * (1 - k.doux(2, 2.3, t)) * 0.5 });
        const x = Math.max(0, t - TC), xb = X0 + 0.38 + 0.13 + R; ba.position.set(xb + 5.2 * x, R + 2.9 * x - 3.4 * x * x, 0.08); ba.position.y = Math.max(R, ba.position.y); ba.rotation.z = -x * 12; om.position.set(ba.position.x, 0.006, 0.08); om.force(0.5 * Math.exp(-(ba.position.y - R) * 2.5));
      },
      dessus(g, a, t) { const X = (v) => 60 + (v / 2.8) * 280; k.d2.rect(g, 46, 264, 308, 26, 9, "rgba(8,30,22,.8)"); if (a > 0.02) { g.save(); g.globalAlpha = a; k.d2.rect(g, X(0.35), 268, X(TC - 0.08) - X(0.35), 18, 4, "#fde68a"); k.d2.texte(g, "il s'arme", (X(0.35) + X(TC - 0.08)) / 2, 277.5, { taille: 13, couleur: "#14251d" }); g.restore(); } k.d2.etoile(g, X(TC), 277, 9, "#ff6a5e", 0, 8, 0.55); k.d2.ligne(g, [[X(t), 266], [X(t), 288]], "#fff", 2.4); },
    };
  },
};
