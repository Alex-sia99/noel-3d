/** ARCS — la main file en ligne droite, le coude se plie comme un tuyau ; puis elle décrit une courbe autour de l'épaule. Un point doré par image. */
export default {
  mode: "boucle", duree: 3, pose: 1.3,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "studio", fov: 28, pos: [0.55, 1.2, 4.35], vise: [0.16, 0.81, 0], etendue: 2.8 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: "#2f7d9a" })); b.rotation.y = Math.PI / 2; const s = p.ajouter(k.sapin(1.4, { etoile: false })); s.scale.set(0.47, 0.7, 0.47); s.position.set(0.43, 0, 0.1);
    const c = p.ajouter(k.cadeau(0.42, { papier: k.PAL.rouge })); c.position.set(-0.24, 0, 0.62); c.rotation.y = 0.15; c.noeud.visible = false; const g2 = p.ajouter(k.sapin(1.9, { etoile: false })); g2.position.set(-1.15, 0, -1.7); const g3 = p.ajouter(k.cadeau(0.5, { papier: "#f1ead9", ruban: k.PAL.rouge })); g3.position.set(1.12, 0, -0.9); g3.rotation.y = -0.5; const et = p.ajouter(k.maille(k.etoileGeo(0.1, 0.03), k.mat(k.PAL.or, { lueur: k.PAL.or, force: 0.9 })));
    const E = new T.Vector3(0, 1.03, 0.185), A = new T.Vector3(-0.22, 0.6, 0.42), B = new T.Vector3(0.43, 1.375, 0.12), dA = A.clone().sub(E), dB = B.clone().sub(E), rA = dA.length(), rB = dB.length(), qA = dA.clone().normalize(), ax = new T.Vector3(0.94, -0.12, 0.33).normalize(), q0 = new T.Quaternion().setFromUnitVectors(qA, ax), q1 = new T.Quaternion().setFromUnitVectors(ax, dB.clone().normalize()), V = new T.Vector3(), Q = new T.Quaternion(), I = new T.Quaternion(), W = new T.Vector3();
    const AB = B.clone().sub(A).normalize(), dehors = dA.clone().addScaledVector(AB, -dA.dot(AB)).normalize(); // en ligne droite, la main passe de l'autre côté de l'étoile, côté extérieur : elle ne rentre pas dans l'épaule
    const T0 = 0.5, T1 = 1.75, chemin = (u, a) => { const d = V.copy(A).lerp(B, u).clone(), v = W.copy(qA); if (u < 0.5) v.applyQuaternion(Q.copy(I).slerp(q0, u * 2)); else v.copy(ax).applyQuaternion(Q.copy(I).slerp(q1, u * 2 - 1)); v.multiplyScalar(k.mix(rA, rB, u)).add(E); return d.lerp(v, a); }, ut = (t) => k.ease.inOut(k.lin(T0, T1, t)), N = 15;
    return {
      plateau: p,
      image(a, t) {
        s.guirlande(t); g2.guirlande(t + 1); const u = ut(t), P = chemin(u, a).clone(), pris = k.doux(0.12, 0.42, t), lache = k.doux(2.3, 2.85, t), rv = 0.6 * k.doux(1.95, 2.6, t); b.poser({ ...k.poses.repos(0), tete: [k.mix(0.3, -0.16, u) * pris * (1 - lache), -0.35 * (1 - u) * pris * (1 - lache), 0] }); b.updateWorldMatrix(true, true);
        const v = u - rv, M = chemin(v, a).clone(); if (a < 0.5) M.addScaledVector(AB, 0.13 * Math.cos(Math.PI * v)).addScaledVector(dehors, 0.13 * Math.sin(Math.PI * v)); else { const l = M.sub(E).length(); M.multiplyScalar(Math.max(0.1, l - 0.13) / l).add(E); } b.mainVers("D", M, pris * (1 - lache)); et.position.copy(P); et.rotation.set(0, k.mix(0.9, 0.15, u), 0); b.visage({ sourire: 0.75, regard: [0.6 * (1 - u) * pris, k.mix(-0.7, 0.4, u) * pris * (1 - lache)] }); this.u = u;
      },
      dessus(g, a, t) { const P = Array.from({ length: N }, (_, i) => k.versEcran(p.camera, chemin(ut(T0 + ((T1 - T0) * i) / (N - 1)), a))); g.save(); g.globalAlpha = 0.55; k.d2.ligne(g, P, "#fde68a", 2, [4, 5]); g.restore(); P.forEach((q, i) => { if (i === 0 || i > N - 3) return; const vu = t >= T0 + ((T1 - T0) * i) / (N - 1); k.d2.rond(g, q[0], q[1], vu ? 4 : 2.6, vu ? "#facc15" : "rgba(255,255,255,.75)", vu ? "#14251d" : null, 1.2); }); },
    };
  },
};
