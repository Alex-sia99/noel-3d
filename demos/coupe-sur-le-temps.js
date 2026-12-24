/** COUPE SUR LE TEMPS — les plans changent à côté des battements ; puis chaque coupe tombe pile dessus. */
export default {
  mode: "boucle", duree: 4, pose: 1.02,
  creer(k) {
    const D = k.d2, B = 0.5, dec = [0, 0.71, 1.18, 1.79, 2.31, 2.83, 3.29, 3.8]; // 120 battements par minute ; coupes volontairement à côté
    const V = [
      (g, t) => { D.fond(g, "#0a2340", "#2f6f86"); D.rond(g, 310, 62, 26, "#fff4d6"); D.rect(g, 0, 190, 400, 40, 0, "#e6eef6"); D.sapin(g, 200, 214, 190, { t }); },
      (g, t, u) => { D.fond(g, "#7c1f24", "#b8483f"); g.save(); g.translate(200, 128); g.scale(1 + u * 0.12, 1 + u * 0.12); D.cadeau(g, 0, 66, 130, { papier: "#1f7a5c" }); g.restore(); },
      (g, t, u) => { D.fond(g, "#d9a441", "#f2cf7c"); D.rect(g, 0, 200, 400, 40, 0, "#fff7e6"); D.bonhomme(g, 200, 222, 178, { bras: [2.5 - u * 0.3, 2.5 - u * 0.3], jambes: [0.3, 0.3], sourire: 1 }); },
      (g, t, u) => { D.fond(g, "#0f4d36", "#1f8a5f"); D.etoile(g, 200, 116, 84 + u * 10, k.PAL.or, u * 0.25); },
    ];
    return {
      dessiner(g, a, t) {
        const bon = a > 0.5; let i = 0; if (bon) i = Math.floor(t / B); else while (i < 7 && t >= dec[i + 1]) i++; const deb = bon ? i * B : dec[i], u = Math.min(1, (t - deb) / B); g.save(); g.beginPath(); g.rect(0, 0, 400, 226); g.clip(); V[i % 4](g, t, 1 - Math.exp(-5 * u)); if (t - deb < 0.09 && i > 0) { g.globalAlpha = 0.55 * (1 - (t - deb) / 0.09); g.fillStyle = "#fff"; g.fillRect(0, 0, 400, 226); } g.restore();
        D.rect(g, 0, 226, 400, 74, 0, "#0b2a22"); const X = (s) => 16 + (s / 4) * 368; // piste : onde, battements, coupes
        for (let q = 0; q < 184; q++) { const s = (q / 184) * 4, r = s % B, h = 3 + 25 * Math.exp(-r * 11) * (Math.floor(s / B) % 2 ? 0.8 : 1) + 4 * k.bruit(q * 0.7, 2); D.rect(g, X(s), 264 - h / 2, 1.3, h, 0.6, s < t ? "#ffd98a" : "rgba(255,217,138,.35)"); }
        (bon ? Array.from({ length: 8 }, (_, j) => j * B) : dec).forEach((s, j) => { if (!j) return; D.ligne(g, [[X(s), 236], [X(s), 292]], bon ? "#5ee08d" : "#ff7a6c", 2.5); D.rond(g, X(s), 236, 4, bon ? "#5ee08d" : "#ff7a6c"); }); D.ligne(g, [[X(t), 230], [X(t), 298]], "#fff", 2);
        const b = Math.exp(-(t % B) * 9); D.rond(g, 372, 28, 9 + 7 * b, `rgba(255,217,138,${0.35 + 0.65 * b})`);
      },
    };
  },
};
