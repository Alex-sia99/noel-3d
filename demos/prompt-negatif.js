/** PROMPT NÉGATIF — la même image avec tout ce qui la gâche, puis chaque intrus barré et retiré. */
export default {
  mode: "fondu", glisse: 3, pose: 1,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "dore", fov: 30, pos: [0, 1.25, 5.0], vise: [0, 0.78, 0] });
    const b = p.ajouter(k.bonhomme({ echarpe: "#f0b429" })), s = p.ajouter(k.sapin(1.9)); b.position.set(-0.15, 0, 0.2); b.rotation.y = 0.2; s.position.set(1.35, 0, -1.1);
    // le troisième bras, exagéré exprès
    const bras = new THREE.Group(); bras.add(k.maille(k.tube([[0, 0, 0], [0.16, 0.1, 0.02], [0.3, 0.02, 0.05]], 0.062), b.mats.pull)); const mainM = k.maille(new THREE.SphereGeometry(0.075, 20, 14), b.mats.moufles); mainM.position.set(0.34, -0.02, 0.05); bras.add(mainM); bras.position.set(0.13, 0.22, 0.04); b.os.torse.add(bras);
    const bruitC = document.createElement("canvas"); bruitC.width = 200; bruitC.height = 150; { const g = bruitC.getContext("2d"), D = g.createImageData(200, 150), r = k.hasard(5); for (let i = 0; i < D.data.length; i += 4) { const v = r() * 255; D.data[i] = v; D.data[i + 1] = r() * 255; D.data[i + 2] = v; D.data[i + 3] = 74; } g.putImageData(D, 0, 0); }
    const L = [["texte", 0.02], ["filigrane", 0.2], ["bruit", 0.38], ["bras en trop", 0.56], ["flou", 0.74]], mot = (i, a) => k.doux(L[i][1], L[i][1] + 0.2, a);
    return {
      plateau: p,
      image(a, t) { bras.scale.setScalar(Math.max(0.001, 1 - k.ease.in(mot(3, a)))); bras.rotation.z = Math.sin(t * 2.4) * 0.25; b.poser(k.poses.salut(t)); b.visage({ sourire: 0.9 }); s.guirlande(t); this.fx.flou = (1 - mot(4, a)) * 0.55; },
      dessus(g, a, t) {
        const d = k.d2, W = 400; let m = 1 - mot(2, a); if (m > 0) { g.globalAlpha = m; g.imageSmoothingEnabled = false; const o = Math.floor(t * 12) % 7; g.drawImage(bruitC, -o * 9, -o * 5, 480, 360); g.imageSmoothingEnabled = true; }
        m = 1 - mot(1, a); if (m > 0) { g.globalAlpha = m * 0.5; g.save(); g.translate(200, 130); g.rotate(-0.42); for (let y = -2; y <= 2; y++) for (let x = -1; x <= 1; x++) d.texte(g, "EXEMPLE", x * 170 + (y % 2) * 60, y * 62, { taille: 30, couleur: "#ffffff" }); g.restore(); }
        m = 1 - mot(0, a); if (m > 0) { g.globalAlpha = m; g.save(); g.translate(96, 60); g.rotate(-0.06); d.texte(g, "Joyex Nöle", 0, 0, { taille: 32, couleur: "#19e0ff", contour: "#7a1fff", epaisseur: 7 }); g.restore(); } g.globalAlpha = 1;
        d.rect(g, 10, 254, W - 20, 36, 18, "rgba(9,40,29,.9)"); g.font = "600 14px Fredoka, Figtree, sans-serif"; g.textBaseline = "middle"; g.textAlign = "left"; let x = 24; g.fillStyle = "#fde68a"; g.fillText("Sans :", x, 273); x += g.measureText("Sans :").width + 9; L.forEach(([n], i) => { const w = g.measureText(n).width, q = mot(i, a); g.fillStyle = q > 0.5 ? "rgba(255,255,255,.5)" : "#fff"; g.fillText(n, x, 273); if (q > 0) d.ligne(g, [[x - 2, 274], [x - 2 + (w + 4) * q, 274]], "#ff6b6b", 2.6); x += w + 12; });
      },
    };
  },
};
