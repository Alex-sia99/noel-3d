/**
 * PostFX — la passe d'image finale : à poser UNE fois dans le <ThreeCanvas>, après les décors et les personnages.
 *   matière des grands décors (bruit en espace monde), occlusion ambiante, brume de distance, rayons du soleil (carte d'ombre), bloom, étalonnage.
 * Un pixel invalide (NaN : normale nulle, division par zéro) qui entre dans le bloom noircit TOUTE l'image : chaque passe le remplace avant de le transmettre.
 * Une seule passe de scène en plus de l'ombre : tout le reste se calcule sur l'image. Les personnages (contour encré) gardent leurs aplats.
 */
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

export type FX = { ao?: number; aoR?: number; haze?: number; hazeColor?: string; rays?: number; bloom?: number; bloomT?: number; surf?: number; sat?: number; contrast?: number; vignette?: number; rim?: number; impact?: number; impactD?: number };
/** liseré de COULEUR posé sur un seul sujet : `dir` = d'où il vient (derrière le sujet), `centre` + `rayon` = la bulle qu'il éclaire */
export type Lisere = { couleur: string; force?: number; dir: [number, number, number]; centre: [number, number, number]; rayon?: number };
export const FX_DAY: Required<FX> = { ao: 1, aoR: 0.7, haze: 0.0042, hazeColor: "#bcd6ef", rays: 0.05, bloom: 0.12, bloomT: 0.98, surf: 1, sat: 1.06, contrast: 0.12, vignette: 0.16, rim: 0.9, impact: 0, impactD: 4.5 };
export const FX_NIGHT: Required<FX> = { ...FX_DAY, haze: 0.005, hazeColor: "#16224a", rays: 0.025, bloom: 0.2, bloomT: 0.62, sat: 1.12, vignette: 0.24 };

const NOISE = `
float fxH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float fxN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(fxH(i),fxH(i+vec3(1,0,0)),f.x),mix(fxH(i+vec3(0,1,0)),fxH(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(fxH(i+vec3(0,0,1)),fxH(i+vec3(1,0,1)),f.x),mix(fxH(i+vec3(0,1,1)),fxH(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
const uSurf = { value: 1 };
const variants = new WeakMap<THREE.Material, THREE.Material>();
const isVariant = new WeakSet<THREE.Material>();
const textured = (m: THREE.MeshToonMaterial) => {
  let v = variants.get(m) as THREE.MeshToonMaterial | undefined;
  if (!v) {
    v = m.clone(); isVariant.add(v); variants.set(m, v);
    v.onBeforeCompile = (s) => {
      s.uniforms.uSurf = uSurf;
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nuniform float uSurf;${NOISE}`).replace("#include <color_fragment>", `#include <color_fragment>
{ vec3 wp = cameraPosition + (vec4(-vViewPosition, 0.0) * viewMatrix).xyz;
  float up = abs((vec4(normalize(vNormal), 0.0) * viewMatrix).y), d = length(vViewPosition);
  float near = 1.0 - smoothstep(14.0, 45.0, d);
  vec3 q = up > 0.6 ? wp * vec3(1.0, 1.0, 1.0) : wp * vec3(1.0, 0.22, 1.0);
  float big = fxN(q * 0.22) * 0.6 + fxN(q * 0.7) * 0.4, mid = fxN(q * 2.6), fine = fxN(q * vec3(11.0, 9.0, 11.0));
  float k = (smoothstep(0.35, 0.65, big) - 0.5) * 0.17 + (smoothstep(0.42, 0.58, mid) - 0.5) * 0.07 + near * (smoothstep(0.62, 0.7, fine) * 0.08 - smoothstep(0.34, 0.26, fine) * 0.1);
  diffuseColor.rgb *= 1.0 + k * uSurf; }`);
    };
    v.customProgramCacheKey = () => "fx-surf";
  }
  return v;
};
const ball = new THREE.Sphere();
const inked = (c: THREE.Object3D) => { const m = (c as THREE.Mesh).material as THREE.ShaderMaterial; return !!m?.isShaderMaterial && !!m.uniforms?.t && !!m.uniforms?.c; };
/** grands décors seulement : pas de contour encré à côté, pas de squelette, plus de 0,8 m de rayon */
const dress = (scene: THREE.Scene) => scene.traverse((o) => {
  const m = o as THREE.Mesh; const mat = m.material as THREE.MeshToonMaterial;
  if (!m.isMesh || !mat || Array.isArray(mat) || !mat.isMeshToonMaterial || isVariant.has(mat) || mat.userData.noFx || mat.map || (m as any).isSkinnedMesh) return;
  if (o.parent?.children.some(inked) || o.children.some(inked)) return;
  if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
  ball.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld);
  if (ball.radius > 0.8 || (m as any).isInstancedMesh) m.material = textured(mat);
});

const VS = `varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const DEPTH = `uniform sampler2D tD; uniform mat4 iP; 
vec3 vp(vec2 q){ vec4 h = iP * vec4(vec3(q, texture2D(tD, q).x) * 2.0 - 1.0, 1.0); return h.xyz / h.w; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;
const pass = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: THREE.NoBlending });

export const PostFX: React.FC<{ fx?: FX; lisere?: Lisere }> = ({ fx, lisere }) => {
  const { gl, scene, camera, size } = useThree();
  const p = { ...FX_DAY, ...fx };
  const W = size.width, H = size.height;
  const R = useMemo(() => {
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    const main = new THREE.WebGLRenderTarget(W, H, { ...opt, samples: 4 });
    main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType);
    const half = new THREE.WebGLRenderTarget(W / 2, H / 2, { ...opt, depthBuffer: false }), comp = new THREE.WebGLRenderTarget(W, H, { ...opt, depthBuffer: false });
    const D = { tD: { value: main.depthTexture }, iP: { value: new THREE.Matrix4() } };
    // centre d'un pixel de profondeur : à mi-résolution, u tombe pile entre deux pixels et l'arrondi dépend de la carte (bandes sombres sur certaines cartes)
    const aux = pass(`varying vec2 u; ${DEPTH}
uniform mat4 cW, sM; uniform vec2 px; uniform float aoR, P11, rays; uniform vec3 L; uniform highp sampler2DShadow tS;
void main(){ vec2 uc = u + px * 0.5; float z = texture2D(tD, uc).x; vec3 P = vp(uc); float n0 = ign(gl_FragCoord.xy), ao = 0.0;
  if (z < 0.99999) {
    vec3 a = vp(uc + vec2(px.x, 0.0)) - P, b = P - vp(uc - vec2(px.x, 0.0)), c = vp(uc + vec2(0.0, px.y)) - P, d = P - vp(uc - vec2(0.0, px.y));
    vec3 N = cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d); float nl = length(N); N = nl > 1e-12 ? N / nl : vec3(0.0, 0.0, 1.0);
    float sr = min(aoR * P11 / -P.z * 0.5, 0.12);
    for (int i = 0; i < 18; i++) { float r = (float(i) + 0.5 + n0) / 18.0, t = float(i) * 2.399963 + n0 * 6.2831853;
      vec3 v = vp(uc + vec2(cos(t) * px.x / px.y, sin(t)) * sr * r) - P; float vv = dot(v, v);
      ao += max(dot(v, N) - 0.015 - 0.002 * -P.z, 0.0) / (vv + 0.02) * max(1.0 - vv / (aoR * aoR), 0.0); }
    ao = 1.0 - clamp(ao * aoR * 2.0 / 18.0 * 1.6, 0.0, 1.0);
  } else ao = 1.0;
  float lit = 0.0;
  if (rays > 0.0) { vec3 o = cameraPosition, w = (cW * vec4(P, 1.0)).xyz - o; float len = max(length(w), 1e-4), m = min(len, 45.0); w /= len;
    for (int i = 0; i < 28; i++) { float s = (float(i) + n0) / 28.0 * m; vec4 q = sM * vec4(o + w * s, 1.0); vec3 c = q.xyz / q.w;
      bool inside = all(greaterThan(c, vec3(0.0))) && all(lessThan(c, vec3(1.0)));
      lit += inside ? texture(tS, vec3(c.xy, c.z - 0.001)) : 1.0; }
    float g = max(dot(w, L), 0.0); lit = lit / 28.0 * (1.0 - exp(-m * 0.05)) * (0.35 + 1.6 * pow(g, 5.0)); }
  if (!(ao >= 0.0 && ao <= 1.0)) ao = 1.0; if (!(lit >= 0.0 && lit < 100.0)) lit = 0.0;
  gl_FragColor = vec4(ao, lit, 0.0, 1.0); }`, { ...D, cW: { value: new THREE.Matrix4() }, sM: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, aoR: { value: 0.7 }, P11: { value: 1 }, rays: { value: 0 }, L: { value: new THREE.Vector3() }, tS: { value: null } });
    const mix = pass(`varying vec2 u; ${DEPTH}
uniform sampler2D tC, tA; uniform vec2 px; uniform float ao, haze, rays, rim, P11, lR; uniform vec3 hz, sun, Lv, lC, lV, lP;
bool bad(vec3 v){ float m = v.r + v.g + v.b; return !(m >= -1.0 && m < 6e4); }
void main(){ vec3 c = texture2D(tC, u).rgb; if (bad(c)) c = texture2D(tC, u + px * vec2(2.0, 0.0)).rgb; if (bad(c)) c = texture2D(tC, u - px * vec2(2.0, 2.0)).rgb; if (bad(c)) c = vec3(0.0);
  float z = texture2D(tD, u).x, d = -vp(u).z, w = 0.0; vec2 s = vec2(0.0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 q = u + vec2(x, y) * px * 2.0; float k = exp(-abs(-vp(q).z - d) * 6.0 / (1.0 + d * 0.15)) + 1e-4; s += texture2D(tA, q).rg * k; w += k; }
  s /= w; bool sky = z > 0.99999;
  if (!sky && rim > 0.0) { vec2 o = Lv.xy * vec2(px.x / px.y, 1.0) * min(0.022 * P11 / d, 0.02); float zo = -vp(u + o).z; c += c * sun * rim * smoothstep(0.35, 1.2, zo - d) * (1.0 - smoothstep(14.0, 30.0, d)) * smoothstep(0.15, 0.6, length(Lv.xy)); }
  if (!sky && lR > 0.0) { vec2 o = lV.xy * vec2(px.x / px.y, 1.0) * min(0.02 * P11 / d, 0.018); float zo = -vp(u + o).z; c += lC * smoothstep(0.35, 1.2, zo - d) * (1.0 - smoothstep(lR * 0.8, lR, length(vp(u) - lP))) * smoothstep(0.1, 0.4, length(lV.xy)); }
  if (!sky) { c *= mix(vec3(1.0), mix(vec3(0.30, 0.26, 0.42), vec3(1.0), s.x), ao); c = mix(c, hz, (1.0 - exp(-max(d - 10.0, 0.0) * haze)) * 0.38); }
  c += sun * s.y * rays; if (bad(c)) c = vec3(0.0); gl_FragColor = vec4(c, 1.0); }`, { ...D, tC: { value: main.texture }, tA: { value: half.texture }, px: { value: new THREE.Vector2(1 / W, 1 / H) }, ao: { value: 1 }, haze: { value: 0 }, rim: { value: 0 }, P11: { value: 1 }, Lv: { value: new THREE.Vector3() }, rays: { value: 0 }, hz: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, lR: { value: 0 }, lC: { value: new THREE.Color() }, lV: { value: new THREE.Vector3() }, lP: { value: new THREE.Vector3() } });
    const out = pass(`varying vec2 u; uniform sampler2D tC; uniform float sat, con, vig, imp, iD; ${DEPTH.replace(/float ign[^\n]*/, "")}
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main(){ vec3 c = max(texture2D(tC, u).rgb, 0.0); vec2 q = u - 0.5; c *= 1.0 - vig * smoothstep(0.25, 0.75, length(q));
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, sat); float mx = max(c.r, max(c.g, c.b)); if (mx > 0.85) { float v = 0.85 + 0.15 * (1.0 - exp(-(mx - 0.85) / 0.15)); c = mix(vec3(v), c * v / mx, 1.0 / (1.0 + 0.12 * (mx - 0.85))); } c = clamp(c, 0.0, 1.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); c = mix(c, c * c * (3.0 - 2.0 * c), con);
  if (imp > 0.5) { float l = smoothstep(0.30, 0.36, dot(c, vec3(0.3, 0.59, 0.11))), near = 1.0 - step(iD + 1.2, -vp(u).z); vec2 r = (u - 0.5) * vec2(1.78, 1.0); float an = atan(r.y, r.x), sp = fract(sin(floor(an * 38.0) * 91.7) * 4375.5);
    float ray = step(0.42 + 0.5 * sp, length(r) + 0.12 * abs(fract(an * 38.0) - 0.5)); l = mix(1.0 - ray, 1.0 - l, near); c = vec3(imp > 1.5 ? 1.0 - l : l); }
  gl_FragColor = vec4(c + (ign(gl_FragCoord.xy) - 0.5) / 255.0, 1.0); }`, { tC: { value: comp.texture }, sat: { value: 1 }, con: { value: 0 }, vig: { value: 0 }, imp: { value: 0 }, iD: { value: 4.5 }, ...D });
    const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.55, 0.9); bloom.setSize(W, H);
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), out), qs = new THREE.Scene(); quad.frustumCulled = false; qs.add(quad);
    return { main, half, comp, D, aux, mix, out, bloom, quad, qs, qc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }, [W, H]);
  useEffect(() => () => { R.main.dispose(); R.half.dispose(); R.comp.dispose(); R.bloom.dispose(); R.aux.dispose(); R.mix.dispose(); R.out.dispose(); }, [R]);
  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera, blit = (m: THREE.Material, t: THREE.WebGLRenderTarget | null) => { R.quad.material = m as any; gl.setRenderTarget(t); gl.render(R.qs, R.qc); };
    uSurf.value = p.surf; scene.updateMatrixWorld(); if (p.surf > 0) dress(scene);
    gl.setRenderTarget(R.main); gl.clear(); gl.render(scene, cam);
    let sun: THREE.DirectionalLight | null = null; scene.traverse((o) => { const l = o as THREE.DirectionalLight; if (!sun && l.isDirectionalLight && l.castShadow && l.shadow.map?.depthTexture) sun = l; });
    const S = sun as THREE.DirectionalLight | null, a = R.aux.uniforms, m = R.mix.uniforms, o = R.out.uniforms;
    R.D.iP.value.copy(cam.projectionMatrixInverse); a.cW.value.copy(cam.matrixWorld); a.P11.value = cam.projectionMatrix.elements[5]; a.aoR.value = p.aoR;
    a.rays.value = S ? p.rays : 0; if (S) { a.sM.value.copy(S.shadow.matrix); a.tS.value = S.shadow.map!.depthTexture; a.L.value.copy(S.position).sub(S.target.position).normalize(); m.sun.value.copy(S.color); m.Lv.value.copy(a.L.value).transformDirection(cam.matrixWorldInverse); }
    m.rim.value = S ? p.rim : 0; m.P11.value = a.P11.value;
    m.lR.value = lisere ? lisere.rayon ?? 1.3 : 0; if (lisere) { m.lC.value.set(lisere.couleur).multiplyScalar(lisere.force ?? 1); m.lV.value.set(...lisere.dir).normalize().transformDirection(cam.matrixWorldInverse); m.lP.value.set(...lisere.centre).applyMatrix4(cam.matrixWorldInverse); }
    R.aux.uniformsNeedUpdate = true;
    if (S) blit(R.aux, R.half); else { const cc = gl.getClearColor(new THREE.Color()), ca = gl.getClearAlpha(); gl.setRenderTarget(R.half); gl.setClearColor("#ff0000", 1); gl.clear(); gl.setClearColor(cc, ca); }
    m.ao.value = p.ao; m.haze.value = p.haze; m.rays.value = S ? p.rays : 0; m.hz.value.set(p.hazeColor); blit(R.mix, R.comp);
    if (p.bloom > 0) { R.bloom.strength = p.bloom; R.bloom.threshold = p.bloomT; R.bloom.render(gl, null as any, R.comp, 0, false); }
    o.sat.value = p.sat; o.con.value = p.contrast; o.vig.value = p.vignette; o.imp.value = p.impact; o.iD.value = p.impactD; blit(R.out, null);
  }, 1);
  return null;
};
