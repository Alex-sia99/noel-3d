/** EXTRUSION — des dessins plats ; on tire dans une direction et ils prennent de l'épaisseur. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 30, pos: [2.5, 1.9, 4.7], vise: [0.05, 0.86, 0.1], etendue: 3 });
    const S = new T.Shape(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + Math.PI + (i / 10) * Math.PI * 2, r = i % 2 ? 0.3 : 0.64; S[i ? "lineTo" : "moveTo"](Math.cos(an) * r, Math.sin(an) * r); } S.closePath();
    const A = new T.Shape(); [[-0.09, 0], [-0.09, 0.2], [-0.58, 0.2], [-0.27, 0.62], [-0.45, 0.62], [-0.18, 1.02], [-0.3, 1.02], [0, 1.5], [0.3, 1.02], [0.18, 1.02], [0.45, 0.62], [0.27, 0.62], [0.58, 0.2], [0.09, 0.2], [0.09, 0]].forEach(([x, y], i) => A[i ? "lineTo" : "moveTo"](x, y)); A.closePath();
    const fait = (sh, c, x, y) => { const g = new T.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }), m = p.ajouter(k.maille(g, [k.mat(c, { rugosite: 0.5 }), k.mat(new T.Color(c).multiplyScalar(0.72).getStyle(), { rugosite: 0.6 })])); m.position.set(x, y, -0.35); const l = p.ajouter(new T.LineLoop(new T.BufferGeometry().setFromPoints(sh.getPoints()), new T.LineBasicMaterial({ color: "#fff6dc" }))); l.position.set(x, y, 0); return [m, l]; }, O = [fait(S, "#f2c14e", 0.85, 0.72), fait(A, "#1f9a63", -0.8, 0.02)], v = new T.Vector3();
    return {
      plateau: p,
      image(a, t) { p.ambiance("studio"); p.soleil.position.set(-2.4, 4.6, 4); const z = 0.62 * k.ease.inOut(a), w = Math.sin(t * 0.5) * 0.12; for (const [m, l] of O) { m.scale.z = Math.max(0.004, z); l.position.z = -0.35 + Math.max(0.004, z) + 0.004; } p.camera.placer([2.6 + w * 2, 1.9, 4.6 - w], [0.05, 0.86, 0.1], 30); this.z = z; },
      dessus(g, a) { p.camera.updateMatrixWorld(); const P = (x, y, z) => { v.set(x, y, z).project(p.camera); return [200 + v.x * 200, 150 - v.y * 150]; }; for (const [x, y] of [[0.85, 0.72], [-0.8, 0.6]]) { const A0 = P(x, y, -0.35 + this.z + 0.03), B0 = P(x, y, -0.35 + this.z + 0.42); k.d2.fleche(g, ...A0, ...B0, "#ffffff", 4.5); } k.d2.etiquette(g, a < 0.06 ? "dessin plat" : "on tire", 60, 276, { taille: 14 }); },
    };
  },
};
