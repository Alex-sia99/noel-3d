/** UNE HISTOIRE — un bonhomme qui tourne sur lui-même, puis le même qui veut poser l'étoile, rate, trouve la caisse et réussit. */
export default {
  mode: "boucle", duree: 10, pose: 7.6,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "interieur", fov: 31, pos: [0.35, 1.45, 6.1], vise: [0.35, 1.2, 0], etendue: 4 });
    const b = p.ajouter(k.bonhomme({ echarpe: "#f0b429" })), s = p.ajouter(k.sapin(2.42, { etoile: false })), c = p.ajouter(k.caisse(0.45)), et = p.ajouter(k.maille(k.etoileGeo(0.16, 0.045), k.mat(k.PAL.or, { lueur: k.PAL.or, force: 0.5, rugosite: 0.4 }))), cd = p.ajouter(k.cadeau(0.4)); s.position.set(1.4, 0, -0.2); s.scale.x *= 0.84; s.scale.z *= 0.84; cd.position.set(2.05, 0, 0.45); cd.rotation.y = 0.5;
    const cime = new THREE.Vector3(1.4, 2.35, -0.2), depart = new THREE.Vector3(), E = k.ease, P = k.poses, XC = -0.95, XS = 0.8, G = 1.05;
    b.position.set(XS, 0.45, 0.3); b.rotation.y = 2.0; b.poser(P.attrape()); const main = b.ou("mainD", [0, -0.17, 0]).clone();
    return {
      plateau: p,
      image(a, t) {
        const u = t % 10;
        if (a < 0.5) { b.position.set(0.3, 0, 0.45); b.rotation.y = u * 1.257; b.poser(P.repos(u)); b.visage({ sourire: 0.3 }); c.position.set(XC, 0, 0.3); et.position.set(-0.45, 0.17, 0.8); et.rotation.set(0, 0, 0); s.guirlande(0); p.camera.placer([0.35, 1.45, 6.1], [0.35, 1.2, 0]); return; }
        // sa course jusqu'au sapin · deux sauts ratés · il se retourne, contourne la caisse, la pousse, monte, lance l'étoile
        const aller = k.lin(0, G, u), retour = k.lin(2.75, 3.95, u), pousse = k.lin(4.15, 5.35, u), monte = k.lin(5.5, 5.95, u), lance = k.lin(6.5, 6.95, u), joie = k.doux(6.75, 7.05, u);
        const cx = k.mix(XC, XS, E.inOut(pousse)); c.position.set(cx, 0, 0.3); let x = k.mix(-0.5, XS, aller), z = 0.35, y = 0, ry = Math.PI / 2, po = P.marche(u * 1.7), v = { regard: [0.3, 0.3] };
        if (u >= G) { const e = k.doux(G, G + 0.25, u); po = k.melPose(P.marche(G * 1.7), P.attrape(), e); ry = k.mix(Math.PI / 2, 2.0, e); for (const h of [1.4, 1.95]) y += Math.sin(Math.PI * k.lin(h, h + 0.4, u)) * 0.2; v = { regard: [0.2, 0.9], sourire: 0.2 }; }
        if (u >= 2.4) { const e = k.doux(2.4, 2.6, u); po = k.melPose(P.attrape(), P.triste(), e); ry = k.mix(2.0, 0.5, e); v = { sourire: -0.9, sourcils: 0.5, regard: [0, -0.6] }; }
        if (u >= 2.75) { const e = E.inOut(retour), q = Math.sin(Math.PI * k.lin(0.35, 1, e)); x = k.mix(XS, XC - 0.52, e); z = 0.35 + q * 0.62; ry = k.mix(k.mix(0.5, -Math.PI / 2, k.doux(2.75, 2.95, u)), -Math.PI * 1.5, k.doux(3.75, 4.1, u)); po = k.melPose(P.marche(retour * 2.6), P.repos(0), k.doux(3.85, 4.05, u)); v = { sourire: 0.5, ouverts: 1.25 }; }
        if (u >= 4.12) { x = cx - 0.52; z = 0.3; ry = Math.PI / 2; po = { ...P.marche(pousse * 2.4), torse: [0.34, 0, 0], tete: [-0.3, 0, 0] }; v = { sourcils: -0.5, sourire: 0.4 }; }
        if (u >= 5.4) { const e = E.inOut(monte); x = k.mix(XS - 0.52, XS, e); y = 0.45 * E.out(monte) + Math.sin(Math.PI * monte) * 0.2; ry = k.mix(Math.PI / 2, 2.0, e); po = k.melPose(k.melPose(P.repos(0), P.accroupi(), Math.sin(Math.PI * Math.min(1, monte * 1.2))), P.attrape(), k.doux(5.95, 6.3, u)); v = { sourire: 0.5, regard: [0.2, 0.7] }; }
        if (joie > 0) { ry = k.mix(2.0, 0.3, joie); po = k.melPose(P.attrape(), P.joie(u), joie); y = 0.45; v = { sourire: 1.2, bouche: 0.4 * joie, regard: [0, 0] }; }
        b.position.set(x, y, z); b.rotation.y = ry; b.poser(po); b.visage({ sourire: 0.6, ...v }); const pr = k.doux(4.1, 4.2, u) * (1 - k.doux(5.35, 5.5, u)); if (pr > 0) { b.mainVers("D", [cx - 0.25, 0.44, 0.42], pr); b.mainVers("G", [cx - 0.25, 0.44, 0.18], pr); }
        // l'étoile : dans sa main (posée sur la caisse quand il pousse), puis au sommet
        if (u < 6.5) { et.position.copy(b.ou("mainD", [0, -0.17, 0])); if (pr > 0) et.position.lerp(depart.set(cx, 0.6, 0.3), pr); et.rotation.set(0, 0, 0); }
        else { const m = E.inOut(lance), d0 = main; et.position.lerpVectors(d0, cime, m); et.position.y += Math.sin(Math.PI * m) * 0.22; et.rotation.set(0, Math.sin(Math.PI * m) * 3 + Math.sin((u - 7) * 2) * 0.35 * k.doux(7, 7.4, u), 0); }
        const br = k.doux(6.9, 7.2, u); s.guirlande(u, 0.3 + br * 0.7); et.material.emissiveIntensity = 0.4 + br * 1.0; this.fx.bloom = br * 0.4; const cg = k.doux(2.9, 3.7, u) * (1 - k.doux(4.5, 5.6, u)) * 0.2; p.camera.placer([0.35 - cg + br * 0.3, 1.45 + br * 0.15, 6.1 - br * 0.6], [0.35 - cg + br * 0.4, 1.2 + br * 0.16, 0]);
      },
    };
  },
};
