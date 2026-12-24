/** SQUELETTE — une statue qu'on pousse d'un bloc ; puis des os et des articulations à l'intérieur : il marche. */
export default {
  mode: "boucle", duree: 4, pose: 1.62,
  creer(k) {
    const T = k.THREE, mats = [], p = k.plateau({ ambiance: "studio", fov: 30, pos: [0.2, 1.1, 3.9], vise: [0, 0.84, 0], etendue: 3.6 }), b = p.ajouter(k.bonhomme({ pantalon: "#5b8fc4", bottes: "#8a5a3a", matiere: (c) => { const m = k.mat(c, { transparent: true }); mats.push(m); return m; } })); b.rotation.y = 1.15;
    const os = new T.MeshBasicMaterial({ color: "#facc15", transparent: true, depthTest: false }), jo = new T.MeshBasicMaterial({ color: "#fffaf0", transparent: true, depthTest: false }), li = new T.MeshBasicMaterial({ color: "#7a4a00", transparent: true, depthTest: false }), O = [];
    const os1 = (par, d, r = 0.03) => { const l = Math.hypot(...d), G = new T.Group(); for (const [m, e, z] of [[li, 1.42, 20], [os, 1, 21]]) { const g = k.tour([[0.001, 0], [r * e, l * 0.2], [r * 0.5 * e, l * 0.7], [0.001, l]], 10), x = new T.Mesh(g, m); x.renderOrder = z; G.add(x); } G.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...d).normalize()); b.os[par].add(G); O.push(G); }, bille = (par, r = 0.034) => { for (const [m, e, z] of [[li, 1.32, 22], [jo, 1, 23]]) { const x = new T.Mesh(new T.SphereGeometry(r * e, 14, 10), m); x.renderOrder = z; b.os[par].add(x); O.push(x); } };
    os1("bassin", [0.092, 0, 0], 0.022); os1("bassin", [-0.092, 0, 0], 0.022); os1("torse", [0, 0.24, 0], 0.036); { const G0 = O.length; os1("torse", [0, 0.26, 0], 0.034); O[G0].position.y = 0.24; } os1("tete", [0, 0.26, 0], 0.045); for (const c of ["G", "D"]) { const s = c === "G" ? 1 : -1, i = O.length; os1("torse", [s * 0.185, 0.0, 0], 0.024); O[i].position.y = 0.41; os1("bras" + c, [0, -0.21, 0]); os1("avant" + c, [0, -0.2, 0], 0.026); os1("main" + c, [0, -0.08, 0], 0.02); os1("jambe" + c, [0, -0.29, 0], 0.036); os1("tibia" + c, [0, -0.27, 0], 0.032); os1("pied" + c, [0, -0.03, 0.12], 0.024); } for (const n of ["bassin", "torse", "tete", "brasG", "brasD", "avantG", "avantD", "mainG", "mainD", "jambeG", "jambeD", "tibiaG", "tibiaD", "piedG", "piedD"]) bille(n, /bassin|bras|jambe/.test(n) ? 0.036 : 0.029);
    const c = p.ajouter(k.cadeau(0.45, { papier: "#f1ead9", ruban: k.PAL.rouge })); c.position.set(1.12, 0, -1.25); const s = p.ajouter(k.sapin(1.95, { guirlande: false, etoile: false })); s.position.set(-1.45, 0, -1.6); const raide = { ...k.POSE0, brasG: [0, 0, 0.3], brasD: [0, 0, 0.3], coudeG: 0.05, coudeD: 0.05 };
    return {
      plateau: p,
      image(a, t) {
        const d = -1.15 + (t / 4) * 2.3, ry = 1.15; b.position.set(d * Math.sin(ry) + 0.05, 0, d * Math.cos(ry)); b.poser(k.melPose(raide, k.poses.marche((t / 4) * (2.3 / 0.95) + 0.1), a)); b.visage({ sourire: 0.3 + 0.5 * a, ouverts: 1 });
        for (const m of mats) { m.opacity = 1 - 0.52 * a; } os.opacity = jo.opacity = li.opacity = a; O.forEach((x) => (x.visible = a > 0.01)); p.camera.placer([b.position.x * 0.55 + 0.2, 1.1, 4.05], [b.position.x * 0.55, 0.83, 0]);
      },
    };
  },
};
