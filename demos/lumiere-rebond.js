/** LUMIÈRE QUI REBONDIT — une boîte aux murs rouge et vert : les ombres sont grises, puis la couleur des murs teinte la boule, le cadeau et le sol. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 30, pos: [0, 1.05, 5.1], vise: [0, 0.95, 0], sol: false, etendue: 2.4 });
    const mur = (c, w, h, pos, rot) => { const m = p.ajouter(k.maille(new T.PlaneGeometry(w, h), k.mat(c, { rugosite: 1 }))); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = false; return m; };
    mur("#e6e1d6", 2.5, 2.1, [0, 1.05, -1.1], [0, 0, 0]); mur("#e6e1d6", 2.5, 2.4, [0, 0, 0.1], [-Math.PI / 2, 0, 0]); mur("#e6e1d6", 2.5, 2.4, [0, 2.1, 0.1], [Math.PI / 2, 0, 0]);
    mur("#d0201c", 2.4, 2.1, [-1.25, 1.05, 0.1], [0, Math.PI / 2, 0]); mur("#12964a", 2.4, 2.1, [1.25, 1.05, 0.1], [0, -Math.PI / 2, 0]);
    const cadre = k.mat("#caa24a", { rugosite: 0.45, metal: 0.3 }); for (const [w, h, x, y] of [[2.72, 0.1, 0, 2.14], [2.72, 0.1, 0, -0.04], [0.1, 2.2, -1.31, 1.05], [0.1, 2.2, 1.31, 1.05]]) { const m = p.ajouter(k.maille(k.boite(w, h, 0.12, 0.02), cadre)); m.position.set(x, y, 1.32); m.castShadow = false; }
    const boule = p.ajouter(k.maille(new T.SphereGeometry(0.42, 64, 40), k.mat("#f2eee4", { rugosite: 0.8 }))); boule.position.set(-0.45, 0.42, 0.1);
    const c = p.ajouter(k.cadeau(0.62, { papier: "#f2eee4", ruban: k.PAL.or })); c.position.set(0.55, 0, -0.25);
    // teinte déposée au sol et au fond par les deux murs
    const nappe = (coul, dx) => k.texture(128, 64, (g, l, h) => { const d = g.createLinearGradient(dx < 0 ? 0 : l, 0, dx < 0 ? l : 0, 0); d.addColorStop(0, coul + "ff"); d.addColorStop(0.5, coul + "44"); d.addColorStop(1, coul + "00"); g.fillStyle = d; g.fillRect(0, 0, l, h); });
    const N = []; for (const [coul, s] of [["#ff2a22", -1], ["#12c25a", 1]]) for (const [pos, rot, w, h] of [[[s * 0.62, 0.006, 0.1], [-Math.PI / 2, 0, 0], 1.25, 2.4], [[s * 0.62, 1.05, -1.092], [0, 0, 0], 1.25, 2.1], [[s * 0.62, 2.094, 0.1], [Math.PI / 2, 0, 0], 1.25, 2.4]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: nappe(coul, s), transparent: true, opacity: 0, depthWrite: false, blending: T.MultiplyBlending, premultipliedAlpha: true })); m.material.blending = T.NormalBlending; m.material.premultipliedAlpha = false; m.position.set(...pos); m.rotation.set(...rot); p.scene.add(m); N.push(m); }
    const R = [["#ff2a1a", -2.1], ["#12d05a", 2.1]].map(([coul, x]) => { const l = new T.PointLight(coul, 0, 4.2, 1.1); l.position.set(x, 0.6, 0.35); p.scene.add(l); return l; });
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("studio"); p.scene.environmentIntensity = 0.02; const s = Math.sin(t * 0.7) * 0.55;
        p.soleil.position.set(s, 5.2, 4.6); p.soleil.target.position.set(0, 0.6, -0.2); p.soleil.intensity = 2.5; p.soleil.color.set("#fff6e6"); p.hemi.color.set("#ffffff"); p.hemi.groundColor.set("#c9c9c9"); p.hemi.intensity = 0.55;
        R.forEach((l) => (l.intensity = 7 * a)); N.forEach((m) => (m.material.opacity = 0.42 * a)); boule.rotation.y = t; this.t = t; this.fx.vignette = 0.2;
      },
      dessus(g, a, t) { if (a < 0.03) return; g.save(); g.globalAlpha = a; const u = (t * 0.7) % 1; for (const [x0, y0, x1, y1, x2, y2, c] of [[196, 26, 88, 150, 142, 196, "#ff6a5c"], [204, 26, 314, 140, 262, 196, "#5ee08d"]]) { k.d2.ligne(g, [[x0, y0], [x1, y1]], "rgba(255,246,214,.9)", 2.5, [7, 5]); k.d2.fleche(g, x1, y1, x2, y2, c, 3.2); const q = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45, A = u < 0.55 ? [x0, y0, x1, y1] : [x1, y1, x2, y2]; k.d2.rond(g, k.mix(A[0], A[2], q), k.mix(A[1], A[3], q), 4.5, u < 0.55 ? "#fff6d6" : c, "#fff", 1.5); } g.restore(); },
    };
  },
};
