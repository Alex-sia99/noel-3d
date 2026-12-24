/** ITÉRATION — quatre versions du même bonhomme de neige : à chaque tour, UN seul changement. */
export default {
  mode: "fondu", glisse: 4.4, pose: 2,
  creer(k) {
    const p = k.plateau({ ambiance: "jour", fov: 28, pos: [0, 1.35, 5.4], vise: [0, 0.76, 0] });
    const cube = p.ajouter(new k.THREE.Group()), blanc = k.mat("#eef3f7"); [[0.9, 0.62, 0.31], [0.66, 0.5, 0.85], [0.5, 0.42, 1.3]].forEach(([l, h, y]) => { const m = k.maille(k.boite(l, h, l, 0.03), blanc); m.position.y = y; cube.add(m); });
    const versions = [cube]; const boules = () => { const g = new k.THREE.Group(); [[0.4, 0.34, 0.9], [0.28, 0.83, 1], [0.2, 1.2, 1]].forEach(([r, y, e]) => { const m = k.maille(new k.THREE.SphereGeometry(r, 32, 24), blanc); m.position.y = y; m.scale.y = e; g.add(m); }); return p.ajouter(g); }; versions.push(boules());
    const vis2 = boules(), noir = k.mat("#1d2622"), nez = k.maille(new k.THREE.ConeGeometry(0.035, 0.2, 14), k.mat("#f08a2e")); nez.rotation.x = Math.PI / 2; nez.position.set(0, 1.19, 0.27); vis2.add(nez); for (const [x, y, z, r] of [[-0.072, 1.255, 0.178, 0.024], [0.072, 1.255, 0.178, 0.024], [-0.075, 1.12, 0.17, 0.013], [-0.038, 1.1, 0.176, 0.013], [0, 1.093, 0.178, 0.013], [0.038, 1.1, 0.176, 0.013], [0.075, 1.12, 0.17, 0.013]]) { const m = k.maille(new k.THREE.SphereGeometry(r, 14, 10), noir); m.position.set(x, y, z); vis2.add(m); } versions.push(vis2, p.ajouter(k.bonhommeDeNeige(1.56))); p.ajouter(k.neige({ n: 160, zone: [6, 4, 5] })).image(0);
    const s = p.ajouter(k.sapin(1.7, { guirlande: false })); s.position.set(-1.7, 0, -1.4); const n = p.scene.children.find((x) => x.isPoints) ?? null;
    const notes = ["V1 : des cubes", "V2 : « des boules rondes »", "V3 : « ajoute le visage »", "V4 : « un chapeau, une écharpe »"];
    return {
      plateau: p,
      image(a, t) { const x = a * 3.999, i = Math.min(3, Math.floor(x)), f = x - i, e = i ? k.ease.elastique(k.borne(f / 0.5)) : 1; versions.forEach((v, j) => { v.visible = j === i; v.scale.set(1 + (1 - e) * 0.18, 1 - (1 - e) * 0.22, 1 + (1 - e) * 0.18); v.rotation.y = Math.sin(t * 0.9) * 0.32; }); n?.parent?.image?.(t); },
      dessus(g, a) { const d = k.d2, x = a * 3.999, i = Math.min(3, Math.floor(x)); for (let j = 0; j < 4; j++) { const X = 131 + j * 46, on = j <= i; if (j) d.ligne(g, [[X - 34, 24], [X - 12, 24]], on ? "#0f4d36" : "rgba(15,77,54,.3)", 3); d.rond(g, X, 24, j === i ? 14 : 11, on ? (j === i ? "#c62f3b" : "#0f4d36") : "rgba(255,255,255,.7)"); d.texte(g, String(j + 1), X, 25, { taille: 13, couleur: on ? "#fff" : "#6d8378" }); } d.rect(g, 62, 256, 276, 32, 16, "rgba(255,253,246,.95)"); d.texte(g, notes[i], 200, 273, { taille: 15.5, couleur: "#14251d" }); },
    };
  },
};
