/** Ce que le contrôle doit relire : à changer pour chaque film. */
import { jeu } from "../src/jeu";
export const DUREE_CONTROLE = 9;
export const jeuAt = (t: number) => { const e = jeu(t); return { pose: e.pose, pos: e.pos, angle: e.angle }; };
