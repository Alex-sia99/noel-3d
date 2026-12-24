/**
 * Impact — ce qui donne du poids à un choc. Quatre fonctions pures, à combiner autour de l'instant `T0` du contact :
 *   1. tempsFige      l'action se fige quelques images au contact, puis repart (hit stop)
 *   2. secousse       la caméra tremble et s'amortit
 *   3. ecrase         le corps s'écrase puis s'étire, à volume constant (squash & stretch)
 *   4. ralenti        l'approche passe au ralenti
 */
import { borne, doux, hasard } from "./temps";

/** temps vu par l'ACTION : figé pendant `arret` secondes à partir de T0, puis il reprend là où il en était */
export const tempsFige = (t: number, T0: number, arret = 0.1) => (t < T0 ? t : t < T0 + arret ? T0 : t - arret);

/** décalage de caméra [x, y, roulis] : fort au contact, éteint après `duree` */
export const secousse = (t: number, T0: number, force = 0.08, duree = 0.5): [number, number, number] => {
  const d = t - T0; if (d < 0 || d > duree) return [0, 0, 0];
  const a = force * Math.pow(1 - d / duree, 2), n = Math.floor(d * 30);
  return [(hasard(n, 1) - 0.5) * 2 * a, (hasard(n, 2) - 0.5) * 2 * a, (hasard(n, 3) - 0.5) * 0.35 * a];
};

/** échelle [largeur, hauteur, profondeur] : k < 0 = écrasé, k > 0 = étiré. Le volume ne change pas. */
export const ecrase = (k: number): [number, number, number] => { const h = Math.max(0.3, 1 + k), l = 1 / Math.sqrt(h); return [l, h, l]; };
/** écrasement à l'atterrissage : plat au contact, rebond, repos */
export const atterrit = (t: number, T0: number, force = 0.22) => { const d = t - T0; return d < 0 ? 0 : -force * Math.exp(-7 * d) * Math.cos(2 * Math.PI * 2.6 * d); };

/** temps ralenti entre a et b (vitesse v) : renvoie le temps de l'action pour un temps d'écran t */
export const ralenti = (t: number, a: number, b: number, v = 0.25) => (t < a ? t : t < b ? a + (t - a) * v : a + (b - a) * v + (t - b));

/** éclat blanc plein écran (0 à 1) : 2 images, jamais plus */
export const eclat = (t: number, T0: number, duree = 0.07) => (t < T0 ? 0 : borne(1 - (t - T0) / duree)) * (1 - doux(duree, duree * 1.5, t - T0));
