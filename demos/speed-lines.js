/** SPEED LINES — la même course : sans, puis avec des traits qui filent depuis les bords. */
export default {
  mode: "fondu", pose: 0.5,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", fov: 30, pos: [2.5, 0.95, 4.0], vise: [0, 0.82, 0], etendue: 5 }), b = p.ajouter(k.bonhomme({ echarpe: "#f0b429" })); b.rotation.y = Math.PI / 2; const S = [[-2.2, 1.8], [-0.6, 1.4], [0.9, 2.0], [2.4, 1.5], [3.9, 1.9], [-3.8, 1.6]].map(([x, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.z = -1.7 - (i % 2) * 0.9; s.x0 = x; return s; });
    const pou = Array.from({ length: 7 }, () => p.ajouter(k.maille(new k.THREE.IcosahedronGeometry(0.09, 1), k.mat("#ffffff"))));
    return {
      plateau: p,
      image(a, t) {
        b.poser(k.poses.course(t * 2.1)); b.visage({ sourcils: -0.5, sourire: 0.6, regard: [0.3, 0] }); S.forEach((s) => { s.position.x = ((s.x0 - t * 3.0 + 60) % 9) - 4.8; }); pou.forEach((q, i) => { const u = (t * 2.1 + i / 7) % 1; q.position.set(-0.25 - u * 1.5, 0.05 + u * 0.3, (i % 2 ? 0.12 : -0.12) * (1 + u)); q.scale.setScalar(Math.max(0.001, Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.12)) * 0.8)); });
        p.camera.placer([2.5 - a * 0.5, 0.95 - a * 0.1, 4.0 - a * 0.5], [a * 0.1, 0.82, 0]); this.fx.flouZoom = a * 0.05;
      },
      dessus(g, a, t) { if (a < 0.02) return; const im = Math.floor(t * 14), r = k.hasard(im * 13 + 5), cx = 214, cy = 142; g.save(); g.translate(cx, cy); for (let i = 0; i < 84; i++) { const A = r() * 6.283, l = (104 + r() * 96) + (1 - a) * 240, w = 0.005 + r() * 0.02, ex = 1 + 0.32 * Math.abs(Math.cos(A)); g.beginPath(); g.moveTo(Math.cos(A) * l * ex, Math.sin(A) * l); g.lineTo(Math.cos(A - w) * 430, Math.sin(A - w) * 430); g.lineTo(Math.cos(A + w) * 430, Math.sin(A + w) * 430); g.closePath(); g.fillStyle = i % 6 ? "rgba(255,255,255,.94)" : "rgba(253,230,138,.95)"; g.fill(); } g.restore(); },
    };
  },
};
