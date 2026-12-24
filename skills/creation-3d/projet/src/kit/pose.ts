/**
 * Pose — squelette et poses du bonhomme, en fonctions PURES (aucun React) : le même calcul sert au rendu
 * et au contrôle (outils/controle-corps.ts). Repère personnage : origine au sol entre les pieds, y vers le haut,
 * il regarde vers +z, sa gauche est +x. Longueurs en mètres (1,78 m).
 *
 * La pose se donne par des CIBLES (bassin, poignets, chevilles) : les coudes et les genoux sont calculés (cinématique
 * inverse à deux os), donc un membre ne peut ni s'étirer ni se plier à l'envers.
 */
import * as THREE from "three";

export type V3 = [number, number, number];
export const DIM = {
  ankle: 0.075, shin: 0.39, thigh: 0.4, hipW: 0.082, torso: 0.46, shW: 0.178, upper: 0.262, fore: 0.243, hand: 0.105,
  neck: 0.045, headUp: 0.245, headR: 0.24, footFront: 0.165, footBack: 0.06, standHip: 0.845,
};
export const HEIGHT = DIM.standHip + DIM.torso + DIM.neck + DIM.headUp + DIM.headR; // 1,785

export type Hand = { p: V3; pole?: V3; dir?: V3; palm?: V3; grip?: number };
export type Foot = { p: V3; yaw?: number; pitch?: number; roll?: number; pole?: V3; q?: THREE.Quaternion };
export type Pose = {
  hip: V3;
  /** [tangage, lacet, roulis] du bassin */
  pelvis?: V3;
  /** buste, relatif au bassin */
  chest?: V3;
  /** tête, relative au buste */
  head?: V3;
  handL: Hand; handR: Hand; footL: Foot; footR: Foot;
};
export type Side = {
  shoulder: THREE.Vector3; elbow: THREE.Vector3; wrist: THREE.Vector3; handQ: THREE.Quaternion; tip: THREE.Vector3;
  hip: THREE.Vector3; knee: THREE.Vector3; ankle: THREE.Vector3; footQ: THREE.Quaternion;
  /** écart entre la cible demandée et le point atteint (m) */
  handErr: number; footErr: number; elbowDeg: number; kneeDeg: number; grip: number;
};
export type Rig = { pelvis: THREE.Vector3; pelvisQ: THREE.Quaternion; chestQ: THREE.Quaternion; headQ: THREE.Quaternion; shoulderC: THREE.Vector3; neck: THREE.Vector3; head: THREE.Vector3; L: Side; R: Side };

const V = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
const Q = (e?: V3) => new THREE.Quaternion().setFromEuler(new THREE.Euler(e ? e[0] : 0, e ? e[1] : 0, e ? e[2] : 0, "YXZ"));
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** cinématique inverse à deux os : renvoie l'articulation du milieu et l'extrémité réellement atteinte */
export function ik2(root: THREE.Vector3, target: THREE.Vector3, a: number, b: number, pole: THREE.Vector3) {
  const d = target.clone().sub(root);
  const L = clamp(d.length(), Math.abs(a - b) + 0.02, (a + b) * 0.992);
  const dir = d.lengthSq() > 1e-10 ? d.normalize() : new THREE.Vector3(0, -1, 0);
  const cosA = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), sinA = Math.sqrt(1 - cosA * cosA);
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (perp.lengthSq() < 1e-8) perp.set(dir.y, -dir.x, 0).addScaledVector(dir, -(dir.y * dir.x - dir.x * dir.y));
  if (perp.lengthSq() < 1e-8) perp.set(1, 0, 0);
  perp.normalize();
  const mid = root.clone().addScaledVector(dir, a * cosA).addScaledVector(perp, a * sinA);
  const end = root.clone().addScaledVector(dir, L);
  const bend = (Math.acos(clamp((a * a + b * b - L * L) / (2 * a * b), -1, 1)) * 180) / Math.PI; // 180 = tendu
  return { mid, end, bend };
}

export function solve(p: Pose): Rig {
  const pelvisQ = Q(p.pelvis), chestQ = pelvisQ.clone().multiply(Q(p.chest)), headQ = chestQ.clone().multiply(Q(p.head));
  const pelvis = V(p.hip);
  const shoulderC = pelvis.clone().add(new THREE.Vector3(0, DIM.torso, 0).applyQuaternion(chestQ));
  const neck = shoulderC.clone().add(new THREE.Vector3(0, DIM.neck, 0).applyQuaternion(chestQ));
  const head = neck.clone().add(new THREE.Vector3(0, DIM.headUp, 0).applyQuaternion(headQ));
  const side = (s: 1 | -1, hand: Hand, foot: Foot): Side => {
    const shoulder = shoulderC.clone().add(new THREE.Vector3(s * DIM.shW, -0.012, 0).applyQuaternion(chestQ));
    const pole = hand.pole ? V(hand.pole) : new THREE.Vector3(s * 0.45, -0.25, -1).applyQuaternion(chestQ);
    const want = V(hand.p);
    const arm = ik2(shoulder, want, DIM.upper, DIM.fore, pole);
    const fdir = arm.end.clone().sub(arm.mid).normalize();
    const dir = hand.dir ? V(hand.dir).normalize() : fdir;
    let palm = hand.palm ? V(hand.palm) : new THREE.Vector3(-s, 0, 0).applyQuaternion(chestQ);
    palm = palm.addScaledVector(dir, -palm.dot(dir));
    if (palm.lengthSq() < 1e-6) palm.set(0, 0, 1).addScaledVector(dir, -dir.z);
    palm.normalize();
    const hx = new THREE.Vector3().crossVectors(dir, palm).normalize();
    const handQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(hx, dir, palm));
    const hip = pelvis.clone().add(new THREE.Vector3(s * DIM.hipW, 0, 0).applyQuaternion(pelvisQ));
    const yaw = foot.yaw ?? 0;
    const kpole = new THREE.Vector3(Math.sin(yaw) + s * 0.1, 0.05, Math.cos(yaw));
    const wantF = V(foot.p);
    const leg = ik2(hip, wantF, DIM.thigh, DIM.shin, kpole);
    const footQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-(foot.pitch ?? 0), yaw, 0, "YXZ"));
    return {
      shoulder, elbow: arm.mid, wrist: arm.end, handQ, tip: arm.end.clone().addScaledVector(dir, DIM.hand), hip, knee: leg.mid, ankle: leg.end, footQ,
      handErr: arm.end.distanceTo(want), footErr: leg.end.distanceTo(wantF), elbowDeg: arm.bend, kneeDeg: leg.bend, grip: hand.grip ?? 0,
    };
  };
  return { pelvis, pelvisQ, chestQ, headQ, shoulderC, neck, head, L: side(1, p.handL, p.footL), R: side(-1, p.handR, p.footR) };
}

// ---------------------------------------------------------------------------------------------------------------------
// Poses de base
// ---------------------------------------------------------------------------------------------------------------------
const shoulderY = (hipY: number) => hipY + DIM.torso - 0.012;
/** poignet d'un bras qui pend, balancé de `a` radians vers l'avant (repère personnage, buste droit) */
export const hang = (s: 1 | -1, hipY: number, a = 0, out = 0.05, bend = 0.06): Hand => {
  const len = DIM.upper + DIM.fore - bend - 0.05 * Math.max(0, Math.sin(a));
  return { p: [s * (DIM.shW + out), shoulderY(hipY) - Math.cos(a) * len, Math.sin(a) * len + 0.015] };
};
/** hauteur de cheville d'un pied au sol incliné de `pitch` (pivot au talon si la pointe se lève, à la pointe sinon) */
export const groundAnkle = (pitch: number) => DIM.ankle + Math.max(DIM.footBack * Math.sin(pitch), DIM.footFront * Math.sin(-pitch), 0);

export const stand = (o: { hipY?: number; feet?: number; breathe?: number } = {}): Pose => {
  const hipY = (o.hipY ?? DIM.standHip) + (o.breathe ?? 0) * 0.004, f = o.feet ?? DIM.hipW;
  return {
    hip: [0, hipY, 0], chest: [(o.breathe ?? 0) * 0.008, 0, 0],
    handL: hang(1, hipY), handR: hang(-1, hipY),
    footL: { p: [f, DIM.ankle, 0], yaw: 0.12 }, footR: { p: [-f, DIM.ankle, 0], yaw: -0.12 },
  };
};

/**
 * Marche : `dist` = distance parcourue par la racine (m). Les pieds en appui reculent exactement à la vitesse de la
 * racine → aucun glissement. Cycle = deux pas.
 */
export function walk(dist: number, o: { cycle?: number; lift?: number; swing?: number; hipY?: number; lean?: number } = {}): Pose {
  const cycle = o.cycle ?? 1.1, duty = 0.6, half = (cycle * duty) / 2, lift = o.lift ?? 0.085, swing = o.swing ?? 1, base = o.hipY ?? 0.8;
  const ph = ((dist / cycle) % 1 + 1) % 1;
  const sm = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const foot = (p0: number, s: 1 | -1): Foot => {
    const p = ((p0 % 1) + 1) % 1;
    let z: number, y: number, pitch: number;
    if (p < duty) {
      const k = p / duty;
      pitch = 0.32 * (1 - sm(0, 0.2, k)) - 0.55 * sm(0.68, 1, k);
      z = half - 2 * half * k + (pitch < 0 ? DIM.footFront * (1 - Math.cos(pitch)) : 0);
      y = groundAnkle(pitch);
    } else {
      const k = (p - duty) / (1 - duty), e = k * k * (3 - 2 * k);
      pitch = -0.55 + (0.32 + 0.55) * sm(0.15, 0.95, k);
      z = -half + 2 * half * e + (1 - k) * DIM.footFront * (1 - Math.cos(0.55));
      y = groundAnkle(pitch) * (1 - 0) + lift * Math.sin(Math.PI * k);
    }
    return { p: [s * DIM.hipW * 0.92, y, z], pitch };
  };
  const c = Math.cos(2 * Math.PI * ph);
  const hipY = base + 0.02 * Math.cos(4 * Math.PI * (ph - 0.3));
  const aL = -0.5 * c * swing, aR = 0.5 * c * swing;
  return {
    hip: [0.018 * Math.cos(2 * Math.PI * (ph - 0.3)), hipY, 0],
    pelvis: [0.03 + (o.lean ?? 0), -0.09 * c, 0.03 * Math.cos(2 * Math.PI * (ph - 0.3))],
    chest: [0.04 + (o.lean ?? 0), 0.2 * c, -0.04 * Math.cos(2 * Math.PI * (ph - 0.3))],
    head: [-0.05, -0.11 * c, 0],
    handL: hang(1, hipY, aL, 0.045, 0.05 + 0.06 * Math.max(0, Math.sin(aL))), handR: hang(-1, hipY, aR, 0.045, 0.05 + 0.06 * Math.max(0, Math.sin(aR))),
    footL: foot(ph, 1), footR: foot(ph + 0.5, -1),
  };
}

const mixV = (a: V3 | undefined, b: V3 | undefined, k: number): V3 | undefined => {
  if (!a && !b) return undefined;
  const A = a ?? [0, 0, 0], B = b ?? [0, 0, 0];
  return [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k];
};
const mixHand = (a: Hand, b: Hand, k: number): Hand => ({
  p: mixV(a.p, b.p, k)!, pole: a.pole || b.pole ? mixV(a.pole ?? b.pole, b.pole ?? a.pole, k) : undefined,
  dir: a.dir || b.dir ? (k < 0.5 ? (b.dir && a.dir ? mixV(a.dir, b.dir, k) : a.dir ?? b.dir) : b.dir && a.dir ? mixV(a.dir, b.dir, k) : b.dir ?? a.dir) : undefined,
  palm: a.palm || b.palm ? (b.palm && a.palm ? mixV(a.palm, b.palm, k) : k < 0.5 ? a.palm ?? b.palm : b.palm ?? a.palm) : undefined,
  grip: (a.grip ?? 0) + ((b.grip ?? 0) - (a.grip ?? 0)) * k,
});
const mixFoot = (a: Foot, b: Foot, k: number): Foot => ({ p: mixV(a.p, b.p, k)!, yaw: (a.yaw ?? 0) + ((b.yaw ?? 0) - (a.yaw ?? 0)) * k, pitch: (a.pitch ?? 0) + ((b.pitch ?? 0) - (a.pitch ?? 0)) * k });
/** fondu entre deux poses (k = 0 → a, 1 → b) ; les mains passent en ligne droite : donner une pose intermédiaire si un obstacle est sur le trajet */
export const mix = (a: Pose, b: Pose, k: number): Pose => k <= 0 ? a : k >= 1 ? b : ({
  hip: mixV(a.hip, b.hip, k)!, pelvis: mixV(a.pelvis, b.pelvis, k), chest: mixV(a.chest, b.chest, k), head: mixV(a.head, b.head, k),
  handL: mixHand(a.handL, b.handL, k), handR: mixHand(a.handR, b.handR, k), footL: mixFoot(a.footL, b.footL, k), footR: mixFoot(a.footR, b.footR, k),
});
/** enchaîne des poses clés : [[t, pose], …] avec un fondu doux entre deux clés ; `ease` 0..1 = part du trajet en accélération */
export function keys(t: number, ks: [number, Pose][]): Pose {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) { const k = (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]); return mix(ks[i - 1][1], ks[i][1], k * k * (3 - 2 * k)); }
  return ks[ks.length - 1][1];
}
/** modifie une pose (copie) */
export const withPose = (p: Pose, d: Partial<Pose>): Pose => ({ ...p, ...d });
