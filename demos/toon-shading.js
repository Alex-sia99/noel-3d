/** TOON SHADING — un volume 3D aux ombres douces ; une ligne passe : aplats nets et trait noir, comme dessiné. */
export default {
  mode: "fondu", pose: 1,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 27, pos: [0.12, 1.15, 4.9], vise: [0.12, 0.96, 0] }), U = { value: 0 };
    const coupe = (m, s) => { m.onBeforeCompile = (q) => { q.uniforms.uC = U; q.vertexShader = "varying float vX;\n" + q.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vX = (modelMatrix * vec4(position, 1.)).x;"); q.fragmentShader = "uniform float uC; varying float vX;\n" + q.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n if (${s > 0 ? "vX < uC" : "vX >= uC"}) discard;`); }; m.customProgramCacheKey = () => "coupe" + s; return m; };
    const o = { echarpe: k.PAL.or }, A = p.ajouter(k.bonhomme({ ...o, matiere: (c) => coupe(k.mat(c, { rugosite: 0.36 }), 1) })), B = p.ajouter(k.bonhomme({ ...o, matiere: (c) => coupe(k.toon(c, 2), -1) })); const c1 = p.ajouter(k.cadeau(0.5)), c2 = p.ajouter(k.cadeau(0.5)); for (const [c, s] of [[c1, 1], [c2, -1]]) { c.position.set(0.95, 0, -0.1); c.rotation.y = -0.4; c.traverse((m) => { if (m.isMesh) m.material = coupe(s > 0 ? m.material.clone() : k.toon("#" + m.material.color.getHexString(), 2), s); }); }
    // le reste du visage et des détails : même coupe
    for (const [b, s] of [[A, 1], [B, -1]]) b.traverse((m) => { if (m.isMesh && m.material.isMeshStandardMaterial && !m.material.onBeforeCompile.toString().includes("uC")) m.material = coupe(m.material.clone(), s); });
    const K = [k.contour(B, 0.021), k.contour(c2, 0.021)]; for (const x of [B, c2]) x.traverse((m) => { if (m.isMesh && m.material.isShaderMaterial && m.material.uniforms.e && !m.material.uniforms.uC) { const s = m.material; s.uniforms.uC = U; s.vertexShader = "varying float vX;\n" + s.vertexShader.replace("void main(){", "void main(){ vX = (modelMatrix * vec4(position, 1.)).x;"); s.fragmentShader = "uniform float uC; varying float vX;\n" + s.fragmentShader.replace("void main(){", "void main(){ if (vX >= uC) discard;"); s.needsUpdate = true; } });
    const l = p.ajouter(new T.Mesh(new T.PlaneGeometry(0.022, 2.6), new T.MeshBasicMaterial({ color: "#ffd43b", transparent: true, depthTest: false, fog: false }))); l.position.set(0, 1.0, 0.6);
    return { plateau: p, image(a, t) { p.ambiance("jour"); p.soleil.position.set(-4.2, 3.4, 2.4); p.soleil.intensity = 3.6; p.hemi.intensity = 0.75; const x = k.mix(-1.05, 1.5, a); U.value = x; l.position.x = x * 0.87; l.material.opacity = a > 0.01 && a < 0.99 ? 1 : 0; for (const b of [A, B]) { b.poser(k.poses.salut(t)); b.position.x = -0.2; b.rotation.y = 0.2; b.visage({ sourire: 1, ouverts: t % 3.4 < 0.12 ? 0.1 : 1 }); } } };
  },
};
