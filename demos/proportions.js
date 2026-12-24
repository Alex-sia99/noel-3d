/** PROPORTIONS — la même hauteur, le même bonhomme : petite tête et grandes jambes, puis grosse tête et petites jambes ; à gauche, on compte en têtes. */
export default {
  mode: "fondu", pose: 1.2,
  creer(k) {
    const p = k.plateau({ ambiance: "studio", fov: 30, pos: [-0.25, 1.05, 5.1], vise: [-0.25, 0.87, 0] }), g0 = new k.THREE.Group(), b = k.bonhomme({ echarpe: k.PAL.or }); g0.add(b); p.ajouter(g0); g0.position.x = 0.2; const HT = 1.68;
    const c = p.ajouter(k.cadeau(0.42, { papier: "#f1ead9", ruban: k.PAL.rouge })); c.position.set(1.15, 0, -0.35); c.rotation.y = -0.4;
    return {
      plateau: p,
      image(a, t) {
        const tete = k.mix(0.62, 1.5, a), jb = k.mix(1.3, 0.62, a), to = k.mix(1.04, 0.86, a), mn = k.mix(0.85, 1.35, a), pd = k.mix(0.9, 1.3, a), ep = k.mix(0.88, 1.16, a), hb = 0.56 * jb + 0.061 * pd;
        b.poser({ ...k.poses.salut(t), y: hb - 0.62, tete: [0, 0, -0.08], jambeG: [0, 0, 0.05], jambeD: [0, 0, 0.05] }); const o = b.os; o.torse.scale.set(k.mix(0.94, 1, a), to, k.mix(0.94, 1, a)); o.tete.scale.set(tete / k.mix(0.94, 1, a), tete / to, tete / k.mix(0.94, 1, a));
        for (const s of ["G", "D"]) { o["jambe" + s].scale.set(ep, jb, ep); o["pied" + s].scale.set(pd / ep, pd / jb, pd / ep); o["main" + s].scale.set(mn, mn, mn); }
        const ht = 0.6 * tete, tot = hb + 0.5 * to + 0.585 * tete, S = HT / tot; g0.scale.setScalar(S); this.tH = ht * S; this.n = tot / ht; b.visage({ sourire: 0.8, ouverts: t % 3.2 < 0.11 ? 0.1 : 1 });
      },
      dessus(g) {
        const X = -1.06, y = (v) => k.versEcran(p.camera, [X, v, 0])[1], x = k.versEcran(p.camera, [X, 0, 0])[0], n = this.n; let v = HT, i = 0; k.d2.ligne(g, [[x - 34, y(HT)], [250, y(HT)]], "rgba(255,255,255,.3)", 1.2, [4, 5]);
        while (v > 0.02 && i < 9) { const h = Math.min(this.tH, v), y0 = y(v), y1 = y(v - h), pl = h / this.tH; k.d2.rect(g, x - 24, y0 + 1, 48, y1 - y0 - 2, 14, i % 2 ? "rgba(253,230,138,.92)" : "rgba(255,248,236,.92)"); if (pl > 0.55) k.d2.texte(g, String(i + 1), x, (y0 + y1) / 2, { taille: Math.min(22, (y1 - y0) * 0.6), couleur: "#0b3b2a", graisse: 700 }); v -= h; i++; }
        k.d2.etiquette(g, `${(Math.round(n * 2) / 2).toString().replace(".", ",")} têtes de haut`, 316, 34, { taille: 15 });
      },
    };
  },
};
