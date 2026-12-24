/** EXPRESSION — le cadeau s'ouvre sous son nez, il reste de marbre ; puis la curiosité, la surprise et la joie se lisent sur son visage. */
export default {
  mode: "boucle", duree: 4.6, pose: 2.15,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "interieur", fov: 31, pos: [0.3, 1.36, 2.7], vise: [0.02, 1.14, 0] }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: "#2f7d9a" }));
    const s = p.ajouter(k.sapin(2.05, { etoile: false })); s.position.set(-1.25, 0, -1.5); const s2 = p.ajouter(k.sapin(1.9, { etoile: false })); s2.position.set(1.5, 0, -1.9);
    const ta = p.ajouter(k.caisse(0.56)); ta.position.set(0.04, 0, 0.62); const c = p.ajouter(k.cadeau(0.34)); c.position.set(0.04, 0.565, 0.62); c.rotation.y = 0.35;
    const lu = new T.PointLight("#ffd27a", 0, 3.5, 1.3); lu.position.set(0.04, 0.95, 0.62); p.scene.add(lu); const h = p.ajouter(k.halo(0.2, "#ffd98a", 0)); h.position.set(0.04, 0.83, 0.6);
    const n = 26, al = k.hasard(5), I = new T.InstancedMesh(k.etoileGeo(1, 0.3), k.mat(k.PAL.or, { lueur: k.PAL.or, force: 0.9 }), n), o = new T.Object3D(), E = Array.from({ length: n }, () => ({ a: al() * 6.283, v: 0.2 + al() * 0.55, y: 1.5 + al() * 1.5, r: 0.012 + al() * 0.016, w: (al() - 0.5) * 14 })); I.frustumCulled = false; p.scene.add(I); const TO = 1.75;
    return {
      plateau: p,
      image(a, t) {
        s.guirlande(t); s2.guirlande(t + 1); const x = Math.max(0, t - TO), w = Math.sin(t * 42) * k.doux(0.7, 0.9, t) * (1 - k.doux(1.6, 1.7, t)); c.rotation.set(0, 0.35 + w * 0.05, w * 0.035); c.couvercle.position.set(0.9 * x, c.h + 4.2 * x - 2.2 * x * x, -0.3 * x); c.couvercle.rotation.set(-x * 3, 0, -x * 4); c.couvercle.visible = x < 0.9;
        const f = x > 0 ? 0.45 + 0.55 * Math.exp(-3 * x) : 0; lu.intensity = 0.55 * f; h.material.opacity = 0.5 * f; E.forEach((e, i) => { o.position.set(0.04 + Math.cos(e.a) * e.v * x, 0.75 + e.y * x - 1.9 * x * x, 0.62 + Math.sin(e.a) * e.v * x * 0.6); o.rotation.set(e.w * x, e.w * x * 0.6, 0); o.scale.setScalar(x > 0 && x < 1.9 ? e.r : 0.0001); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true;
        const fin = 1 - k.doux(4.1, 4.5, t), cu = k.doux(0.65, 1.05, t) * (1 - k.doux(TO, TO + 0.12, t)), su = k.doux(TO, TO + 0.14, t) * (1 - k.doux(2.55, 2.9, t)), jo = k.doux(2.55, 2.95, t) * fin, sa = Math.sin(t * 9) * jo; this.v = [cu, su, jo]; // curieux, surpris, joyeux
        b.poser({ ...k.poses.repos(0), y: Math.abs(sa) * 0.02 * a, torse: [(0.2 * cu - 0.1 * su - 0.03 * jo) * a, 0, 0.03 * sa * a], tete: [(0.12 * cu - 0.1 * su - 0.06 * jo) * a, 0.05 * cu * a, (0.2 * cu + 0.06 * sa) * a], brasG: [k.mix(0.04, -0.7, su * a), 0, k.mix(0.18, 0.5, su * a)], brasD: [k.mix(0.04, -0.7, su * a), 0, k.mix(0.18, 0.5, su * a)], coudeG: k.mix(0.3, 1.9, su * a), coudeD: k.mix(0.3, 1.9, su * a) });
        const cl = t % 2.3 < 0.1 ? 0.1 : 1; b.visage({ ouverts: k.mix(1, 1 + 0.12 * cu + 0.42 * su - 0.25 * jo, a) * cl, regard: [0.05 * a, -0.75 * a * (cu + su + 0.45 * jo)], sourire: k.mix(0.12, 0.12 + 0.3 * cu - 0.5 * su + 0.95 * jo, a), bouche: a * (0.62 * su + 0.6 * jo), large: k.mix(0.4, 0.4 - 0.15 * cu - 0.25 * su + 0.5 * jo, a), sourcils: a * (0.35 * cu + 1 * su + 0.45 * jo) }); this.fx.bloom = 0.12; this.H = b.crane.localToWorld(new T.Vector3(0.3, 0.16, 0)).toArray();
      },
      dessus(g, a) { const [x, y] = k.versEcran(p.camera, this.H); ["curieux", "surpris", "joyeux !"].forEach((m, i) => k.d2.etiquette(g, m, x + 46, y - 6, { taille: 17, alpha: a * k.doux(0.5, 0.9, this.v[i]) })); },
    };
  },
};
