/** FLOU DE MOUVEMENT — le même traîneau qui file : le décor net image par image, puis étiré dans le sens de la course. */
export default {
  mode: "fondu", pose: 0.75,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "jour", fov: 30, pos: [0, 1.1, 5.2], vise: [0, 0.62, 0], etendue: 5 }), tr = p.ajouter(new THREE.Group()), bois = k.mat("#a3262f", { rugosite: 0.5 }), or = k.mat(k.PAL.or, { rugosite: 0.35, metal: 0.4 }), b = k.bonhomme({ echarpe: "#f0b429" });
    const cs = k.maille(k.boite(1.25, 0.2, 0.56, 0.07), bois); cs.position.set(-0.05, 0.3, 0); const dos = k.maille(k.boite(0.12, 0.42, 0.56, 0.05), bois); dos.position.set(-0.62, 0.52, 0); dos.rotation.z = 0.15; tr.add(cs, dos); for (const z of [-0.24, 0.24]) { const m = k.maille(k.tube([[-0.72, 0.05, z], [0.5, 0.05, z], [0.82, 0.14, z], [0.9, 0.34, z], [0.76, 0.42, z]], 0.028, 40), or); tr.add(m); for (const x of [-0.45, 0.35]) { const q = k.maille(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), or); q.position.set(x, 0.14, z); tr.add(q); } } b.rotation.y = Math.PI / 2; b.position.set(-0.2, 0.09, 0); tr.add(b); const cad = k.cadeau(0.3); cad.position.set(0.36, 0.4, 0); tr.add(cad);
    const S = Array.from({ length: 7 }, (_, i) => { const s = p.ajouter(k.sapin(1.4 + (i * 37 % 5) * 0.14, { guirlande: false, etoile: false })); s.position.z = -1.5 - (i % 3) * 0.55; s.x0 = i * 1.35; return s; }), pq = Array.from({ length: 3 }, (_, i) => { const s = p.ajouter(k.sucreOrge(0.75)); s.position.z = 1.05; s.x0 = i * 3.15; return s; });
    return {
      plateau: p,
      image(a, t) { const V = 5.2, T = 9.45; S.forEach((s) => { s.position.x = ((s.x0 - t * V * 0.727 + 94.5) % T) - 4.7; }); pq.forEach((s) => { s.position.x = ((s.x0 - t * V + 94.5) % T) - 4.7; }); tr.position.y = Math.abs(Math.sin(t * 9)) * 0.02; tr.rotation.z = Math.sin(t * 7) * 0.012; b.poser({ ...k.poses.assis(), brasG: [-1.2, 0, 0.2], brasD: [-1.2, 0, 0.2], tete: [-0.05, 0, 0] }); b.visage({ sourire: 1, bouche: 0.3 }); this.fx.flouX = a * 0.1; this.fx.netDe = 4.72; this.fx.netA = 5.75; },
    };
  },
};
