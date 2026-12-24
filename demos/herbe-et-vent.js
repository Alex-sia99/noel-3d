/** HERBE ET VENT — un sol peint et figé ; 6 000 brins poussent, puis le vent passe en vagues. */
export default {
  mode: "fondu", pose: 1.4,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "dore", fov: 32, pos: [0, 0.95, 4.9], vise: [0, 0.78, 0], etendue: 4.2 }), N = 6500, al = k.hasard(4);
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: k.PAL.bleu })); b.position.set(0.55, 0, 0.6); b.rotation.y = -0.4;
    const geo = new T.PlaneGeometry(0.03, 0.42, 1, 4); geo.translate(0, 0.21, 0); { const P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const h = P.getY(i) / 0.42; P.setX(i, P.getX(i) * (1 - h * 0.85)); } }
    const U = { t: { value: 0 }, f: { value: 0 }, h: { value: 0 } }, M = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.9 });
    M.onBeforeCompile = (s) => { s.uniforms.uT = U.t; s.uniforms.uF = U.f; s.uniforms.uH = U.h; s.vertexShader = "uniform float uT,uF,uH; varying float vH;\n" + s.vertexShader.replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0., 1., 0.);").replace("#include <begin_vertex>", `vec3 transformed = position; float hh = position.y / .42; vH = hh; transformed.y *= max(uH, .001); vec3 ori = instanceMatrix[3].xyz;
      float onde = sin(ori.x * 1.5 + ori.z * .7 - uT * 3.) * .5 + .5; onde = onde * onde + .25 * sin(ori.x * 6.3 + ori.z * 4.1 - uT * 6.5);`).replace("#include <project_vertex>", `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.); float cb = hh * hh * uH * (uF * (.1 + .34 * onde)); mvPosition.x += cb; mvPosition.y -= cb * cb * 1.1; mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`); s.fragmentShader = "varying float vH;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= mix(.38, 1.25, vH);"); };
    const I = new T.InstancedMesh(geo, M, N), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), z1 = new T.Vector3(), c = new T.Color();
    for (let i = 0; i < N; i++) { const z = 3.1 - Math.pow(al(), 0.8) * 9.5, L = 2.0 + (3.4 - z) * 0.45; v.set((al() - 0.5) * 2 * L, 0, z); e.set((al() - 0.5) * 0.3, (al() - 0.5) * 1.6, (al() - 0.5) * 0.35); const h = (0.6 + al() * 0.75) * (z > 1.6 ? 0.75 : 1); m.compose(v, q.setFromEuler(e), z1.set(1 + al() * 0.6, h, 1)); I.setMatrixAt(i, m); I.setColorAt(i, c.set("#5fa045").lerp(new T.Color(al() < 0.3 ? "#c9b04a" : "#2f7a3c"), al() * 0.8)); }
    I.frustumCulled = false; I.receiveShadow = true; I.castShadow = false; p.scene.add(I); [[-2.6, -3.2, 2.6], [2.9, -3.8, 3.2], [-0.9, -4.8, 2.8]].forEach(([x, z, h]) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false, neige: false })); s.position.set(x, 0, z); });
    // pan d'écharpe : ruban de 14 segments porté par le vent
    const E = p.ajouter(k.maille(new T.PlaneGeometry(1, 0.13, 14, 1), k.mat(k.PAL.or, { rugosite: 0.8 }))); E.material.side = T.DoubleSide; E.frustumCulled = false; const n0 = new T.Vector3();
    return {
      plateau: p,
      image(a, t) {
        const H = k.doux(0.0, 0.5, a), F = k.doux(0.45, 1, a); p.ambiance({ ...k.AMBIANCES.dore, sol: "#5d8a3d", hemi: ["#d6c0dc", "#6f8a4a", 1.3] }); p.soleil.position.set(-4.2, 2.6, 2.2); p.soleil.intensity = 4.2;
        U.t.value = t; U.f.value = F; U.h.value = H; I.visible = H > 0.01; b.poser({ ...k.poses.repos(t), torse: [0.04 * F, 0, 0.05 * F] }); b.visage({ sourire: 0.7, ouverts: k.mix(1, 0.75, F) }); b.updateWorldMatrix(true, true);
        n0.set(0.17, 1.0, -0.1).applyAxisAngle(new T.Vector3(0, 1, 0), b.rotation.y).add(b.position); const P = E.geometry.attributes.position;
        for (let i = 0; i <= 14; i++) { const u = i / 14, L = 0.78, tomb = 1 - F, x = n0.x + L * u * F + 0.05 * u * tomb, y = n0.y - L * u * tomb * 0.75 - F * (0.05 * u) + F * 0.1 * u * Math.sin(u * 5.5 - t * 7.5), z = n0.z - 0.12 * u + F * 0.07 * u * Math.sin(u * 4 - t * 6 + 1); P.setXYZ(i, x, y + 0.065 * (1 - tomb * 0.3), z); P.setXYZ(i + 15, x + 0.11 * tomb, y - 0.065 * (1 - tomb * 0.3), z); } P.needsUpdate = true; E.geometry.computeVertexNormals();
      },
    };
  },
};
