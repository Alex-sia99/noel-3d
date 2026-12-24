/** CINÉMATIQUE INVERSE — la boule se balance, son bras reste figé ; puis on ne donne que la cible : la main la suit, le coude se plie tout seul. */
export default {
  mode: "fondu", pose: 1.6,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 28, pos: [-0.85, 1.32, 3.85], vise: [-0.25, 0.9, 0.05] }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: "#2f7d9a" })), R = 0.12, bo = p.ajouter(k.boule(R, k.PAL.rouge)), fil = p.ajouter(k.maille(new T.CylinderGeometry(0.005, 0.005, 1, 6), k.mat(k.PAL.or), false));
    const s = p.ajouter(k.sapin(1.75, { etoile: false })); s.position.set(0.95, 0, -1.9); const c = p.ajouter(k.cadeau(0.45)); c.position.set(0.72, 0, -0.35); c.rotation.y = 0.5; const haut = new T.Vector3(-0.64, 3.4, 0.14), M = new T.Vector3(), E = new T.Vector3(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0), HB = [-0.1, 0, 0.6];
    return {
      plateau: p,
      image(a, t) {
        s.guirlande(t); const w = t * 1.7; M.set(-0.64 + 0.09 * Math.sin(w), 1.04 + 0.24 * Math.sin(w * 2), 0.14); bo.position.copy(M); V.copy(haut).sub(M); const l = V.length(); bo.quaternion.setFromUnitVectors(Y, V.normalize()); fil.position.copy(M).addScaledVector(V, l / 2 + R * 0.6); fil.scale.y = l - R * 1.2; fil.quaternion.copy(bo.quaternion);
        b.poser({ ...k.poses.repos(t), brasD: [-0.35, 0, 0.25], coudeD: 0.7, tete: [-(M.y - 1.15) * 0.5, (M.x + 0.02) * 0.85, 0] }); b.updateWorldMatrix(true, true); b.os.brasD.getWorldPosition(E); V.copy(M).sub(E).normalize(); const cible = V.multiplyScalar(-(R + 0.1)).add(M).clone(); b.mainVers("D", cible, a); b.visage({ sourire: 0.7, regard: [k.borne((M.x + 0.3) * 2, -1, 1), k.borne((M.y - 1.25) * 2, -1, 1)] });
        this.pts = ["brasD", "avantD", "mainD"].map((n) => b.ou(n).toArray()); this.pts[2] = b.ou("mainD", [0, -0.045, 0]).toArray(); this.M = M.toArray();
      },
      dessus(g, a) { const q = this.pts.map((v) => k.versEcran(p.camera, v)), m = k.versEcran(p.camera, this.M); k.d2.ligne(g, q, "#0b3b2a", 8); k.d2.ligne(g, q, "#fde68a", 4.5); q.forEach((v, i) => k.d2.rond(g, v[0], v[1], i ? 5.5 : 6.5, "#fffaf0", "#0b3b2a", 2)); k.d2.rond(g, m[0], m[1], 31, null, a > 0.98 ? "#fde68a" : "rgba(255,255,255,.85)", 2.5); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) k.d2.ligne(g, [[m[0] + x * 26, m[1] + y * 26], [m[0] + x * 37, m[1] + y * 37]], a > 0.98 ? "#fde68a" : "rgba(255,255,255,.85)", 2.5); k.d2.etiquette(g, "la cible", m[0], m[1] - 50, { taille: 14 }); if (a > 0.5) { const e = q[1], X = e[0] - 30, Y = Math.max(e[1] + 34, m[1] + 56); g.globalAlpha = (a - 0.5) * 2; k.d2.ligne(g, [[e[0], e[1] + 7], [e[0], Y - 8]], "#fde68a", 1.8); g.globalAlpha = 1; k.d2.etiquette(g, "coude calculé", X, Y, { taille: 14, alpha: (a - 0.5) * 2 }); } },
    };
  },
};
