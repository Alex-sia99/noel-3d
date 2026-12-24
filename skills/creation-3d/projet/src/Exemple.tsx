/** Exemple — neuf secondes de film : il arrive, saute, pose l'étoile, le sapin s'allume. Tout ce que le skill explique y est. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Bonhomme, Bonnet } from "./kit/Bonhomme";
import { Dust, Glow, glowTexture } from "./kit/effets";
import { PostFX } from "./kit/PostFX";
import { V3, solve } from "./kit/pose";
import { Cam, Sky, Sun } from "./kit/Scene";
import { G, T as Piece, toon } from "./kit/toon";
import { depasse, doux, hasard, melange } from "./kit/temps";
import { secousse } from "./kit/impact";
import { POINTE, SAPIN, T, jeu } from "./jeu";

export const DUREE = 9;
const LUNE: V3 = [-4, 6.5, 5];

const etoileGeo = (() => {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.062 : 0.14; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); g.translate(0, 0, -0.02); return g;
})();
const Etoile: React.FC<{ p: V3; tour?: number; eclat?: number }> = ({ p, tour = 0, eclat = 0 }) => (
  <group position={p} rotation={[0, tour, 0]}>
    <Piece geo={etoileGeo} color="#ffce3a" opts={{ emissive: "#ffb300", ei: 0.3 + 0.35 * eclat }} />
    <Glow p={[0, 0, 0]} color="#ffd873" size={0.5 + 1.1 * eclat} a={0.12 + 0.3 * eclat} />
  </group>
);

/** un étage de sapin : cône à bord festonné, la neige est la même forme, plus haute et plus courte */
const etage = (r: number, h: number, cle: string) => {
  const g = new THREE.ConeGeometry(r, h, 48, 6), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), bas = 1 - (y + h / 2) / h, k = 1 + 0.1 * bas * Math.cos(a * 9 + cle.length); p.setXYZ(i, x * k, y - 0.05 * bas * Math.cos(a * 9 + cle.length), z * k); }
  g.computeVertexNormals(); return g;
};
/** [rayon, hauteur, altitude du milieu] de chaque étage */
const ETAGES: [number, number, number][] = [[0.6, 0.78, 0.6], [0.49, 0.7, 1.02], [0.36, 0.6, 1.4], [0.23, 0.48, 1.76]];
const FEU = ["#ff4d4d", "#ffd24a", "#4fd1ff", "#6bff8e", "#ff8ad8"];
const Sapin: React.FC<{ p: V3; t: number; allume: number; echelle?: number; decor?: boolean }> = ({ p, t, allume, echelle = 1, decor = true }) => {
  const geos = useMemo(() => ETAGES.map(([r, h], i) => [etage(r, h, "e" + i), etage(r * 0.66, h * 0.62, "e" + i)] as const), []);
  // chaque lampe est posée SUR le cône de son étage (même formule que la géométrie) : aucune ne flotte à côté des branches
  const feux = useMemo(() => ETAGES.flatMap(([r, h, y], e) => Array.from({ length: 15 - 3 * e }, (_, i) => {
    const a = (i / (15 - 3 * e)) * Math.PI * 2 + e * 0.7, u = i % 2 ? 0.1 : 0.34, R = r * (1 - u) * (1 + 0.1 * (1 - u) * Math.cos(a * 9 + 2)) + 0.012;
    return { p: [Math.cos(a) * R, y - h / 2 + u * h, Math.sin(a) * R] as V3, c: FEU[(i + e) % 5], k: (e + u) / 4 };
  })), []);
  return (
    <group position={p} scale={echelle}>
      <Piece geo={G.cyl(0.09, 0.12, 0.4)} color="#5c3b26" outline={decor ? 0.011 : false} position={[0, 0.15, 0]} />
      {geos.map(([a, b], i) => (
        <React.Fragment key={i}>
          <Piece geo={a} color={i % 2 ? "#1d7a4a" : "#176a40"} outline={decor ? 0.011 : false} position={[0, ETAGES[i][2], 0]} />
          <Piece geo={b} color="#f2f7ff" outline={false} position={[0, ETAGES[i][2] + ETAGES[i][1] * 0.2, 0]} />
        </React.Fragment>
      ))}
      {decor && feux.map((f, i) => {
        // l'allumage part de l'étoile et descend ; ensuite chaque lampe scintille à son rythme
        const on = doux(0, 0.12, allume - (1 - f.k) * 0.75), sc = 0.72 + 0.28 * Math.sin(t * (2 + hasard(i) * 3) + i);
        return (
          <group key={i} position={f.p}>
            <mesh geometry={G.sphere(0.032, 14, 10)} material={on > 0.5 ? matiereLampe(f.c, sc) : toon("#4a5160")} />
            {on > 0.02 && <Glow p={[0, 0, 0]} color={f.c} size={0.26} a={0.34 * on * sc} />}
          </group>
        );
      })}
    </group>
  );
};
/** matières de lampe : 8 niveaux par couleur, jamais une matière neuve par image (sinon la mémoire se remplit) */
const matiereLampe = (c: string, k: number) => { const n = Math.round(k * 8) / 8; return toon(c, { emissive: c, ei: 0.55 + 0.75 * n }); };

/** neige : chaque flocon retombe en boucle, sa place ne dépend que de son numéro et de t */
const Neige: React.FC<{ t: number; n?: number }> = ({ t, n = 420 }) => {
  const { geo, mat } = useMemo(() => {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return { geo: g, mat: new THREE.PointsMaterial({ color: "#ffffff", size: 0.085, map: glowTexture(), transparent: true, opacity: 0.95, depthWrite: false }) };
  }, [n]);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) { const v = 0.45 + 0.5 * hasard(i, 1), y = 6 - ((hasard(i, 2) * 6 + t * v) % 6); p.setXYZ(i, (hasard(i, 3) - 0.5) * 16 + 0.25 * Math.sin(t * 0.8 + i), y, (hasard(i, 4) - 0.62) * 13); }
  p.needsUpdate = true;
  return <points geometry={geo} material={mat} frustumCulled={false} />;
};

const FORET = Array.from({ length: 26 }, (_, i) => ({ p: [(i - 13) * 1.75 + hasard(i, 5) * 1.2, -0.1, -7 - 9 * hasard(i, 6)] as V3, s: 1.5 + 1.7 * hasard(i, 7) }));
const Foret = React.memo(() => <>{FORET.map((f, i) => <Sapin key={i} p={f.p} echelle={f.s} t={0} allume={-1} decor={false} />)}</>);

export const Exemple: React.FC = () => {
  const { fps, width, height } = useVideoConfig(), t = useCurrentFrame() / fps, e = jeu(t);
  const allume = t - T.pose, etoile = doux(0, 0.25, allume);
  // l'étoile suit la MAIN calculée (jamais l'inverse), puis reste sur la pointe
  const m = solve(e.pose).R.tip, c = Math.cos(e.angle), s = Math.sin(e.angle);
  const tenue: V3 = [e.pos[0] + m.x * c + m.z * s, e.pos[1] + m.y + 0.08, e.pos[2] - m.x * s + m.z * c];
  const but: V3 = [SAPIN[0], POINTE, SAPIN[2]], k = doux(T.pose - 0.1, T.pose, t);
  const pe: V3 = [melange(tenue[0], but[0], k), melange(tenue[1], but[1], k), melange(tenue[2], but[2], k)];
  // caméra : elle accompagne la marche, descend pour le saut, s'approche pour le salut
  const [sx, sy, roulis] = secousse(t, T.touche, 0.05), suit = doux(0, T.arrive, t), bas = doux(T.elan - 0.3, T.decolle, t) * (1 - doux(T.hop, T.salue + 0.4, t)), fin = doux(T.hop, T.salue + 0.8, t);
  const cam: V3 = [melange(-1.1, 0.75, suit) + 0.3 * fin + sx, 1.45 - 0.75 * bas + 0.05 * fin + sy, 5.6 - 0.5 * suit + 0.75 * fin];
  const vise: V3 = [melange(-1.5, 0.95, suit) + 0.12 * fin + sx * 0.5, 1.12 + 0.22 * bas + 0.42 * fin, 0];
  const titre = depasse((t - T.titre) / 0.45), voile = doux(T.titre - 0.1, T.titre + 0.2, t) * (1 - doux(DUREE - 0.4, DUREE, t));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1530" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true }}>
        <Cam p={cam} look={vise} fov={34} roll={roulis} far={200} />
        <Sky top="#0a1636" bottom="#31508f" radius={120} />
        <Sun dir={LUNE} intensity={1.5} color="#cfe0ff" ambient={1.15} sky="#7f9fe6" ground="#3a4a78" size={9} far={50} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={toon("#dbe6ff")}><planeGeometry args={[120, 120]} /></mesh>
        {[[-4.5, -5.5, 3.4], [4.6, -5.2, 2.8], [0.4, -7.2, 4.6]].map(([x, z, q], i) => <mesh key={i} position={[x, -q * 0.78, z]} material={toon("#d3e0fd")} geometry={G.sphere(1, 40, 28)} scale={[q * 1.5, q, q]} receiveShadow />)}
        <Foret />
        <Sapin p={SAPIN} t={t} allume={allume} />
        <pointLight position={[SAPIN[0], 1.5, 0.9]} color="#ffb765" intensity={2.2 * etoile} distance={6} decay={1.6} />
        <Bonhomme pose={e.pose} visage={e.visage} position={e.pos} angle={e.angle} echelle={e.echelle} soleil={LUNE} lumiere={0.82 + 0.14 * etoile} surTete={<Bonnet balance={0.25 * Math.sin(t * 5.4) * (1 - doux(T.arrive, T.arrive + 0.6, t))} />} />
        <Etoile p={pe} tour={melange(e.angle, 0, k) + 0.25 * Math.sin(Math.max(0, allume) * 1.2)} eclat={etoile} />
        <Dust p={[e.pos[0], 0, 0.05]} t={t - T.touche} size={0.3} n={10} color="#a9bbe2" />
        <Dust p={[e.pos[0], 0, 0.05]} t={t - T.decolle} size={0.2} n={6} color="#a9bbe2" />
        <Neige t={t} />
        <PostFX fx={{ bloom: 0.2, bloomT: 0.8, haze: 0.02, hazeColor: "#4a69ad", rays: 0, rim: 0.7, vignette: 0.26, sat: 1.1, surf: 0.5 }} />
      </ThreeCanvas>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 62, opacity: voile }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * titre})`, fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 128, color: "#fff6dc", textShadow: "0 6px 0 #a3131f, 0 14px 40px rgba(0,0,0,.45)" }}>Joyeux Noël</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
