/** SMEAR — la balle saute de gauche à droite. Avec : une seule image la montre tout étirée entre les deux. */
export default {
  mode: "boucle", duree: 2.4, pose: 0.9,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "studio", fov: 30, pos: [0, 1.15, 5.3], vise: [0, 0.62, 0] }), piv = p.ajouter(new THREE.Group()), bal = k.boule(0.34, k.PAL.rouge), ct = p.ajouter(k.ombreContact(0.42, 0.5)); piv.add(bal);
    const socle = (x) => { const m = p.ajouter(k.maille(new THREE.CylinderGeometry(0.46, 0.52, 0.16, 40), k.mat(k.PAL.or, { rugosite: 0.5 }))); m.position.set(x, 0.08, 0); }; socle(-1.25); socle(1.25);
    // le corps étiré : une goutte horizontale
    const pts = []; for (let i = 0; i <= 26; i++) { const u = i / 26; pts.push(new THREE.Vector2(Math.max(0.001, Math.sin(Math.PI * Math.pow(u, 0.62)) * 0.34), (u - 0.5) * 2.9)); } const sm = p.ajouter(k.maille(new THREE.LatheGeometry(pts, 36), bal.children[0]?.material ?? k.mat(k.PAL.rouge))); sm.rotation.z = -Math.PI / 2;
    const L = 1.2, y0 = 0.16 + 0.34;
    return {
      plateau: p,
      image(a, t) {
        const u = t % 2.4, on = a > 0.5, k0 = u < L ? 0 : 1, v = u % L, D = 0.86, sens = k0 ? -1 : 1, x0 = -1.25 * sens, x1 = -x0, im = v < D ? -1 : Math.floor((v - D) / 0.055), ant = k.doux(D - 0.3, D - 0.04, v) * (v < D ? 1 : 0); let x = v < D ? x0 : x1, sx = 1, sy = 1; const pres = !on ? 0 : v < D ? ant : 0, ap = on && im >= 2 ? Math.exp(-(v - D - 0.11) * 14) * Math.cos((v - D - 0.11) * 34) : 0;
        sx = 1 - pres * 0.16 + ap * 0.0; sy = 1 - pres * 0.12; if (on && v >= D) { sx = 1 - ap * 0.26; sy = 1 + ap * 0.2; } if (!on) x = v < D ? x0 : k.mix(x0, x1, k.lin(D, D + 0.11, v)); const file = on && im >= 0 && im < 2; piv.visible = !file; sm.visible = file; if (file) { sm.scale.set(1, im === 0 ? 0.86 : 0.7, 1); sm.rotation.z = Math.PI / 2 * sens; sm.position.set(im === 0 ? -0.18 * sens : 0.42 * sens, y0 + (im === 0 ? 0.07 : 0.04), 0); }
        piv.position.set(x - pres * 0.06 * sens, y0 - (1 - sy) * 0.34, 0); piv.scale.set(sx, sy, sx); piv.rotation.z = pres * 0.12 * sens; ct.position.set(file ? 0 : x, 0.165, 0); ct.force(file ? 0 : 0.35); this.file = file;
      },
      dessus(g, a, t) { const v = (t % 1.2) - 0.86, m = a > 0.5 ? (v >= 0 ? 1 : 1 - k.doux(0.3, 0.5, t % 1.2)) : 0; if (m > 0 && (t > 0.85)) k.d2.texte(g, "une image étirée entre les deux", 200, 266, { taille: 16, couleur: "#fde68a", alpha: m }); },
    };
  },
};
