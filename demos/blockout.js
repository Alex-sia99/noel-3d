/** BLOCKOUT — d'abord des volumes gris bien placés, puis chacun devient l'objet fini, à la même place et à la même taille. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 32, pos: [0.35, 2.1, 7.9], vise: [0.12, 1.42, 0], etendue: 4.6 }), G = k.mat("#b9bfbc", { rugosite: 0.9 }), X = [];
    const bloc = (L, fini, d) => { const g = new T.Group(); for (const [geo, x, y, z, rx = 0, ry = 0, rz = 0] of L) { const m = k.maille(geo, G); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); } g.position.copy(fini.position); g.rotation.copy(fini.rotation); p.scene.add(g, fini); X.push([g, fini, d, fini.scale.x]); };
    const ch = k.chalet(1.5); ch.position.set(1.35, 0, -1.0); ch.rotation.y = -0.4; const pr = new T.CylinderGeometry(1.0, 1.0, 2.6, 3); pr.rotateX(Math.PI / 2); pr.rotateZ(Math.PI); pr.scale(1.75, 0.86, 1); bloc([[new T.BoxGeometry(3.0, 1.8, 2.4), 0, 0.9, 0], [pr, 0, 2.23, 0], [new T.BoxGeometry(0.4, 1.0, 0.4), 0.9, 2.95, -0.3]], ch, 0.45);
    const s1 = k.sapin(2.6); s1.position.set(-1.75, 0, -0.8); bloc([[new T.ConeGeometry(0.8, 2.2, 10), 0, 1.4, 0], [new T.CylinderGeometry(0.12, 0.12, 0.4, 8), 0, 0.2, 0]], s1, 0.05); const s2 = k.sapin(2.1, { guirlande: false, etoile: false }); s2.position.set(-3.0, 0, -1.9); bloc([[new T.ConeGeometry(0.66, 1.75, 10), 0, 1.1, 0], [new T.CylinderGeometry(0.1, 0.1, 0.3, 8), 0, 0.15, 0]], s2, 0.2);
    const b = k.bonhomme({ echarpe: k.PAL.or }); b.position.set(-0.55, 0, 0.9); b.rotation.y = 0.25; bloc([[new T.SphereGeometry(0.29, 12, 8), 0, 1.36, 0], [new T.BoxGeometry(0.34, 0.44, 0.26), 0, 0.84, 0], ...[-1, 1].flatMap((q) => [[new T.BoxGeometry(0.13, 0.62, 0.15), q * 0.092, 0.31, 0], [new T.BoxGeometry(0.1, 0.46, 0.1), q * 0.25, 0.83, 0, 0, 0, q * 0.16]])], b, 0.65);
    const c = k.cadeau(0.45); c.position.set(0.45, 0, 1.1); c.rotation.y = 0.4; bloc([[new T.BoxGeometry(0.46, 0.44, 0.46), 0, 0.22, 0]], c, 0.78); const sol = new T.Color("#a9b1ad"), neige = new T.Color(k.AMBIANCES.jour.sol);
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.gris, haut: "#7f8b88", bas: "#a9b1ad" }, "jour", k.doux(0.1, 0.9, a)); p.soleil.intensity = 2.4; p.sol.material.color.copy(sol).lerp(neige, k.doux(0.1, 0.9, a));
        for (const [g, f, d, s] of X) { const u = k.lin(d * 0.9, d * 0.9 + 0.18, a), r = 1 + 0.12 * Math.sin(u * Math.PI); g.visible = u < 0.5; f.visible = u >= 0.5; g.scale.setScalar(r); f.scale.setScalar(s * r); } b.poser(k.poses.repos(t)); b.visage({ sourire: 0.9 }); s1.guirlande(t);
      },
      dessus(g, a) { k.d2.etiquette(g, a < 0.5 ? "maquette" : a > 0.95 ? "fini" : "on habille", 56, 278, { taille: 14 }); },
    };
  },
};
