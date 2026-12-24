/** FOCALE — le même visage, à la même taille : en 24 mm tout près il gonfle et le chalet est loin, en 85 mm il est juste et le chalet se rapproche. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const p = k.plateau({ ambiance: "jour", etendue: 4, brume: 2 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.rotation.y = 0.12;
    const c = p.ajouter(k.chalet(2.0)); c.position.set(0.95, 0, -9); c.rotation.y = -0.15; [[-2.2, -7, 3.2], [-3.4, -10, 3.8], [3.6, -10.5, 4], [-1.2, -13, 4], [-0.9, -4.2, 2.1]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; });
    const L = 1.18, y = 1.3; // largeur cadrée au niveau du visage : constante
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("jour"); const mm = Math.exp(k.mix(Math.log(24), Math.log(85), a)), fov = (2 * Math.atan(24 / (2 * mm)) * 180) / Math.PI, d = (L * 0.75) / (2 * Math.tan((fov * Math.PI) / 360)); this.mm = mm;
        p.camera.placer([-0.1, y + 0.1, d + 0.12], [0, y + 0.07, 0.12], fov); b.poser({ ...k.poses.repos(t), tete: [0, Math.sin(t * 0.7) * 0.22, 0] }); b.visage({ sourire: 0.8, ouverts: t % 3.6 < 0.12 ? 0.1 : 1 });
      },
      dessus(g) { const x = 30, w = 120; k.d2.rect(g, 14, 250, 170, 38, 12, "rgba(8,30,22,.82)"); k.d2.ligne(g, [[x, 276], [x + w, 276]], "rgba(255,255,255,.4)", 3); const q = (Math.log(this.mm) - Math.log(24)) / (Math.log(85) - Math.log(24)); k.d2.rond(g, x + w * q, 276, 5.5, k.PAL.or, "#fff", 1.5); k.d2.texte(g, `objectif ${Math.round(this.mm)} mm`, 99, 262, { taille: 13, couleur: "#fde68a" }); },
    };
  },
};
