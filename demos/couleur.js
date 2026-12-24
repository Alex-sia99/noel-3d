/** COULEUR ET PALETTE — la même scène en gris ; puis cinq couleurs choisies arrivent une à une. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 30, pos: [0, 1.35, 6.0], vise: [0, 0.8, 0], etendue: 3.8 }), U = Array.from({ length: 5 }, () => ({ value: 0 }));
    // chaque matière est copiée, et passe du gris à sa couleur selon le curseur de sa famille
    const teinte = (o, u) => o.traverse((m) => { if (!m.isMesh && !m.isSprite) return; const f = (x) => { if (!x.isMeshStandardMaterial) return x; const c = x.clone(); c.onBeforeCompile = (s) => { s.uniforms.uG = u; s.fragmentShader = "uniform float uG;\n" + s.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight = mix(vec3(dot(outgoingLight, vec3(.3, .59, .11))), outgoingLight, uG);\n#include <opaque_fragment>"); }; c.customProgramCacheKey = () => "teinte"; return c; }; m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material); });
    const s = p.ajouter(k.sapin(2.2)); s.position.set(-1.15, 0, -0.5); const s2 = p.ajouter(k.sapin(1.9, { etoile: false })); s2.position.set(1.95, 0, -1.4); const b = p.ajouter(k.bonhomme({ pull: "#8f1d2c", bande: k.PAL.or, bonnet: "#8f1d2c", echarpe: k.PAL.or, pantalon: "#1b3a5c", moufles: k.PAL.or })); b.position.set(0.15, 0, 0.5); const c = p.ajouter(k.cadeau(0.6, { papier: "#8f1d2c" })); c.position.set(1.15, 0, 0.35); c.rotation.y = -0.4;
    const et = s.etoile; teinte(s, U[0]); teinte(s2, U[0]); teinte(b, U[1]); teinte(c, U[1]); if (et) teinte(et, U[2]); s.lampes.forEach((l) => teinte(l, U[2])); s2.lampes.forEach((l) => teinte(l, U[2])); [c.noeud].forEach((o) => teinte(o, U[2])); s.lampes = []; teinte(p.sol, U[3]); p.sol.material.color.set("#fff"); const PAL = [["#1f8a5f", "vert sapin"], ["#8f1d2c", "bordeaux"], ["#f2c14e", "or"], ["#fbf3e2", "crème"], ["#14324f", "nuit"]];
    return {
      plateau: p,
      image(a, t) { U.forEach((u, i) => (u.value = k.doux(0.04 + i * 0.17, 0.24 + i * 0.17, a))); this.u = U.map((u) => u.value); const n = U[4].value; p.ambiance({ ...k.AMBIANCES.nuit, haut: "#3a3a3a", bas: "#6b6b6b", hemi: ["#b0b0b0", "#707070", 1.25], soleil: ["#dcdcdc", 2.1, -3.5, 5, 3], sol: "#c9c9c9" }, { ...k.AMBIANCES.nuit, haut: "#0b2036", bas: "#2a567c", sol: "#fbf3e2", soleil: ["#fff0d8", 2.1, -3.5, 5, 3] }, n); b.poser(k.poses.repos(t)); b.visage({ sourire: k.mix(0.1, 0.9, a) }); this.fx.bloom = 0.25 * a; },
      dessus(g) { PAL.forEach(([c], i) => { const x = 104 + i * 48, u = this.u[i], y = 274 - 6 * Math.sin(u * Math.PI); k.d2.rond(g, x, y, 17, "rgba(8,20,26,.75)"); const q = new T.Color(c), l = q.r * 0.3 + q.g * 0.59 + q.b * 0.11; q.lerp(new T.Color(l, l, l), 1 - u); k.d2.rond(g, x, y, 13.5, "#" + q.getHexString(), u > 0.5 ? "#fff" : "rgba(255,255,255,.35)", 2.2); }); },
    };
  },
};
