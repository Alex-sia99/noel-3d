/**
 * Effets — tous déterministes (fonction de `t` en secondes) : aura, boule d'énergie,
 * faisceau, halo, explosion (éclair + onde + débris + fumée), éclairs, poussière. Formes pleines et additives, pas de texture.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { G, GRAD2, rnd, toon, clamp, smooth } from "./toon";

type V3 = [number, number, number];
const NOISE = `float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`;

let glowTex: THREE.Texture | null = null;
/** rond doux : halo, flocon, pollen (un point sans texture est un CARRÉ) */
export const glowTexture = () => {
  if (glowTex) return glowTex;
  const n = 128, d = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const r = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2), a = Math.pow(Math.max(0, 1 - r), 2.2);
    d.set([255, 255, 255, Math.round(a * 255)], (y * n + x) * 4);
  }
  glowTex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); glowTex.magFilter = glowTex.minFilter = THREE.LinearFilter; glowTex.needsUpdate = true;
  return glowTex;
};
/** halo additif face caméra */
export const Glow: React.FC<{ p: V3; color?: string; size?: number; a?: number }> = ({ p, color = "#7fd0ff", size = 1, a = 1 }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }), []);
  mat.color.set(color); mat.opacity = a;
  return a > 0.003 ? <sprite position={p} scale={[size, size, 1]} material={mat} renderOrder={20} /> : null;
};

const auraMat = (color: string, inner: string) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(color) }, uI: { value: new THREE.Color(inner) }, uA: { value: 1 }, uSize: { value: new THREE.Vector2(1, 2) }, uBack: { value: 0.5 }, uSeed: { value: 0 } },
  vertexShader: `uniform vec2 uSize; uniform float uBack; varying vec2 vUv;
    void main(){
      vUv = uv;
      vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
      c.xyz += vec3(1.0, 0.0, 0.0) * (uv.x - 0.5) * uSize.x + up * uv.y * uSize.y;
      c.z -= uBack;
      gl_Position = projectionMatrix * c;
    }`,
  fragmentShader: `${NOISE}
    uniform vec3 uC, uI; uniform float uA, uT, uSeed; varying vec2 vUv;
    float flame(vec2 p, float grow){
      float y = p.y;
      float w = (0.2 + 0.62 * smoothstep(0.0, 0.2, y)) * pow(1.0 - smoothstep(0.26, 1.0, y), 0.8) * grow;
      float n = vn(vec2(p.x * 3.5 + uSeed, y * 5.0 - uT * 4.2)) * 0.6 + vn(vec2(p.x * 8.0 - uSeed, y * 11.0 - uT * 7.5)) * 0.4;
      // langues : dents de scie qui montent
      float tong = abs(fract(p.x * 2.6 + uSeed + 0.35 * sin(y * 7.0 - uT * 5.0)) - 0.5) * 2.0;
      w *= 0.72 + 0.3 * n + 0.2 * tong * smoothstep(0.3, 0.9, y);
      return w - abs(p.x);
    }
    void main(){
      vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y);
      float d1 = flame(p, 1.0), d2 = flame(p * vec2(1.0, 1.08) + vec2(0.0, 0.02), 0.62), d3 = flame(p * vec2(1.0, 1.2) + vec2(0.0, 0.03), 0.3);
      float aa = fwidth(p.x) * 1.5;
      float a1 = smoothstep(0.0, aa, d1), a2 = smoothstep(0.0, aa, d2), a3 = smoothstep(0.0, aa, d3);
      vec3 col = mix(uC, mix(uC, uI, 0.6), a2); col = mix(col, uI, a3);
      float a = a1 * (0.62 - 0.2 * a2 - 0.12 * a3) * smoothstep(0.0, 0.05, p.y);
      gl_FragColor = vec4(col, a * uA);
      #include <colorspace_fragment>
    }`,
});
/** aura de combat : flamme en aplats face caméra, derrière le corps + voile léger devant (origine aux pieds) */
export const Aura: React.FC<{ t: number; a?: number; color?: string; inner?: string; h?: number; r?: number; position?: V3 }> = ({ t, a = 1, color = "#ffb81f", inner = "#fff6c8", h = 2.9, r = 0.95, position = [0, 0, 0] }) => {
  const m1 = useMemo(() => auraMat(color, inner), [color, inner]), m2 = useMemo(() => auraMat(color, inner), [color, inner]);
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(1, 1, 1, 1); g.translate(0.5, 0.5, 0); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50); const uv = g.attributes.uv as THREE.BufferAttribute; void uv; return g; }, []);
  m1.uniforms.uT.value = t; m1.uniforms.uA.value = a; m1.uniforms.uSize.value.set(r * 2, h); m1.uniforms.uBack.value = 0.6;
  m2.uniforms.uT.value = t * 1.15 + 3; m2.uniforms.uA.value = a * 0.16; m2.uniforms.uSize.value.set(r * 1.5, h * 0.8); m2.uniforms.uBack.value = -0.6; m2.uniforms.uSeed.value = 2.7;
  if (a <= 0.003) return null;
  return (
    <group position={position}>
      <mesh geometry={geo} material={m1} renderOrder={3} frustumCulled={false} />
      <mesh geometry={geo} material={m2} renderOrder={15} frustumCulled={false} />
      <Glow p={[0, h * 0.36, 0]} color={color} size={h * 1.7} a={0.3 * a} />
    </group>
  );
};

const basic = (color: string, opacity = 1, add = false) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1 || add, opacity, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !add && opacity >= 1, side: THREE.DoubleSide });
/** boule d'énergie : cœur blanc, coque colorée, rayons tournants, halo */
export const EnergyBall: React.FC<{ p: V3; r: number; t: number; color?: string; rays?: number; light?: number }> = ({ p, r, t, color = "#4fb6ff", rays = 7, light = 1 }) => {
  const core = useMemo(() => basic("#ffffff"), []), shell = useMemo(() => basic(color, 0.55, true), [color]), ray = useMemo(() => basic("#ffffff", 0.75, true), []);
  if (r <= 0.001) return null;
  const fl = 1 + 0.08 * Math.sin(t * 43) + 0.05 * Math.sin(t * 71 + 1);
  return (
    <group position={p}>
      <mesh geometry={G.sphere(1, 24, 16)} material={core} scale={r * 0.72 * fl} renderOrder={18} />
      <mesh geometry={G.sphere(1, 24, 16)} material={shell} scale={r * 1.15 * fl} renderOrder={17} />
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + t * 2.2 + rnd(i, 3), len = r * (2.2 + 1.8 * rnd(i, Math.floor(t * 12)));
        return <mesh key={i} geometry={G.box(1, 1, 1)} material={ray} position={[Math.cos(a) * len * 0.5, Math.sin(a) * len * 0.5, 0]} rotation={[0, 0, a]} scale={[len, r * 0.07, r * 0.07]} renderOrder={16} />;
      })}
      <Glow p={[0, 0, 0]} color={color} size={r * 7} a={0.6} />
      {light > 0 && <pointLight color={color} intensity={light * 9 * r} distance={5} decay={1.8} />}
    </group>
  );
};

const beamMat = (color: string) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(color) }, uA: { value: 1 } },
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `${NOISE}
    uniform float uT, uA; uniform vec3 uC; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ float fr = abs(dot(normalize(vN), normalize(vV))); float n = vn(vec2(vUv.x * 9.0, vUv.y * 40.0 - uT * 30.0));
      float a = (0.35 + 0.65 * pow(fr, 0.6)) * (0.7 + 0.5 * n);
      gl_FragColor = vec4(mix(uC, vec3(1.0), pow(fr, 3.0) * 0.6) * a * uA, a * uA);
      #include <colorspace_fragment>
    }`,
});
/** faisceau d'énergie de `from` à `to` : cœur blanc + gaine colorée animée + tête ronde */
export const Beam: React.FC<{ from: V3; to: V3; r: number; t: number; color?: string; a?: number; head?: boolean; glow?: number }> = ({ from, to, r, t, color = "#3fa9ff", a = 1, head = true, glow = 1 }) => {
  const m = useMemo(() => beamMat(color), [color]), core = useMemo(() => basic("#ffffff"), []), coreA = useMemo(() => basic("#dff3ff", 0.9, true), []);
  m.uniforms.uT.value = t; m.uniforms.uA.value = a;
  const A = new THREE.Vector3(...from), B = new THREE.Vector3(...to), len = A.distanceTo(B);
  if (len < 0.01 || a <= 0.003) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  const fl = 1 + 0.07 * Math.sin(t * 57) + 0.05 * Math.sin(t * 91);
  const mid = A.clone().add(B).multiplyScalar(0.5);
  return (
    <group>
      <group position={mid} quaternion={q}>
        <mesh geometry={G.cyl(1, 1, 1, 20)} material={a >= 0.99 ? core : coreA} scale={[r * 0.5 * fl, len, r * 0.5 * fl]} renderOrder={18} />
        <mesh geometry={G.cyl(1, 1, 1, 20)} material={m} scale={[r * fl, len, r * fl]} renderOrder={17} />
        <mesh geometry={G.cyl(1, 1, 1, 20)} material={m} scale={[r * 1.7 * fl, len, r * 1.7 * fl]} renderOrder={16} />
      </group>
      {head && <EnergyBall p={to} r={r * 1.5} t={t} color={color} rays={5} light={0.6} />}
      {glow > 0 && <Glow p={from} color={color} size={r * 14 * glow} a={0.9 * a} />}
    </group>
  );
};

/** éclairs / étincelles autour d'un point : traits brisés redessinés 15 fois par seconde */
export const Sparks: React.FC<{ p: V3; t: number; n?: number; r?: number; color?: string; a?: number; w?: number }> = ({ p, t, n = 5, r = 0.6, color = "#bfe6ff", a = 1, w = 0.008 }) => {
  const m = useMemo(() => basic(color, 0.95, true), [color]);
  if (a <= 0.01) return null;
  const s = Math.floor(t * 15), parts: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    if (rnd(i, s) > a) continue;
    let cur = new THREE.Vector3((rnd(i, s + 1) - 0.5) * r * 2, (rnd(i, s + 2) - 0.5) * r * 2.4, (rnd(i, s + 3) - 0.5) * r * 2);
    for (let k = 0; k < 4; k++) {
      const nx = cur.clone().add(new THREE.Vector3((rnd(i * 7 + k, s + 4) - 0.5) * r * 0.7, (rnd(i * 7 + k, s + 5) - 0.5) * r * 0.7, (rnd(i * 7 + k, s + 6) - 0.5) * r * 0.5));
      const mid = cur.clone().add(nx).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), nx.clone().sub(cur).normalize());
      parts.push(<mesh key={`${i}-${k}`} geometry={G.cyl(1, 1, 1, 5)} material={m} position={mid} quaternion={q} scale={[w, cur.distanceTo(nx), w]} renderOrder={19} />);
      cur = nx;
    }
  }
  return <group position={p}>{parts}</group>;
};

/** bouffée de fumée : aplat presque sans ombre (sinon elle se lit comme un rocher) */
const puff = (c: string) => toon(c, { emissive: c, ei: 0.55, grad: GRAD2 });
/** explosion : `t` = secondes depuis le déclenchement (négatif = rien). Éclair, onde de choc, boules de feu en aplats, fumée, débris balistiques. */
export const Explosion: React.FC<{ p: V3; t: number; size?: number; debris?: number; debrisColor?: string[]; fire?: string; smoke?: string; ground?: number; lumiere?: number }> = ({ p, t, lumiere = 1, size = 1, debris = 26, debrisColor = ["#a8703c", "#8c5a2e", "#c08a4e"], fire = "#ffb11f", smoke = "#8d8e96", ground = 0 }) => {
  const flash = useMemo(() => basic("#ffffff", 1, true), []), ring = useMemo(() => basic("#ffffff", 0.8, true), []);
  if (t < 0 || t > 6) return null;
  const k = t;
  flash.opacity = clamp(1 - k / 0.22); ring.opacity = 0.8 * clamp(1 - k / 0.55);
  const balls: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const d = new THREE.Vector3(rnd(i, 1) - 0.5, rnd(i, 2) * 0.9, rnd(i, 3) - 0.5).normalize(), grow = smooth(0, 0.35, k), fade = 1 - smooth(0.25, 0.9 + rnd(i, 4) * 0.5, k);
    const pos = d.clone().multiplyScalar(size * (0.3 + 1.1 * grow) * (0.6 + rnd(i, 5))), s = size * (0.45 + 0.5 * rnd(i, 6)) * grow * fade;
    if (s > 0.01) balls.push(<mesh key={"f" + i} geometry={G.sphere(1, 12, 9)} material={toon(i % 3 === 0 ? "#fff3b0" : i % 3 === 1 ? fire : "#ff6a1a", { emissive: i % 3 === 0 ? "#fff3b0" : fire, ei: 1.2 })} position={pos} scale={s} />);
  }
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Vector3(rnd(i, 11) - 0.5, 0.25 + rnd(i, 12), rnd(i, 13) - 0.5).normalize(), kk = clamp((k - 0.12) / (2.4 + 1.4 * rnd(i, 14)));
    const pos = d.clone().multiplyScalar(size * (0.45 + 1.5 * Math.sqrt(kk))).add(new THREE.Vector3(0.5 * size * kk, size * 1.6 * kk, 0)), s = size * (0.3 + 0.5 * Math.sqrt(kk)) * (1 - smooth(0.5, 1, kk)) * smooth(0.12, 0.3, k);
    if (s > 0.01) balls.push(<mesh key={"s" + i} geometry={G.sphere(1, 12, 9)} material={puff(i % 3 === 0 ? "#c9c9cf" : i % 3 === 1 ? smoke : "#a9a9b1")} position={pos} scale={s} />);
  }
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < debris; i++) {
    const a = rnd(i, 21) * Math.PI * 2, up = 4 + 6 * rnd(i, 22), out = 2 + 7 * rnd(i, 23), gy = 9.81;
    let y = up * k - 0.5 * gy * k * k, kk = k;
    const floor = ground - p[1] + 0.03;
    if (y < floor && k > 0.1) { kk = (up + Math.sqrt(up * up - 2 * gy * floor)) / gy; y = floor; }
    const x = Math.cos(a) * out * kk * size * 0.55, z = Math.sin(a) * out * kk * size * 0.55, sp = y <= floor ? kk : k;
    parts.push(<mesh key={"d" + i} geometry={G.box(1, 1, 1)} material={toon(debrisColor[i % debrisColor.length])} castShadow position={[x, y, z]} rotation={[sp * (3 + 5 * rnd(i, 24)), sp * (2 + 4 * rnd(i, 25)), rnd(i, 26) * 3]} scale={[0.5 + 0.9 * rnd(i, 27), 0.045, 0.12 + 0.1 * rnd(i, 28)].map((v) => v * size * 0.75) as V3} />);
  }
  return (
    <group position={p}>
      {flash.opacity > 0.01 && <mesh geometry={G.sphere(1, 16, 12)} material={flash} scale={size * (0.6 + 5 * k)} renderOrder={19} />}
      {ring.opacity > 0.01 && <mesh geometry={G.torus(1, 0.05)} material={ring} rotation={[Math.PI / 2, 0, 0]} scale={size * (0.5 + 9 * k)} renderOrder={19} />}
      {balls}
      {parts}
      {k < 0.5 && <pointLight color={fire} intensity={160 * size * lumiere * (1 - k / 0.5)} distance={20} decay={1.5} />}
      <Glow p={[0, 0, 0]} color={fire} size={size * 10} a={clamp(1 - k / 0.6)} />
    </group>
  );
};

/** bouffées de poussière au sol (pieds qui glissent, atterrissage) */
export const Dust: React.FC<{ p: V3; t: number; n?: number; size?: number; color?: string; dir?: V3 }> = ({ p, t, n = 6, size = 0.3, color = "#ece7da", dir = [0, 0, 0] }) => {
  if (t < 0 || t > 1.6) return null;
  return (
    <group position={p}>
      {Array.from({ length: n }, (_, i) => {
        const a = rnd(i, 31) * Math.PI * 2, k = clamp(t / (0.7 + 0.6 * rnd(i, 32))), s = size * (0.22 + 0.5 * Math.sqrt(k)) * (1 - smooth(0.45, 1, k));
        return s > 0.005 ? <mesh key={i} geometry={G.sphere(1, 10, 8)} material={puff(color)} position={[Math.cos(a) * size * (0.5 + 2.2 * k) + dir[0] * k, size * (0.25 + 1.1 * k * rnd(i, 33)), Math.sin(a) * size * (0.5 + 2.2 * k) + dir[2] * k]} scale={s} /> : null;
      })}
    </group>
  );
};

/** goutte de gêne à côté de la tête (repère de la tête) */
export const SweatDrop: React.FC<{ a?: number; side?: 1 | -1 }> = ({ a = 1, side = 1 }) => a > 0.02 ? (
  <group position={[side * 0.2, 0.13 - 0.05 * (1 - a), 0.17]} scale={a} rotation={[0, 0, side * -0.25]}>
    <mesh geometry={G.sphere(0.034, 12, 10)} material={toon("#9fdcff", { emissive: "#9fdcff", ei: 0.35 })} scale={[1, 1.15, 0.7]} />
    <mesh geometry={G.cone(0.027, 0.06, 12)} material={toon("#9fdcff", { emissive: "#9fdcff", ei: 0.35 })} position={[0, 0.045, 0]} scale={[1, 1, 0.7]} />
  </group>
) : null;

/** fumée qui monte en continu d'un point (bouffées émises en boucle, déterministe) ; `a` = densité 0..1 */
export const Smoke: React.FC<{ p: V3; t: number; n?: number; size?: number; color?: string; rise?: number; a?: number; drift?: V3 }> = ({ p, t, n = 7, size = 0.4, color = "#96979f", rise = 1.1, a = 1, drift = [0.25, 0, 0] }) => {
  if (a <= 0.01 || t < 0) return null;
  const life = 2.6, out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const ph = (t / life + i / n) % 1, born = t - ph * life;
    if (born < 0) continue;
    const k = ph, seed = Math.floor((t / life + i / n)) * 13 + i;
    const s = size * (0.35 + 0.9 * Math.sqrt(k)) * (1 - smooth(0.6, 1, k)) * smooth(0, 0.08, k) * a;
    if (s < 0.005) continue;
    out.push(<mesh key={i} geometry={G.sphere(1, 10, 8)} material={puff(i % 2 ? color : "#b4b5bc")} position={[(rnd(seed, 41) - 0.5) * size * 0.9 + drift[0] * k * rise + 0.12 * Math.sin(k * 5 + i), rise * life * k * 0.55, (rnd(seed, 42) - 0.5) * size * 0.9 + drift[2] * k * rise]} scale={s} />);
  }
  return <group position={p}>{out}</group>;
};
