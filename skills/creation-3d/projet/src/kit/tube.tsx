/**
 * Tube — corps souples en TUBE lisse (queue, dragon, moustaches, câbles) : un seul maillage continu le long d'une
 * suite de points, rayon variable, bouts arrondis. Remplace les chaînes de sphères, qui se lisent comme un chapelet.
 * La géométrie est refaite à chaque image (fonction pure des points) et libérée au démontage.
 */
import React from "react";
import * as THREE from "three";
import { outlineMat, toon } from "./toon";

export type TubeFrame = { p: THREE.Vector3; t: THREE.Vector3; n: THREE.Vector3; b: THREE.Vector3; r: number; u: number };
export type TubeOpts = {
  /** nombre de côtés du tube */
  radial?: number;
  /** bouts arrondis (demi-sphère) au début / à la fin */
  cap0?: boolean; cap1?: boolean;
  /** direction de référence : l'angle 0 de chaque anneau pointe vers elle (le ventre d'un dragon). Sans elle : transport parallèle. */
  ref?: THREE.Vector3;
  /** rotation de l'angle 0 autour de l'axe, en radians, selon u */
  twist?: (u: number) => number;
  /** indice de matière d'une face : u le long du corps (0 → 1), a = angle autour (−π → π, 0 = référence), i = anneau, j = côté */
  group?: (u: number, a: number, i: number, j: number) => number;
};

/** repères le long des points (u = fraction de la longueur) */
export const tubeFrames = (pts: THREE.Vector3[], rad: (u: number) => number, o: TubeOpts = {}): TubeFrame[] => {
  const n = pts.length, len: number[] = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = len[n - 1] || 1, out: TubeFrame[] = [];
  let prev = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]);
    if (t.lengthSq() < 1e-12) t.set(0, 1, 0);
    t.normalize();
    // transport parallèle de la normale précédente
    let nn = prev.clone().addScaledVector(t, -prev.dot(t));
    if (nn.lengthSq() < 1e-8) nn = new THREE.Vector3(1, 0, 0).addScaledVector(t, -t.x);
    nn.normalize();
    if (o.ref) {
      const pr = o.ref.clone().addScaledVector(t, -o.ref.dot(t)), w = THREE.MathUtils.smoothstep(pr.length(), 0.12, 0.45);
      if (i === 0 && pr.lengthSq() > 1e-6) nn = pr.clone().normalize();
      else if (w > 0) nn.lerp(pr.normalize(), w * (i === 0 ? 1 : 0.35)).normalize();
    }
    prev = nn.clone();
    const u = len[i] / L, tw = o.twist ? o.twist(u) : 0;
    const b0 = new THREE.Vector3().crossVectors(t, nn).normalize();
    const N = tw ? nn.clone().multiplyScalar(Math.cos(tw)).addScaledVector(b0, Math.sin(tw)) : nn;
    const B = tw ? new THREE.Vector3().crossVectors(t, N).normalize() : b0;
    out.push({ p: pts[i], t, n: N, b: B, r: rad(u), u });
  }
  return out;
};

/** maillage du tube. Avec `group`, la géométrie porte des groupes de matière (une matière par indice). */
export const tubeGeo = (pts: THREE.Vector3[], rad: (u: number) => number, o: TubeOpts = {}): THREE.BufferGeometry => {
  const R = o.radial ?? 12, fr = tubeFrames(pts, rad, o);
  type Ring = { c: THREE.Vector3; r: number; f: TubeFrame; nz: number; u: number; body: number };
  const rings: Ring[] = [];
  const CAP = 4;
  if (o.cap0 ?? true) { const f = fr[0]; for (let k = CAP; k >= 1; k--) { const th = (k / CAP) * Math.PI / 2; rings.push({ c: f.p.clone().addScaledVector(f.t, -f.r * Math.sin(th)), r: f.r * Math.cos(th), f, nz: -Math.sin(th), u: 0, body: -1 }); } }
  fr.forEach((f, i) => rings.push({ c: f.p, r: f.r, f, nz: 0, u: f.u, body: i }));
  if (o.cap1 ?? true) { const f = fr[fr.length - 1]; for (let k = 1; k <= CAP; k++) { const th = (k / CAP) * Math.PI / 2; rings.push({ c: f.p.clone().addScaledVector(f.t, f.r * Math.sin(th)), r: f.r * Math.cos(th), f, nz: Math.sin(th), u: 1, body: -1 }); } }
  const M = rings.length, pos = new Float32Array(M * (R + 1) * 3), nor = new Float32Array(M * (R + 1) * 3), v = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i < M; i++) {
    const g = rings[i], cz = Math.sqrt(Math.max(0, 1 - g.nz * g.nz));
    for (let j = 0; j <= R; j++) {
      const a = (j / R) * Math.PI * 2, k = (i * (R + 1) + j) * 3;
      d.copy(g.f.n).multiplyScalar(Math.cos(a)).addScaledVector(g.f.b, Math.sin(a));
      v.copy(g.c).addScaledVector(d, Math.max(g.r, 1e-4));
      pos[k] = v.x; pos[k + 1] = v.y; pos[k + 2] = v.z;
      d.multiplyScalar(cz).addScaledVector(g.f.t, g.nz).normalize();
      nor[k] = d.x; nor[k + 1] = d.y; nor[k + 2] = d.z;
    }
  }
  const lists: number[][] = [];
  for (let i = 0; i < M - 1; i++) {
    for (let j = 0; j < R; j++) {
      let a = ((j + 0.5) / R) * Math.PI * 2; if (a > Math.PI) a -= Math.PI * 2;
      const gi = o.group ? o.group((rings[i].u + rings[i + 1].u) / 2, a, i, j) : 0;
      const A = i * (R + 1) + j, B = A + 1, C = A + R + 1, D = C + 1;
      (lists[gi] ??= []).push(A, B, C, B, D, C);
    }
  }
  const geo = new THREE.BufferGeometry(), idx: number[] = [];
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  lists.forEach((l, gi) => { if (!l) return; geo.addGroup(idx.length, l.length, gi); for (const x of l) idx.push(x); });
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
};

/** points régulièrement espacés sur une courbe de Catmull-Rom passant par `ctrl` */
export const sampleCurve = (ctrl: THREE.Vector3[], n: number, u0 = 0, u1 = 1): THREE.Vector3[] => {
  const c = new THREE.CatmullRomCurve3(ctrl, false, "catmullrom", 0.5);
  return Array.from({ length: n + 1 }, (_, i) => c.getPointAt(u0 + ((u1 - u0) * i) / n));
};

type TubeP = {
  pts: THREE.Vector3[]; radius: number | ((u: number) => number); color?: string; mats?: THREE.Material[];
  outline?: number | false; oc?: string; opts?: TubeOpts; shadow?: boolean;
};
/** tube lisse en aplats + contour ; `mats` (avec `opts.group`) = plusieurs matières sur le même corps */
export const Tube: React.FC<TubeP> = ({ pts, radius, color = "#ffffff", mats, outline = 0.011, oc, opts, shadow = true }) => {
  const rad = typeof radius === "number" ? () => radius : radius;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geo = React.useMemo(() => tubeGeo(pts, rad, opts), [pts]);
  React.useEffect(() => () => geo.dispose(), [geo]);
  return (
    <>
      <mesh geometry={geo} material={mats ?? toon(color)} castShadow={shadow} receiveShadow frustumCulled={false} />
      {outline ? <mesh geometry={geo} material={outlineMat(outline, oc)} frustumCulled={false} /> : null}
    </>
  );
};
