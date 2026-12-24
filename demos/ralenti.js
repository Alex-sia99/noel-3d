/** RALENTI — la boule de neige éclate trop vite pour l'œil ; puis le temps s'étire juste à l'impact et repart. */
export default {
  mode: "boucle", duree: 4, pose: 2,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 28, pos: [0.25, 1.4, 4.0], vise: [0.1, 1.15, 0], etendue: 4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge })); b.position.set(-0.25, 0, 0); b.rotation.y = 0.35;
    [[-2.2, -2.6, 2.8], [1.9, -3, 3], [0.2, -4.4, 3]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; }); const boule = p.ajouter(k.balle(0.13, "#fbfdff", { rugosite: 1 }));
    const n = 130, al = k.hasard(3), I = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), k.mat("#ffffff", { rugosite: 1 }), n), o = new T.Object3D(), E = Array.from({ length: n }, () => { const v = new T.Vector3(al() * 1.5 - 0.35, (al() - 0.35) * 1.5, (al() - 0.35) * 1.6).normalize().multiplyScalar(0.7 + al() * 2.6); return { v, r: 0.012 + al() ** 2 * 0.045, w: (al() - 0.5) * 20 }; }); I.frustumCulled = false; I.castShadow = true; p.scene.add(I);
    const T0 = 0.62, C = new T.Vector3(0.02, 1.42, 0.22), pf = p.ajouter(k.halo(0.6, "#ffffff", 0)); pf.material.blending = T.NormalBlending; pf.position.copy(C);
    // temps du film → temps de l'action : ×1, puis ×0,15 autour de l'impact, puis ×1
    const S = 0.2, lent = (t) => { const d = [[0.52, 1], [2.75, 0.13], [4, 1]]; let s = 0, x = 0; for (const [f, v] of d) { const e = Math.min(t, f) - x; if (e <= 0) break; s += e * v; x = f; } return s; }, vit = (t) => (t > 0.52 && t < 2.75 ? 0.13 : 1);
    return {
      plateau: p,
      image(a, t) {
        const s = a > 0.5 ? lent(t) : t; this.v = a > 0.5 ? vit(t) : 1; const d = s - T0, u = k.borne(s / T0); boule.visible = d < 0; boule.position.set(k.mix(2.9, C.x + 0.1, u), 1.15 + 1.1 * u * (1 - u) + 0.27 * u, k.mix(1.7, C.z + 0.08, u)); boule.rotation.set(s * 9, s * 7, 0);
        E.forEach((e, i) => { const x = Math.max(0, d), f = (1 - Math.exp(-2.6 * x)) / 2.6; let y = C.y + e.v.y * f - 4.4 * x * x; const sol = y < e.r; y = Math.max(e.r * 0.5, y); o.position.set(C.x + e.v.x * f, y, C.z + e.v.z * f); o.rotation.set(sol ? 0 : e.w * x, e.w * x * 0.7, 0); o.scale.setScalar(d < 0 ? 0.0001 : e.r); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true;
        const c = d < 0 ? 0 : Math.exp(-5.5 * d) * Math.min(1, d / 0.03), sec = d < 0 ? 0 : Math.sin(d * 14) * Math.exp(-3.4 * d); pf.material.opacity = 0.75 * (d < 0 ? 0 : Math.exp(-7 * d)); pf.scale.setScalar(0.5 + Math.max(0, d) * 2.4);
        b.poser({ ...k.poses.repos(s), torse: [-0.12 * c, -0.25 * c, 0.1 * c], tete: [-0.22 * c - 0.1 * sec, -0.45 * c, 0.3 * c + 0.12 * sec], brasG: [-0.5 * c, 0, 0.3 + 0.7 * c], brasD: [-0.5 * c, 0, 0.3 + 0.7 * c] }); b.visage({ sourire: d < 0 ? 0.6 : k.mix(-0.3, 0.7, k.doux(0.5, 1.2, d)), ouverts: d > 0 && d < 0.45 ? 0.08 : 1, bouche: d > 0 ? 0.6 * (1 - k.doux(0.4, 0.9, d)) : 0 });
      },
      dessus(g) { const v = this.v < 1; k.d2.etiquette(g, v ? "vitesse × 0,15" : "vitesse × 1", 78, 276, { taille: 14, couleur: v ? "#9fe0ff" : "#fde68a" }); },
    };
  },
};
