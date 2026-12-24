/**
 * Contrôle du CADRE sans image : `npx tsx outils/controle-cadre.ts`
 * Projette à l'écran, 30 fois par seconde, les points qui doivent rester visibles (tête, pieds, sujet) : hors cadre, trop près
 * de l'objectif, sous un titre. Lit `cadreAt(t)` et `sujetsAt(t)` dans quoi-controler.ts.
 */
import * as THREE from "three";
import { cadreAt, DUREE_CONTROLE, sujetsAt } from "./quoi-controler";
const FORMAT = 16 / 9, MARGE = 0.94, cam = new THREE.PerspectiveCamera(), ouverts = new Map<string, { a: number; b: number; pire: number }>(); let n = 0;
const ferme = (k: string) => { const d = ouverts.get(k); if (d) { n++; console.log(`${d.a.toFixed(2)} s → ${d.b.toFixed(2)} s : ${k}, au pire ${d.pire.toFixed(2)}`); ouverts.delete(k); } };
const note = (k: string, t: number, v: number, mal: boolean) => { if (!mal) return ferme(k); const d = ouverts.get(k); if (d) { d.b = t; d.pire = Math.max(d.pire, v); } else ouverts.set(k, { a: t, b: t, pire: v }); };
for (let i = 0; i < DUREE_CONTROLE * 30; i++) {
  const t = i / 30, c = cadreAt(t); cam.fov = c.fov; cam.aspect = FORMAT; cam.position.set(...c.p); cam.lookAt(...c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  for (const s of sujetsAt(t)) { const v = new THREE.Vector3(...s.p), d = v.distanceTo(cam.position); v.project(cam); const x = Math.abs(v.x), y = Math.abs(v.y);
    note(`${s.nom} hors cadre en largeur (1 = bord)`, t, x, x > MARGE || v.z > 1); note(`${s.nom} hors cadre en ${v.y > 0 ? "haut" : "bas"} (1 = bord)`, t, y, y > MARGE); note(`${s.nom} à moins de 0,5 m de l'objectif`, t, d, d < 0.5); }
}
for (const k of [...ouverts.keys()]) ferme(k);
console.log(n ? `${n} défaut(s) de cadre` : "0 défaut de cadre"); process.exitCode = n ? 1 : 0;
