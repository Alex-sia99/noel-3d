/** CONTOUR — tout est blanc sur blanc, les formes se fondent ; un trait les détache. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const p = k.plateau({ ambiance: "jour", fov: 29, pos: [0, 1.25, 5], vise: [0, 0.95, 0] }), B = "#f3f0e8", b = p.ajouter(k.bonhomme({ pull: "#ece6da", bande: "#f6f2ea", bonnet: "#e9e3d7", pantalon: "#e6dfd2", moufles: "#f3eee4", bottes: "#ddd5c6", peau: "#f4e6d6", echarpe: "#f6f1e6" })); b.position.x = -0.35; const n = p.ajouter(k.bonhommeDeNeige(1.35)); n.position.set(0.95, 0, -0.2); n.rotation.y = -0.35; const c = p.ajouter(k.cadeau(0.42, { papier: "#efe9dc", ruban: "#f8f4ea" })); c.position.set(0.35, 0, 0.55); c.rotation.y = 0.4; const s = p.ajouter(k.sapin(2.3, { guirlande: false, etoile: false, vert: "#dfe9e4" })); s.position.set(-1.5, 0, -1.1);
    const K = [b, n, c, s].map((o) => k.contour(o, 0.014, "#1b2b3a"));
    return { plateau: p, image(a, t) { p.ambiance({ ...k.AMBIANCES.jour, haut: "#e9ecec", bas: "#f3f1ec", sol: "#f3f1ec", hemi: ["#ffffff", "#e9e4da", 2.0] }); p.soleil.intensity = 1.0; p.soleil.shadow.intensity = 0.25; b.poser(k.melPose(k.poses.repos(t), k.poses.salut(t), 0.95)); b.visage({ sourire: 0.9 }); K.forEach((x) => x.epaisseur(0.0155 * a)); } };
  },
};
