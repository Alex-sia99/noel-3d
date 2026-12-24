/** PERSPECTIVE ATMOSPHÉRIQUE — cinq rangées de collines de la même couleur ; puis chacune se rapproche de la teinte de l'horizon. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", sol: false, ombres: false, fov: 30, pos: [0, 1.7, 7], vise: [0, 1.4, -4] }), N = 6, al = k.hasard(8);
    const R = Array.from({ length: N }, (_, r) => { const z = -r * 4.2, L = 9 + r * 6.5, f = new T.Shape(), H = (x) => 0.35 + r * 0.82 + (k.bruit(x * (0.42 - r * 0.045) + r * 17, r) - 0.4) * (1.3 + r * 0.75); f.moveTo(-L, -6); const pts = []; for (let i = 0; i <= 160; i++) { const x = -L + (2 * L * i) / 160; f.lineTo(x, H(x)); pts.push([x, H(x)]); } f.lineTo(L, -6); f.closePath(); const G = [{ geo: new T.ShapeGeometry(f), couleur: "#ffffff" }];
      if (r < 5) for (let i = 0; i < 40 - r * 4; i++) { const x = (al() - 0.5) * 2 * L, h = (0.75 + al() * 0.75) * (1 - r * 0.05), t = new T.Shape(), y = H(x) - 0.06; if (r === 0 && Math.abs(x) < 1.0) continue; t.moveTo(x - 0.03 * h, y); t.lineTo(x - 0.03 * h, y + h * 0.12); for (const [w, a, b] of [[0.3, 0.12, 0.42], [0.22, 0.36, 0.7], [0.14, 0.62, 1]]) { t.lineTo(x - w * h, y + a * h); t.lineTo(x - w * h * 0.42, y + b * h * (b === 1 ? 0 : 1) + (b === 1 ? h : 0)); if (b === 1) break; } t.lineTo(x, y + h); t.lineTo(x + 0.14 * h, y + 0.62 * h); t.lineTo(x + 0.22 * h * 0.42, y + 0.7 * h); t.lineTo(x + 0.22 * h, y + 0.36 * h); t.lineTo(x + 0.3 * h * 0.42, y + 0.42 * h); t.lineTo(x + 0.3 * h, y + 0.12 * h); t.lineTo(x + 0.03 * h, y + 0.12 * h); t.lineTo(x + 0.03 * h, y); t.closePath(); G.push({ geo: new T.ShapeGeometry(t), couleur: "#ffffff" }); }
      const m = new T.Mesh(k.fusion(G), new T.MeshBasicMaterial({ color: "#fff", fog: false })); m.position.z = z; p.scene.add(m); return m; });
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, matiere: undefined })); b.scale.setScalar(0.62); b.position.set(0, 0.42, 0.3); const y0 = 0.35 + (k.bruit(0, 0) - 0.4) * 1.3; b.position.y = y0 - 0.02; b.rotation.y = 2.6;
    const pres = new T.Color("#0e4a3a"), loin = new T.Color("#f3c9a4"), c = new T.Color(), soleil = p.ajouter(k.halo(3.2, "#fff0cf", 0.8)); soleil.position.set(2.6, 5.4, -30); soleil.material.fog = false; soleil.renderOrder = -5;
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.dore, haut: "#6fa8cf", bas: "#f6d2ae" }); p.ciel.material.uniforms.bas.value.set("#f6d2ae"); p.soleil.position.set(3, 4, -4); p.soleil.intensity = 2; p.hemi.intensity = 1.3;
        R.forEach((m, r) => m.material.color.copy(c.copy(pres).multiplyScalar(r % 2 ? 1.28 : 1).lerp(loin, a * k.ease.out(r / (N - 1)) * 0.93)));
        const x = Math.sin(t * 0.42) * 1.1; p.camera.placer([x, 1.75, 7], [x * 0.35, 1.42, -4], 31); b.poser(k.poses.repos(t)); soleil.material.opacity = 0.5 + 0.35 * a;
      },
    };
  },
};
