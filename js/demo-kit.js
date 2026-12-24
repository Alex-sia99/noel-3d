/**
 * BOÎTE À OUTILS DES DÉMOS.
 * creerKit(moteur) est appelé une fois par démo : l'objet `k` reçu par `creer(k)`.
 * Unités : le mètre. y vers le haut, les personnages regardent +z. Angles en radians.
 */
import { THREE, Moteur, L, H } from "./moteur.js";

/* ================================================================== maths */
export const borne = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const mix = (a, b, k) => a + (b - a) * k;
/** 0 avant `a`, 1 après `b`, transition douce entre les deux */
export const doux = (a, b, x) => { const k = borne((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** 0 avant `a`, 1 après `b`, en ligne droite */
export const lin = (a, b, x) => borne((x - a) / (b - a));
export const ease = {
  in: (x) => x * x * x, out: (x) => 1 - (1 - x) ** 3, inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, elastique: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  rebond: (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; },
};
/** générateur à graine : const r = hasard(7); r() → 0..1, toujours la même suite */
export const hasard = (g = 1) => { let s = (g * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
/** bruit lisse 2D, 0..1 */
export const bruit = (x, y = 0) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(X, Y), hash(X + 1, Y), u), mix(hash(X, Y + 1), hash(X + 1, Y + 1), u), v); };

export const PAL = { sapin: "#1f8a55", foret: "#0f4d36", nuit: "#0b3b2a", bordeaux: "#5b1220", rouge: "#d63a43", or: "#facc15", orClair: "#fde68a", neige: "#f3f7ff", glace: "#bfe3f5", bois: "#8f5f3a", ecorce: "#5f3f2a", peau: "#ffe3c8", encre: "#14251d", bleu: "#3f7fc4", gris: "#9aa3a0", craie: "#eef3ec" };

/* ================================================================== géométries */
const cache = new Map();
/** objet partagé entre toutes les démos (jamais démonté) */
const partager = (cle, fn) => { if (!cache.has(cle)) { const o = fn(); o.userData ??= {}; o.userData.partage = true; cache.set(cle, o); } return cache.get(cle); };

/** boîte aux bords arrondis */
export function boite(w, h, d, r = 0.05, s = 3) {
  r = Math.min(r, w / 2, h / 2, d / 2); const n = 2 * s + 1, g = new THREE.BoxGeometry(2, 2, 2, n, n, n), p = g.attributes.position, q = g.attributes.normal, v = new THREE.Vector3(), b = [w / 2 - r, h / 2 - r, d / 2 - r];
  const m = (c) => { const i = Math.round(((c + 1) * n) / 2); return i <= s ? [-1, -Math.tan(((s - i) / s) * Math.PI / 4)] : [1, Math.tan(((i - s - 1) / s) * Math.PI / 4)]; };
  for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)].map(m); v.set(c[0][1], c[1][1], c[2][1]).normalize(); q.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c[0][0] * b[0] + v.x * r, c[1][0] * b[1] + v.y * r, c[2][0] * b[2] + v.z * r); }
  g.computeBoundingSphere(); return g;
}
/** fusionne [{ geo, couleur, pos, rot, ech }] en une seule géométrie colorée par sommet (un seul appel de dessin) */
export function fusion(morceaux) {
  const P = [], N = [], C = [], I = [], m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), c = new THREE.Color(), e = new THREE.Euler(), q = new THREE.Quaternion(); let base = 0;
  for (const { geo, couleur = "#ffffff", pos = [0, 0, 0], rot = [0, 0, 0], ech = 1 } of morceaux) {
    const E = Array.isArray(ech) ? ech : [ech, ech, ech]; m.compose(new THREE.Vector3(...pos), q.setFromEuler(e.set(...rot)), new THREE.Vector3(...E)); nm.getNormalMatrix(m); c.set(couleur);
    const p = geo.attributes.position, n = geo.attributes.normal, k = geo.attributes.color;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); if (k) C.push(k.getX(i) * c.r, k.getY(i) * c.g, k.getZ(i) * c.b); else C.push(c.r, c.g, c.b); }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) I.push(geo.index.getX(i) + base); else for (let i = 0; i < p.count; i++) I.push(i + base);
    base += p.count; if (!geo.userData?.partage) geo.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
}
/** profil tourné : points [[rayon, hauteur], …] du bas vers le haut */
export const tour = (pts, seg = 32) => { const c = new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(Math.max(0.0001, p[0]), p[1]))); return new THREE.LatheGeometry(c.getPoints(pts.length * 5), seg); };
/** tube le long de points [[x,y,z], …] */
export const tube = (pts, r = 0.03, seg = 32, rad = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rad);
export const etoileGeo = (r = 0.12, e = 0.04, branches = 5) => { const s = new THREE.Shape(); for (let i = 0; i < branches * 2; i++) { const a = (i / branches) * Math.PI, R = i % 2 ? r * 0.48 : r; s[i ? "lineTo" : "moveTo"](Math.sin(a) * R, Math.cos(a) * R); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: r * 0.08, bevelThickness: r * 0.08, bevelSegments: 2 }); g.translate(0, 0, -e / 2); return g; };

/* ================================================================== matières */
const mat = (couleur = "#ffffff", o = {}) => { const { rugosite = 0.82, metal = 0, lueur, force = 1, ...r } = o; return new THREE.MeshStandardMaterial({ color: couleur, roughness: rugosite, metalness: metal, ...(lueur ? { emissive: lueur, emissiveIntensity: force } : {}), ...r }); };
const matCommune = (cle, ...a) => partager("mat:" + cle, () => mat(...a));
/** dégradé en `n` marches pour le toon shading */
export const marches = (n = 3, bas = 0.45) => partager(`marches:${n}:${bas}`, () => { const d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = Math.round(255 * mix(bas, 1, n === 1 ? 1 : i / (n - 1))); const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; });
const toon = (couleur, n = 3, o = {}) => new THREE.MeshToonMaterial({ color: couleur, gradientMap: marches(n), ...o });
/** texture dessinée : k.texture(256, 256, (g, w, h) => { … }) */
export const texture = (w, h, dessin, { repete, couleur = true } = {}) => { const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); if (couleur) t.colorSpace = THREE.SRGBColorSpace; if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...[].concat(repete, repete).slice(0, 2)); } t.anisotropy = 4; return t; };

/* ================================================================== ambiances */
/** haut / bas = dégradé du ciel ; brume = [début, fin] en mètres (9 et 26 par défaut) ; soleil = [couleur, force, x, y, z] ; contre = lumière de dos */
export const AMBIANCES = {
  studio: { haut: "#0b3527", bas: "#1d7050", sol: "#2c8560", hemi: ["#fff3e4", "#2b7a58", 1.35], soleil: ["#fff1da", 2.7, -3, 5, 4], contre: ["#ffd98a", 0, 2.5, 3, -4], brume: [6.5, 15] },
  nuit: { haut: "#061a26", bas: "#1f4f5c", sol: "#b9cbe6", hemi: ["#86a6dc", "#5a5468", 1.25], soleil: ["#bcd2ff", 1.9, -3.5, 5, 3], contre: ["#ffce86", 0, 2.5, 3, -4] },
  jour: { haut: "#4fa3de", bas: "#d6edf8", sol: "#eef4fb", hemi: ["#cfe6ff", "#a9b8b4", 1.3], soleil: ["#fff3df", 2.9, -3, 5.5, 4], contre: ["#ffffff", 0, 2.5, 3, -4] },
  dore: { haut: "#5a5f9e", bas: "#ffbd78", sol: "#fbe6d8", hemi: ["#d6c0dc", "#e0a088", 1.25], soleil: ["#ff9f4a", 5.4, -5.2, 1.55, 1.2], contre: ["#ffb35c", 0, 2.5, 2, -4] },
  interieur: { haut: "#4a2029", bas: "#8f4d47", sol: "#a87650", hemi: ["#ffe2c0", "#7a4238", 1.15], soleil: ["#ffd29a", 2.6, -2.5, 4.5, 3.5], contre: ["#ffce86", 0, 2.5, 3, -4] },
  gris: { haut: "#6d7774", bas: "#8d9894", sol: "#98a29e", hemi: ["#ffffff", "#9aa39f", 1.8], soleil: ["#ffffff", 0.9, -3, 5, 4], contre: ["#ffffff", 0, 2.5, 3, -4] },
};
const cA = new THREE.Color(), cB = new THREE.Color();
const mCol = (dst, a, b, m) => dst.copy(cA.set(a)).lerp(cB.set(b), m);

const cielMat = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { haut: { value: new THREE.Color() }, bas: { value: new THREE.Color() }, courbe: { value: 0.75 } },
  vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "varying vec3 d; uniform vec3 haut, bas; uniform float courbe; void main(){ float h = clamp(normalize(d).y * 1.5, 0., 1.); gl_FragColor = vec4(mix(bas, haut, pow(h, courbe)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" });

/* ================================================================== personnages articulés */
const M4 = new THREE.Matrix4(), VX = new THREE.Vector3(), VY = new THREE.Vector3(), VZ = new THREE.Vector3(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), V4 = new THREE.Vector3();
const COTES = ["G", "D"];
export const POSE0 = { y: 0, bassin: [0, 0, 0], torse: [0, 0, 0], tete: [0, 0, 0], brasG: [0.05, 0, 0.16], brasD: [0.05, 0, 0.16], coudeG: 0.25, coudeD: 0.25, mainG: [0, 0, 0], mainD: [0, 0, 0], jambeG: [0, 0, 0.04], jambeD: [0, 0, 0.04], genouG: 0, genouD: 0, piedG: 0, piedD: 0 };
/** mélange deux poses (les champs absents prennent la pose neutre) */
export const melPose = (p, q, m) => { const r = {}; for (const c in POSE0) { const a = p[c] ?? POSE0[c], b = q[c] ?? POSE0[c]; r[c] = Array.isArray(a) ? a.map((x, i) => mix(x, b[i], m)) : mix(a, b, m); } return r; };
/** suite de poses clés : clesPose(t, [[0, poseA], [0.4, poseB, ease.out], …]) */
export const clesPose = (t, cles) => { if (t <= cles[0][0]) return cles[0][1]; for (let i = 1; i < cles.length; i++) if (t <= cles[i][0]) return melPose(cles[i - 1][1], cles[i][1], (cles[i][2] ?? ease.inOut)(lin(cles[i - 1][0], cles[i][0], t))); return cles[cles.length - 1][1]; };
const S = Math.sin, C = Math.cos;
/** poses prêtes : k.poses.marche(phase) avec phase en tours (1 = deux pas) */
export const poses = {
  repos: (t = 0) => ({ y: S(t * 1.9) * 0.004, torse: [S(t * 1.9) * 0.018, S(t * 0.6) * 0.03, 0], tete: [S(t * 1.9 - 0.6) * 0.02, S(t * 0.5) * 0.1, 0], brasG: [0.04 + S(t * 1.9 - 0.5) * 0.03, 0, 0.18 + S(t * 1.9) * 0.02], brasD: [0.04 + S(t * 1.9 - 0.7) * 0.03, 0, 0.18 + S(t * 1.9) * 0.02], coudeG: 0.3, coudeD: 0.3 }),
  marche: (p = 0) => { const a = p * Math.PI * 2, j = (o) => { const s = S(a + o), c = C(a + o); return { r: -s * 0.55, g: Math.max(0, c) * 0.95 + 0.08 }; }, g = j(0), d = j(Math.PI); return { y: Math.abs(C(a)) * 0.035 - 0.025, bassin: [0.03, S(a) * 0.09, 0], torse: [0.05, -S(a) * 0.16, 0], tete: [-0.04, S(a) * 0.08, 0], jambeG: [g.r, 0, 0.02], jambeD: [d.r, 0, 0.02], genouG: g.g, genouD: d.g, piedG: -g.r * 0.35 - g.g * 0.25, piedD: -d.r * 0.35 - d.g * 0.25, brasG: [S(a) * 0.6, 0, 0.12], brasD: [-S(a) * 0.6, 0, 0.12], coudeG: 0.45 - S(a) * 0.2, coudeD: 0.45 + S(a) * 0.2 }; },
  course: (p = 0) => { const a = p * Math.PI * 2, j = (o) => { const s = S(a + o), c = C(a + o); return { r: -s * 1.0 - 0.15, g: Math.max(0, c) * 1.7 + 0.3 }; }, g = j(0), d = j(Math.PI); return { y: Math.abs(S(a)) * 0.09 - 0.05, bassin: [0.2, S(a) * 0.15, 0], torse: [0.16, -S(a) * 0.3, 0], tete: [-0.28, S(a) * 0.14, 0], jambeG: [g.r, 0, 0.02], jambeD: [d.r, 0, 0.02], genouG: g.g, genouD: d.g, piedG: 0.25, piedD: 0.25, brasG: [S(a) * 1.15, 0, 0.16], brasD: [-S(a) * 1.15, 0, 0.16], coudeG: 1.5, coudeD: 1.5 }; },
  salut: (t = 0) => ({ ...poses.repos(t), brasD: [-0.35, 0, 2.55], coudeD: 0.35 + S(t * 7) * 0.28, tete: [0, 0, -0.1] }),
  joie: (t = 0) => ({ y: Math.abs(S(t * 5)) * 0.12, brasG: [-0.2, 0, 2.6], brasD: [-0.2, 0, 2.6], coudeG: 0.3, coudeD: 0.3, torse: [-0.08, 0, 0], tete: [-0.15, 0, 0] }),
  arme: () => ({ y: -0.09, bassin: [0, -0.55, 0], torse: [0.08, -0.5, 0], tete: [0, 0.85, 0], brasD: [0.95, 0, 0.35], coudeD: 1.9, brasG: [-1.15, 0, 0.1], coudeG: 1.0, jambeG: [-0.55, 0, 0.05], genouG: 0.6, piedG: -0.05, jambeD: [0.3, 0, 0.1], genouD: 0.62, piedD: -0.3 }),
  frappe: () => ({ y: -0.07, bassin: [0.1, 0.5, 0], torse: [0.16, 0.5, 0], tete: [-0.12, -0.75, 0], brasD: [-1.6, 0.35, 0.05], coudeD: 0.02, brasG: [0.5, 0, 0.35], coudeG: 1.7, jambeG: [-0.6, 0, 0.05], genouG: 0.75, piedG: -0.12, jambeD: [0.6, 0, 0.05], genouD: 0.12, piedD: 0.1 }),
  accroupi: () => ({ y: -0.26, bassin: [0.25, 0, 0], torse: [0.35, 0, 0], tete: [-0.35, 0, 0], jambeG: [-1.15, 0, 0.14], jambeD: [-1.15, 0, 0.14], genouG: 1.75, genouD: 1.75, piedG: -0.6 + 0.25, piedD: -0.6 + 0.25, brasG: [0.5, 0, 0.3], brasD: [0.5, 0, 0.3], coudeG: 0.5, coudeD: 0.5 }),
  assis: () => ({ y: -0.3, torse: [0.04, 0, 0], jambeG: [-1.52, 0, 0.08], jambeD: [-1.52, 0, 0.08], genouG: 1.5, genouD: 1.5, brasG: [-0.55, 0, 0.1], brasD: [-0.55, 0, 0.1], coudeG: 0.7, coudeD: 0.7 }),
  /** le bras droit tendu vers le haut, sur la pointe des pieds */
  attrape: () => ({ y: 0.02, bassin: [0, 0, 0], torse: [-0.1, 0.1, 0.06], tete: [-0.4, 0, 0], brasD: [-2.75, 0, 0.12], coudeD: 0.12, brasG: [0.25, 0, 0.35], coudeG: 0.4, piedG: 0.25, piedD: 0.25 }),
  triste: () => ({ y: -0.02, torse: [0.24, 0, 0], tete: [0.42, 0, 0], brasG: [-0.1, 0, 0.06], brasD: [-0.1, 0, 0.06], coudeG: 0.12, coudeD: 0.12, jambeG: [-0.08, 0, 0.02], jambeD: [-0.08, 0, 0.02], genouG: 0.18, genouD: 0.18, piedG: -0.1, piedD: -0.1 }),
  surprise: () => ({ y: 0, torse: [-0.16, 0, 0], tete: [-0.06, 0, 0], brasG: [-0.5, 0, 1.15], brasD: [-0.5, 0, 1.15], coudeG: 1.0, coudeD: 1.0 }),
};

/** squelette commun au bonhomme et au robot. Hanche à 0,62 m, épaules à 1,06 m, sommet du crâne vers 1,66 m. */
function squelette() {
  const G = (n) => { const g = new THREE.Group(); g.name = n; return g; }, os = {}, racine = G("racine"), corps = (os.corps = G("corps")); racine.add(corps);
  const bassin = (os.bassin = G("bassin")); bassin.position.y = 0.62; corps.add(bassin);
  const torse = (os.torse = G("torse")); bassin.add(torse); const tete = (os.tete = G("tete")); tete.position.y = 0.5; torse.add(tete);
  for (const c of COTES) {
    const s = c === "G" ? 1 : -1, b = (os["bras" + c] = G("bras" + c)), av = (os["avant" + c] = G("avant" + c)), m = (os["main" + c] = G("main" + c));
    b.position.set(s * 0.185, 0.41, 0); av.position.y = -0.21; m.position.y = -0.2; torse.add(b); b.add(av); av.add(m);
    const j = (os["jambe" + c] = G("jambe" + c)), t = (os["tibia" + c] = G("tibia" + c)), p = (os["pied" + c] = G("pied" + c));
    j.position.set(s * 0.092, 0, 0); t.position.y = -0.29; p.position.y = -0.27; bassin.add(j); j.add(t); t.add(p);
  }
  racine.os = os; racine.pose0 = {};
  racine.poser = (p = {}) => {
    const v = (c) => p[c] ?? POSE0[c]; os.bassin.position.y = 0.62 + v("y"); os.bassin.rotation.set(...v("bassin")); os.torse.rotation.set(...v("torse")); os.tete.rotation.set(...v("tete"));
    for (const c of COTES) { const s = c === "G" ? 1 : -1, b = v("bras" + c), j = v("jambe" + c), m = v("main" + c); os["bras" + c].rotation.set(b[0], s * b[1], s * b[2]); os["avant" + c].rotation.set(-v("coude" + c), 0, 0); os["main" + c].rotation.set(m[0], s * m[1], s * m[2]); os["jambe" + c].rotation.set(j[0], s * j[1], s * j[2]); os["tibia" + c].rotation.set(v("genou" + c), 0, 0); os["pied" + c].rotation.set(v("pied" + c), 0, 0); }
    return racine;
  };
  /** cinématique inverse à deux os : `cible` en coordonnées du monde ; `m` = 0 pose normale, 1 = la main (le pied) est sur la cible */
  const ik = (haut, bas, L1, L2, cible, pole, signe, m) => {
    racine.updateWorldMatrix(true, true); const par = haut.parent; const d = par.worldToLocal(V1.copy(cible)).sub(haut.position); const l = borne(d.length(), 0.06, L1 + L2 - 0.002); d.normalize();
    const perp = V2.copy(pole).addScaledVector(d, -V2.dot(d)).normalize(); const ca = borne((L1 * L1 + l * l - L2 * L2) / (2 * L1 * l), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const e = V3.copy(d).multiplyScalar(ca).addScaledVector(perp, sa); VY.copy(e).negate(); VZ.copy(perp).multiplyScalar(signe); VZ.addScaledVector(e, -VZ.dot(e)).normalize(); VX.crossVectors(VY, VZ);
    const q = new THREE.Quaternion().setFromRotationMatrix(M4.makeBasis(VX, VY, VZ)); haut.quaternion.slerp(q, m);
    const f = V4.copy(d).multiplyScalar(l).addScaledVector(e, -L1).normalize(); bas.rotation.x = mix(bas.rotation.x, signe * Math.acos(borne(f.dot(e), -1, 1)), m);
  };
  const pB = new THREE.Vector3(), pJ = new THREE.Vector3();
  racine.mainVers = (c, cible, m = 1) => { ik(os["bras" + c], os["avant" + c], 0.21, 0.24, Array.isArray(cible) ? new THREE.Vector3(...cible) : cible, pB.set(c === "G" ? 0.5 : -0.5, -0.7, -0.6), -1, m); return racine; };
  racine.piedVers = (c, cible, m = 1) => { const t = Array.isArray(cible) ? new THREE.Vector3(...cible) : cible.clone(); t.y += 0.06; ik(os["jambe" + c], os["tibia" + c], 0.29, 0.27, t, pJ.set(0, 0, 1), 1, m); racine.updateWorldMatrix(true, true); os["pied" + c].quaternion.slerp(os["tibia" + c].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(racine.getWorldQuaternion(new THREE.Quaternion())), m); return racine; }; // le pied reste à plat
  /** où est la main (ou n'importe quel os) dans le monde */
  racine.ou = (n, local = [0, 0, 0]) => { racine.updateWorldMatrix(true, true); return os[n].localToWorld(new THREE.Vector3(...local)); };
  return racine;
}
const maille = (geo, m, ombre = true) => { const x = new THREE.Mesh(geo, m); x.castShadow = ombre; x.receiveShadow = true; return x; };

/** le bonhomme à tête boule : bonnet, pull à bande dorée, moufles et bottes. Options : pull, bande, bonnet (couleur ou false), pantalon, moufles, peau, echarpe (couleur), matiere(couleur) → matériau */
export function bonhomme(o = {}) {
  const c = { pull: PAL.rouge, bande: PAL.orClair, bonnet: PAL.sapin, pantalon: "#2d4a6b", moufles: PAL.orClair, bottes: "#4a3022", peau: PAL.peau, echarpe: null, ...o }, M = c.matiere ?? ((x, n) => (n === "peau" ? mat(x, { lueur: "#ffc9a0", force: 0.16 }) : mat(x))), r = squelette(), os = r.os, mp = {}; const m = (n) => (mp[n] ??= M(c[n], n)); r.mats = mp;
  const torseG = partager("bh:torse", () => tour([[0.001, -0.07], [0.12, -0.065], [0.172, 0], [0.19, 0.12], [0.186, 0.26], [0.165, 0.38], [0.11, 0.46], [0.07, 0.49], [0.001, 0.5]], 36));
  os.torse.add(maille(torseG, m("pull")));
  const bande = maille(partager("bh:bande", () => { const g = tour([[0.186, 0.13], [0.194, 0.135], [0.196, 0.19], [0.195, 0.245], [0.186, 0.25]], 36); return g; }), m("bande")); os.torse.add(bande);
  const col = maille(partager("bh:col", () => new THREE.TorusGeometry(0.085, 0.032, 10, 28)), m(c.echarpe ? "echarpe" : "pull")); col.rotation.x = Math.PI / 2; col.position.y = 0.475; os.torse.add(col);
  if (c.echarpe) { col.scale.set(1.3, 1.3, 1.5); const p = maille(partager("bh:pan", () => { const g = boite(0.085, 0.3, 0.035, 0.016); g.translate(0, -0.13, 0); return g; }), m("echarpe")); p.position.set(0.07, 0.45, 0.13); p.rotation.set(-0.16, 0, 0.12); os.torse.add(p); r.pan = p; }
  const hanche = maille(partager("bh:hanche", () => { const g = new THREE.SphereGeometry(0.165, 28, 18); g.scale(1, 0.62, 0.92); return g; }), m("pantalon")); hanche.position.y = -0.02; os.bassin.add(hanche);
  // tête
  const R = 0.265, cr = new THREE.Group(); cr.position.y = R - 0.02; os.tete.add(cr); r.crane = cr; cr.add(maille(partager("bh:tete", () => { const g = new THREE.SphereGeometry(0.265, 40, 30); g.scale(1, 0.97, 0.97); return g; }), m("peau")));
  const sur = (az, el, k = 1) => [Math.sin(az) * Math.cos(el) * R * k, Math.sin(el) * R * k, Math.cos(az) * Math.cos(el) * R * k];
  const noir = matCommune("oeil", "#1b1512", { rugosite: 0.25 }), blanc = partager("mat:reflet", () => new THREE.MeshBasicMaterial({ color: "#ffffff" })); const yeux = {}, sourcils = {}; r.yeux = yeux; r.sourcils = sourcils;
  for (const k of COTES) {
    const y = new THREE.Group(), b = maille(partager("bh:oeil", () => { const g = new THREE.SphereGeometry(0.034, 18, 14); g.scale(0.82, 1.3, 0.27); return g; }), noir, false), e = maille(partager("bh:eclat", () => new THREE.SphereGeometry(0.0095, 10, 8).scale(1, 1, 0.3)), blanc, false); e.position.set(-0.008, 0.017, 0.0085); y.add(b, e); cr.add(y); yeux[k] = y;
    const s = maille(partager("bh:sourcil", () => { const g = new THREE.CapsuleGeometry(0.0095, 0.062, 4, 8); g.rotateZ(Math.PI / 2); return g; }), matCommune("sourcil", "#4a2f20"), false); cr.add(s); sourcils[k] = s;
  }
  const nez = maille(partager("bh:nez", () => new THREE.SphereGeometry(0.026, 14, 10)), m("peau"), false); nez.position.set(...sur(0, -0.05, 1.03)); cr.add(nez);
  for (const s of [-1, 1]) { const j = maille(partager("bh:joue", () => { const g = new THREE.SphereGeometry(0.034, 14, 10); g.scale(1, 0.7, 0.2); return g; }), partager("mat:joue", () => mat("#ff9f8c", { transparent: true, opacity: 0.55 })), false); j.position.set(...sur(s * 0.62, -0.24, 0.985)); j.rotation.set(0.24, s * 0.62, 0); cr.add(j); }
  // bouche : un ruban de 2 × 13 sommets posé sur la tête
  const NB = 13, bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.BufferAttribute(new Float32Array(NB * 6), 3)); bg.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(NB * 6), 3)); const ix = []; for (let i = 0; i < NB - 1; i++) ix.push(i, i + NB, i + 1, i + 1, i + NB, i + NB + 1); bg.setIndex(ix);
  const bouche = new THREE.Mesh(bg, partager("mat:bouche", () => mat("#7a1f24", { rugosite: 0.6, side: THREE.DoubleSide }))); bouche.frustumCulled = false; cr.add(bouche);
  /** visage({ ouverts 0..1, regard: [x, y] -1..1, sourire -1..1, bouche 0..1 (ouverture), large 0..1, sourcils -1 fâché .. 1 surpris }) */
  r.visage = ({ ouverts = 1, regard = [0, 0], sourire = 0.7, bouche: ouv = 0, large = 0.5, sourcils: sc = 0 } = {}) => {
    for (const k of COTES) { const s = k === "G" ? 1 : -1, az = s * 0.36 + regard[0] * 0.24, el = 0.09 + regard[1] * 0.18; yeux[k].position.set(...sur(az, el, 0.985)); yeux[k].rotation.set(-el, az, 0); yeux[k].scale.set(1, Math.max(0.09, ouverts), 1); const e2 = 0.42 + sc * 0.09; sourcils[k].position.set(...sur(s * 0.37, e2, 1.0)); sourcils[k].rotation.set(-e2, s * 0.37, s * (sc < 0 ? -sc * 0.42 : -sc * 0.12), "YXZ"); }
    const lg = mix(0.17, 0.42, large), p = bg.attributes.position, n = bg.attributes.normal; for (let i = 0; i < NB; i++) { const u = (i / (NB - 1)) * 2 - 1, y0 = -0.36 + sourire * 0.13 * (u * u - 0.35), ep = Math.sqrt(Math.max(0, 1 - u * u)), h = 0.016 + ep * 0.022 + ep * ouv * 0.3; for (const [j, e] of [[i, y0 + h * 0.35], [i + NB, y0 - h * 0.65]]) { const q = sur(u * lg, e, 1.004); p.setXYZ(j, ...q); n.setXYZ(j, q[0] / R, q[1] / R, q[2] / R); } } p.needsUpdate = true; n.needsUpdate = true; return r;
  };
  r.visage();
  if (c.bonnet) { const b = new THREE.Group(); b.rotation.x = -0.16; b.add(maille(partager("bh:bonnet", () => tour([[0.272, 0.075], [0.276, 0.12], [0.255, 0.2], [0.19, 0.285], [0.09, 0.335], [0.001, 0.345]], 36)), m("bonnet"))); const bord = maille(partager("bh:bord", () => { const g = new THREE.TorusGeometry(0.262, 0.036, 12, 40); g.rotateX(Math.PI / 2); g.scale(1, 1.25, 1); return g; }), matCommune("laine", "#fff8ec")); bord.position.y = 0.09; const pom = maille(partager("bh:pompon", () => new THREE.IcosahedronGeometry(0.062, 3)), matCommune("laine", "#fff8ec")); pom.position.y = 0.375; b.add(bord, pom); cr.add(b); r.bonnet = b; }
  // membres
  const caps = (cle, R1, R2, l) => partager("bh:" + cle, () => tour([[0.001, -l - R2], [R2 * 0.72, -l - R2 * 0.7], [R2, -l], [mix(R1, R2, 0.5), -l / 2], [R1, 0], [R1 * 0.72, R1 * 0.7], [0.001, R1]], 20));
  for (const k of COTES) {
    const s = k === "G" ? 1 : -1; os["bras" + k].add(maille(caps("bras", 0.066, 0.056, 0.21), m("pull"))); os["avant" + k].add(maille(caps("avant", 0.056, 0.05, 0.15), m("pull")));
    const mf = maille(partager("bh:moufle", () => { const g = new THREE.SphereGeometry(0.062, 20, 16); g.scale(0.86, 1.12, 0.9); return g; }), m("moufles")), pc = maille(partager("bh:pouce", () => { const g = new THREE.CapsuleGeometry(0.02, 0.035, 5, 10); return g; }), m("moufles")); mf.position.y = -0.045; pc.position.set(-s * 0.03, -0.03, 0.05); pc.rotation.set(0.7, 0, s * 0.35); os["main" + k].add(mf, pc);
    os["jambe" + k].add(maille(caps("cuisse", 0.086, 0.07, 0.29), m("pantalon"))); os["tibia" + k].add(maille(caps("tibia", 0.07, 0.062, 0.22), m("pantalon")));
    const bt = maille(partager("bh:botte", () => fusion([{ geo: boite(0.125, 0.085, 0.225, 0.04), pos: [0, -0.018, 0.035] }, { geo: new THREE.CylinderGeometry(0.068, 0.064, 0.12, 18), pos: [0, 0.045, -0.012] }])), m("bottes")); os["pied" + k].add(bt);
  }
  return r.poser();
}

/** le robot : mêmes os, mêmes poses. Options : coque, joints, yeux (couleur) */
export function robot(o = {}) {
  const c = { coque: "#dfe7e4", joints: "#33423d", yeux: PAL.or, accent: PAL.rouge, ...o }, M = c.matiere ?? ((x, n) => mat(x, n === "joints" ? { rugosite: 0.6, metal: 0.3 } : { rugosite: 0.38, metal: 0.15 })), r = squelette(), os = r.os, mp = {}; const m = (n) => (mp[n] ??= M(c[n], n)); r.mats = mp;
  const lum = (r.lum = mat("#000000", { lueur: c.yeux, force: 2.2 }));
  const T = maille(partager("rb:torse", () => { const g = boite(0.36, 0.4, 0.26, 0.07); g.translate(0, 0.24, 0); return g; }), m("coque")); const pl = maille(partager("rb:plastron", () => { const g = boite(0.2, 0.13, 0.03, 0.014); g.translate(0, 0.28, 0.128); return g; }), m("joints")); const bt = maille(partager("rb:bouton", () => { const g = new THREE.SphereGeometry(0.024, 14, 10); g.scale(1, 1, 0.5); return g; }), lum, false); bt.position.set(0.045, 0.28, 0.145); const bt2 = maille(partager("rb:bouton", () => null), m("accent"), false); bt2.position.set(-0.045, 0.28, 0.145);
  os.torse.add(T, pl, bt, bt2); const cou = maille(partager("rb:cou", () => new THREE.CylinderGeometry(0.05, 0.06, 0.12, 16)), m("joints")); cou.position.y = 0.48; os.torse.add(cou); const bs = maille(partager("rb:bassin", () => { const g = boite(0.26, 0.13, 0.2, 0.05); return g; }), m("joints")); bs.position.y = -0.01; os.bassin.add(bs);
  const cr = new THREE.Group(); cr.position.y = 0.21; os.tete.add(cr); r.crane = cr; cr.add(maille(partager("rb:tete", () => boite(0.46, 0.36, 0.34, 0.1, 4)), m("coque"))); const ec = maille(partager("rb:ecran", () => { const g = boite(0.37, 0.24, 0.05, 0.024); g.translate(0, -0.005, 0.158); return g; }), partager("mat:ecran", () => mat("#0d1f1a", { rugosite: 0.18 }))); cr.add(ec);
  const ant = maille(partager("rb:antenne", () => { const g = new THREE.CylinderGeometry(0.009, 0.012, 0.11, 8); g.translate(0, 0.225, 0); return g; }), m("joints")); const bl = maille(partager("rb:boule", () => new THREE.SphereGeometry(0.032, 16, 12)), lum, false); bl.position.y = 0.295; cr.add(ant, bl); r.yeux = {};
  for (const k of COTES) { const s = k === "G" ? 1 : -1, y = maille(partager("rb:oeil", () => { const g = new THREE.SphereGeometry(0.036, 18, 14); g.scale(1, 1.25, 0.35); return g; }), lum, false); y.position.set(s * 0.085, 0.005, 0.185); cr.add(y); r.yeux[k] = y; const or = maille(partager("rb:oreille", () => { const g = new THREE.CylinderGeometry(0.062, 0.062, 0.05, 20); g.rotateZ(Math.PI / 2); return g; }), m("joints")); or.position.set(s * 0.245, 0, 0); cr.add(or); }
  r.visage = ({ ouverts = 1, regard = [0, 0] } = {}) => { for (const k of COTES) { const s = k === "G" ? 1 : -1; r.yeux[k].position.set(s * 0.085 + regard[0] * 0.05, 0.005 + regard[1] * 0.04, 0.185); r.yeux[k].scale.y = Math.max(0.1, ouverts); } return r; };
  const seg = (cle, w, l) => partager("rb:" + cle, () => { const g = boite(w, l * 0.86, w, w * 0.34); g.translate(0, -l / 2, 0); return g; }), rot = (R) => partager("rb:rot" + R, () => new THREE.SphereGeometry(R, 16, 12));
  for (const k of COTES) { os["bras" + k].add(maille(rot(0.066), m("joints")), maille(seg("bras", 0.095, 0.21), m("coque"))); os["avant" + k].add(maille(rot(0.045), m("joints")), maille(seg("avant", 0.1, 0.17), m("coque"))); const p = maille(partager("rb:main", () => { const g = boite(0.1, 0.1, 0.1, 0.035); g.translate(0, -0.035, 0); return g; }), m("joints")); os["main" + k].add(p); os["jambe" + k].add(maille(rot(0.066), m("joints")), maille(seg("cuisse", 0.115, 0.29), m("coque"))); os["tibia" + k].add(maille(rot(0.056), m("joints")), maille(seg("tibia", 0.12, 0.25), m("coque"))); const pd = maille(partager("rb:pied", () => { const g = boite(0.14, 0.085, 0.235, 0.03); g.translate(0, -0.018, 0.035); return g; }), m("joints")); os["pied" + k].add(pd); }
  return r.poser();
}

/* ================================================================== accessoires */
const vc = (o = {}) => mat("#ffffff", { vertexColors: true, ...o });
const matVC = () => partager("mat:vc", () => vc());
const GUIRL = [PAL.or, "#f87171", "#60a5fa", "#fff3c4"];
export const objets = {
  /** sapin de `h` m : { guirlande: true, neige: true, etoile: true } ; .guirlande(t, force) fait clignoter */
  sapin(h = 2, { guirlande = true, neige = true, etoile = true, vert = PAL.sapin } = {}) {
    const g = new THREE.Group(), cle = `sapin:${neige}:${vert}`;
    const corps = partager(cle, () => { const L4 = [[0.62, 0.24, 0.72], [0.52, 0.62, 0.66], [0.4, 0.98, 0.58], [0.27, 1.32, 0.5]], P = [{ geo: new THREE.CylinderGeometry(0.075, 0.1, 0.34, 12), couleur: PAL.ecorce, pos: [0, 0.15, 0] }]; L4.forEach(([r, y, hh], i) => { const c = new THREE.ConeGeometry(r, hh, 54, 7), p = c.attributes.position, col = new Float32Array(p.count * 3), v1 = new THREE.Color(vert), v2 = new THREE.Color(vert).multiplyScalar(0.55), nb = new THREE.Color(PAL.neige); for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), yy = p.getY(j), k = Math.hypot(x, z) / r, a = Math.atan2(z, x), o = 1 + 0.09 * k * Math.cos(a * 9 + i * 1.3); p.setXYZ(j, x * o, yy - 0.09 * k * k + 0.035 * k * Math.cos(a * 9 + i * 1.3), z * o); const cc = v2.clone().lerp(v1, k * 0.8 + 0.2); if (neige && yy > -hh / 2 + 0.001) cc.lerp(nb, doux(0.52, 0.66, bruit(a * 3.2 + i * 7, k * 5) + k * 0.12) * 0.92); cc.toArray(col, j * 3); } c.setAttribute("color", new THREE.BufferAttribute(col, 3)); c.computeVertexNormals(); P.push({ geo: c, pos: [0, y + hh / 2, 0] }); }); return fusion(P); });
    g.add(maille(corps, matVC())); g.lampes = [];
    if (guirlande) { GUIRL.forEach((c, i) => { const geo = partager("guirl:" + i, () => { const P = []; for (let j = i; j < 44; j += 4) { const u = j / 44, y = 0.32 + u * 1.32, a = j * 1.02 * 1.6, r = mix(0.6, 0.1, u) * (0.93 + 0.06 * Math.cos(a * 9)); P.push({ geo: new THREE.SphereGeometry(0.027, 10, 8), pos: [Math.cos(a) * r, y - 0.02, Math.sin(a) * r] }); } return fusion(P); }); const x = maille(geo, mat("#1a1a1a", { lueur: c, force: 2 }), false); x.receiveShadow = false; g.add(x); g.lampes.push(x); }); }
    if (etoile) { const e = maille(partager("etoile", () => etoileGeo(0.13, 0.035)), mat(PAL.or, { lueur: PAL.or, force: 0.9, rugosite: 0.4 })); e.position.y = 1.93; g.add(e); g.etoile = e; }
    g.guirlande = (t, f = 1) => g.lampes.forEach((l, i) => (l.material.emissiveIntensity = f * (0.6 + 1.9 * (0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.6))))); g.scale.setScalar(h / 2); return g;
  },
  /** paquet de côté `s` : .couvercle (à soulever, tourner), .noeud */
  cadeau(s = 0.5, { papier = PAL.rouge, ruban = PAL.or, haut = 0.8 } = {}) {
    const g = new THREE.Group(), h = s * haut, mp = mat(papier, { rugosite: 0.55 }), mr = mat(ruban, { rugosite: 0.35, metal: 0.25 }); const c = maille(boite(s, h, s, s * 0.035), mp); c.position.y = h / 2; g.add(c);
    const b1 = maille(boite(s * 0.17, h * 0.985, s * 1.015, s * 0.01), mr), b2 = maille(boite(s * 1.015, h * 0.985, s * 0.17, s * 0.01), mr); b1.position.y = b2.position.y = h / 2; g.add(b1, b2);
    const cv = (g.couvercle = new THREE.Group()); cv.position.y = h; const cc = maille(boite(s * 1.09, s * 0.17, s * 1.09, s * 0.035), mp), r1 = maille(boite(s * 0.175, s * 0.176, s * 1.1, s * 0.01), mr), r2 = maille(boite(s * 1.1, s * 0.176, s * 0.175, s * 0.01), mr); for (const x of [cc, r1, r2]) x.position.y = s * 0.075; cv.add(cc, r1, r2);
    const n = (g.noeud = new THREE.Group()); n.position.y = s * 0.165; for (const q of [-1, 1]) { const b = maille(new THREE.TorusGeometry(s * 0.125, s * 0.042, 10, 26), mr); b.scale.set(1.25, 0.82, 1.5); b.position.set(q * s * 0.15, s * 0.085, 0); b.rotation.z = q * 0.42; n.add(b); const p = maille(boite(s * 0.09, s * 0.02, s * 0.24, s * 0.008), mr); p.position.set(q * s * 0.1, s * 0.012, s * 0.13); p.rotation.set(0.1, q * 0.5, 0); n.add(p); } const ce = maille(new THREE.SphereGeometry(s * 0.062, 16, 12), mr); ce.position.y = s * 0.05; n.add(ce); cv.add(n); g.add(cv); g.papier = mp; g.ruban = mr; g.h = h; return g;
  },
  bonhommeDeNeige(h = 1.3) { const g = new THREE.Group(); g.add(maille(partager("bdn", () => { const P = [{ geo: new THREE.SphereGeometry(0.4, 32, 24), couleur: PAL.neige, pos: [0, 0.34, 0], ech: [1, 0.9, 1] }, { geo: new THREE.SphereGeometry(0.28, 32, 24), couleur: PAL.neige, pos: [0, 0.83, 0] }, { geo: new THREE.SphereGeometry(0.2, 32, 24), couleur: PAL.neige, pos: [0, 1.2, 0] }, { geo: new THREE.ConeGeometry(0.035, 0.2, 14), couleur: "#f08a2e", pos: [0, 1.19, 0.27], rot: [Math.PI / 2, 0, 0] }, { geo: new THREE.CylinderGeometry(0.145, 0.15, 0.2, 24), couleur: "#23312b", pos: [0, 1.46, 0] }, { geo: new THREE.CylinderGeometry(0.235, 0.235, 0.025, 28), couleur: "#23312b", pos: [0, 1.36, 0] }, { geo: new THREE.CylinderGeometry(0.152, 0.154, 0.05, 24), couleur: PAL.rouge, pos: [0, 1.395, 0] }, { geo: new THREE.TorusGeometry(0.165, 0.045, 10, 28), couleur: PAL.rouge, pos: [0, 1.035, 0], rot: [Math.PI / 2, 0, 0] }, { geo: boite(0.09, 0.3, 0.04, 0.018), couleur: PAL.rouge, pos: [0.1, 0.88, 0.27], rot: [-0.05, 0.3, 0.12] }]; for (const s of [-1, 1]) { P.push({ geo: new THREE.SphereGeometry(0.024, 12, 10), couleur: "#1b1512", pos: [s * 0.075, 1.25, 0.183] }); P.push({ geo: new THREE.CylinderGeometry(0.012, 0.018, 0.48, 8), couleur: PAL.ecorce, pos: [s * 0.44, 0.98, 0], rot: [0, 0, -s * 1.05] }); } for (let i = 0; i < 3; i++) P.push({ geo: new THREE.SphereGeometry(0.026, 12, 10), couleur: "#1b1512", pos: [0, 0.94 - i * 0.12, 0.262 + (i === 1 ? 0.012 : 0)] }); return fusion(P); }), matVC())); g.scale.setScalar(h / 1.56); return g; },
  /** lampadaire : .allumer(0..1) ; lampe: true ajoute une vraie PointLight */
  lampadaire(h = 2.4, { lampe = true } = {}) { const g = new THREE.Group(); g.add(maille(partager("lampad", () => fusion([{ geo: new THREE.CylinderGeometry(0.035, 0.05, 2.0, 14), couleur: "#23312b", pos: [0, 1.0, 0] }, { geo: new THREE.CylinderGeometry(0.1, 0.14, 0.16, 18), couleur: "#23312b", pos: [0, 0.08, 0] }, { geo: new THREE.CylinderGeometry(0.12, 0.07, 0.05, 18), couleur: "#23312b", pos: [0, 2.02, 0] }, { geo: new THREE.ConeGeometry(0.2, 0.15, 4), couleur: "#23312b", pos: [0, 2.42, 0], rot: [0, Math.PI / 4, 0] }, { geo: new THREE.ConeGeometry(0.17, 0.08, 4), couleur: PAL.neige, pos: [0, 2.49, 0], rot: [0, Math.PI / 4, 0] }])), matVC())); const v = maille(partager("lanterne", () => { const x = new THREE.CylinderGeometry(0.15, 0.095, 0.3, 4); x.rotateY(Math.PI / 4); return x; }), mat("#fff0c8", { lueur: "#ffc766", force: 2.6 }), false); v.position.y = 2.2; g.add(v); if (lampe) { const l = new THREE.PointLight("#ffbf6b", 9, 7, 1.8); l.position.y = 2.2; g.add(l); g.lampe = l; } g.allumer = (k) => { v.material.emissiveIntensity = 2.6 * k; if (g.lampe) g.lampe.intensity = 9 * k; }; g.scale.setScalar(h / 2.55); return g; },
  /** boule de Noël brillante de rayon `r`, son attache en haut */
  boule(r = 0.2, couleur = PAL.rouge, o = {}) { const g = new THREE.Group(), b = maille(new THREE.SphereGeometry(r, 48, 32), mat(couleur, { rugosite: 0.18, metal: 0.35, ...o })); g.add(b); const a = maille(new THREE.CylinderGeometry(r * 0.17, r * 0.2, r * 0.2, 16), mat(PAL.or, { rugosite: 0.3, metal: 0.8 })); a.position.y = r * 1.04; const n = maille(new THREE.TorusGeometry(r * 0.1, r * 0.025, 8, 18), a.material); n.position.y = r * 1.22; g.add(a, n); g.boule = b; return g; },
  /** chalet enneigé (≈ 2,2 m de large) : .fenetres = matériau lumineux */
  chalet(ech = 1, { fenetres = 1.6 } = {}) { const g = new THREE.Group(); g.add(maille(partager("chalet", () => { const P = []; for (let i = 0; i < 6; i++) { P.push({ geo: boite(2, 0.21, 0.14, 0.06, 2), couleur: i % 2 ? "#8a5a36" : "#7d5030", pos: [0, 0.12 + i * 0.2, 0.75] }); P.push({ geo: boite(2, 0.21, 0.14, 0.06, 2), couleur: "#7d5030", pos: [0, 0.12 + i * 0.2, -0.75] }); for (const s of [-1, 1]) P.push({ geo: boite(0.14, 0.21, 1.6, 0.06, 2), couleur: i % 2 ? "#7d5030" : "#8a5a36", pos: [s * 0.95, 0.12 + i * 0.2, 0] }); } const f = new THREE.Shape(); f.moveTo(-1, 0); f.lineTo(1, 0); f.lineTo(0, 0.85); f.closePath(); for (const z of [0.7, -0.78]) P.push({ geo: new THREE.ExtrudeGeometry(f, { depth: 0.08, bevelEnabled: false }), couleur: "#6d4429", pos: [0, 1.2, z] }); for (const s of [-1, 1]) { P.push({ geo: boite(1.55, 0.08, 1.95, 0.03, 2), couleur: "#4d2f20", pos: [s * 0.56, 1.6, 0], rot: [0, 0, -s * 0.705] }); P.push({ geo: boite(1.5, 0.14, 1.9, 0.07, 3), couleur: PAL.neige, pos: [s * 0.6, 1.69, 0], rot: [0, 0, -s * 0.705] }); } P.push({ geo: boite(0.26, 0.75, 0.26, 0.03, 2), couleur: "#8d4b40", pos: [0.55, 2.0, -0.3] }, { geo: boite(0.32, 0.1, 0.32, 0.045, 2), couleur: PAL.neige, pos: [0.55, 2.4, -0.3] }, { geo: boite(0.46, 0.86, 0.06, 0.02, 2), couleur: PAL.bordeaux, pos: [0, 0.44, 0.83] }, { geo: new THREE.SphereGeometry(0.03, 10, 8), couleur: PAL.or, pos: [0.15, 0.44, 0.88] }); for (const s of [-1, 1]) P.push({ geo: boite(0.46, 0.5, 0.05, 0.015, 2), couleur: "#4d2f20", pos: [s * 0.6, 0.68, 0.82] }, { geo: boite(0.52, 0.07, 0.12, 0.03, 2), couleur: PAL.neige, pos: [s * 0.6, 0.44, 0.86] }); return fusion(P); }), matVC())); const m = (g.fenetres = mat("#3a2412", { lueur: "#ffb751", force: fenetres })); g.add(maille(partager("chalet:f", () => fusion([-1, 1].flatMap((s) => [-1, 1].flatMap((x) => [-1, 1].map((y) => ({ geo: new THREE.BoxGeometry(0.17, 0.18, 0.02), pos: [s * 0.6 + x * 0.1, 0.68 + y * 0.105, 0.85] })))))), m, false)); g.scale.setScalar(ech); return g; },
  caisse(s = 0.5) { const g = maille(partager("caisse", () => { const P = [{ geo: boite(0.94, 0.94, 0.94, 0.02, 1), couleur: "#a8744a" }]; for (const a of [-1, 1]) for (const b of [-1, 1]) { P.push({ geo: boite(1, 0.12, 0.12, 0.02, 1), couleur: "#7c4f30", pos: [0, a * 0.44, b * 0.44] }, { geo: boite(0.12, 1, 0.12, 0.02, 1), couleur: "#7c4f30", pos: [a * 0.44, 0, b * 0.44] }, { geo: boite(0.12, 0.12, 1, 0.02, 1), couleur: "#7c4f30", pos: [a * 0.44, b * 0.44, 0] }); } for (const b of [-1, 1]) { P.push({ geo: boite(1.12, 0.1, 0.05, 0.015, 1), couleur: "#8c5b38", pos: [0, 0, b * 0.475], rot: [0, 0, 0.785] }, { geo: boite(0.05, 0.1, 1.12, 0.015, 1), couleur: "#8c5b38", pos: [b * 0.475, 0, 0], rot: [0.785, 0, 0] }); } return fusion(P); }), matVC()); g.scale.setScalar(s); const G = new THREE.Group(); g.position.y = s / 2; G.add(g); return G; },
  rocher(r = 0.4, graine = 1, couleur = "#7f8b8c") { const geo = new THREE.IcosahedronGeometry(1, 5), p = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = bruit(v.x * 1.7 + graine * 9 + v.z, v.y * 1.9 + graine * 5 + v.z * 0.7) * 0.5 + bruit(v.x * 4 + graine, v.z * 4 + v.y * 3) * 0.16; v.multiplyScalar(0.72 + n * 0.62); v.y *= 0.78; p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); const m = maille(geo, mat(couleur, { rugosite: 0.95 })); m.scale.setScalar(r); m.position.y = r * 0.4; const G = new THREE.Group(); G.add(m); return G; },
  /** boule de neige à lancer, ballon, balle : simple sphère */
  balle(r = 0.12, couleur = PAL.neige, o) { return maille(new THREE.SphereGeometry(r, 32, 22), mat(couleur, o)); },
};
objets.sucreOrge = ((geo) => (h = 0.9) => { const G = new THREE.Group(), m = maille(partager("sucre", geo), partager("mat:sucre", () => vc({ rugosite: 0.35 }))); m.scale.setScalar(h / 0.95); G.add(m); return G; })(() => { const g = tube([[0, 0, 0], [0, 0.35, 0], [0, 0.68, 0], [0.03, 0.82, 0], [0.13, 0.9, 0], [0.24, 0.83, 0], [0.26, 0.72, 0]], 0.045, 90, 14), p = g.attributes.position, uv = g.attributes.uv, c = new Float32Array(p.count * 3), a = new THREE.Color("#fffaf2"), b = new THREE.Color(PAL.rouge); for (let i = 0; i < p.count; i++) ((uv.getX(i) * 7 + uv.getY(i)) % 1 < 0.5 ? a : b).toArray(c, i * 3); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; });

/* ================================================================== effets 3D simples */
/** neige qui tombe, calculée par la carte graphique : .image(t, vent = 0, force = 1) */
export function neige({ n = 260, zone = [9, 5, 8], taille = 0.05, couleur = "#ffffff", graine = 3 } = {}) {
  const r = hasard(graine), p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = (r() - 0.5) * zone[0]; p[i * 3 + 1] = r() * zone[1]; p[i * 3 + 2] = (r() - 0.5) * zone[2]; s[i] = 0.5 + r(); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("s", new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, vent: { value: 0 }, force: { value: 1 }, haut: { value: zone[1] }, large: { value: zone[0] }, taille: { value: taille }, c: { value: new THREE.Color(couleur) }, ech: { value: 300 } },
    vertexShader: "attribute float s; uniform float t, vent, haut, large, taille, ech; varying float o; void main(){ vec3 p = position; p.y = mod(p.y - t * (.35 + s * .35), haut); p.x += sin(t * .8 * s + position.z * 3.) * .16 + vent * t; p.x = mod(p.x + large * .5, large) - large * .5; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(taille * s * projectionMatrix[1][1] * ech / -v.z, 1., 26.); o = smoothstep(0., .5, p.y) * smoothstep(haut, haut - .6, p.y); }",
    fragmentShader: "uniform vec3 c; uniform float force; varying float o; void main(){ float d = length(gl_PointCoord - .5), al = smoothstep(.5, .15, d) * o * .9 * force; if (al < .06) discard; gl_FragColor = vec4(c, al);\n#include <colorspace_fragment>\n}" });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.image = (t, vent = 0, force = 1) => { m.uniforms.t.value = t; m.uniforms.vent.value = vent; m.uniforms.force.value = force; pts.visible = force > 0.01; }; pts.onBeforeRender = (r) => { m.uniforms.ech.value = r.getCurrentViewport(new THREE.Vector4()).w / 2; }; return pts;
}
const doucette = () => partager("tex:halo", () => texture(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.35, "rgba(255,255,255,.42)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128); }));
/** halo lumineux qui fait face à la caméra */
export const halo = (r = 1, couleur = "#ffd27a", force = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: doucette(), color: couleur, opacity: force, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(r * 2); return s; };
/** ombre de contact peinte au sol : tache sombre et douce de rayon `r` ; .force(0..1) */
export const ombreContact = (r = 0.35, force = 0.55, aplat = 1) => { const m = new THREE.Mesh(partager("plan", () => { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); return g; }), new THREE.MeshBasicMaterial({ map: doucette(), color: "#04140f", transparent: true, opacity: force, depthWrite: false })); m.scale.set(r, 1, r * aplat); m.position.y = 0.006; m.renderOrder = 1; m.force = (k) => { m.material.opacity = k; m.visible = k > 0.004; }; return m; };
/** cône de lumière visible dans l'air (rayon volumétrique) : pointe en `pos`, vers `cible` ; .force(0..1) */
export function faisceau({ pos = [0, 4, 0], cible = [0, 0, 0], rayon = 0.8, rayonHaut = 0.1, couleur = "#ffdf9e", force = 0.35 } = {}) {
  const a = new THREE.Vector3(...pos), b = new THREE.Vector3(...cible), l = a.distanceTo(b), g = new THREE.CylinderGeometry(rayonHaut, rayon, l, 48, 1, true); g.translate(0, -l / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(couleur) }, f: { value: force }, l: { value: l } }, vertexShader: "varying vec3 n, v; varying float y; uniform float l; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); v = normalize(-p.xyz); y = -position.y / l; gl_Position = projectionMatrix * p; }", fragmentShader: "varying vec3 n, v; varying float y; uniform vec3 c; uniform float f; void main(){ float b = pow(abs(dot(normalize(n), normalize(v))), 1.8); gl_FragColor = vec4(c, b * f * pow(max(0., 1. - y), .7) * smoothstep(0., .04, y));\n#include <colorspace_fragment>\n}" });
  const o = new THREE.Mesh(g, m); o.position.copy(a); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize()); o.force = (k) => { m.uniforms.f.value = k; o.visible = k > 0.003; }; o.renderOrder = 5; return o;
}
/** contour noir par coque inversée : ajoute à chaque maillage de `objet` une copie gonflée de `e` mètres ; renvoie { epaisseur(e) } */
export function contour(objet, e = 0.012, couleur = "#14251d") {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { e: { value: e }, c: { value: new THREE.Color(couleur) } }, vertexShader: "uniform float e; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); p.xyz += normalize(normalMatrix * normal) * e; gl_Position = projectionMatrix * p; }", fragmentShader: "uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}" }), L = []; objet.traverse((x) => { if (x.isMesh && !x.userData.sansContour && !x.material.transparent) L.push(x); }); const C = L.map((x) => { const y = new THREE.Mesh(x.geometry, m); y.userData.sansContour = true; x.add(y); return y; }); return { mat: m, epaisseur: (v) => { m.uniforms.e.value = v; C.forEach((y) => (y.visible = v > 0.0003)); } };
}

/* ================================================================== le plateau */
/** décor de base : ciel dégradé, sol, trois lumières, ombres, caméra. ambiance = clé d'AMBIANCES */
function plateau({ ambiance = "studio", sol = true, ombres = true, fov = 32, pos = [0, 1.7, 5.6], vise = [0, 0.85, 0], etendue = 3.2, brume = 1 } = {}, r) {
  const s = new THREE.Scene(), ciel = new THREE.Mesh(partager("ciel", () => new THREE.SphereGeometry(48, 32, 20)), cielMat()); ciel.renderOrder = -10; ciel.frustumCulled = false; s.add(ciel); s.fog = new THREE.Fog("#ffffff", 9 * brume, 30 * brume);
  const p = { scene: s, ciel, camera: camera(fov, pos, vise) }; if (sol) { const x = (p.sol = new THREE.Mesh(partager("sol", () => { const g = new THREE.CircleGeometry(40, 64); g.rotateX(-Math.PI / 2); return g; }), mat("#ffffff", { rugosite: 0.95 }))); x.receiveShadow = true; s.add(x); }
  const h = (p.hemi = new THREE.HemisphereLight()), o = (p.soleil = new THREE.DirectionalLight()), c = (p.contre = new THREE.DirectionalLight()); s.add(h, o, o.target, c, c.target); o.castShadow = ombres; o.shadow.mapSize.set(1024, 1024); o.shadow.radius = 3; o.shadow.bias = -0.0006; o.shadow.normalBias = 0.02; const q = o.shadow.camera; q.left = q.bottom = -etendue; q.right = q.top = etendue; q.near = 0.5; q.far = 24;
  if (r) { s.environment = envStudio(r); s.environmentIntensity = 0.25; }
  /** mélange deux ambiances : p.ambiance("gris", "dore", a) */
  p.ambiance = (A, B = A, m = 0) => { const a = typeof A === "string" ? AMBIANCES[A] : A, b = typeof B === "string" ? AMBIANCES[B] : B, U = ciel.material.uniforms; mCol(U.haut.value, a.haut, b.haut, m); mCol(U.bas.value, a.bas, b.bas, m); s.fog.color.copy(U.bas.value); const f0 = a.brume ?? [9, 26], f1 = b.brume ?? [9, 26]; s.fog.near = mix(f0[0], f1[0], m) * brume; s.fog.far = mix(f0[1], f1[1], m) * brume; if (p.sol) mCol(p.sol.material.color, a.sol, b.sol, m); mCol(h.color, a.hemi[0], b.hemi[0], m); mCol(h.groundColor, a.hemi[1], b.hemi[1], m); h.intensity = mix(a.hemi[2], b.hemi[2], m); for (const [l, n] of [[o, "soleil"], [c, "contre"]]) { mCol(l.color, a[n][0], b[n][0], m); l.intensity = mix(a[n][1], b[n][1], m); l.position.set(...[2, 3, 4].map((i) => mix(a[n][i], b[n][i], m))); } const E = l2(o.position); o.position.multiplyScalar(9 / E); return p; };
  p.ajouter = (...x) => { s.add(...x); return x[0]; }; return p.ambiance(ambiance);
}
const l2 = (v) => Math.max(0.001, v.length());
export function camera(fov = 35, pos = [0, 1.6, 5], vise = [0, 0.8, 0]) {
  const c = new THREE.PerspectiveCamera(fov, 4 / 3, 0.05, 100); /** c.placer(position, cible, fov, roulis) */
  c.placer = (p, v, f, roulis = 0) => { c.position.set(...p); c.up.set(0, 1, 0); c.lookAt(...v); if (roulis) c.rotateZ(roulis); if (f && f !== c.fov) c.fov = f; c.updateProjectionMatrix(); return c; }; return c.placer(pos, vise, fov);
}
/** petit studio qui sert de reflet aux matières brillantes (calculé une fois) */
function envStudio(r) {
  return partager("env", () => { const s = new THREE.Scene(); s.background = new THREE.Color("#24483a"); const pan = (c, f, w, h, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); }; pan("#ffffff", 9, 4, 2.4, [-3.5, 4, 3]); pan("#ffd9a0", 5, 1.6, 4, [5, 1, 1]); pan("#a9d4ff", 3.5, 1.6, 4, [-5, 1, -2]); pan("#ffffff", 2.5, 5, 1, [0, 5, -3]); pan("#d9e6df", 0.9, 14, 14, [0, -4, 0]); const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, 0.02).texture; g.dispose(); return t; });
}

/* ================================================================== aides 2D (repère 400 × 300) */
const POL = "Fredoka, Figtree, system-ui, sans-serif";
export const d2 = {
  L, H,
  /** fond dégradé plein cadre */
  fond(g, haut = "#0b3b2a", bas = "#0f4d36") { const d = g.createLinearGradient(0, 0, 0, H); d.addColorStop(0, haut); d.addColorStop(1, bas); g.fillStyle = d; g.fillRect(-1, -1, L + 2, H + 2); },
  texte(g, s, x, y, { taille = 18, couleur = "#fff", graisse = 600, aligne = "center", contour: ct, base = "middle", alpha = 1 } = {}) { g.save(); g.globalAlpha *= alpha; g.font = `${graisse} ${taille}px ${POL}`; g.textAlign = aligne; g.textBaseline = base; if (ct) { g.lineWidth = taille * 0.24; g.strokeStyle = ct; g.lineJoin = "round"; g.strokeText(s, x, y); } g.fillStyle = couleur; g.fillText(s, x, y); g.restore(); },
  rond(g, x, y, r, couleur, trait, ep = 2) { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); if (couleur) { g.fillStyle = couleur; g.fill(); } if (trait) { g.strokeStyle = trait; g.lineWidth = ep; g.stroke(); } },
  rect(g, x, y, w, h, r = 8, couleur, trait, ep = 2) { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); if (couleur) { g.fillStyle = couleur; g.fill(); } if (trait) { g.strokeStyle = trait; g.lineWidth = ep; g.stroke(); } },
  ligne(g, pts, couleur = "#fff", ep = 3, tirets) { g.beginPath(); pts.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.strokeStyle = couleur; g.lineWidth = ep; g.setLineDash(tirets ?? []); g.stroke(); g.setLineDash([]); },
  fleche(g, x1, y1, x2, y2, couleur = PAL.or, ep = 4) { const a = Math.atan2(y2 - y1, x2 - x1), t = ep * 3.2; d2.ligne(g, [[x1, y1], [x2 - Math.cos(a) * t * 0.7, y2 - Math.sin(a) * t * 0.7]], couleur, ep); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.45) * t, y2 - Math.sin(a - 0.45) * t); g.lineTo(x2 - Math.cos(a + 0.45) * t, y2 - Math.sin(a + 0.45) * t); g.closePath(); g.fillStyle = couleur; g.fill(); },
  /** courbe d'une fonction f(0..1) → 0..1 dans un cadre, avec un point en `u` */
  courbe(g, f, x, y, w, h, couleur = PAL.or, u = null, ep = 3) { d2.ligne(g, [[x, y], [x, y + h], [x + w, y + h]], "rgba(255,255,255,.35)", 1.5); d2.ligne(g, Array.from({ length: 41 }, (_, i) => [x + (w * i) / 40, y + h - h * f(i / 40)]), couleur, ep); if (u !== null) d2.rond(g, x + w * u, y + h - h * f(u), ep * 1.7, "#fff", couleur, 2); },
  etoile(g, x, y, r, couleur = PAL.or, rot = 0, branches = 5, creux = 0.45) { g.beginPath(); for (let i = 0; i < branches * 2; i++) { const a = rot - Math.PI / 2 + (i / branches) * Math.PI, R = i % 2 ? r * creux : r; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * R, y + Math.sin(a) * R); } g.closePath(); g.fillStyle = couleur; g.fill(); },
  /** étiquette arrondie : petit mot lisible posé sur l'image */
  etiquette(g, s, x, y, { taille = 14, fond = "rgba(8,30,22,.82)", couleur = "#fde68a", alpha = 1 } = {}) { if (alpha <= 0.01) return; g.save(); g.globalAlpha *= alpha; g.font = `600 ${taille}px ${POL}`; const w = g.measureText(s).width + taille * 1.3, h = taille * 1.85; x = borne(x, w / 2 + 6, L - w / 2 - 6); d2.rect(g, x - w / 2, y - h / 2, w, h, h / 2, fond); g.restore(); d2.texte(g, s, x, y + 0.5, { taille, couleur, alpha }); },
  /** bulle de prompt : la zone où l'on écrit à l'IA */
  prompt(g, s, x, y, w, { taille = 14, curseur = 0, h = 40 } = {}) { d2.rect(g, x, y, w, h, 12, "#fffdf6", PAL.or, 2); d2.texte(g, s, x + 12, y + h / 2 + 0.5, { taille, couleur: "#14251d", aligne: "left", graisse: 500 }); if (curseur) { g.font = `500 ${taille}px ${POL}`; const m = g.measureText(s).width; d2.rect(g, x + 14 + m, y + h / 2 - taille * 0.6, 2, taille * 1.2, 1, PAL.rouge); } },
  /** le bonhomme à plat, pieds en (x, y), haut de `h` : pose { bras: [g, d], jambes: [g, d] } en radians (0 = vers le bas, + vers l'extérieur), penche, regard -1..1, sourire -1..1 */
  bonhomme(g, x, y, h, { bras = [0.35, 0.35], jambes = [0.14, 0.14], penche = 0, regard = 0, sourire = 0.7, pull = PAL.rouge, bonnet = PAL.sapin, plat = null } = {}) { const u = h / 100, c = (k) => plat ?? k; g.save(); g.translate(x, y); g.scale(u, u); g.rotate(penche); g.lineCap = "round"; const membre = (x0, y0, a, l, e, k) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.sin(a) * l, y0 + Math.cos(a) * l); g.strokeStyle = c(k); g.lineWidth = e; g.stroke(); return [x0 + Math.sin(a) * l, y0 + Math.cos(a) * l]; }; for (const s of [-1, 1]) { const p = membre(s * 5.5, -34, s * jambes[s < 0 ? 0 : 1], 30, 9, "#2d4a6b"); d2.rect(g, p[0] - 5 + s * 1.5, p[1] - 3, 11, 7, 3.4, c("#4a3022")); } g.beginPath(); g.roundRect(-13, -64, 26, 34, 11); g.fillStyle = c(pull); g.fill(); if (!plat) { g.save(); g.clip(); g.fillStyle = PAL.orClair; g.fillRect(-14, -50, 28, 7); g.restore(); } for (const s of [-1, 1]) { const p = membre(s * 11.5, -58, s * bras[s < 0 ? 0 : 1], 21, 7.5, pull); d2.rond(g, p[0], p[1], 5.2, c(PAL.orClair)); } d2.rond(g, 0, -80, 18.5, c(PAL.peau)); if (bonnet) { g.beginPath(); g.arc(0, -82, 19, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fillStyle = c(bonnet); g.fill(); d2.rect(g, -20.5, -87, 41, 6.5, 3.2, c("#fff8ec")); d2.rond(g, 0, -102, 5, c("#fff8ec")); } if (!plat) { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 6.4 + regard * 4.5, -76, 2, 3.3, 0, 0, 7); g.fillStyle = "#1b1512"; g.fill(); } g.beginPath(); g.moveTo(-4.5 + regard * 4, -68 - sourire * 0.5); g.quadraticCurveTo(regard * 4, -68 + sourire * 4.5, 4.5 + regard * 4, -68 - sourire * 0.5); g.strokeStyle = "#7a1f24"; g.lineWidth = 1.8; g.stroke(); } g.restore(); },
  sapin(g, x, y, h, { couleur = PAL.sapin, guirlande = true, t = 0, etoile = true } = {}) { const u = h / 100; g.save(); g.translate(x, y); g.scale(u, u); d2.rect(g, -5, -14, 10, 14, 2, PAL.ecorce); for (const [w, a, b] of [[36, -12, -50], [28, -38, -72], [19, -62, -92]]) { g.beginPath(); g.moveTo(0, b); g.lineTo(w, a); g.quadraticCurveTo(0, a + 7, -w, a); g.closePath(); g.fillStyle = couleur; g.fill(); } if (guirlande) [[-14, -24], [4, -20], [20, -22], [-9, -44], [10, -47], [-3, -66], [6, -76]].forEach(([a, b], i) => { g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.7); d2.rond(g, a, b, 3, GUIRL[i % 4]); }); g.globalAlpha = 1; if (etoile) d2.etoile(g, 0, -95, 8); g.restore(); },
  cadeau(g, x, y, s, { papier = PAL.rouge, ruban = PAL.or } = {}) { d2.rect(g, x - s / 2, y - s * 0.72, s, s * 0.72, s * 0.06, papier); d2.rect(g, x - s * 0.56, y - s * 0.86, s * 1.12, s * 0.2, s * 0.05, papier); g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(x - s / 2, y - s * 0.66, s, s * 0.035); g.fillStyle = ruban; g.fillRect(x - s * 0.08, y - s * 0.86, s * 0.16, s * 0.86); for (const q of [-1, 1]) { g.beginPath(); g.ellipse(x + q * s * 0.15, y - s * 0.95, s * 0.16, s * 0.09, q * 0.5, 0, 7); g.lineWidth = s * 0.055; g.strokeStyle = ruban; g.stroke(); } },
};

/* ================================================================== petites scènes toutes prêtes */
const hexa = new Map(), lireHexa = (c) => { if (!hexa.has(c)) { const n = parseInt(c.slice(1), 16); hexa.set(c, [n >> 16, (n >> 8) & 255, n & 255]); } return hexa.get(c); };
/** mélange de deux couleurs "#rrggbb" pour la 2D */
export const teinte = (a, b, m) => { const x = lireHexa(a), y = lireHexa(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], m))).join(",")})`; };
/** le bonhomme gris ↔ en couleurs : const peindre = k.peinture(b); peindre(m) avec m de 0 (gris) à 1 (couleurs) */
export const peinture = (objet, gris = "#a9b1ad") => { const L = new Map(); objet.traverse((x) => { if (x.isMesh && x.material?.color && !x.material.userData.partage && !L.has(x.material)) L.set(x.material, { c: x.material.color.clone(), e: x.material.emissiveIntensity }); }); const G = new THREE.Color(gris); return (m, une = null) => { for (const [mt, o] of L) { if (une && mt !== une) continue; mt.color.copy(G).lerp(o.c, m); if (o.e !== undefined) mt.emissiveIntensity = o.e * m; } }; };
/** LE COUP : le bonhomme (à gauche) frappe une grosse boule posée sur une caisse. jouer(τ) : 0 repos, 0,45 bras armé, 0,62 contact, puis la boule part. */
export function coup(k, p) {
  const b = p.ajouter(k.bonhomme({ echarpe: "#f0b429" })), c = p.ajouter(k.caisse(0.55)), boule = k.boule(0.36, k.PAL.rouge), piv = p.ajouter(new THREE.Group()); b.position.set(-0.78, 0, 0); b.rotation.y = Math.PI / 2; c.position.set(0.32, 0, 0); piv.add(boule); const bd = k.maille(new THREE.TorusGeometry(0.363, 0.02, 10, 50), k.mat(k.PAL.or, { rugosite: 0.3, metal: 0.4 })); bd.rotation.x = Math.PI / 2; boule.add(bd); const TC = 0.62, ct = p.ajouter(k.ombreContact(0.4, 0.4));
  const eclats = new THREE.InstancedMesh(k.etoileGeo(0.05, 0.01, 4), k.mat("#fff3c4", { lueur: "#ffcf5a", force: 1.2 }), 22), O = new THREE.Object3D(), r = k.hasard(4), D = Array.from({ length: 22 }, () => { const a = r() * 6.283, e = r() * 0.9; return [Math.cos(e) * 0.7, Math.sin(a) * 0.9 + 0.25, Math.cos(a) * 0.9, 1.6 + r() * 2.6, r() * 6]; }); eclats.frustumCulled = false; p.ajouter(eclats);
  return { TC, contact: [-0.04, 0.95, 0], b, boule: piv, jouer(τ, { ecrase = 0 } = {}) {
    b.poser(k.clesPose(τ, [[0, k.poses.repos(0)], [0.4, k.poses.arme(), k.ease.inOut], [0.52, k.poses.arme()], [TC, k.poses.frappe(), k.ease.in], [0.95, k.poses.frappe()], [1.5, k.poses.repos(0), k.ease.inOut]])); const m = doux(0.56, TC, τ) * (1 - doux(0.95, 1.15, τ)); if (m > 0) b.mainVers("D", [mix(-0.1, -0.06, m), 0.93, 0], m); b.visage({ sourcils: -doux(0.1, 0.4, τ) * (1 - doux(1, 1.3, τ)), sourire: mix(0.7, -0.2, doux(0.1, 0.4, τ)) + doux(1.1, 1.4, τ), bouche: doux(0.5, 0.62, τ) * (1 - doux(0.9, 1.1, τ)) * 0.5 });
    const v = Math.max(0, τ - TC), e = Math.max(ecrase, τ > 0.6 && v < 0.05 ? 1 - v / 0.05 : 0); piv.position.set(0.32 + v * 7.5, Math.max(0.36, 0.55 + 0.36 + v * 1.9 - v * v * 4.4), -v * 1.2); piv.scale.set(1 - e * 0.3, 1 + e * 0.14, 1 + e * 0.14); boule.rotation.z = -v * 9; ct.position.x = piv.position.x; ct.position.z = piv.position.z; ct.force(v > 0 ? 0.25 : 0);
    D.forEach((d, i) => { const q = (1 - Math.exp(-v * 5)) / 5; O.position.set(0 + d[0] * d[3] * q * 2, 0.95 + d[1] * d[3] * q * 2 - v * v * 1.6, d[2] * d[3] * q * 2); O.rotation.set(d[4], d[4] + v * 9, v * 7); O.scale.setScalar(τ < TC ? 0.0001 : Math.max(0.0001, 1.25 - v * 1.9)); O.updateMatrix(); eclats.setMatrixAt(i, O.matrix); }); eclats.instanceMatrix.needsUpdate = true; } };
}

/* ================================================================== le kit donné à chaque démo */
export function creerKit(moteur) {
  const k = { THREE, L, H, PAL, AMBIANCES, POSE0, borne, mix, doux, lin, ease, hasard, bruit, boite, fusion, tour, tube, etoileGeo, mat, toon, marches, texture, camera, bonhomme, robot, poses, melPose, clesPose, neige, halo, ombreContact, faisceau, contour, teinte, peinture, d2, ...objets, objets, jetables: [], fx: {} };
  k.maille = maille; k.plateau = (o) => plateau(o, moteur.gl()); k.coup = (p) => coup(k, p); k.versEcran = (camera, v) => { const q = (Array.isArray(v) ? new THREE.Vector3(...v) : v.clone()).project(camera); return [200 + q.x * 200, 150 - q.y * 150]; }; k.env = () => envStudio(moteur.gl());
  /** à libérer avec la démo quand l'objet n'est pas dans la scène : k.jeter(texture) */
  k.jeter = (o) => { k.jetables.push(o); return o; }; return k;
}
export const nouveauMoteur = (o = {}) => new Moteur({ creerKit, ...o });
export { THREE, Moteur };
