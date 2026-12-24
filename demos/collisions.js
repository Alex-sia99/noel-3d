/** COLLISIONS — ses mains et la balle traversent la caisse comme un fantôme ; puis tout s'arrête sur la surface, et la balle rebondit. */
export default {
  mode: "boucle", duree: 3.6, pose: 1.25,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 31, pos: [-0.35, 1.3, 4.5], vise: [-0.05, 0.92, 0], etendue: 3.4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: "#2f7d9a" })), Cx = 0.52, C = 0.9, F = Cx - C / 2, ca = p.ajouter(k.caisse(C)); b.rotation.y = Math.PI / 2; ca.position.set(Cx, 0, 0);
    const s = p.ajouter(k.sapin(2.0)); s.position.set(-1.7, 0, -1.8); const r = 0.15, ba = p.ajouter(k.balle(r, k.PAL.or, { rugosite: 0.4 })), om = p.ajouter(k.ombreContact(0.2, 0)); om.position.set(Cx, C + 0.012, 0.12);
    const rouge = () => { const m = new T.Mesh(new T.SphereGeometry(1, 22, 16), new T.MeshBasicMaterial({ color: "#ff3b46", transparent: true, opacity: 0, depthTest: false })); m.renderOrder = 30; p.scene.add(m); return m; }, Z = [rouge(), rouge(), rouge()], anneau = p.ajouter(new T.Mesh(new T.RingGeometry(0.82, 1, 40), new T.MeshBasicMaterial({ color: "#fff3c4", transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }))); anneau.rotation.x = -Math.PI / 2; anneau.position.set(Cx, C + 0.02, 0.12);
    const T0 = 0.35, h0 = 1.95, g = 9.8, sol = C + r, tb = Math.sqrt((2 * (h0 - sol)) / g), e = 0.62, haut = (x) => { if (x < 0) return h0; if (x < tb) return h0 - (g * x * x) / 2; x -= tb; let v = g * tb * e; for (let i = 0; i < 7; i++) { const d = (2 * v) / g; if (x < d) return sol + v * x - (g * x * x) / 2; x -= d; v *= e; } return sol; };
    return {
      plateau: p,
      image(a, t) {
        s.guirlande(t); const xe = k.mix(-0.2, F - 0.55, a), x0 = -1.62, v = 1.25, x = Math.min(x0 + v * t, xe), arr = (xe - x0) / v, d = k.doux(arr - 0.3, arr + 0.02, t), pousse = d * (0.5 + 0.5 * Math.sin(t * 13)) * a; b.position.x = x; // il avance jusqu'au contact (ou au milieu de la caisse)
        const M = k.poses.marche((x - x0) / 0.95 + 0.1), A = { y: -0.05, bassin: [0.1, 0, 0], torse: [0.16 + 0.02 * pousse, 0, 0], tete: [-0.2, 0, 0], jambeG: [-0.38, 0, 0.05], genouG: 0.5, piedG: -0.2, jambeD: [0.42, 0, 0.05], genouD: 0.16, piedD: -0.35, brasG: [-1.3, 0, 0.02], brasD: [-1.3, 0, 0.02], coudeG: 0.4, coudeD: 0.4 }; b.poser(k.melPose(M, A, d));
        const mx = k.mix(x + 0.44, Math.min(x + 0.44, F - 0.105), a), my = 0.79; for (const [c, z] of [["G", -0.17], ["D", 0.17]]) b.mainVers(c, [mx, my, z], d); b.visage({ sourire: k.mix(0.4 - 0.9 * k.doux(1, 1.3, t) * (1 - a), 0.3, a), sourcils: k.mix(k.doux(1, 1.3, t), -0.5 * d, a), regard: [0, 0], bouche: 0.35 * (1 - a) * k.doux(1.1, 1.3, t) });
        const x1 = t - T0, y0 = x1 < 0 ? h0 : h0 - (g * x1 * x1) / 2 * (x1 > 0 ? 1 : 0), libre = Math.max(-0.6, y0), y = k.mix(libre, haut(x1), a >= 0.5 ? 1 : 0); ba.position.set(Cx, y, 0.12); ba.visible = y > -0.4; om.force(k.borne(1 - (y - sol) / 0.7) * 0.6 * (y > sol - 0.02 ? 1 : 0));
        const dans = [mx + 0.05 > F && d > 0.6 ? 1 : 0, mx + 0.05 > F && d > 0.6 ? 1 : 0, y < C + r * 0.6 && y > -r ? 1 : 0], bat = 0.55 + 0.25 * Math.sin(t * 16); [[mx + 0.05, my, -0.17], [mx + 0.05, my, 0.17], [Cx, y, 0.12]].forEach((q, i) => { Z[i].position.set(...q); Z[i].scale.setScalar(i < 2 ? 0.085 : r * 1.02); Z[i].material.opacity = dans[i] * bat * (a < 0.5 ? 1 : 0); Z[i].visible = dans[i] > 0 && a < 0.5; });
        const c = x1 - tb, w = k.borne(c / 0.4); anneau.scale.setScalar(0.12 + 0.34 * k.ease.out(w)); anneau.material.opacity = a >= 0.5 && c > 0 ? 0.95 * (1 - w) : 0; ba.scale.set(1, 1, 1); if (a >= 0.5 && Math.abs(c) < 0.05) ba.scale.set(1.12, 0.8, 1.12); this.T = [dans[0] || dans[2], arr]; this.E = [[mx + 0.05, my, 0.17], [Cx, C + 0.35, 0.12]];
      },
      dessus(g2, a, t) { const E = this.E.map((v) => k.versEcran(p.camera, v)); if (a < 0.5) k.d2.etiquette(g2, "ça traverse", E[0][0] + 52, E[0][1] + 30, { taille: 17, couleur: "#ffb3b3", alpha: this.T[0] ? 1 : 0 }); else k.d2.etiquette(g2, "contact", E[1][0] + 62, E[1][1] + 26, { taille: 17, alpha: k.doux(T0 + tb - 0.02, T0 + tb + 0.05, t) }); },
    };
  },
};
