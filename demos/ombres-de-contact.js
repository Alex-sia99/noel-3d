/** OMBRES DE CONTACT — gros plan au ras du sol : les bottes, le cadeau et la boule flottent, puis une tache sombre les pose. */
export default {
  mode: "fondu", pose: 0.4,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "gris", ombres: false, fov: 27, pos: [0.4, 1.15, 4.75], vise: [0.12, 0.84, 0] });
    const b = p.ajouter(k.bonhomme({ pantalon: "#2f5f86", bottes: "#6d3f27" })); b.position.set(-0.32, 0, 0.1); b.rotation.y = 0.35;
    const c = p.ajouter(k.cadeau(0.44)); c.position.set(0.52, 0, -0.2); c.rotation.y = 0.5; const o = p.ajouter(k.boule(0.15, k.PAL.or, { rugosite: 0.35 })); o.position.set(0.5, 0.15, 0.52);
    const tache = (r, x, z, al = 1, ry = 0) => { const m = p.ajouter(k.ombreContact(r, 0, al)); m.position.x = x; m.position.z = z; m.rotation.y = ry; return m; };
    const fixe = [[tache(0.42, 0.52, -0.2, 1, 0.5), 1], [tache(0.3, 0.52, -0.2, 1, 0.5), 1], [tache(0.24, 0.5, 0.52), 1], [tache(0.12, 0.5, 0.52), 1]], P = { G: [tache(0.2, 0, 0, 1.35), tache(0.115, 0, 0, 1.6)], D: [tache(0.2, 0, 0, 1.35), tache(0.115, 0, 0, 1.6)] };
    const v = new T.Vector3(), pied = (s, x, y, z) => v.set(x, y, z).applyAxisAngle(new T.Vector3(0, 1, 0), 0.35).add(b.position).toArray();
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("gris"); p.sol.material.color.set("#d9d2c2"); p.hemi.intensity = 2.0; p.soleil.intensity = 0.9; p.ciel.material.uniforms.bas.value.set("#b9b3a4"); p.scene.fog.color.set("#b9b3a4");
        const u = (t / 1.5) % 1, h = u < 0.55 ? Math.sin((u / 0.55) * Math.PI) * 0.16 : 0, z = u < 0.55 ? 0.06 * Math.sin((u / 0.55) * Math.PI) : 0; // le pied droit tape la mesure
        b.poser({ ...k.poses.repos(t), y: -0.012 }); const g = pied("G", 0.12, 0, 0.02), d = pied("D", -0.12, h, 0.04 + z); b.piedVers("G", g); b.piedVers("D", d);
        fixe.forEach(([m, f]) => m.force(f * a)); for (const [s, q, y] of [["G", g, 0], ["D", d, h]]) { const f = 1 / (1 + y * 14); P[s].forEach((m, i) => { m.position.x = q[0] + 0.02; m.position.z = q[2] + 0.05; m.rotation.y = 0.35; const e = (i ? 0.115 : 0.2) * (1 + y * 2.4); m.scale.set(e, 1, e * (i ? 1.6 : 1.35)); m.force(a * f * (i ? 1 : 0.85)); }); }
      },
    };
  },
};
