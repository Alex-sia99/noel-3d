/** Ce que les contrôles doivent relire : à changer pour chaque film (corps ET cadre). */
import { cadre, jeu } from "../src/jeu";
import { V3, solve } from "../src/kit/pose";
export const DUREE_CONTROLE = 9;
export const jeuAt = (t: number) => { const e = jeu(t); return { pose: e.pose, pos: e.pos, angle: e.angle }; };
export const cadreAt = cadre;
/** points qui doivent rester à l'image, seconde par seconde : pieds, haut de la tête, et l'objet dont parle le plan */
export const sujetsAt = (t: number): { nom: string; p: V3 }[] => { const e = jeu(t), h = solve(e.pose).head; return [{ nom: "pieds", p: [e.pos[0], e.pos[1], 0] }, { nom: "haut du bonnet", p: [e.pos[0], e.pos[1] + h.y + 0.42, 0] }]; };
