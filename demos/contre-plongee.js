/** CONTRE-PLONGÉE — filmé à hauteur d'yeux, il est banal ; la caméra descend au sol et regarde vers le haut : il domine. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "dore", etendue: 5, brume: 1.3, fov: 34 }), b = p.ajouter(k.bonhomme({ pull: k.PAL.rouge, echarpe: null }));
    [[-1.9, -2.6, 3.6], [2.0, -2.9, 4], [-3.6, -4, 4.4], [3.8, -4.4, 4.4], [0.4, -6, 4.2]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i * 1.7; });
    // cape accrochée aux épaules, qui bat au vent
    const nx = 10, ny = 12, cg = new T.PlaneGeometry(1, 1, nx, ny), cape = p.ajouter(k.maille(cg, k.mat(k.PAL.or, { rugosite: 0.85 }))); cape.material.side = T.DoubleSide; cape.frustumCulled = false; const Q = cg.attributes.position;
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.dore, haut: "#4a5fae" }); const e = k.ease.inOut(a); p.camera.placer([k.mix(0.2, 0.55, e), k.mix(1.32, 0.16, e), k.mix(4.7, 2.75, e)], [0, k.mix(0.86, 0.98, e), 0], k.mix(34, 48, e)); this.e = e;
        const r = k.poses.repos(t); b.poser({ ...r, y: -0.012, torse: [-0.07, 0, 0], tete: [0.02 - 0.05 * a, 0.16, 0], jambeG: [0, 0, 0.17], jambeD: [0, 0, 0.17], piedG: 0, piedD: 0 }); b.updateWorldMatrix(true, true); b.mainVers("G", [0.235, 0.7, 0.06], 1); b.mainVers("D", [-0.235, 0.7, 0.06], 1); b.visage({ sourire: 0.75, sourcils: 0.3, regard: [0.2, 0.1] });
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, v = j / ny, w = k.mix(0.3, 0.92, v); Q.setXYZ(j * (nx + 1) + i, u * w + 0.12 * v * v * Math.sin(t * 1.6), 1.04 - v * 0.86 + 0.06 * v * Math.sin(t * 3 + u * 3), -0.17 - 0.38 * v * v - 0.055 * v * Math.sin(u * 9 + t * 4.4 - v * 4)); } Q.needsUpdate = true; cg.computeVertexNormals();
      },
      dessus(g) { const e = this.e; k.d2.rect(g, 12, 204, 104, 84, 10, "rgba(8,30,22,.8)"); k.d2.ligne(g, [[20, 278], [108, 278]], "rgba(255,255,255,.5)", 2); k.d2.bonhomme(g, 92, 278, 56, { bras: [0.7, 0.7] }); const x = k.mix(34, 46, e), y = k.mix(228, 270, e), an = Math.atan2(k.mix(248, 238, e) - y, 92 - x); g.save(); g.translate(x, y); g.rotate(an); g.globalAlpha = 0.4; g.fillStyle = "#ffe39a"; g.beginPath(); g.moveTo(8, 0); g.lineTo(44, -17); g.lineTo(44, 17); g.fill(); g.globalAlpha = 1; k.d2.rect(g, -10, -6, 17, 12, 2.5, "#f4f8f6"); k.d2.rect(g, 6, -4, 5, 8, 1, k.PAL.or); g.restore(); },
    };
  },
};
