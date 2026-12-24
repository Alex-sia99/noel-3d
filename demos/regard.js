/** REGARD — l'étoile saute autour de lui, il fixe le vide ; puis ses yeux partent les premiers, la tête suit, et on regarde avec lui. */
export default {
  mode: "fondu", pose: 2.6,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 31, pos: [0, 1.42, 3.7], vise: [0, 1.32, 0] }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or }));
    [[-1.9, -2.2, 2.7], [1.95, -2.5, 2.9]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; }); const n = p.ajouter(k.neige({ n: 160, taille: 0.035 }));
    const et = p.ajouter(k.maille(k.etoileGeo(0.1, 0.03), k.mat(k.PAL.or, { lueur: k.PAL.or, force: 1.6 }), false)), h = p.ajouter(k.halo(0.38, "#ffd98a", 0.7)), lu = new T.PointLight("#ffd27a", 1.6, 2.6, 1.4); p.scene.add(lu);
    const P = [[-0.98, 1.78, 0.45], [0.98, 1.05, 0.55], [0.8, 1.98, 0.35], [-1.0, 0.98, 0.55]], D = 1.5, ou = (t) => { t = ((t % 6) + 6) % 6; const i = Math.floor(t / D), u = k.ease.inOut(k.lin(0, 0.42, t - i * D)), A = P[(i + 3) % 4], B = P[i]; return A.map((v, j) => k.mix(v, B[j], u) + (j === 2 ? 0.35 * Math.sin(u * Math.PI) : 0)); }; // quatre places, un saut toutes les 1,5 s
    const vers = (t) => { const q = ou(t); return [Math.atan2(q[0], q[2] + 0.9), Math.atan2(q[1] - 1.37, Math.hypot(q[0], q[2] + 0.9))]; };
    return {
      plateau: p,
      image(a, t) {
        const q = ou(t); et.position.set(...q); et.rotation.set(0.1, Math.sin(t * 2) * 0.5, t); h.position.set(...q); h.scale.setScalar(0.7 + 0.08 * Math.sin(t * 7)); lu.position.set(...q); n.image(t);
        const y = vers(t - 0.05), c = vers(t - 0.2), d = ((t % D) + D) % D, bl = d > 0.14 && d < 0.27 ? 0.1 : 1; // les yeux d'abord, la tête 0,15 s après, un clignement en route
        b.poser({ ...k.poses.repos(t), torse: [0, c[0] * 0.18 * a, 0], tete: [-c[1] * 0.55 * a, c[0] * 0.62 * a, 0] }); const rx = (y[0] - c[0] * 0.8) / 0.24, ry = (y[1] - c[1] * 0.55) / 0.18; b.visage({ regard: [k.borne(rx, -1.15, 1.15) * a, k.borne(ry, -1.1, 1.1) * a], sourire: 0.35 + 0.5 * a, ouverts: k.mix(t % 3.4 < 0.1 ? 0.1 : 1, bl, a) });
        this.O = b.crane.localToWorld(new T.Vector3(0, 0.03, 0.24)).toArray(); this.Q = q; this.fx.bloom = 0.35;
      },
      dessus(g, a) { if (a < 0.02) return; const [x, y] = k.versEcran(p.camera, this.O), [X, Y] = k.versEcran(p.camera, this.Q), l = Math.hypot(X - x, Y - y) || 1; g.save(); g.globalAlpha = 0.9 * a; k.d2.ligne(g, [[x + ((X - x) / l) * 34, y + ((Y - y) / l) * 34], [X - ((X - x) / l) * 22, Y - ((Y - y) / l) * 22]], "#fde68a", 2.5, [5, 6]); g.restore(); },
    };
  },
};
