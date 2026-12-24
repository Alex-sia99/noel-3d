/**
 * Temps — tout ce qui bouge est une fonction de `t` (secondes). Jamais de Math.random(), jamais d'état qui s'accumule :
 * Remotion calcule les images dans le désordre, sur plusieurs pages à la fois.
 */
export const borne = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const melange = (a: number, b: number, k: number) => a + (b - a) * k;
/** 0 → 1 en douceur entre les instants a et b */
export const doux = (a: number, b: number, t: number) => { const k = borne((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** 0 → 1 → 0 : monte de a à b, tient, redescend de c à d */
export const fenetre = (a: number, b: number, c: number, d: number, t: number) => doux(a, b, t) * (1 - doux(c, d, t));
/** part vite, arrive en douceur (une main qui se pose, un titre qui entre) */
export const freine = (k: number) => 1 - Math.pow(1 - borne(k), 3);
/** part lentement, finit vite (un poing, une chute) */
export const accelere = (k: number) => Math.pow(borne(k), 3);
/** dépasse sa cible puis revient : l'objet a du poids */
export const depasse = (k: number, s = 1.7) => { const x = borne(k) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
/** ressort amorti : 0 au départ, oscille autour de 1, s'arrête. `t` = secondes depuis le départ */
export const ressort = (t: number, rythme = 3, amorti = 5) => t <= 0 ? 0 : 1 - Math.exp(-amorti * t) * Math.cos(2 * Math.PI * rythme * t);
/** hasard REPRODUCTIBLE entre 0 et 1 : même graine, même valeur à chaque rendu */
export const hasard = (i: number, graine = 0) => { const x = Math.sin(i * 127.1 + graine * 311.7) * 43758.5453; return x - Math.floor(x); };

/** Les repères d'une voix off : `timeline.json` = { duration, lines: [{ id, text, start, end, words: [{ w, start, end }] }] } */
export type Timeline = { duration: number; lines: { id: string; text: string; start: number; end: number; words?: { w: string; start: number; end: number }[] }[] };
export const reperes = (tl: Timeline) => {
  const l = (id: string) => { const x = tl.lines.find((y) => y.id === id); if (!x) throw new Error(`réplique inconnue : ${id}`); return x; };
  const net = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  return {
    debut: (id: string) => l(id).start,
    fin: (id: string) => l(id).end,
    /** instant où un MOT est prononcé : c'est là que l'image doit changer */
    mot: (id: string, mot: string) => { const w = l(id).words?.find((x) => net(x.w) === net(mot)); if (!w) throw new Error(`mot « ${mot} » absent de ${id}`); return w.start; },
  };
};
