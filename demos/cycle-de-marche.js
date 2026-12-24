/** CYCLE DE MARCHE — jambes raides en ciseaux, il patine et laisse deux rails ; puis chaque pied se pose, porte, pousse, et laisse une empreinte. */
export default {
  mode: "boucle", duree: 1.9, pose: 0.62, // deux enjambées de 0,95 m à 1 m/s : le sol se raccorde à chaque tour
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 30, pos: [0, 1.0, 4.2], vise: [0, 0.82, 0], etendue: 3.2 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge })); b.rotation.y = Math.PI / 2; const PAS = 0.95, D = p.ajouter(new T.Group());
    for (let i = -2; i <= 2; i++) { const s = k.sapin(2.3, { guirlande: false, etoile: false }); s.position.set(i * 1.9 + 0.4, 0, -2); D.add(s); } for (let i = -2; i <= 4; i++) { const c = k.sucreOrge(0.55); c.position.set(i * 0.95, 0, -0.85); D.add(c); }
    const plat = (l, c, o = 1) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(l[0], l[1], 1); return m; }, rails = [-0.1, 0.1].map((z) => { const m = plat([4, 0.085], "#a9bfdb", 0); m.position.set(-2, 0.004, z); p.scene.add(m); return m; });
    const NE = 14, emp = new T.InstancedMesh(new T.CircleGeometry(1, 20), new T.MeshBasicMaterial({ color: "#9db6d6", transparent: true, opacity: 0.95, depthWrite: false }), NE), o = new T.Object3D(); emp.frustumCulled = false; p.scene.add(emp);
    const E = 0.2375, pied = (f) => { f = ((f % 1) + 1) % 1; if (f < 0.5) { const i = f < 0.06 ? k.mix(-0.32, 0, f / 0.06) : k.doux(0.33, 0.5, f) * 0.62; return { x: E - f * PAS + (i > 0 ? 0.13 * (1 - Math.cos(i)) : 0), y: i > 0 ? 0.13 * Math.sin(i) : 0.04 * Math.sin(-i), i }; } const u = (f - 0.5) * 2, e = k.ease.inOut(u); return { x: k.mix(-E + 0.024, E, k.mix(u, e, 0.7)), y: 0.075 * (1 - k.doux(0, 0.5, u)) + 0.1 * Math.sin(Math.PI * u) + 0.012 * u, i: k.mix(0.62, -0.32, k.doux(0.1, 0.85, u)) }; };
    return {
      plateau: p,
      image(a, t) {
        const d = t * 1; D.position.x = -(d % 1.9); const f = d / PAS, w = f * Math.PI * 2, r = 0.42 * Math.cos(w), sc = { ...k.POSE0, jambeG: [-r, 0, 0.02], jambeD: [r, 0, 0.02], brasG: [r * 0.7, 0, 0.12], brasD: [-r * 0.7, 0, 0.12], coudeG: 0.05, coudeD: 0.05 }; // ciseaux : ni genou, ni cheville, ni poids
        const m = { ...k.POSE0, y: -0.055 + 0.034 * Math.sin(w) ** 2, bassin: [0.03, 0.12 * Math.cos(w), 0.03 * Math.sin(w)], torse: [0.05, -0.24 * Math.cos(w), -0.035 * Math.sin(w)], tete: [-0.05, 0.12 * Math.cos(w), 0], jambeG: [0, 0, 0.02], jambeD: [0, 0, 0.02], genouG: 0.2, genouD: 0.2, brasG: [0.62 * Math.cos(w), 0, 0.12], brasD: [-0.62 * Math.cos(w), 0, 0.12], coudeG: 0.45 - 0.22 * Math.cos(w), coudeD: 0.45 + 0.22 * Math.cos(w) }; b.poser(k.melPose(sc, m, a)); b.updateWorldMatrix(true, true);
        for (const [c, q, z] of [["G", f, -0.1], ["D", f + 0.5, 0.1]]) { const v = pied(q); b.piedVers(c, [v.x + 0.02, v.y, z], a); b.os["pied" + c].rotateX(v.i * a); } b.visage({ sourire: 0.75 }); rails.forEach((x) => (x.material.opacity = 0.9 * (1 - a)));
        const n0 = Math.floor(d / (PAS / 2)); for (let i = 0; i < NE; i++) { const n = n0 - i, x = E - (d - (n * PAS) / 2), g = ((n % 2) + 2) % 2 === 0; o.position.set(x + 0.055, 0.005, g ? -0.1 : 0.1); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(a > 0.02 ? 0.125 * a : 0.0001, a > 0.02 ? 0.066 * a : 0.0001, 1); o.updateMatrix(); emp.setMatrixAt(i, o.matrix); } emp.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
