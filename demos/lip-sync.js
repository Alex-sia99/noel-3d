/** SYNCHRONISATION LABIALE — la bouche bat la mesure sans écouter ; puis elle prend la forme de chaque son de « Joyeux Noël ». */
export default {
  mode: "boucle", duree: 2.6, pose: 0.72,
  creer(k) {
    const p = k.plateau({ ambiance: "studio", fov: 27, pos: [0.1, 1.36, 2.62], vise: [0, 1.205, 0] }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: "#2f7d9a" })); const s = p.ajouter(k.sapin(2.0, { etoile: false })); s.position.set(-1.25, 0, -1.8); const s2 = p.ajouter(k.sapin(2.1, { etoile: false })); s2.position.set(1.5, 0, -2.3);
    // un son = [début, sommet, fin, ouverture, largeur, force de la voix]
    const SONS = [[0.36, 0.44, 0.54, 0.3, -0.1, 0.35], [0.48, 0.62, 0.84, 1.15, 0.6, 1], [0.78, 0.92, 1.14, 0.55, -0.3, 0.72], [1.2, 1.27, 1.36, 0.02, 0.42, 0.3], [1.3, 1.44, 1.66, 0.95, -0.25, 0.92], [1.6, 1.76, 2.0, 0.8, 1.15, 0.85], [1.94, 2.04, 2.2, 0.25, 0.8, 0.35]];
    const cloche = (S, t) => k.doux(S[0], S[1], t) * (1 - k.doux(S[1], S[2], t)), voix = (t) => SONS.reduce((m, S) => Math.max(m, S[5] * cloche(S, t)), 0), forme = (t) => { let o = 0, l = 0, q = 0; for (const S of SONS) { const c = cloche(S, t); o += c * S[3]; l += c * S[4]; q += c; } return { o: q > 1 ? o / q : o, l: q > 0.01 ? k.mix(0.45, l / q, Math.min(1, q * 2)) : 0.45 }; };
    const MOTS = [["Joy", 0.36, 0.82, 116], ["eux", 0.82, 1.18, 157], ["No", 1.2, 1.64, 215], ["ël", 1.64, 2.2, 251]];
    return {
      plateau: p,
      image(a, t) { s.guirlande(t); s2.guirlande(t + 1); const f = forme(t), faux = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 * (8 / 2.6)), v = voix(t); b.poser({ ...k.poses.repos(0), torse: [0.02, 0, 0], tete: [0.05 - 0.09 * v, 0.06 * Math.sin(t * 2.4), 0.03 * Math.sin(t * 4.8)] }); b.visage({ sourire: 0.35, bouche: k.mix(faux * 0.7, f.o, a), large: k.mix(0.45, f.l, a), sourcils: 0.3 * v, ouverts: t > 2.3 && t < 2.42 ? 0.1 : 1 }); },
      dessus(g, a, t) {
        const X = (v) => 56 + (v / 2.6) * 288; k.d2.rect(g, 44, 222, 312, 68, 12, "rgba(6,30,22,.86)");
        for (let i = 0; i < 72; i++) { const q = (i / 71) * 2.6, h = 2 + 26 * voix(q) * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.4))); k.d2.rect(g, X(q) - 1.4, 269 - h / 2, 2.8, h, 1.4, q <= t ? "#facc15" : "rgba(255,255,255,.34)"); }
        for (const [m, d, f] of MOTS) { const ici = t >= d && t < f; k.d2.texte(g, m, X((d + f) / 2), 237, { taille: ici ? 21 : 17, couleur: ici ? "#fde68a" : "rgba(255,255,255,.75)", graisse: 700 }); } k.d2.ligne(g, [[X(t), 251], [X(t), 287]], "#fff", 2);
      },
    };
  },
};
