/**
 * Bonhomme — un personnage ORIGINAL à tête boule, 1,78 m, entièrement en code. Il se pilote par une POSE (où sont le bassin,
 * les poignets, les chevilles : coudes et genoux sont calculés) et un VISAGE (quelques nombres). Les yeux et la bouche sont
 * dessinés par un shader sur la boule : ils restent nets de près, et une expression se mélange à une autre.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import { DIM, Pose, Rig, solve } from "./pose";
import { G, Limb, T, toon } from "./toon";

export type Visage = {
  /** 1 = yeux ouverts, 0 = fermés */ ouvert?: number;
  /** 1 = yeux rieurs en arc */ rieur?: number;
  /** direction du regard, −1 à 1 */ regard?: [number, number];
  /** sourcils : 0 = absents ; inclinaison > 0 = décidé, < 0 = inquiet ; hauteur */ sourcils?: number; incline?: number; hauteur?: number;
  /** sourire : 1 = grand sourire, −1 = moue */ sourire?: number;
  /** ouverture de la bouche, 0 à 1 (la voix) */ parle?: number;
};
export const VISAGES: Record<string, Visage> = {
  neutre: {}, content: { sourire: 0.9, hauteur: 0.02 }, hilare: { rieur: 1, sourire: 1, parle: 0.6 },
  decide: { sourcils: 1, incline: 0.45, hauteur: -0.03, sourire: 0.1 }, inquiet: { sourcils: 1, incline: -0.4, hauteur: 0.03, sourire: -0.6 },
  surpris: { sourcils: 1, hauteur: 0.08, sourire: 0, parle: 0.8 },
};
const V0: Required<Visage> = { ouvert: 1, rieur: 0, regard: [0, 0], sourcils: 0, incline: 0, hauteur: 0, sourire: 0.35, parle: 0 };
export const melangeVisage = (a: Visage, b: Visage, k: number): Visage => {
  const A = { ...V0, ...a }, B = { ...V0, ...b }, o: any = {};
  for (const c of Object.keys(V0) as (keyof Visage)[]) { const x: any = A[c], y: any = B[c]; o[c] = Array.isArray(x) ? x.map((v: number, i: number) => v + (y[i] - v) * k) : x + (y - x) * k; }
  return o;
};
/** clignement naturel : 0,12 s toutes les 3 à 5 secondes, décalé par `graine` */
export const cligne = (t: number, graine = 0) => { const p = (t + graine * 1.7) % 4.3; return p < 0.12 ? Math.abs(p - 0.06) / 0.06 : 1; };

const teteMat = () => new THREE.ShaderMaterial({
  uniforms: { uPeau: { value: new THREE.Color() }, uTrait: { value: new THREE.Color("#1b1620") }, uSoleil: { value: new THREE.Vector3(0.5, 0.8, 0.6) }, uY: { value: new THREE.Vector4(1, 0, 0, 0) }, uS: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector2() }, uLum: { value: 1 } },
  vertexShader: `varying vec3 vP, vN, vV, vW; void main(){ vP = normalize(position); vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); vW = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * m; }`,
  fragmentShader: `uniform vec3 uPeau, uTrait, uSoleil, uS; uniform vec4 uY; uniform vec2 uB; uniform float uLum; varying vec3 vP, vN, vV, vW;
    float ell(vec2 p, vec2 r){ float k = length(p / r); return (k - 1.0) * min(r.x, r.y); }
    void main(){
      float l = dot(normalize(vW), normalize(uSoleil));
      vec3 c = uPeau * (0.74 + 0.16 * smoothstep(0.0, 0.03, l - 0.12) + 0.10 * smoothstep(0.0, 0.03, l - 0.62));
      c += vec3(0.10) * pow(clamp(1.0 - dot(normalize(vN), normalize(vV)), 0.0, 1.0), 3.0);
      if (vP.z > 0.05) {
        vec2 p = vP.xy; float aa = fwidth(p.x) * 1.2 + 0.001, m = 0.0, bl = 0.0;
        for (int i = 0; i < 2; i++) { float s = i == 0 ? 1.0 : -1.0;
          vec2 q = p - vec2(s * 0.31 + uY.z * 0.07, 0.08 + uY.w * 0.06), r = vec2(0.095, 0.155 * max(uY.x, 0.08));
          float e = 1.0 - smoothstep(-aa, aa, ell(q, r));
          float arc = abs(ell(q + vec2(0.0, 0.05), vec2(0.115, 0.12))) - 0.026;
          float h = (1.0 - smoothstep(-aa, aa, arc)) * smoothstep(-aa, aa, q.y + 0.02);
          m = max(m, mix(e, h, uY.y));
          bl = max(bl, (1.0 - smoothstep(-aa, aa, ell(q - vec2(0.028, 0.055), vec2(0.028, 0.036)))) * step(0.6, uY.x) * (1.0 - uY.y));
          vec2 b = q - vec2(0.0, 0.25 + uS.z);
          m = max(m, uS.x * (1.0 - smoothstep(-aa, aa, max(abs(b.y - uS.y * s * b.x) - 0.024, abs(b.x) - 0.12))));
        }
        vec2 q = p - vec2(uY.z * 0.03, -0.34); float w = 0.17, x = q.x / w, y0 = -uB.x * 0.085 * (1.0 - x * x), hb = 0.02 + uB.y * 0.15 * (1.0 - x * x);
        float bouche = max(max(q.y - (y0 + 0.018), (y0 - hb) - q.y), abs(q.x) - w);
        m = max(m, 1.0 - smoothstep(-aa, aa, bouche));
        c = mix(c, uTrait, m); c = mix(c, vec3(1.0), bl);
      }
      gl_FragColor = vec4(c * uLum, 1.0);
      #include <colorspace_fragment>
    }`,
});

export type Tenue = { pull?: string; bas?: string; chaussure?: string; semelle?: string; main?: string; peau?: string };
export type BonhommeProps = {
  pose: Pose; visage?: Visage; tenue?: Tenue; position?: [number, number, number]; angle?: number; echelle?: number | [number, number, number]; contour?: number | false;
  /** direction du soleil dans la scène, et lumière du visage (0,6 la nuit) */ soleil?: [number, number, number]; lumiere?: number;
  /** accessoires accrochés à la tête, au buste ou aux mains (repère de la pièce) : bonnet, écharpe, outil */
  surTete?: React.ReactNode; surBuste?: React.ReactNode; mainG?: React.ReactNode; mainD?: React.ReactNode;
};
const PULL: [number, number][] = [[0, -0.105], [0.1, -0.105], [0.164, -0.095], [0.188, -0.07], [0.192, -0.035], [0.186, 0], [0.178, 0.12], [0.18, 0.26], [0.184, 0.35], [0.18, 0.4], [0.162, 0.445], [0.125, 0.482], [0.08, 0.505], [0, 0.512]];

export const Bonhomme: React.FC<BonhommeProps> = ({ pose, visage, tenue, position = [0, 0, 0], angle = 0, echelle = 1, contour = 0.011, soleil = [0.5, 0.8, 0.6], lumiere = 1, surTete, surBuste, mainG, mainD }) => {
  const r = useMemo(() => solve(pose), [pose]);
  const c = { pull: "#c8202f", bas: "#23232c", chaussure: "#6b3f24", semelle: "#2b1a10", main: "#f6f3ea", peau: "#f3c9a5", ...tenue };
  const mat = useMemo(teteMat, []), v = { ...V0, ...visage }, u = mat.uniforms;
  u.uPeau.value.set(c.peau); u.uSoleil.value.set(...soleil); u.uLum.value = lumiere;
  u.uY.value.set(v.ouvert, v.rieur, v.regard[0], v.regard[1]); u.uS.value.set(v.sourcils, v.incline, v.hauteur); u.uB.value.set(v.sourire, v.parle);
  const cote = (S: Rig["L"], s: 1 | -1, objet?: React.ReactNode) => (
    <React.Fragment key={s}>
      <Limb a={S.shoulder} b={S.elbow} r={0.063} color={c.pull} outline={contour} />
      <Limb a={S.elbow} b={S.wrist.clone().lerp(S.elbow, 0.1)} r={0.057} color={c.pull} outline={contour} />
      <group position={S.wrist} quaternion={S.handQ}>
        <T geo={G.cyl(0.058, 0.062, 0.05, 20)} color="#f6f3ea" outline={contour} position={[0, -0.012, 0]} />
        <T geo={G.sphere(0.058, 20, 14)} color={c.main} outline={contour} position={[0, 0.058, 0]} scale={[0.92, 1.18 - 0.2 * S.grip, 0.6 + 0.25 * S.grip]} />
        <T geo={G.sphere(0.024, 12, 10)} color={c.main} outline={contour} position={[-s * 0.05, 0.045, 0.012 + 0.02 * S.grip]} scale={[1.15, 1.5, 1]} rotation={[0, 0, s * 0.5]} />
        {objet}
      </group>
      <Limb a={S.hip} b={S.knee} r={0.055} color={c.bas} outline={contour} />
      <Limb a={S.knee} b={S.ankle} r={0.05} color={c.bas} outline={contour} />
      <group position={S.ankle} quaternion={S.footQ}>
        <T geo={G.rbox(0.112, 0.09, 0.25, 0.04)} color={c.chaussure} outline={contour} position={[0, -0.026, 0.052]} />
        <T geo={G.rbox(0.116, 0.026, 0.256, 0.012)} color={c.semelle} outline={false} position={[0, -0.061, 0.052]} />
      </group>
    </React.Fragment>
  );
  return (
    <group position={position} rotation={[0, angle, 0]} scale={echelle as never}>
      <group position={r.pelvis} quaternion={r.chestQ}>
        <T geo={G.lathe("pull", PULL)} color={c.pull} outline={contour} scale={[1, 1, 0.7]} />
        {surBuste}
      </group>
      <Limb a={r.shoulderC} b={r.head} r={0.046} color={c.peau} outline={false} />
      <group position={r.head} quaternion={r.headQ}>
        <T geo={G.sphere(DIM.headR, 48, 32)} mat={mat} outline={contour} />
        {surTete}
      </group>
      {cote(r.L, 1, mainG)}{cote(r.R, -1, mainD)}
      <mesh geometry={G.sphere(0.1, 16, 12)} material={toon(c.bas)} position={r.pelvis.clone().add(new THREE.Vector3(0, -0.03, 0))} scale={[1.45, 0.8, 1]} quaternion={r.pelvisQ} />
    </group>
  );
};

/** bonnet rouge à pompon (accessoire de tête d'exemple) : repère de la tête, posé au-dessus des sourcils, penché en arrière */
export const Bonnet: React.FC<{ couleur?: string; balance?: number }> = ({ couleur = "#d3202e", balance = 0 }) => (
  <group rotation={[-0.32, 0, 0.1]}>
    <T geo={G.torus(0.205, 0.045)} color="#fbf8f0" position={[0, 0.135, 0]} rotation={[Math.PI / 2, 0, 0]} />
    <T geo={G.lathe("bonnet", [[0.2, 0.13], [0.198, 0.19], [0.17, 0.27], [0.12, 0.34], [0.07, 0.385], [0.03, 0.4], [0, 0.402]])} color={couleur} />
    <group position={[0, 0.37, 0]} rotation={[-0.9, 0, 0.35 + balance]}>
      <T geo={G.lathe("pointe", [[0.075, -0.02], [0.062, 0.06], [0.04, 0.14], [0.02, 0.2], [0, 0.205]])} color={couleur} />
      <T geo={G.sphere(0.052, 18, 14)} color="#fbf8f0" position={[0, 0.215, 0]} />
    </group>
  </group>
);
