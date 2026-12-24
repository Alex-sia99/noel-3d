/** SUIVI — il freine net, le bonnet et l'écharpe s'arrêtent avec lui, comme collés ; puis ils continuent sur leur lancée, dépassent et se calment. */
export default {
  mode: "boucle", duree: 3, pose: 1.12,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "jour", fov: 30, pos: [0.05, 1.15, 4.85], vise: [0.0, 0.98, 0], etendue: 3.4 }), b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or, bonnet: k.PAL.rouge, pull: "#2f7d9a" })); b.rotation.y = Math.PI / 2; b.pan.visible = false; b.bonnet.children[2].visible = false;
    [[-1.9, -2.5, 2.7], [1.9, -2.7, 2.9], [0.1, -4.2, 2.9]].forEach(([x, z, h], i) => { const s = p.ajouter(k.sapin(h, { guirlande: false, etoile: false })); s.position.set(x, 0, z); s.rotation.y = i; });
    const NQ = 17, rg = k.mat(k.PAL.rouge), queue = Array.from({ length: NQ }, (_, i) => p.ajouter(k.maille(new T.SphereGeometry(k.mix(0.105, 0.042, i / (NQ - 1)), 18, 14), rg))), pom = p.ajouter(k.maille(new T.IcosahedronGeometry(0.075, 3), k.mat("#fff8ec")));
    const N = 18, L = 0.62, g = new T.PlaneGeometry(1, 1, N, 1), ec = p.ajouter(k.maille(g, k.mat(k.PAL.or, { rugosite: 0.9, side: T.DoubleSide }))), Q = g.attributes.position; ec.frustumCulled = false; const n = 26, al = k.hasard(6), I = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), k.mat("#ffffff"), n), o = new T.Object3D(), E = Array.from({ length: n }, () => [0.8 + al() * 2, 0.6 + al() * 1.7, (al() - 0.5) * 1.6, 0.012 + al() * 0.025]); I.frustumCulled = false; p.scene.add(I);
    const TS = 0.85, X1 = 0.05, v0 = 2.7, A0 = new T.Vector3(), frein = { y: -0.1, bassin: [-0.2, 0, 0], torse: [-0.12, 0.1, 0], tete: [0.25, 0, 0], jambeG: [-0.62, 0, 0.05], genouG: 0.35, piedG: 0.45, jambeD: [0.18, 0, 0.05], genouD: 0.75, piedD: -0.72, brasG: [-1.25, 0, 0.45], brasD: [0.55, 0, 0.75], coudeG: 0.35, coudeD: 0.35 };
    return {
      plateau: p,
      image(a, t) {
        const s = t - TS, x = s < 0 ? X1 - 0.16 + v0 * s : X1 - 0.16 + 0.16 * (1 - Math.exp(-s * 14)); b.position.x = x; const f = k.doux(-0.07, 0.05, s), r = k.doux(0.75, 1.3, s); b.poser(k.melPose(k.melPose(k.poses.course((x + 3) / 1.7), frein, f), k.poses.repos(0), r)); b.visage({ sourire: 0.6, ouverts: 1, sourcils: 0.6 * f * (1 - r), bouche: 0.35 * f * (1 - r), regard: [0, 0.35 * f] }); b.updateWorldMatrix(true, true);
        // la pointe du bonnet : angle par rapport à la verticale, chaque maillon un peu plus tard que le précédent
        const bn = b.bonnet, C = bn.localToWorld(new T.Vector3(0, 0.29, 0)); let cx = C.x, cy = C.y; for (let i = 0; i < NQ; i++) { const u = i / (NQ - 1), z = s - 0.1 - u * 0.2, vol = -1.42 + 0.14 * Math.sin(t * 13 - u * 4), an = z < 0 ? vol : k.mix(vol, -1.95, k.doux(0, 0.35, z)) + 3.5 * Math.exp(-2.7 * z) * Math.sin(7.6 * z), pente = k.mix(-1.95 * (0.35 + 0.65 * u), Math.max(-2.25, an) * (0.3 + 0.7 * u), a); queue[i].position.set(cx, cy, C.z); const pas = 0.029; cx += Math.sin(pente) * pas; cy += Math.cos(pente) * pas; if (i === NQ - 1) pom.position.set(cx + Math.sin(pente) * 0.04, cy + Math.cos(pente) * 0.04, C.z); }
        // l'écharpe : elle flotte derrière, revient cogner le dos, repart, se pose
        b.os.torse.localToWorld(A0.set(0, 0.455, -0.115)); let X = A0.x, Y = A0.y; for (let i = 0; i <= N; i++) { const u = i / N, z = s - 0.03 - u * 0.16, vol = 1.35 + 0.35 * u * Math.sin(t * 12 - u * 6), an = z < 0 ? vol : 1.35 * Math.exp(-2.5 * z) * Math.abs(Math.cos(6.4 * z)) + 0.1 * (1 - Math.exp(-6 * z)), h = k.mix(0.12, an, a), nx = Math.cos(h), ny = -Math.sin(h), w = 0.075; Q.setXYZ(i, X + nx * w * 0.5, Y - ny * w * 0.5, A0.z + 0.05 + w * 0.8); Q.setXYZ(i + N + 1, X - nx * w * 0.5, Y + ny * w * 0.5, A0.z + 0.05 - w * 0.8); X = Math.min(X - (Math.sin(h) * L) / N, A0.x - 0.13 * k.doux(0, 0.25, u)); Y -= (Math.cos(h) * L) / N; } Q.needsUpdate = true; g.computeVertexNormals();
        E.forEach((e, i) => { const z = Math.max(0, s), y = 0.02 + e[1] * z - 3.6 * z * z; o.position.set(X1 + 0.28 + e[0] * z * 0.7, Math.max(0.004, y), e[2] * z + 0.05); o.scale.setScalar(s > 0 && s < 1.1 ? e[3] * (1 - k.doux(0.7, 1.1, s)) + 0.0001 : 0.0001); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true;
      },
    };
  },
};
