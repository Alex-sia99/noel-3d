/** ÉCLAIRAGE TROIS POINTS — un buste sous une lampe de face, puis clé, remplissage et contre qui s'allument l'une après l'autre. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const p = k.plateau({ ambiance: "studio", fov: 24, pos: [0, 1.36, 3.5], vise: [0, 1.2, 0], sol: false });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.rotation.y = -0.25;
    const rempli = new k.THREE.DirectionalLight("#9fc4ff", 0); rempli.position.set(4, 1.6, 3); p.scene.add(rempli);
    p.contre.position.set(1.8, 3.4, -3.4); p.contre.color.set("#ffd48a");
    const L = [["clé", 40, 62], ["remplissage", 98, 66], ["contre", 88, 18]];
    return {
      plateau: p,
      image(a, t) {
        const c = k.doux(0, 0.33, a), r = k.doux(0.33, 0.66, a), d = k.doux(0.66, 1, a); this.v = [c, r, d];
        p.ambiance("studio"); p.ciel.material.uniforms.haut.value.set("#0c1f22"); p.ciel.material.uniforms.bas.value.set("#1c3f40");
        p.hemi.intensity = k.mix(0.55, 0.2, c); p.scene.environmentIntensity = 0.08;
        p.soleil.position.set(k.mix(0, -3.4, c), k.mix(1.5, 3.1, c), k.mix(6, 3.6, c)); p.soleil.intensity = k.mix(2.1, 3.4, c); p.soleil.color.set("#fff1dc");
        rempli.intensity = 0.7 * r; p.contre.color.set("#ffd48a"); p.contre.position.set(2.6, 2.3, -1.9); p.contre.intensity = 9 * d;
        b.poser(k.poses.repos(t)); b.rotation.y = -0.25 + Math.sin(t * 0.5) * 0.18; b.visage({ sourire: 0.7, ouverts: t % 3.4 < 0.12 ? 0.1 : 1 });
        this.fx.vignette = 0.25;
      },
      dessus(g) { // plan vu de dessus : le personnage au centre, la caméra en bas, trois lampes
        k.d2.rect(g, 12, 176, 128, 112, 10, "rgba(8,24,24,.78)", "rgba(255,255,255,.25)", 1.5);
        g.save(); g.translate(10, 200); k.d2.rond(g, 66, 40, 9, k.PAL.rouge); k.d2.rect(g, 59, 74, 14, 9, 2, "#cfd8dc"); k.d2.ligne(g, [[66, 74], [66, 66]], "#cfd8dc", 2);
        L.forEach(([, x, y], i) => { const v = this.v[i], X = [24, 110, 96][i], Y = [66, 58, 6][i]; if (v > 0.02) { g.globalAlpha = 0.45 * v; g.fillStyle = i === 1 ? "#9fc4ff" : "#ffd98a"; g.beginPath(); const an = Math.atan2(40 - Y, 66 - X); g.moveTo(X, Y); g.lineTo(X + Math.cos(an - 0.35) * 40, Y + Math.sin(an - 0.35) * 40); g.lineTo(X + Math.cos(an + 0.35) * 40, Y + Math.sin(an + 0.35) * 40); g.fill(); g.globalAlpha = 1; } k.d2.rond(g, X, Y, 6, v > 0.5 ? (i === 1 ? "#9fc4ff" : "#ffd98a") : "#4b5f5f", "#fff", 1.2); });
        g.restore(); L.forEach(([nom], i) => { const v = k.doux(0.3, 0.7, this.v[i]), y = 214 + i * 30; k.d2.etiquette(g, nom, 340, y, { taille: 15, alpha: v }); });
      },
    };
  },
};
