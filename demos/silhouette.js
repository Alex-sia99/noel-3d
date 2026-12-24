/** SILHOUETTE — la même pose, en couleur et toute noire : bras collés, on ne lit rien ; puis de trois quarts, bras écartés, on comprend même en noir. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 30, pos: [0, 1.15, 5.4], vise: [0, 0.98, 0] }), noir = new T.MeshBasicMaterial({ color: "#10201b", fog: false });
    const fond = p.ajouter(k.maille(k.boite(2.0, 2.35, 0.05, 0.08), new T.MeshBasicMaterial({ color: "#f6ecd6", fog: false }))); fond.position.set(1.08, 1.05, -0.85); fond.castShadow = false;
    const A = [k.bonhomme({ echarpe: k.PAL.or }), k.bonhomme({ echarpe: k.PAL.or, matiere: () => noir })], C = [k.cadeau(0.34), k.cadeau(0.34)]; A[1].traverse((o) => { if (o.isMesh) { o.material = noir; o.castShadow = false; } }); C[1].traverse((o) => { if (o.isMesh) { o.material = noir; o.castShadow = false; } });
    A.forEach((b, i) => { b.position.set(i ? 0.86 : -0.86, 0, 0); p.scene.add(b); b.add(C[i]); }); const M = new T.Vector3();
    return {
      plateau: p,
      image(a, t) {
        const e = k.ease.inOut(a); A.forEach((b, i) => {
          b.rotation.y = k.mix(0, 0.95, e); b.scale.setScalar(0.98); const plat = { ...k.poses.repos(t), brasG: [-0.5, 0, 0.02], brasD: [-0.5, 0, 0.02], coudeG: 1.2, coudeD: 1.2 }, vif = { y: -0.02 + 0.012 * Math.sin(t * 3), torse: [-0.16, 0, 0], tete: [-0.08, 0, 0], brasG: [-1.25, 0, 0.25], brasD: [-1.25, 0, 0.25], coudeG: 0.25, coudeD: 0.25, jambeG: [-0.95, 0, 0.05], genouG: 1.15, piedG: 0.15, jambeD: [0.18, 0, 0.05], genouD: 0.08, piedD: -0.1 };
          b.poser(k.melPose(plat, vif, e)); const z = k.mix(0.3, 0.56, e), y = k.mix(0.78, 1.0, e) + 0.01 * Math.sin(t * 3); C[i].position.set(0, y - 0.14, z); b.updateWorldMatrix(true, true); for (const [s, q] of [["G", 1], ["D", -1]]) { M.set(q * 0.2, y, z); b.localToWorld(M); b.mainVers(s, M.clone(), 1); } if (!i) b.visage({ sourire: k.mix(0.2, 1, e), regard: [0, -0.1] });
        });
      },
      dessus(g, a) { const f = a > 0.5; k.d2.etiquette(g, f ? "il porte un cadeau" : "que fait-il ?", 297, 272, { taille: 13, couleur: f ? "#a7f3c4" : "#ffb4a8" }); },
    };
  },
};
