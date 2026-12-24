/** LIGNE D'ACTION — il lance droit comme un piquet, seul le bras bouge ; puis tout le corps s'arque, du pied jusqu'à la main. */
export default {
  mode: "boucle", duree: 2.6, pose: 0.72,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 30, pos: [0.3, 1.1, 4.35], vise: [0.08, 0.93, 0], etendue: 3.6 }), b = p.ajouter(k.bonhomme({ bonnet: k.PAL.rouge, pull: k.PAL.rouge })); b.rotation.y = Math.PI / 2;
    [[-1.9, -2.6, 2.7], [1.9, -3, 3], [0.2, -4.6, 2.9]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; }); const bo = p.ajouter(k.balle(0.095, "#ffffff", { rugosite: 1 })), TL = 1.02;
    const bras = { repos: { brasD: [0.05, 0, 0.18], coudeD: 0.4 }, arme: { brasD: [-3.35, 0, 0.18], coudeD: 1.25 }, jet: { brasD: [-1.75, 0, 0.05], coudeD: 0.08 }, fin: { brasD: [-0.7, 0, 0.05], coudeD: 0.25 } };
    // le corps, sans puis avec : [bassin x, pose, pied arrière, pied avant (hauteur, avancée)]
    const plein = { repos: { x: 0, q: {} , v: [0.1, 0] }, arme: { x: -0.1, q: { y: -0.06, bassin: [-0.16, 0, 0], torse: [-0.42, 0, 0], tete: [0.42, 0, 0], brasG: [-1.55, 0, 0.12], coudeG: 0.12 }, v: [0.3, 0.3] }, jet: { x: 0.2, q: { brasD: [-2.5, 0, 0.05], y: -0.15, bassin: [0.24, 0, 0], torse: [0.44, 0, 0], tete: [-0.5, 0, 0], brasG: [0.85, 0, 0.2], coudeG: 0.5 }, v: [0.62, 0] }, fin: { x: 0.24, q: { y: -0.16, bassin: [0.3, 0, 0], torse: [0.55, 0, 0], tete: [-0.55, 0, 0], brasG: [0.9, 0, 0.2], coudeG: 0.6 }, v: [0.62, 0] } };
    const CL = [[0.15, "repos"], [0.62, "arme", k.ease.inOut], [0.86, "arme"], [TL, "jet", k.ease.in], [1.25, "fin", k.ease.out], [1.8, "fin"], [2.35, "repos", k.ease.inOut]], lire = (t, f) => { if (t <= CL[0][0]) return f(CL[0][1], CL[0][1], 0); for (let i = 1; i < CL.length; i++) if (t <= CL[i][0]) return f(CL[i - 1][1], CL[i][1], (CL[i][2] ?? k.ease.inOut)(k.lin(CL[i - 1][0], CL[i][0], t))); const d = CL[CL.length - 1][1]; return f(d, d, 0); };
    const poser = (t, a) => { const Q = lire(t, (A, B, m) => { const P = plein[A], R = plein[B]; return { x: k.mix(P.x, R.x, m) * a, v: P.v.map((v, i) => k.mix(v, R.v[i], m)), q: k.melPose(k.melPose({ ...k.poses.repos(0), ...bras[A] }, { ...k.poses.repos(0), ...bras[B] }, m), { ...k.melPose({ ...bras[A], ...P.q }, { ...bras[B], ...R.q }, m) }, a) }; }); b.position.x = -0.22 + Q.x; b.poser(Q.q); b.updateWorldMatrix(true, true); const x0 = -0.22; b.piedVers("D", [x0 - 0.02 - 0.24 * a, 0, 0.1], 1); b.piedVers("G", [x0 + 0.02 + (Q.v[0] - 0.1) * a, Q.v[1] * a, -0.1], 1); };
    return {
      plateau: p,
      image(a, t) {
        poser(TL, a); const D = b.ou("mainD", [0, -0.09, 0.07]); poser(t, a); b.visage({ sourire: 0.6 + 0.2 * a, sourcils: -0.5 * k.doux(0.3, 0.6, t) * (1 - k.doux(1.2, 1.5, t)), regard: [0, 0] });
        if (t < TL) bo.position.copy(b.ou("mainD", [0, -0.09, 0.07])); else { const x = t - TL; bo.position.set(D.x + 6.2 * x, D.y + 1.3 * x - 4.9 * x * x, D.z); } bo.visible = bo.position.y > 0;
        const q = (n, v) => b.ou(n, v).toArray(); this.L = [q("piedD", [0, -0.04, 0]), q("tibiaD"), q("bassin"), q("torse", [0, 0.24, 0]), a > 0.02 ? q("torse", [0, 0.45, 0]).map((v, i) => k.mix(v, q("brasD")[i], 0.5 * a)) : q("torse", [0, 0.45, 0]), q("tete", [0, 0.62, 0]).map((v, i) => k.mix(v, q("avantD")[i], a)), q("tete", [0, 0.68, 0]).map((v, i) => k.mix(v, q("mainD", [0, -0.1, 0])[i], a))];
      },
      dessus(g, a, t) { const v = k.doux(0.3, 0.55, t) * (1 - k.doux(1.06, 1.2, t)); if (v < 0.01) return; const c = new T.CatmullRomCurve3(this.L.map((q) => { const [x, y] = k.versEcran(p.camera, q); return new T.Vector3(x, y, 0); }), false, "centripetal"), P = c.getPoints(40).map((q) => [q.x, q.y]); g.save(); g.globalAlpha = v; g.lineCap = "round"; k.d2.ligne(g, P, "rgba(20,37,29,.75)", 9); k.d2.ligne(g, P, "#facc15", 5.5); g.restore(); },
    };
  },
};
