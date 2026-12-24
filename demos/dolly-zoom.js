/** DOLLY ZOOM — la caméra avance pendant que l'objectif s'élargit : le personnage garde la même taille, le décor s'éloigne et s'étire derrière lui. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", etendue: 7, brume: 1.7 });
    const b = p.ajouter(k.bonhomme()); b.position.set(0, 0, 0);
    // une allée de sapins et de lampadaires : c'est elle qui rend l'effet visible
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = p.ajouter(k.sapin(2.5, { guirlande: i % 2 === 0, etoile: false })); x.position.set(s * 2.1, 0, -1.6 - i * 2.6); x.rotation.y = i * 1.3; if (i % 2) { const l = p.ajouter(k.lampadaire(2.6, { lampe: false })); l.position.set(s * 1.25, 0, -1.2 - i * 2.4); } }
    const c = p.ajouter(k.chalet(1.5, { fenetres: 2.6 })); c.position.set(0, 0, -18);
    const n = p.ajouter(k.neige({ n: 380, zone: [12, 6, 16] })); n.position.z = -4;
    const cible = [0, 1.12, 0], largeur = 2.35; // largeur vue au niveau du personnage : constante, c'est la règle du dolly zoom
    p.contre.intensity = 1.4;
    return {
      plateau: p,
      image(a, t) {
        const fov = k.mix(13, 74, a), d = largeur / (2 * Math.tan((fov * Math.PI) / 360)); // distance qui garde le personnage à la même taille
        p.camera.placer([0, k.mix(1.25, 1.2, a), d], cible, fov);
        b.poser(k.melPose(k.poses.repos(t), { ...k.poses.repos(t), brasG: [-0.5, 0, 0.75], brasD: [-0.5, 0, 0.75], coudeG: 1.7, coudeD: 1.7, torse: [-0.1, 0, 0] }, k.doux(0.45, 0.9, a)));
        b.visage({ sourire: k.mix(0.6, -0.5, a), sourcils: a, bouche: a * 0.6, large: k.mix(0.5, 0.2, a), ouverts: k.mix(1, 1.25, a) }); n.image(t);
        this.fx.bloom = 0.35; this.fx.vignette = 0.2 + a * 0.3;
      },
      dessus(g, a) { const f = Math.round(k.mix(105, 16, a)); k.d2.etiquette(g, `objectif ${f} mm`, 62, 278, { taille: 12 }); },
    };
  },
};
