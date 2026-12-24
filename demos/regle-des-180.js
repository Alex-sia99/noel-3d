/** RÈGLE DES 180° — à la coupe la caméra passe de l'autre côté et ils changent de place ; puis elle reste du même côté de la ligne. */
export default {
  mode: "boucle", duree: 6, pose: 2.6,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", fov: 30, etendue: 4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })), r = p.ajouter(k.robot()); b.position.set(-0.72, 0, 0); b.rotation.y = Math.PI / 2; r.position.set(0.72, 0, 0); r.rotation.y = -Math.PI / 2;
    for (let i = 0; i < 12; i++) { const an = (i / 12) * 6.283 + 0.26, s = p.ajouter(k.sapin(2.4 + (i % 3) * 0.4, { guirlande: i % 3 === 0, etoile: false })); s.position.set(Math.cos(an) * 5.4, 0, Math.sin(an) * 5.4); s.rotation.y = i; } const n = p.ajouter(k.neige({ n: 200 }));
    const C = [[-1.55, 1.45, 2.5], [1.75, 1.45, 2.35], [1.75, 1.45, -2.35]], V = [[0.3, 1.12, 0], [-0.32, 1.12, 0], [-0.32, 1.12, 0]];
    return {
      plateau: p,
      image(a, t) {
        const s = Math.floor(t / 1.5) % 2, i = (this.i = s === 0 ? 0 : a > 0.5 ? 1 : 2); p.camera.placer(C[i], V[i], 34); p.soleil.position.set(i === 2 ? -2 : -2.5, 5, i === 2 ? -3.5 : 3.5); n.image(t); p.contre.intensity = 1.3; const parle = Math.max(0, Math.sin(t * 13)) * (0.5 + 0.5 * Math.sin(t * 5.1));
        b.poser({ ...k.poses.repos(t), brasD: [-0.6 - (s ? 0.35 * Math.sin(t * 4) : 0), 0, 0.3], coudeD: s ? 1.2 : 0.4, tete: [s ? 0.06 * Math.sin(t * 6) : 0, 0, 0] }); b.visage({ sourire: 0.8, bouche: s ? parle * 0.7 : 0 }); r.poser({ ...k.poses.repos(t + 1), brasG: [s ? 0.05 : -0.6 - 0.35 * Math.sin(t * 4), 0, 0.3], coudeG: s ? 0.3 : 1.2, tete: [0, 0, s ? 0 : 0.08 * Math.sin(t * 5)] }); r.visage({ ouverts: t % 2.7 < 0.1 ? 0.1 : 1 });
      },
      dessus(g, a) { // plan vu de dessus : la ligne entre les deux, la caméra d'un côté ou de l'autre
        k.d2.rect(g, 10, 178, 132, 112, 10, "rgba(8,24,30,.86)", "rgba(255,255,255,.2)", 1.5); const X = (x) => 76 + x * 24, Y = (z) => 234 + z * 17; g.save(); g.globalAlpha = 0.16; g.fillStyle = "#5ee08d"; g.fillRect(12, 234, 128, 54); g.restore(); k.d2.ligne(g, [[16, 234], [136, 234]], "#ffd98a", 2, [5, 4]); k.d2.rond(g, X(-0.72), 234, 7, k.PAL.rouge, "#fff", 1.5); k.d2.rond(g, X(0.72), 234, 7, "#cfd8d6", "#fff", 1.5);
        (a > 0.5 ? [0, 1] : [0, 2]).forEach((i) => { const on = i === this.i, x = X(C[i][0]), y = Y(C[i][2]), an = Math.atan2(234 - y, X(V[i][0]) - x); g.save(); g.translate(x, y); g.rotate(an); g.globalAlpha = on ? 1 : 0.35; k.d2.rect(g, -8, -5, 14, 10, 2, i === 2 ? "#ff7a6c" : "#f4f8f6"); g.beginPath(); g.moveTo(5, 0); g.lineTo(12, -5); g.lineTo(12, 5); g.fillStyle = i === 2 ? "#ff7a6c" : "#f4f8f6"; g.fill(); g.restore(); });
      },
    };
  },
};
