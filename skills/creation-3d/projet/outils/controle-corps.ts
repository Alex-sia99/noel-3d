/**
 * Contrôle du corps SANS image : `npx tsx outils/controle-corps.ts [pas en secondes]`
 * Pour chaque instant du film : membres hors de portée, coudes et genoux trop pliés, main ou avant-bras dans la tête ou le
 * buste, pied sous le sol, pied qui glisse alors qu'il porte le corps. Sortie : 0 défaut, ou la liste avec les secondes.
 */
import * as THREE from "three";
import { DIM, solve } from "../src/kit/pose";
import { DUREE_CONTROLE, jeuAt } from "./quoi-controler";

const pas = Number(process.argv[2] ?? 1 / 30), defauts = new Map<string, { a: number; b: number; pire: number }[]>();
const note = (nom: string, t: number, cm: number) => { const l = defauts.get(nom) ?? defauts.set(nom, []).get(nom)!, d = l[l.length - 1]; if (d && t - d.b < pas * 2.5) { d.b = t; d.pire = Math.max(d.pire, cm); } else l.push({ a: t, b: t, pire: cm }); };
const versSegment = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => new THREE.Line3(a, b).closestPointToPoint(p, true, new THREE.Vector3()).distanceTo(p);
let avant: { t: number; pied: Record<string, THREE.Vector3> } | null = null;
for (let t = 0; t <= DUREE_CONTROLE; t += pas) {
  const { pose, pos, angle } = jeuAt(t), r = solve(pose), pied: Record<string, THREE.Vector3> = {};
  const monde = (v: THREE.Vector3) => v.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), angle).add(new THREE.Vector3(...pos));
  for (const [cote, S] of [["gauche", r.L], ["droite", r.R]] as const) {
    if (S.handErr > 0.03) note(`main ${cote} hors de portée`, t, S.handErr * 100);
    if (S.footErr > 0.03) note(`pied ${cote} hors de portée`, t, S.footErr * 100);
    if (S.elbowDeg < 28) note(`coude ${cote} trop plié (degrés en trop)`, t, 28 - S.elbowDeg);
    if (S.kneeDeg < 35) note(`genou ${cote} trop plié (degrés en trop)`, t, 35 - S.kneeDeg);
    for (const [nom, p] of [["main", S.tip], ["poignet", S.wrist]] as const) {
      const tete = DIM.headR + 0.03 - p.distanceTo(r.head); if (tete > 0.02) note(`${nom} ${cote} dans la tête`, t, tete * 100);
      const q = p.clone().sub(r.pelvis).applyQuaternion(r.chestQ.clone().invert()), e = Math.hypot(q.x / 0.19, q.z / 0.135);
      if (q.y > -0.05 && q.y < 0.46 && e < 0.88) note(`${nom} ${cote} dans le buste`, t, (0.88 - e) * 13);
    }
    if (versSegment(r.head, S.elbow, S.wrist) < DIM.headR + 0.02) note(`avant-bras ${cote} dans la tête`, t, (DIM.headR + 0.057 - versSegment(r.head, S.elbow, S.wrist)) * 100);
    const a = monde(S.ankle); pied[cote] = a; if (a.y < DIM.ankle - 0.02) note(`pied ${cote} sous le sol`, t, (DIM.ankle - a.y) * 100);
  }
  if (r.L.tip.distanceTo(r.R.tip) < 0.05) note("les deux mains se traversent", t, 5);
  // un pied posé à plat ne bouge pas : au-delà de 25 cm/s, il patine
  if (avant) for (const c of ["gauche", "droite"]) if (pied[c].y < DIM.ankle + 0.004 && avant.pied[c].y < DIM.ankle + 0.004) { const v = Math.hypot(pied[c].x - avant.pied[c].x, pied[c].z - avant.pied[c].z) / (t - avant.t); if (v > 0.25) note(`pied ${c} qui glisse (cm/s)`, t, v * 100); }
  avant = { t, pied };
}
let n = 0; for (const [nom, l] of defauts) for (const d of l) { n++; console.log(`${d.a.toFixed(2)} s → ${d.b.toFixed(2)} s : ${nom}, au pire ${d.pire.toFixed(1)}`); }
console.log(n ? `${n} défaut(s) à corriger avant le rendu` : "0 défaut"); process.exitCode = n ? 1 : 0;
