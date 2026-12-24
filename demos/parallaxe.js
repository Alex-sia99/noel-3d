/** PARALLAXE — cinq couches qui glissent d'un bloc ; puis chacune va à sa vitesse : le proche file, le lointain bouge à peine. */
export default {
  mode: "boucle", duree: 5, pose: 2.4,
  creer(k) {
    const D = k.d2, al = k.hasard(9), W = 800; // chaque couche fait 800 px et se répète
    const col = (n, y, h) => Array.from({ length: 81 }, (_, i) => { const x = (i / 80) * W, u = (i / 80) * Math.PI * 2; return [x, y - h * (0.5 + 0.3 * Math.sin(u * 2 + n) + 0.2 * Math.sin(u * 5 + n * 2))]; });
    const sap = (m, a, b, y0, y1) => Array.from({ length: m }, (_, i) => [((i + 0.2 + al() * 0.6) / m) * W, y0 + al() * (y1 - y0), a + al() * (b - a)]).sort((p, q) => p[1] - q[1]);
    const C1 = col(1, 190, 70), C2 = col(3, 214, 46), S1 = sap(13, 34, 52, 208, 214), S2 = sap(9, 78, 112, 246, 254), CH = [90, 420, 640], FL = Array.from({ length: 26 }, () => [al() * W, al() * 300, 2.5 + al() * 5, 0.6 + al()]), PF = Array.from({ length: 5 }, (_, i) => [i * 160 + al() * 60, 150 + al() * 40]);
    const coul = (g, pts, c) => { g.beginPath(); g.moveTo(0, 300); pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, 300); g.closePath(); g.fillStyle = c; g.fill(); };
    const cou = (g, d, f) => { const x = ((d % W) + W) % W; for (const s of [0, 1]) { g.save(); g.translate(s * W - x, 0); f(); g.restore(); } };
    const chalet = (g, x, y) => { D.rect(g, x - 34, y - 34, 68, 34, 2, "#7d5030"); g.fillStyle = "#f4f8ff"; g.beginPath(); g.moveTo(x - 44, y - 31); g.lineTo(x, y - 70); g.lineTo(x + 44, y - 31); g.lineTo(x + 36, y - 29); g.lineTo(x, y - 60); g.lineTo(x - 36, y - 29); g.fill(); g.fillStyle = "#6a4226"; g.beginPath(); g.moveTo(x - 34, y - 31); g.lineTo(x, y - 60); g.lineTo(x + 34, y - 31); g.fill(); D.rect(g, x - 24, y - 26, 15, 14, 2, "#ffd36e"); D.rect(g, x + 9, y - 26, 15, 14, 2, "#ffd36e"); D.rect(g, x - 5, y - 23, 11, 23, 2, "#7c1f24"); };
    return {
      dessiner(g, a, t) {
        const v = (x) => t * k.mix(75, x, a); D.fond(g, "#0a2340", "#4f8fa6"); for (let i = 0; i < 40; i++) D.rond(g, (i * 97.3) % 400, (i * 53.7) % 130, 0.7 + (i % 3) * 0.4, "rgba(255,255,255,.7)");
        cou(g, v(4), () => { D.rond(g, 300, 62, 40, "rgba(255,244,214,.16)"); D.rond(g, 300, 62, 24, "#fff4d6"); }); cou(g, v(14), () => coul(g, C1, "#6fa3b8")); cou(g, v(30), () => { coul(g, C2, "#a9cbd6"); S1.forEach(([x, y, h]) => D.sapin(g, x, y, h, { couleur: "#4b8a86", guirlande: false, etoile: false })); });
        cou(g, v(70), () => { D.rect(g, -2, 232, W + 4, 80, 0, "#dbe8f1"); CH.forEach((x) => chalet(g, x, 240)); }); cou(g, v(130), () => S2.forEach(([x, y, h]) => D.sapin(g, x, y, h, { guirlande: false, etoile: false }))); D.rect(g, -2, 252, 404, 60, 0, "#f4f8fc");
        D.bonhomme(g, 200, 276, 74, { bras: [Math.sin(t * 7) * 0.7, -Math.sin(t * 7) * 0.7], jambes: [Math.sin(t * 7) * 0.45, -Math.sin(t * 7) * 0.45], penche: 0.05, regard: 1 });
        cou(g, v(270), () => { FL.forEach(([x, y, r, s]) => D.rond(g, x, (y + t * 34 * s) % 310, r, "rgba(255,255,255,.82)")); PF.forEach(([x], i) => { if (i % 2) return; D.rect(g, x, 262, 9, 44, 3, "#6d4327"); D.rect(g, x + 60, 262, 9, 44, 3, "#6d4327"); D.rect(g, x - 10, 271, 92, 8, 3, "#8a5a36"); }); });
      },
    };
  },
};
