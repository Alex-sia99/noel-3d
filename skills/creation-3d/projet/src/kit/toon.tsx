/**
 * Toon — rendu dessin animé : aplats à 3 tons (MeshToonMaterial) + contour encré (coque inversée).
 * Le contour ne se pose que sur les personnages, les créatures et les objets tenus (les décors n'en ont pas : l'œil va tout de suite au personnage).
 */
import React from "react";
import * as THREE from "three";

const grad = (steps: number[]) => {
  const d = new Uint8Array(steps.length * 4);
  steps.forEach((s, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = s; d[i * 4 + 3] = 255; });
  const t = new THREE.DataTexture(d, steps.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
};
/** ombre / demi-ton / lumière */
export const GRAD3 = grad([168, 222, 255]);
export const GRAD2 = grad([190, 255]);

const mats = new Map<string, THREE.Material>();
export type ToonOpts = { emissive?: string; ei?: number; grad?: THREE.Texture; side?: THREE.Side; opacity?: number; flat?: boolean };
export const toon = (color: string, o: ToonOpts = {}): THREE.Material => {
  const key = [color, o.emissive, o.ei, o.grad?.uuid, o.side, o.opacity, o.flat].join("|");
  let m = mats.get(key);
  if (!m) {
    m = o.flat
      ? new THREE.MeshBasicMaterial({ color, side: o.side ?? THREE.FrontSide, transparent: o.opacity != null && o.opacity < 1, opacity: o.opacity ?? 1 })
      : new THREE.MeshToonMaterial({ color, gradientMap: o.grad ?? GRAD3, emissive: o.emissive ?? "#000000", emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide, transparent: o.opacity != null && o.opacity < 1, opacity: o.opacity ?? 1 });
    mats.set(key, m);
  }
  return m;
};

const outlines = new Map<string, THREE.ShaderMaterial>();
/** coque inversée : épaisseur en mètres près de la caméra, qui grossit un peu avec la distance pour rester lisible en plan large */
export const outlineMat = (thickness = 0.011, color = "#0c0c12") => {
  const key = thickness + color;
  let m = outlines.get(key);
  if (!m) {
    m = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { t: { value: thickness }, c: { value: new THREE.Color(color) } },
      // logdepthbuf : sans lui, le contour passe derrière le sol lointain quand la scène a un tampon logarithmique
      vertexShader: `#include <common>
        #include <logdepthbuf_pars_vertex>
        uniform float t;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          float d = max(-mv.z, 0.05);
          mv.xyz += n * t * (0.42 + 0.58 * min(d / 4.5, 5.0));
          gl_Position = projectionMatrix * mv;
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `uniform vec3 c;
#include <logdepthbuf_pars_fragment>
void main(){
#include <logdepthbuf_fragment>
gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`,
    });
    outlines.set(key, m);
  }
  return m;
};

type TP = {
  geo: THREE.BufferGeometry; color?: string; mat?: THREE.Material; outline?: number | false; oc?: string;
  position?: [number, number, number] | THREE.Vector3; quaternion?: THREE.Quaternion; rotation?: [number, number, number];
  scale?: [number, number, number] | number; shadow?: boolean; receive?: boolean; opts?: ToonOpts; order?: number;
};
/** une pièce : maillage en aplats + son contour */
export const T: React.FC<TP> = ({ geo, color = "#ffffff", mat, outline = 0.011, oc, position, quaternion, rotation, scale, shadow = true, receive = true, opts, order }) => (
  <group position={position as never} quaternion={quaternion} rotation={rotation} scale={scale as never}>
    <mesh geometry={geo} material={mat ?? toon(color, opts)} castShadow={shadow} receiveShadow={receive} renderOrder={order} />
    {outline ? <mesh geometry={geo} material={outlineMat(outline, oc)} /> : null}
  </group>
);

const geos = new Map<string, THREE.BufferGeometry>();
export const G = {
  capsule: (r: number, len: number) => { const k = `c${r.toFixed(4)}_${len.toFixed(4)}`; let g = geos.get(k); if (!g) { g = new THREE.CapsuleGeometry(r, Math.max(len, 0.0001), 8, 20); geos.set(k, g); } return g; },
  sphere: (r: number, w = 32, h = 22) => { const k = `s${r}_${w}_${h}`; let g = geos.get(k); if (!g) { g = new THREE.SphereGeometry(r, w, h); geos.set(k, g); } return g; },
  box: (x: number, y: number, z: number) => { const k = `b${x}_${y}_${z}`; let g = geos.get(k); if (!g) { g = new THREE.BoxGeometry(x, y, z); geos.set(k, g); } return g; },
  cyl: (r1: number, r2: number, h: number, seg = 24) => { const k = `y${r1}_${r2}_${h}_${seg}`; let g = geos.get(k); if (!g) { g = new THREE.CylinderGeometry(r1, r2, h, seg); geos.set(k, g); } return g; },
  cone: (r: number, h: number, seg = 16) => { const k = `n${r}_${h}_${seg}`; let g = geos.get(k); if (!g) { g = new THREE.ConeGeometry(r, h, seg); geos.set(k, g); } return g; },
  torus: (R: number, r: number, arc = Math.PI * 2) => { const k = `t${R}_${r}_${arc}`; let g = geos.get(k); if (!g) { g = new THREE.TorusGeometry(R, r, 10, 36, arc); geos.set(k, g); } return g; },
  /** boîte à arêtes adoucies (le contour en coque tient sur les angles) */
  rbox: (x: number, y: number, z: number, r = 0.02, seg = 3) => {
    const k = `r${x}_${y}_${z}_${r}_${seg}`; let g = geos.get(k);
    if (!g) {
      const b = new THREE.BoxGeometry(x, y, z, seg * 2, seg * 2, seg * 2), p = b.attributes.position as THREE.BufferAttribute, n = b.attributes.normal as THREE.BufferAttribute;
      const h = new THREE.Vector3(x / 2 - r, y / 2 - r, z / 2 - r), v = new THREE.Vector3(), c = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i); c.set(THREE.MathUtils.clamp(v.x, -h.x, h.x), THREE.MathUtils.clamp(v.y, -h.y, h.y), THREE.MathUtils.clamp(v.z, -h.z, h.z));
        const d = v.clone().sub(c); if (d.lengthSq() > 1e-12) { d.normalize(); v.copy(c).addScaledVector(d, r); n.setXYZ(i, d.x, d.y, d.z); }
        p.setXYZ(i, v.x, v.y, v.z);
      }
      g = b; geos.set(k, g);
    }
    return g;
  },
  lathe: (key: string, pts: [number, number][], seg = 40) => { let g = geos.get(key); if (!g) { g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), seg); g.computeVertexNormals(); geos.set(key, g); } return g; },
};

/** quaternion qui amène l'axe Y sur la direction a → b */
export const aim = (a: THREE.Vector3, b: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
/** segment de membre : capsule de rayon r entre deux articulations */
export const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; color: string; outline?: number | false; r2?: number }> = ({ a, b, r, color, outline }) => {
  const len = a.distanceTo(b);
  return <T geo={G.capsule(r, Math.round(len * 1000) / 1000)} color={color} outline={outline} position={a.clone().add(b).multiplyScalar(0.5)} quaternion={aim(a, b)} />;
};

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** aller-retour doux : 0 → 1 entre a et b, tient, 1 → 0 entre c et d */
export const pulse = (a: number, b: number, c: number, d: number, x: number) => smooth(a, b, x) * (1 - smooth(c, d, x));
export const easeOutBack = (k: number, s = 1.6) => { const x = clamp(k) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
export const easeIn = (k: number) => Math.pow(clamp(k), 3);
/** bruit déterministe 0..1 */
export const rnd = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
