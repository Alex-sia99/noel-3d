/** DIRECTION ARTISTIQUE — quatre objets, quatre styles qui se battent, puis un seul style pour tout le monde. */
export default {
  mode: "fondu", glisse: 2.2, pose: 1,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "studio", fov: 31, pos: [0, 1.75, 6.4], vise: [0, 0.82, 0], etendue: 4 });
    const place = (o, x, z, ry = 0) => { const g = p.ajouter(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = ry; g.add(o); return o; };
    // chacun existe en deux exemplaires : [style au hasard, style commun]
    const sA = k.sapin(2.1, { guirlande: false, neige: false }), fil = new THREE.MeshBasicMaterial({ color: "#3dffe0", wireframe: true }); sA.traverse((x) => { if (x.isMesh) { x.material = fil; x.castShadow = false; } });
    const cA = k.cadeau(0.62, { papier: "#ff2fd0", ruban: "#c6ff00" }); cA.papier.roughness = cA.ruban.roughness = 0.05; cA.papier.metalness = 0.4; cA.papier.emissive.set("#ff2fd0"); cA.papier.emissiveIntensity = 0.35;
    const hA = k.chalet(0.95, { fenetres: 0 }), gris = k.mat("#8d9290", { flatShading: true, rugosite: 1 }); hA.traverse((x) => { if (x.isMesh) x.material = gris; });
    const bA = k.bonhomme({ matiere: (c, n) => k.toon({ pull: "#1d6bff", pantalon: "#ff8a00", peau: "#ffe04a", bonnet: "#7a1fff", moufles: "#ffffff", bande: "#ffffff", bottes: "#111111" }[n] ?? c, 2) }); k.contour(bA, 0.018, "#000000");
    const sB = k.sapin(2.1), cB = k.cadeau(0.62), hB = k.chalet(0.95), bB = k.bonhomme({ echarpe: "#f0b429" });
    const P = [[sA, sB, -1.6, -0.35, 0], [hA, hB, 1.32, -1.25, -0.4], [bA, bB, -0.3, 0.55, 0.25], [cA, cB, 0.75, 0.75, 0.5]]; P.forEach(([x, y, a, b, c]) => { place(x, a, b, c); place(y, a, b, c); });
    return {
      plateau: p,
      image(a, t) {
        P.forEach(([x, y], i) => { const m = k.lin(0.12 + i * 0.2, 0.3 + i * 0.2, a), e = 1 - Math.sin(Math.PI * m) * 0.16; x.visible = m < 0.5; y.visible = !x.visible; x.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e)).multiplyScalar(i === 0 ? 1.05 : i === 1 ? 0.95 : 1); y.scale.copy(x.scale); });
        for (const b of [bA, bB]) { b.poser(k.poses.salut(t)); b.visage({ sourire: 0.8 }); } sB.guirlande(t); p.camera.placer([Math.sin(t * 0.4) * 0.5, 1.75, 6.4], [0, 0.82, 0]);
      },
    };
  },
};
