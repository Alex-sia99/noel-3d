/** SQUASH & STRETCH — la même boule qui rebondit : dure comme une bille, puis souple (s'étire en tombant, s'écrase au sol, volume constant). */
export default {
  mode: "boucle", duree: 1.4, // un rebond par tour ; un tour sans, un tour avec, en alternance
  pose: 0,
  creer(k) {
    const p = k.plateau({ ambiance: "studio", fov: 30, pos: [0, 1.25, 5.6], vise: [0, 1.02, 0] });
    const pivot = p.ajouter(new k.THREE.Group()), R = 0.36, b = k.boule(R, k.PAL.rouge); b.position.y = R; pivot.add(b); // l'échelle part du sol : le pivot est au point de contact
    const bande = k.maille(new k.THREE.TorusGeometry(R * 1.005, 0.022, 12, 60), k.mat(k.PAL.or, { rugosite: 0.3, metal: 0.4 })); bande.rotation.x = Math.PI / 2; b.add(bande);
    const g1 = p.ajouter(k.cadeau(0.5, { papier: "#f1ead9", ruban: k.PAL.rouge })); g1.position.set(-1.35, 0, -0.5); g1.rotation.y = 0.5;
    const g2 = p.ajouter(k.sapin(1.15)); g2.position.set(1.4, 0, -0.5);
    const ombre = p.ajouter(k.ombreContact(0.5, 0.5)), haut = 1.45, C = 0.1; // C = part du tour passée au sol
    const etat = (t) => { const u = t / 1.4, sol = Math.min(u, 1 - u), appui = k.borne(1 - sol / C), v = k.borne((u - C) / (1 - 2 * C)); return { appui, v, y: haut * 4 * v * (1 - v), vit: Math.abs(1 - 2 * v) }; };
    return {
      plateau: p,
      image(a, t) {
        const { appui, y, vit } = etat(t), ecrase = Math.sin((appui * Math.PI) / 2), etire = (1 - ecrase) * vit * vit;
        const sy = 1 + a * (etire * 0.36 - ecrase * 0.46), sxz = 1 / Math.sqrt(sy); // même volume : plus haut = plus fin
        pivot.position.y = y; pivot.scale.set(sxz, sy, sxz); g2.guirlande(t * 2);
        const pres = 1 - y / haut; ombre.scale.setScalar(k.mix(0.28, 0.55, pres) * sxz); ombre.force(0.1 + 0.5 * pres * pres);
      },
      dessus(g, a, t) { const { appui, y, vit } = etat(t); k.d2.etiquette(g, "elle s'écrase", 200, 268, { alpha: a * k.doux(0.35, 0.7, appui) }); k.d2.etiquette(g, "elle s'étire", 292, 128, { alpha: a * k.doux(0.45, 0.7, vit) * (appui > 0 ? 0 : 1) }); },
    };
  },
};
