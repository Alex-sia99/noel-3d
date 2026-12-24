/** ANIMER PAR DEUX — vingt-quatre poses par seconde, lisse et froid ; puis douze poses tenues deux images chacune : le claquant du dessin animé. La caméra, elle, reste fluide. */
export default {
  mode: "boucle", duree: 3, pose: 0.3,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 30, pos: [0, 1.15, 4.9], vise: [0, 0.86, 0], etendue: 3.4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, matiere: (c) => k.toon(c, 3) })); k.contour(b, 0.011, "#14251d");
    [[-1.7, -1.8, 2.5], [1.75, -2, 2.7], [0.1, -3.8, 2.8]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; }); const om = p.ajouter(k.ombreContact(0.34, 0.4));
    const pose = (u) => { const w = u * Math.PI * 2, s = 0.5 - 0.5 * Math.cos(w), h = Math.abs(Math.sin(w)); return { q: { y: -0.055 * s - 0.03 * (1 - h), brasG: [-0.12, 0, 0.18 + 2.5 * s], brasD: [-0.12, 0, 0.18 + 2.5 * s], coudeG: 0.18, coudeD: 0.18, jambeG: [0, 0, 0.04 + 0.42 * s], jambeD: [0, 0, 0.04 + 0.42 * s], tete: [-0.06 * h, 0, 0.06 * Math.sin(w)], torse: [0.02, 0, 0] }, h: 0.17 * h * h, s }; }; // un saut « étoile » par seconde
    const mains = Array.from({ length: 24 }, (_, i) => { const e = pose(i / 24); b.position.y = e.h; b.poser(e.q); return [b.ou("mainG", [0, -0.06, 0]).toArray(), b.ou("mainD", [0, -0.06, 0]).toArray()]; });
    return {
      plateau: p,
      image(a, t) { const pas = a > 0.5 ? 12 : 24, tq = Math.floor(t * pas + 1e-6) / pas, e = pose(tq % 1); b.position.y = e.h; b.poser(e.q); b.visage({ sourire: 0.9, bouche: 0.45 * e.s, large: 0.7 }); om.scale.setScalar(0.34 - 0.5 * e.h); om.force(0.42 - 1.2 * e.h); const c = Math.sin((t * 2 * Math.PI) / 3); p.camera.placer([c * 0.85, 1.15, 4.85], [0, 0.86, 0]); },
      dessus(g, a, t) {
        const deux = a > 0.5, i = Math.floor((t % 1) * 24 + 1e-6); mains.forEach((m, j) => { if (deux && j % 2) return; for (const q of m) { const [x, y] = k.versEcran(p.camera, q); k.d2.rond(g, x, y, deux ? 4.2 : 2.6, "#facc15", "#14251d", 1.1); } });
        k.d2.rect(g, 28, 262, 344, 30, 9, "rgba(8,30,22,.84)"); for (let j = 0; j < 24; j++) { const x = 36 + j * 13.72, ici = deux ? i - (i % 2) === j - (j % 2) : i === j, plein = !deux || j % 2 === 0; if (deux && j % 2 === 0) k.d2.rect(g, x, 268, 25.4, 18, 4, ici ? "#fffaf0" : "#facc15"); else if (!deux) k.d2.rect(g, x, 268, 11.6, 18, 3, ici ? "#fffaf0" : "#facc15"); void plein; }
      },
    };
  },
};
