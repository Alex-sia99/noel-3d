/** MÉTÉO — une rue immobile ; il se met à neiger sur trois distances, avec des rafales, et la neige se dépose. */
export default {
  mode: "fondu", pose: 2,
  creer(k) {
    const T = k.THREE, p = k.plateau({ ambiance: "nuit", fov: 34, pos: [0, 1.45, 5.6], vise: [0, 1.15, 0], etendue: 5 }); p.sol.material.color.set("#5d6a80");
    const ch = p.ajouter(k.chalet(1.5)); ch.position.set(2.2, 0, -1.9); ch.rotation.y = -0.5; const c2 = p.ajouter(k.chalet(1.3)); c2.position.set(-2.4, 0, -2.4); c2.rotation.y = 0.55;
    const l = p.ajouter(k.lampadaire(2.5, { lampe: false })); l.position.set(-1.05, 0, 0.1); l.allumer(1); const lu = new T.PointLight("#ffc37a", 9, 6, 1.6); lu.position.set(-0.95, 2.15, 0.45); p.scene.add(lu); const h = p.ajouter(k.halo(0.9, "#ffca80", 0.55)); h.position.set(-1.05, 2.3, 0.2);
    const b = p.ajouter(k.bonhomme({ echarpe: k.PAL.or })); b.position.set(0.1, 0, 0.8); const ca = p.ajouter(k.cadeau(0.5)); ca.position.set(1.05, 0, 0.75); ca.rotation.y = 0.35;
    const N = [k.neige({ n: 700, zone: [12, 5, 5], taille: 0.035, graine: 2 }), k.neige({ n: 260, zone: [7, 4, 2.5], taille: 0.06, graine: 5 }), k.neige({ n: 34, zone: [3.4, 3, 0.8], taille: 0.085, graine: 9 })]; N[0].position.z = -2.2; N[1].position.z = 0.9; N[2].position.set(0, 0, 3.4); p.ajouter(...N);
    // neige déposée : sur le couvercle, sur le bonnet et au sol
    const nv = k.mat("#f6faff", { rugosite: 1 }), tas = k.maille(new T.SphereGeometry(1, 32, 16, 0, 6.3, 0, 1.57), nv); tas.position.set(0, ca.h + 0.07, 0); ca.add(tas); const bo = k.maille(new T.SphereGeometry(1, 32, 16, 0, 6.3, 0, 1.57), nv); b.os.tete.add(bo); const pied = k.maille(new T.SphereGeometry(1, 32, 12, 0, 6.3, 0, 1.57), nv); pied.position.set(-1.05, 0, 0.1); p.scene.add(pied); const gris = new T.Color("#5d6a80"), blanc = new T.Color("#c4d2ea");
    return {
      plateau: p,
      image(a, t) {
        p.ambiance({ ...k.AMBIANCES.nuit, brume: [k.mix(12, 6, a), k.mix(34, 20, a)] }); p.sol.material.color.copy(gris).lerp(blanc, a); const raf = Math.sin(t * 0.9) * 0.10 + Math.sin(t * 2.1) * 0.03; N.forEach((n, i) => { n.image(t * [0.8, 1.15, 1.7][i], 0.35 + i * 0.12, k.doux(i * 0.15, 0.6 + i * 0.2, a)); n.rotation.z = raf; });
        const e = k.doux(0.45, 1, a); tas.visible = bo.visible = pied.visible = e > 0.01; tas.scale.set(0.25, 0.02 + 0.075 * e, 0.25); bo.scale.setScalar(0.001); pied.scale.set(0.36, 0.13 * e + 0.001, 0.36); h.material.opacity = 0.45 + 0.25 * a;
        const r = k.poses.repos(t); b.poser({ ...r, torse: [0.05 * a, 0, 0], tete: [-0.3 * a, 0.1, 0], brasD: k.POSE0 ? [0.55 * a, 0, 0.15] : r.brasD, coudeD: r.coudeD }); b.rotation.y = 0.15; b.visage({ sourire: k.mix(0.1, 1, a), regard: [0.1, 0.6 * a] }); this.fx.bloom = 0.25;
      },
    };
  },
};
