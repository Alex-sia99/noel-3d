/**
 * Nature — décors riches en code : à poser à la place des sols nus, des boules vertes et des blocs lisses.
 *   Mesa / Boulder / Scree   roche en relief (déplacement : masses, strates, fissures de Voronoï), couleurs par sommet
 *   DesertGround             sol de désert ondulé, plat autour du centre de jeu (`flat` m)
 *   Grass                    herbe instanciée avec vent (zone rectangulaire, trous `skip`)
 *   LeafTree / Bush          branches fractales + feuilles découpées sur cartes, normales sphériques (ombrage doux façon anime)
 *   Motes                    poussière / pollen en suspension
 * Tout est fonction pure de la graine et du temps ; géométries en cache. Le vent se règle par `t`.
 */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GRAD3 } from "./toon";

type V3 = [number, number, number];
const fr = (x: number) => x - Math.floor(x);
const h2 = (i: number, k: number) => fr(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);
const h3 = (x: number, y: number, z: number) => fr(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sm = (a: number, b: number, x: number) => { const k = c01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const noise = (x: number, y: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (t: number) => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k);
  const l = (dz: number) => mix(mix(h3(i, j, k + dz), h3(i + 1, j, k + dz), u), mix(h3(i, j + 1, k + dz), h3(i + 1, j + 1, k + dz), u), v);
  return mix(l(0), l(1), w);
};
const fbm = (x: number, y: number, z: number, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x = x * 2.03 + 7; y = y * 2.03 + 3; z = z * 2.03 + 11; a *= 0.5; } return s; };
/** distance au bord de cellule de Voronoï : 0 dans la fissure */
const crack = (x: number, y: number, z: number) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
    const X = i + dx, Y = j + dy, Z = k + dz, d = Math.hypot(X + h3(X, Y, Z) - x, Y + h3(Y, Z, X) - y, Z + h3(Z, X, Y) - z);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  return b - a;
};
const cache = new Map<string, any>();
const once = <T,>(k: string, f: () => T): T => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

export type RockPal = { base: string; dark: string; top: string; band: string };
export const RED_ROCK: RockPal = { base: "#c98a5a", dark: "#7d4a35", top: "#e6bd85", band: "#b06a45" };
export const GREY_ROCK: RockPal = { base: "#a39a8c", dark: "#5d564f", top: "#c4bba6", band: "#8c8375" };
const vtoon = (key: string, o: Partial<THREE.MeshToonMaterialParameters> = {}) => once("mat" + key, () => { const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD3, ...o }); m.userData.noFx = true; return m; });
/** couleur par sommet d'après la fissure, la strate et l'orientation */
const paint = (g: THREE.BufferGeometry, pal: RockPal, ck: Float32Array, st: number) => {
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), C = Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, new THREE.Color(v)])) as Record<keyof RockPal, THREE.Color>, c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    c.copy(C.base).lerp(C.band, 0.75 * sm(0.45, 0.6, noise(p.getX(i) * 0.05, y * st, p.getZ(i) * 0.05)));
    c.lerp(C.top, 0.85 * sm(0.55, 0.85, n.getY(i))).lerp(C.dark, 0.9 * (1 - sm(0.02, 0.16, ck[i])));
    c.multiplyScalar(0.9 + 0.2 * noise(p.getX(i) * 1.7, y * 1.7, p.getZ(i) * 1.7));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
};
/** butte de désert : r rayon au pied, h hauteur, `spire` 0 = plateau large … 1 = aiguille */
export const mesaGeo = (seed: number, r: number, h: number, pal = RED_ROCK, spire = 0) => once(`mesa${seed}:${r}:${h}:${pal.base}:${spire}`, () => {
  const seg = 200, hs = 110, pos: number[] = [], idx: number[] = [], ck: number[] = [], s = seed * 17.3, f = 3.2 / r;
  for (let j = 0; j <= hs; j++) for (let i = 0; i < seg; i++) {
    const v = j / hs, a = (i / seg) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    const wall = Math.min(1, v / 0.86), y0 = wall * h; // les 14 derniers % = le dessus
    let R = r * mix(1, mix(0.72, 0.34, spire), Math.pow(wall, 0.7)) * (1 + 0.32 * (1 - sm(0, 0.22, wall)));
    R *= 0.72 + 0.56 * fbm(ca * 1.6 + s, wall * 0.5, sa * 1.6, 3);
    const q = wall * (h / r) * 4.5 + 0.5 * noise(ca * 2 + s, 0, sa * 2), ledge = (Math.floor(q) + sm(0.12, 0.3, fr(q))) - q; // strates en gradins
    R *= 1 - 0.055 * ledge;
    const px = ca * R, pz = sa * R, k = crack(px * f + s, y0 * f * 0.38, pz * f), k2 = crack(px * f * 2.6, y0 * f * 1.5 + s, pz * f * 2.6);
    const big = 1 - sm(0, 0.16, k), small = 1 - sm(0, 0.12, k2);
    R -= r * (0.075 * big + 0.02 * small) - r * 0.05 * (fbm(px * f * 3, y0 * f * 3, pz * f * 3 + s, 3) - 0.45);
    const t = v > 0.86 ? 1 - (v - 0.86) / 0.14 : 1, y = y0 + (v > 0.86 ? h * 0.02 * (1 - t) : 0) + (t < 1 ? h * 0.03 * fbm(ca * R * t * f * 2 + s, 1, sa * R * t * f * 2) : 0);
    pos.push(ca * R * t, y, sa * R * t); ck.push(t < 1 ? 1 : Math.min(k, k2 + 0.05));
    if (j < hs) { const i2 = (i + 1) % seg, A = j * seg + i, B = j * seg + i2, C = A + seg, D = B + seg; idx.push(A, C, B, B, C, D); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return paint(g, pal, new Float32Array(ck), 14 / h);
});
export const Mesa: React.FC<{ p: V3; r?: number; h?: number; seed?: number; pal?: RockPal; spire?: number; yaw?: number }> = ({ p, r = 10, h = 22, seed = 1, pal = RED_ROCK, spire = 0, yaw = 0 }) => (
  <mesh geometry={mesaGeo(seed, r, h, pal, spire)} material={vtoon("rock")} position={p} rotation={[0, yaw, 0]} castShadow receiveShadow />
);
/** rocher : boule subdivisée, aplatie, fissurée (rayon 1, posé sur y = 0) */
export const boulderGeo = (seed: number, pal = RED_ROCK, detail = 24) => once(`bould${seed}:${pal.base}:${detail}`, () => {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute("uv"); g.deleteAttribute("normal"); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position as THREE.BufferAttribute, ck = new Float32Array(p.count), s = seed * 9.7, v = new THREE.Vector3(), planes = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(h2(i, s) - 0.5, h2(i, s + 1) - 0.4, h2(i, s + 2) - 0.5).normalize());
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const x = v.x, y = v.y, z = v.z;
    let R = 1; planes.forEach((n, k) => { const d = v.dot(n), lim = 0.66 + 0.2 * h2(k, s + 3); if (d > 0) R = Math.min(R, lim / d); }); // faces taillées
    const wx = 0.5 * noise(x * 2 + s, y * 2, z * 2), k = crack(x * 0.95 + s + wx, y * 0.6 + wx, z * 0.95), gone = sm(0.38, 0.55, noise(x * 1.3 + s, y * 1.3, z * 1.3)); ck[i] = Math.max(k * 1.6, 1 - gone);
    R += 0.1 * (fbm(x * 2.4 + s, y * 2.4, z * 2.4, 4) - 0.45) - 0.06 * (1 - sm(0, 0.07, k)) * gone;
    p.setXYZ(i, x * R, Math.max(-0.05, y * R * 0.8 + 0.42), z * R);
  }
  return paint(g, pal, ck, 2);
});
export const Boulder: React.FC<{ p: V3; s?: number | V3; seed?: number; pal?: RockPal; yaw?: number }> = ({ p, s = 1, seed = 1, pal = RED_ROCK, yaw = 0 }) => (
  <mesh geometry={boulderGeo(seed, pal)} material={vtoon("rock")} position={p} rotation={[0, yaw, 0]} scale={s as any} castShadow receiveShadow />
);
/** éboulis : cailloux instanciés dans l'anneau [r0, r1] */
export const Scree: React.FC<{ c?: V3; r0?: number; r1?: number; n?: number; size?: number; seed?: number; pal?: RockPal }> = ({ c = [0, 0, 0], r0 = 3, r1 = 30, n = 260, size = 0.22, seed = 1, pal = RED_ROCK }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < n; i++) { const a = h2(i, seed) * 6.283, r = Math.sqrt(mix(r0 * r0, r1 * r1, h2(i, seed + 1))), s = size * (0.25 + 1.6 * Math.pow(h2(i, seed + 2), 4) * 2 + 0.35 * h2(i, seed + 3)); ref.current!.setMatrixAt(i, m.compose(new THREE.Vector3(c[0] + Math.cos(a) * r, c[1] - 0.04 * s, c[2] + Math.sin(a) * r), q.setFromEuler(e.set(0, a * 7, 0)), new THREE.Vector3(s, s * 0.8, s))); } ref.current!.instanceMatrix.needsUpdate = true; ref.current!.computeBoundingSphere(); }, [n, r0, r1, size, seed, c]);
  return <instancedMesh ref={ref} args={[boulderGeo(77, pal, 6), vtoon("rock"), n]} castShadow receiveShadow />;
};
/** sol de désert : 320 m, plat dans un rayon `flat` autour de l'origine puis dunes douces */
export const DesertGround: React.FC<{ p?: V3; flat?: number; seed?: number; pal?: RockPal }> = ({ p = [0, 0, 0], flat = 16, seed = 1, pal = RED_ROCK }) => {
  const g = useMemo(() => once(`dgr${seed}:${flat}:${pal.base}`, () => {
    const N = 300, g = new THREE.PlaneGeometry(2, 2, N, N).rotateX(-Math.PI / 2), a = g.attributes.position as THREE.BufferAttribute, col = new Float32Array(a.count * 3), A = new THREE.Color(pal.top), B = new THREE.Color(pal.base), D = new THREE.Color(pal.dark), c = new THREE.Color();
    for (let i = 0; i < a.count; i++) { const w = (x: number) => Math.sign(x) * (Math.abs(x) * 40 + Math.pow(Math.abs(x), 3) * 420), x = w(a.getX(i)), z = w(a.getZ(i)), r = Math.hypot(x, z), k = sm(flat, flat * 3.5, r);
      a.setXYZ(i, x, k * 3.2 * (fbm(x * 0.03 + seed, 0, z * 0.03, 4) - 0.42), z);
      const ck = r < 60 ? crack(x * 0.42, seed, z * 0.42) : 1;
      c.copy(A).lerp(B, 0.75 * sm(0.4, 0.62, fbm(x * 0.09, seed, z * 0.09, 4))).lerp(D, 0.42 * (1 - sm(0.015, 0.07, ck)) * (1 - sm(25, 60, r))); col.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }), [seed, flat, pal]);
  const mat = once("matground", () => new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD3 })); // reçoit aussi la matière de PostFX
  return <mesh geometry={g} material={mat} position={p} receiveShadow />;
};

// ───────────────────────────── végétation
const uT = { value: 0 };
/** vent : balancement en espace monde, plus fort vers le haut (attribut `sway` 0..1) */
const windy = (m: THREE.MeshToonMaterial, inst: boolean) => { m.onBeforeCompile = (s) => { s.uniforms.uT = uT;
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float sway; uniform float uT;").replace("#include <begin_vertex>", `#include <begin_vertex>
{ vec3 wO = ${inst ? "(modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz" : "(modelMatrix * vec4(position, 1.0)).xyz"};
  float g = sin(uT * 1.7 + wO.x * 0.35 + wO.z * 0.22) * 0.6 + sin(uT * 3.9 + wO.x * 1.3 - wO.z * 0.9) * 0.28;
  transformed.x += sway * g * ${inst ? "0.35" : "0.07"}; transformed.z += sway * g * ${inst ? "0.18" : "0.05"}; transformed.y -= sway * abs(g) * 0.03; }`); };
  m.customProgramCacheKey = () => "wind" + inst; m.userData.noFx = true; return m; };
/** touffe : 5 brins effilés de hauteur 1, normales vers le haut (l'herbe prend la lumière du sol) */
const tuft = () => once("tuft", () => { const pos: number[] = [], col: number[] = [], sw: number[] = [], nor: number[] = [], idx: number[] = [];
  for (let b = 0; b < 5; b++) { const a = b * 2.4 + 0.3, x = 0.28 * (h2(b, 1) - 0.5) * 2, z = 0.28 * (h2(b, 2) - 0.5) * 2, H = 0.62 + 0.38 * h2(b, 3), lean = 0.34 * H, w = 0.07, ca = Math.cos(a), sa = Math.sin(a), n0 = pos.length / 3;
    [[0, 1], [0.5, 0.72], [1, 0]].forEach(([v, ww]) => { const dx = ca * lean * v * v, dz = sa * lean * v * v; (ww ? [-1, 1] : [0]).forEach((s) => { pos.push(x + dx - sa * w * ww * s, v * H, z + dz + ca * w * ww * s); const k = 0.62 + 0.5 * v; col.push(k, k * (1 + 0.05 * v), k * 0.92); sw.push(v * v); nor.push(ca * 0.2, 0.96, sa * 0.2); }); });
    idx.push(n0, n0 + 1, n0 + 2, n0 + 1, n0 + 3, n0 + 2, n0 + 2, n0 + 3, n0 + 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("sway", new THREE.Float32BufferAttribute(sw, 1)); g.setIndex(idx); return g; });
export type Rect = { x0: number; x1: number; z0: number; z1: number };
/** herbe : `d` touffes par m² (28 = dense près de la caméra), `h` hauteur, `skip` = où ne rien planter (allée, pieds, trou) */
export const Grass: React.FC<{ r: Rect; y?: number; d?: number; h?: number; color?: string; tip?: string; t?: number; skip?: (x: number, z: number) => boolean; seed?: number }> = ({ r, y = 0, d = 28, h = 0.16, color = "#8cc06a", tip = "#c3dc7c", t = 0, skip, seed = 1 }) => {
  uT.value = t; const n = Math.min(90000, Math.round((r.x1 - r.x0) * (r.z1 - r.z0) * d)), ref = useRef<THREE.InstancedMesh>(null);
  const mat = once("grass", () => windy(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD3, side: THREE.DoubleSide }), true));
  useLayoutEffect(() => { const I = ref.current!, m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), A = new THREE.Color(color), B = new THREE.Color(tip), c = new THREE.Color(); let k = 0;
    for (let i = 0; i < n; i++) { const x = mix(r.x0, r.x1, h2(i, seed)), z = mix(r.z0, r.z1, h2(i, seed + 3)); if (skip?.(x, z)) continue; const f = noise(x * 0.6, seed, z * 0.6), s = h * (0.65 + 0.5 * h2(i, 5) + 0.5 * f);
      I.setMatrixAt(k, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, h2(i, 6) * 6.283), new THREE.Vector3(s * 1.15, s, s * 1.15))); I.setColorAt(k, c.copy(A).lerp(B, 0.65 * sm(0.4, 0.75, f) + 0.25 * h2(i, 7))); k++; }
    I.count = k; I.instanceMatrix.needsUpdate = true; I.instanceColor!.needsUpdate = true; I.computeBoundingSphere(); }, [n, h, color, tip, seed, y]);
  return <instancedMesh ref={ref} args={[tuft(), mat, n]} receiveShadow />;
};
/** grappe de feuilles dessinée une fois (blanc : la couleur vient des sommets) */
const leafTex = () => once("leafTex", () => { const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!; c.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) { const a = h2(i, 1) * 6.283, r = 88 * Math.sqrt(h2(i, 2)), g = 205 + Math.round(50 * h2(i, 3)); c.save(); c.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); c.rotate(a + (h2(i, 4) - 0.5) * 1.6); c.fillStyle = `rgb(${g},${g},${g})`; c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(0, -17, 32, 0); c.quadraticCurveTo(0, 17, -26, 0); c.fill(); c.restore(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
const leafMat = () => once("leafMat", () => windy(new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD3, map: leafTex(), alphaTest: 0.45, side: THREE.DoubleSide }), false));
type Puff = { c: V3; r: number };
/** cartes de feuilles sur des boules de feuillage ; normale = direction depuis le centre (sinon le feuillage scintille) */
const leafGeo = (puffs: Puff[], n: number, size: number, seed: number, col: [string, string, string]) => { const pos: number[] = [], nor: number[] = [], uv: number[] = [], cl: number[] = [], sw: number[] = [], idx: number[] = [], V = puffs.reduce((s, p) => s + p.r * p.r, 0), D = new THREE.Color(col[0]), M = new THREE.Color(col[1]), L = new THREE.Color(col[2]), c = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler(), X = new THREE.Vector3(), nn = new THREE.Vector3(); let k = 0;
  puffs.forEach((P) => { const m = Math.round((n * P.r * P.r) / V); for (let i = 0; i < m; i++, k++) { const u = h2(k, seed) * 2 - 1, a = h2(k, seed + 1) * 6.283, s = Math.sqrt(1 - u * u), rr = 0.62 + 0.4 * Math.sqrt(h2(k, seed + 2)); nn.set(s * Math.cos(a), u, s * Math.sin(a)); const o = [P.c[0] + nn.x * P.r * rr, P.c[1] + nn.y * P.r * rr * 0.82, P.c[2] + nn.z * P.r * rr];
    q.setFromEuler(e.set(h2(k, seed + 3) * 6.283, h2(k, seed + 4) * 6.283, h2(k, seed + 5) * 6.283)); const S = size * (0.75 + 0.5 * h2(k, seed + 6)), lum = c01(0.5 + 0.42 * nn.y + 0.5 * (rr - 0.85) + 0.3 * (h2(k, seed + 7) - 0.5)); if (lum < 0.5) c.copy(D).lerp(M, lum * 2); else c.copy(M).lerp(L, lum * 2 - 1);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => { X.set(x * S, y * S, 0).applyQuaternion(q); pos.push(o[0] + X.x, o[1] + X.y, o[2] + X.z); nor.push(nn.x, nn.y, nn.z); uv.push((x + 1) / 2, (y + 1) / 2); cl.push(c.r, c.g, c.b); sw.push(1); }); const b = k * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute("sway", new THREE.Float32BufferAttribute(sw, 1)); g.setIndex(idx); return g; };
export const LEAF = { green: ["#2c5a34", "#4f9440", "#a5cf5a"], spring: ["#3a6a3a", "#6fb04a", "#c9e070"], dry: ["#6a5a2c", "#a08a44", "#d8c070"], pink: ["#a8527a", "#e58fb4", "#ffd3e2"], night: ["#0f2424", "#1f4038", "#3c6a54"] } as Record<string, [string, string, string]>;
const treeOf = (seed: number, h: number, leaf: string) => once(`tree${seed}:${h}:${leaf}`, () => {
  const limbs: THREE.BufferGeometry[] = [], tips: { p: THREE.Vector3; d: number }[] = [], up = new THREE.Vector3(0, 1, 0); let id = 0;
  const grow = (a: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, d: number) => { const me = ++id, b = a.clone().addScaledVector(dir, len), g = new THREE.CylinderGeometry(r * 0.68, r, len * 1.04, d < 2 ? 14 : 7, 4); g.applyMatrix4(new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(up, dir), new THREE.Vector3(1, 1, 1)));
    if (d === 0) { const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const y = p.getY(i), an = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.9 * Math.pow(1 - c01(y / (len * 0.32)), 2) * (0.7 + 0.5 * Math.sin(an * 5 + seed)) + 0.07 * Math.sin(an * 7 + y * 3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); }
    limbs.push(g); if (d >= 1) tips.push({ p: b, d }); if (d >= 4) return; const n = d === 0 ? 4 : d === 1 ? 3 : 2; for (let i = 0; i < n; i++) { const az = (i / n) * 6.283 + h2(me, seed) * 2.2 + d * 1.3, sp = (d === 0 ? 0.62 : 0.55) + 0.25 * h2(me * 7 + i, seed); const side = new THREE.Vector3(Math.cos(az), 0, Math.sin(az)), nd = dir.clone().multiplyScalar(Math.cos(sp)).addScaledVector(side, Math.sin(sp)); nd.y += 0.12; nd.normalize(); grow(b.clone().addScaledVector(dir, -len * 0.06), nd, len * (d === 0 ? 0.52 : 0.72) * (0.85 + 0.3 * h2(me + i, seed + 2)), r * 0.6, d + 1); } };
  grow(new THREE.Vector3(0, -0.05, 0), new THREE.Vector3(0.05 * (h2(seed, 1) - 0.5), 1, 0.05 * (h2(seed, 2) - 0.5)).normalize(), h * 0.4, h * 0.042, 0);
  const wood = mergeGeometries(limbs.map((g) => { g.deleteAttribute("uv"); return g; }))!, P = tips.filter((x) => x.d >= 2).map((x) => ({ c: [x.p.x, x.p.y, x.p.z] as V3, r: h * (x.d === 2 ? 0.15 : x.d === 3 ? 0.125 : 0.1) }));
  return { wood, leaves: leafGeo(P, 3400, h * 0.034, seed * 13, LEAF[leaf]) };
});
export const LeafTree: React.FC<{ p: V3; h?: number; seed?: number; leaf?: keyof typeof LEAF; bark?: string; yaw?: number; t?: number }> = ({ p, h = 5.5, seed = 1, leaf = "green", bark = "#7a5640", yaw = 0, t = 0 }) => { uT.value = t; const g = treeOf(seed, h, leaf as string), wood = once("bark" + bark, () => new THREE.MeshToonMaterial({ color: bark, gradientMap: GRAD3 }));
  return <group position={p} rotation={[0, yaw, 0]}><mesh geometry={g.wood} material={wood} castShadow receiveShadow /><mesh geometry={g.leaves} material={leafMat()} castShadow receiveShadow /></group>; };
export const Bush: React.FC<{ p: V3; s?: V3 | number; seed?: number; leaf?: keyof typeof LEAF; t?: number }> = ({ p, s = 1, seed = 1, leaf = "green", t = 0 }) => { uT.value = t; const g = once(`bush${seed}:${leaf}`, () => leafGeo(Array.from({ length: 6 }, (_, i) => ({ c: [i ? 0.5 * Math.cos(i * 1.26 + seed) : 0, 0.38 + 0.18 * h2(i, seed), i ? 0.5 * Math.sin(i * 1.26 + seed) : 0] as V3, r: 0.42 + 0.12 * h2(i, seed + 1) })), 620, 0.13, seed * 5, LEAF[leaf as string]));
  return <mesh geometry={g} material={leafMat()} position={p} scale={s as any} castShadow receiveShadow />; };
/** poussière en suspension : points doux qui dérivent dans une boîte autour de `c` */
export const Motes: React.FC<{ c: V3; box?: V3; n?: number; t: number; color?: string; size?: number; a?: number; drift?: V3 }> = ({ c, box = [14, 5, 14], n = 160, t, color = "#ffe9c0", size = 0.05, a = 0.7, drift = [0.35, 0.05, 0.1] }) => {
  const g = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); return g; }, [n]), P = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < n; i++) P.setXYZ(i, ...([0, 1, 2].map((k) => c[k] + box[k] * (fr(h2(i, k + 1) + (drift[k] * t * (0.5 + h2(i, 9))) / box[k]) - 0.5) + 0.12 * Math.sin(t * (0.6 + h2(i, 4)) + i + k)) as V3)); P.needsUpdate = true;
  const m = once(`motes${color}:${size}:${a}`, () => { const cv = document.createElement("canvas"); cv.width = cv.height = 32; const x = cv.getContext("2d")!, r = x.createRadialGradient(16, 16, 1, 16, 16, 15); r.addColorStop(0, "#fff"); r.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = r; x.fillRect(0, 0, 32, 32); return new THREE.PointsMaterial({ color, size, map: new THREE.CanvasTexture(cv), transparent: true, opacity: a, depthWrite: false }); });
  return <points geometry={g} material={m} frustumCulled={false} />;
};
