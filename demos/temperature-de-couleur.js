/** TEMPÉRATURE DE COULEUR — toutes les lumières blanches ; puis chaud près du feu, froid dehors. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 32, pos: [0.1, 1.35, 5.2], vise: [0, 1.0, 0], etendue: 4 });
    const ch = p.ajouter(k.chalet(1.35, { fenetres: 1 })); ch.position.set(1.25, 0, -1.5); ch.rotation.y = -0.35;
    const b = p.ajouter(k.bonhomme({ pull: "#e9e2d2", bande: "#d8cfba", bonnet: "#e9e2d2", pantalon: "#8c8f96", echarpe: "#d8cfba" })); b.position.set(-0.45, 0, 0.7);
    const l = p.ajouter(k.lampadaire(2.3, { lampe: false })); l.position.set(-1.45, 0, 0.35); l.allumer(1);
    const s = p.ajouter(k.sapin(2.4, { guirlande: false, etoile: false })); s.position.set(-2.4, 0, -1.4);
    const lampe = new T.PointLight("#fff", 9, 7, 1.6); lampe.position.set(-1.3, 2.05, 0.75); p.scene.add(lampe);
    const h = p.ajouter(k.halo(0.75, "#fff", 0.7)); h.position.set(-1.45, 2.12, 0.45); const n = p.ajouter(k.neige({ n: 150 }));
    const A = new T.Color("#ffffff"), C = new T.Color("#ff9a3c"), F = new T.Color("#6fa3ff"), blanc = new T.Color("#f3f3f3"), c = new T.Color();
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.nuit, haut: "#2b2f31", bas: "#6b7072", sol: "#d8dadb", hemi: ["#c9cccd", "#77797a", 1.05], soleil: ["#ffffff", 1.2, 3.5, 5, 3] }, { ...k.AMBIANCES.nuit, haut: "#081c46", bas: "#2b5b9c", sol: "#c3d6f5", hemi: ["#6f98ea", "#3d4a78", 1.05], soleil: ["#8fb4ff", 1.2, 3.5, 5, 3] }, a);
        lampe.color.copy(c.copy(A).lerp(C, a)); lampe.intensity = 11; h.material.color.copy(c.copy(A).lerp(C, a)); ch.fenetres.emissive.copy(c.copy(blanc).lerp(C, a)); ch.fenetres.emissiveIntensity = 1.5;
        b.poser(k.poses.repos(t)); b.rotation.y = -0.45; b.visage({ sourire: 0.7 }); n.image(t); this.fx.bloom = 0.3; this.fx.vignette = 0.2;
      },
      dessus(g, a) { // réglette en kelvins
        const x = 90, w = 220, y = 276, d = g.createLinearGradient(x, 0, x + w, 0); d.addColorStop(0, "#ff7b1c"); d.addColorStop(0.45, "#ffffff"); d.addColorStop(1, "#6a9dff"); k.d2.rect(g, x - 5, y - 5, w + 10, 18, 9, "rgba(8,20,30,.8)"); g.save(); g.fillStyle = d; g.beginPath(); g.roundRect(x, y, w, 8, 4); g.fill(); g.restore();
        const X = k.mix(0.45, 0.06, a), Y = k.mix(0.45, 0.94, a); for (const [q, s] of [[X, `${Math.round(k.mix(5500, 2400, a) / 100) * 100} K`], [Y, `${Math.round(k.mix(5500, 9500, a) / 100) * 100} K`]]) { k.d2.rond(g, x + w * q, y + 4, 7, "#fff", "#14251d", 2); if (a > 0.12 || q === X) k.d2.etiquette(g, s, x + w * q, y - 16, { taille: 12 }); }
      },
    };
  },
};
