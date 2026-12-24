/** RIM LIGHT — de nuit, il se confond avec le fond ; une lampe placée derrière dessine son bord et le détache. */
export default {
  mode: "fondu", pose: 1.4,
  creer(k) {
    const p = k.plateau({ ambiance: "nuit", fov: 25, pos: [0, 1.25, 4.5], vise: [0, 1.0, 0] });
    const b = p.ajouter(k.bonhomme({ pull: "#1f3f57", bande: "#2a5270", bonnet: "#1b3a4f", pantalon: "#132a3a", moufles: "#27506b", bottes: "#12222d" }));
    for (let i = 0; i < 7; i++) { const s = p.ajouter(k.sapin(2.4 + (i % 3) * 0.5, { guirlande: false, etoile: false, neige: false })); s.position.set((i - 3) * 1.15, 0, -2.6 - (i % 2) * 1.2); }
    // deux lampes étroites derrière lui : elles ne touchent que son dos et ses bords
    const S = [[1.9, 3.2, -2.1], [-1.7, 2.6, -1.9]].map(([x, y, z]) => { const l = new k.THREE.SpotLight("#b7deff", 0, 9, 0.36, 0.7, 1.2); l.position.set(x, y, z); l.target.position.set(0, 1.05, 0); p.scene.add(l, l.target); return l; });
    const n = p.ajouter(k.neige({ n: 160 }));
    return {
      plateau: p,
      image(a, t) {
        p.ambiance("nuit"); const U = p.ciel.material.uniforms; U.haut.value.set("#050f18"); U.bas.value.set("#123040"); p.scene.fog.color.set("#0c2230");
        p.hemi.intensity = 0.62; p.soleil.intensity = 0.55; p.scene.environmentIntensity = 0.05; p.sol.material.color.set("#5a7896");
        S[0].intensity = 190 * a; S[1].intensity = 110 * a; p.sol.material.color.set("#5a7896").multiplyScalar(k.mix(1, 0.45, a));
        b.poser(k.poses.repos(t)); b.rotation.y = -0.5 + Math.sin(t * 0.6) * 0.55; b.visage({ sourire: 0.4 }); n.image(t);
        this.fx.bloom = 0.25 * a; this.fx.vignette = 0.35;
      },
    };
  },
};
