/** REPOS ANIMÉ — la neige tombe mais lui est figé comme un mannequin ; puis il respire, passe d'un pied sur l'autre, cligne et souffle de la buée. */
export default {
  mode: "fondu", pose: 2.2,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 30, pos: [0.25, 1.15, 4.4], vise: [0.22, 0.94, 0] }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.rotation.y = 0.18;
    const l = p.ajouter(k.lampadaire(1.98)); l.position.set(1.0, 0, -0.45); l.allumer(1); [[-1.5, -1.9, 2.3], [2.2, -2.6, 2.5], [0.3, -3.6, 2.8]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i * 2; }); const n = p.ajouter(k.neige({ n: 260 }));
    const B = Array.from({ length: 5 }, () => { const h = p.ajouter(k.halo(0.1, "#dfeaff", 0)); h.material.blending = T.NormalBlending; return h; }), PG = b.localToWorld(new T.Vector3(0.115, 0, 0.02)).clone(), PD = b.localToWorld(new T.Vector3(-0.115, 0, 0.02)).clone(), R = 3.3, dedans = new T.Vector3(), W0 = k.poses.repos(0);
    return {
      plateau: p,
      image(a, t) {
        n.image(t, 0.15); const s = Math.sin((t * 2 * Math.PI) / R), s2 = Math.sin((t * 2 * Math.PI) / R - 0.7), q = Math.sin(t * 0.85), w = 1.25 * a * Math.sign(q) * Math.pow(Math.abs(q), 0.6), tt = Math.sin(t * 0.43 + 1) * a; // souffle, puis poids d'une jambe à l'autre
        b.poser({ ...W0, y: -0.024 + 0.008 * s * a, bassin: [0, 0.05 * tt, -0.07 * w], torse: [0.035 * s * a, 0.1 * tt, 0.105 * w], tete: [-0.04 * s2 * a + 0.02 * a, 0.3 * tt, -0.05 * w], brasG: [0.04 + 0.06 * s2 * a, 0, 0.19 + 0.05 * s * a], brasD: [0.04 + 0.05 * s2 * a, 0, 0.19 + 0.05 * s * a], coudeG: 0.32 + 0.05 * s2 * a, coudeD: 0.32 + 0.07 * s * a }); b.os.bassin.position.x = 0.062 * w; b.updateWorldMatrix(true, true); b.piedVers("G", PG, 1); b.piedVers("D", PD, 1); const g = 1 + 0.028 * s * a; b.os.torse.children[0].scale.set(g, 1, g); b.os.torse.children[1].scale.set(g, 1, g);
        b.visage({ sourire: 0.45, regard: [0.55 * tt, 0], ouverts: a > 0.3 && (t % 2.7 < 0.11 || (t % 5.4 > 0.24 && t % 5.4 < 0.34)) ? 0.1 : 1, bouche: 0.12 * a * k.doux(0.3, 1, -s) });
        b.crane.updateWorldMatrix(true, false); B.forEach((h, i) => { const u = (((t - i * 0.12) / R + 0.3) % 1 + 1) % 1, v = k.borne(u / 0.62); b.crane.localToWorld(dedans.set(0.02 * i, -0.09, 0.3 + 0.36 * k.ease.out(v))); h.position.copy(dedans); h.position.y += 0.1 * v; h.scale.setScalar(0.12 + 0.34 * v + 0.03 * i); h.material.opacity = 0.2 * a * Math.sin(Math.PI * v) * (u < 0.62 ? 1 : 0); }); this.fx.bloom = 0.3; this.fx.vignette = 0.2;
      },
    };
  },
};
