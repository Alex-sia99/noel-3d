/** HDRI — trois boules sous une seule lampe, reflets vides ; puis une image de tout un lieu les éclaire et s'y reflète. */
export default {
  mode: "fondu", pose: 1.5,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 32, pos: [0, 1.2, 4.85], vise: [0, 0.5, 0] });
    // le panorama : ciel de nuit, lune, aurore, neige, fenêtres allumées
    const dessine = (g, w, h) => { const al = k.hasard(5);
      const c = g.createLinearGradient(0, 0, 0, h); c.addColorStop(0, "#0b2a80"); c.addColorStop(0.42, "#2f7f9c"); c.addColorStop(0.5, "#f7b26a"); c.addColorStop(0.53, "#dfe9f7"); c.addColorStop(1, "#7f9cc4"); g.fillStyle = c; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const x = ((i * 0.0385 + 0.01) % 1) * w, H = h * (0.12 + 0.1 * al()); g.fillStyle = i % 2 ? "#0f4a35" : "#0b3a2b"; g.beginPath(); g.moveTo(x, h * 0.53 - H); g.lineTo(x + w * 0.022, h * 0.55); g.lineTo(x - w * 0.022, h * 0.55); g.fill(); }
      for (const x of [0.16, 0.55, 0.83]) { g.fillStyle = "#5a2f22"; g.fillRect(x * w, h * 0.4, w * 0.09, h * 0.15); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x * w - w * 0.012, h * 0.41); g.lineTo(x * w + w * 0.045, h * 0.3); g.lineTo(x * w + w * 0.102, h * 0.41); g.fill(); g.fillStyle = "#ffe08a"; g.fillRect(x * w + w * 0.014, h * 0.44, w * 0.022, h * 0.06); g.fillRect(x * w + w * 0.054, h * 0.44, w * 0.022, h * 0.06); }
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(w * 0.36, h * 0.2, h * 0.07, 0, 7); g.fill();
    };
    const tex = k.texture(512, 256, dessine); tex.mapping = T.EquirectangularReflectionMapping;
    const M = [["#ffffff", 0.03, 1], [k.PAL.rouge, 0.16, 0], ["#efe6d6", 0.9, 0]].map(([c, r, m], i) => { const x = p.ajouter(k.maille(new T.SphereGeometry(0.52, 48, 32), new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m }))); x.position.set((i - 1) * 1.16, 0.62, 0); const s = p.ajouter(k.maille(k.boite(0.86, 0.1, 0.86, 0.04), k.mat("#caa24a", { rugosite: 0.5 }))); s.position.set((i - 1) * 1.16, 0.05, 0); return x; });
    const vide = k.texture(8, 4, (g) => { g.fillStyle = "#0a0f0e"; g.fillRect(0, 0, 8, 4); }); vide.mapping = T.EquirectangularReflectionMapping;
    const mini = document.createElement("canvas"); mini.width = 256; mini.height = 128; dessine(mini.getContext("2d"), 256, 128);
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("studio"); p.scene.environment = null; p.hemi.intensity = k.mix(0.5, 0.1, a); p.soleil.intensity = k.mix(2.4, 1.7, a);
        for (const x of M) { x.material.envMap = a > 0.04 ? tex : vide; x.material.envMapIntensity = a > 0.04 ? a * (x === M[2] ? 0.62 : 1.2) : 1; x.material.envMapRotation.y = t * 0.25; }
        this.t = t; this.fx.bloom = 0.2 * a; this.fx.vignette = 0.25;
      },
      dessus(g, a, t) { if (a < 0.05) return; g.save(); g.globalAlpha = k.doux(0.05, 0.4, a); g.beginPath(); g.roundRect(12, 226, 124, 62, 8); g.clip(); const d = ((t * 0.25) / (Math.PI * 2) % 1) * 124; g.drawImage(mini, 12 - d, 226, 124, 62); g.drawImage(mini, 136 - d, 226, 124, 62); g.restore(); g.save(); g.globalAlpha = k.doux(0.05, 0.4, a); k.d2.rect(g, 12, 226, 124, 62, 8, null, "#ffd98a", 2); g.restore(); k.d2.etiquette(g, "l'image du lieu", 196, 257, { taille: 12, alpha: k.doux(0.2, 0.5, a) }); },
    };
  },
};
