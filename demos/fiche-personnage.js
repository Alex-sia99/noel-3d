/** FICHE PERSONNAGE — quatre dessins du « même » personnage qui ne se ressemblent pas, puis la fiche : le même, sous tous les angles. */
export default {
  mode: "fondu", glisse: 1.8, pose: 1,
  creer(k) {
    const { THREE } = k, p = k.plateau({ ambiance: "studio", fov: 21, pos: [0, 1.0, 9.2], vise: [0, 0.8, 0], etendue: 3.4 });
    const ref = { pull: k.PAL.rouge, bande: k.PAL.orClair, bonnet: k.PAL.sapin, pantalon: "#2d4a6b", moufles: k.PAL.orClair, bottes: "#4a3022", echarpe: "#f0b429" }, faux = [{ pull: "#3f7fc4", bonnet: "#d63a43", pantalon: "#4a3022", echarpe: "#dfe9ec", e: 1, tete: 1.3, jx: 0.84 }, { pull: "#d9843b", bonnet: "#6a4a9c", pantalon: "#1f8a55", echarpe: "#d63a43", e: 1.1, tete: 0.72, jx: 1.05 }, { pull: "#7a8a3c", bonnet: "#f0b429", pantalon: "#7a2a35", echarpe: "#3f7fc4", e: 0.84, tete: 1.12, jx: 1 }, { pull: "#8d5aa8", bonnet: "#eef3ec", pantalon: "#22302a", echarpe: "#1f8a55", e: 1.02, tete: 0.86, jx: 1.1 }], angles = [0, 0.75, Math.PI / 2, Math.PI];
    const B = angles.map((r, i) => { const b = p.ajouter(k.bonhomme(ref)); b.position.x = -1.68 + i * 1.12; b.rotation.y = r; const F = Object.fromEntries(Object.entries(faux[i]).filter(([n]) => b.mats[n]).map(([n, c]) => [n, [new THREE.Color(c), b.mats[n].color.clone()]])); b.poser({ brasG: [0.03, 0, 0.3], brasD: [0.03, 0, 0.3], coudeG: 0.12, coudeD: 0.12 }); return { b, F, f: faux[i] }; });
    return {
      plateau: p,
      image(a, t) { const m = k.ease.inOut(a); for (const { b, F, f } of B) { for (const n in F) b.mats[n].color.copy(F[n][0]).lerp(F[n][1], m); b.scale.set(k.mix(f.e * f.jx, 1, m), k.mix(f.e, 1, m), k.mix(f.e * f.jx, 1, m)); b.crane.scale.setScalar(k.mix(f.tete, 1, m)); b.visage({ sourire: 0.7, ouverts: t % 3.4 < 0.12 ? 0.1 : 1 }); } },
      dessus(g, a) {
        const d = k.d2, y = (h) => { const v = new THREE.Vector3(0, h, 0).project(p.camera); return 150 - v.y * 150; }, m = k.doux(0.55, 1, a); g.globalAlpha = m; for (const h of [0.02, 0.62, 1.11, 1.72]) d.ligne(g, [[k.mix(200, 14, m), y(h)], [k.mix(200, 386, m), y(h)]], "rgba(253,230,138,.75)", 1.4, [5, 6]); g.globalAlpha = 1;
        ["face", "trois quarts", "profil", "dos"].forEach((s, i) => { const v = new THREE.Vector3(B[i].b.position.x, 0, 0).project(p.camera); d.texte(g, s, 200 + v.x * 200, 262, { taille: 15.5, couleur: "#fde68a", alpha: 0.35 + 0.65 * m }); });
      },
    };
  },
};
