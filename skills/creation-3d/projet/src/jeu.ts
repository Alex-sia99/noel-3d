/**
 * Le JEU : qui est où, dans quelle pose, à l'instant t. Fonctions PURES, sans React : l'image (Exemple.tsx) et le contrôle
 * du corps (outils/controle-corps.ts) lisent exactement le même calcul. C'est ce qui permet de trouver un bras dans le torse
 * sans rendre une seule image.
 */
import { DIM, Foot, Pose, V3, mix, stand, walk } from "./kit/pose";
import { Visage, VISAGES, melangeVisage, cligne } from "./kit/Bonhomme";
import { doux, fenetre, melange } from "./kit/temps";
import { atterrit, ecrase, tempsFige } from "./kit/impact";

/** les instants du film, en secondes : un seul endroit, l'image et le son s'y accrochent */
export const T = { arrive: 2.4, elan: 2.75, decolle: 3.2, pose: 3.52, touche: 3.84, hop: 4.6, repose: 5.0, salue: 5.25, titre: 5.4 };
export const SAPIN: V3 = [1.42, 0, 0];
export const POINTE = 2.1;
/** arrêt sur contact, en secondes ; après T.touche, l'écran a ce retard sur l'action : passer par `ecran` pour poser un son ou une caméra */
export const GEL = 0.09;
export const ecran = (action: number) => (action > T.touche ? action + GEL : action);
const G = 9.81, ARRET = 0.6;
/** 3 cycles de marche + 0,3 : à cette phase, un pied est posé sous le bassin et l'autre passe à côté. S'arrêter là = aucun pied qui glisse */
const TRAJET = 1.1 * 3.3, FREIN = 0.5;

/** distance parcourue : vitesse constante, puis freinage sur la dernière demi-seconde (les pieds suivent la distance, pas le temps) */
const trajet = (t: number) => { const v = TRAJET / (T.arrive - FREIN / 2), a = T.arrive - FREIN, s = Math.min(Math.max(t - a, 0), FREIN); return v * (Math.min(t, a) + s - (s * s) / (2 * FREIN)); };
/** saut : hauteur en chute libre entre deux instants */
const chute = (t: number, a: number, b: number) => (t > a && t < b ? (G / 2) * (t - a) * (b - t) : 0);

export type Etat = { pos: V3; angle: number; pose: Pose; visage: Visage; echelle: [number, number, number] };
export const jeu = (tEcran: number): Etat => {
  const t = tempsFige(tEcran, T.touche, GEL);                       // hit stop à l'atterrissage
  // corps : marche → debout → accroupi (anticipation) → saut → réception → petit saut de joie qui le tourne vers nous
  let p: Pose = mix(walk(trajet(t)), stand({ breathe: Math.sin(t * 2.1) }), doux(T.arrive, T.arrive + 0.22, t));
  const plie = fenetre(T.elan, T.decolle - 0.1, T.decolle - 0.08, T.decolle + 0.02, t) + 0.7 * fenetre(T.touche - 0.01, T.touche + 0.1, T.touche + 0.16, T.touche + 0.5, t)
    + 0.35 * fenetre(T.hop - 0.2, T.hop - 0.07, T.hop - 0.05, T.hop + 0.02, t) + 0.3 * fenetre(T.repose - 0.01, T.repose + 0.07, T.repose + 0.1, T.repose + 0.3, t);
  p = { ...p, hip: [p.hip[0], p.hip[1] - 0.26 * plie, p.hip[2] - 0.1 * plie], pelvis: [(p.pelvis?.[0] ?? 0) + 0.42 * plie, p.pelvis?.[1] ?? 0, p.pelvis?.[2] ?? 0], head: [(p.head?.[0] ?? 0) - 0.3 * plie, p.head?.[1] ?? 0, 0] };
  // il regarde un peu vers nous en marchant : de plein profil, une tête boule n'a plus de visage
  const vers = 1 - doux(T.elan - 0.25, T.elan + 0.1, t) + 0.8 * fenetre(T.touche, T.touche + 0.2, T.hop, T.repose, t);
  p = { ...p, head: [p.head![0], p.head![1] - 0.62 * vers, 0] };
  // en l'air : les talons remontent derrière, le buste se penche vers le sapin
  const k = fenetre(T.decolle, T.decolle + 0.12, T.touche - 0.14, T.touche, t), k2 = fenetre(T.hop, T.hop + 0.1, T.repose - 0.12, T.repose, t);
  if (k + k2 > 0) { const f = (q: Foot, s: 1 | -1): Foot => ({ ...q, p: [q.p[0], q.p[1] + k * (s > 0 ? 0.2 : 0.12) + 0.05 * k2, q.p[2] - k * (s > 0 ? 0.26 : 0.18)], pitch: -0.7 * k - 0.35 * k2 }); p = { ...p, footL: f(p.footL, 1), footR: f(p.footR, -1), chest: [0.3 * k, 0.12 * k, 0], head: [p.head![0] * (1 - k) - 0.3 * k, p.head![1] - 0.35 * k, 0] }; }
  const pos: V3 = [ARRET - TRAJET + trajet(t) + 0.16 * k, chute(t, T.decolle, T.touche) + chute(t, T.hop, T.repose), 0];
  // main droite : l'étoile devant le buste, puis bras tendu vers la pointe ; elle redescend une fois l'étoile posée
  const leve = fenetre(T.decolle - 0.04, T.pose - 0.04, T.pose + 0.08, T.touche + 0.25, t), tient = 1 - doux(T.pose + 0.1, T.touche + 0.4, t), dy = p.hip[1] - DIM.standHip;
  if (tient > 0) p = mix(p, { ...p, handR: { p: [melange(-0.2, -0.24, leve), melange(1.1, 1.52, leve) + dy, melange(0.31, 0.46, leve)], dir: [0.15, melange(0.5, 0.75, leve), 0.8], palm: [0.9, 0, 0.3], pole: [-0.8, -0.7, -0.3], grip: 0.5 } }, tient);
  // salut de la main droite
  const salut = doux(T.salue, T.salue + 0.4, t), b = Math.sin((t - T.salue) * 9) * 0.075;
  if (salut > 0) p = mix(p, { ...p, handR: { p: [-0.42 + b, 1.62, 0.12], dir: [b * 3, 1, 0.1], palm: [0, 0, 1], pole: [-1, -0.5, -0.2], grip: 0 }, head: [-0.03, 0, 0.06] }, salut);
  // visage : décidé pendant l'élan, hilare quand ça s'allume, souriant pour nous
  let visage = melangeVisage(VISAGES.content, VISAGES.decide, fenetre(T.elan - 0.2, T.elan, T.pose, T.touche, t));
  visage = melangeVisage(visage, VISAGES.hilare, fenetre(T.pose, T.touche + 0.2, T.salue, T.salue + 0.35, t));
  visage = { ...visage, ouvert: (visage.ouvert ?? 1) * cligne(t, 1) };
  const etire = 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - T.decolle) / (T.touche - T.decolle))));
  return { pos, angle: melange(Math.PI / 2, 0.12, doux(T.hop, T.repose, t)), pose: p, visage, echelle: ecrase(etire + atterrit(t, T.touche, 0.12) + atterrit(t, T.repose, 0.05)) };
};

/** la caméra fait partie du JEU : outils/controle-cadre.ts peut vérifier sans rendre que tête, pieds et sujet restent à l'image.
 *  Elle accompagne la marche, descend pour le saut, s'approche pour le salut (la secousse s'ajoute dans Exemple.tsx) */
export const cadre = (t: number): { p: V3; look: V3; fov: number } => {
  const suit = doux(0, T.arrive, t), bas = doux(T.elan - 0.3, T.decolle, t) * (1 - doux(T.hop, T.salue + 0.4, t)), fin = doux(T.hop, T.salue + 0.8, t);
  return { fov: 34, p: [melange(-1.1, 0.75, suit) + 0.3 * fin, 1.45 - 0.75 * bas + 0.05 * fin, 5.6 - 0.5 * suit + 0.75 * fin], look: [melange(-1.5, 0.95, suit) + 0.12 * fin, 1.12 + 0.22 * bas + 0.42 * fin, 0] };
};
