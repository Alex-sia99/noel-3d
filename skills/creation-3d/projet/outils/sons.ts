/**
 * Sons en code : aucun fichier à acheter, aucune licence. Chaque son est posé sur l'instant du JEU (src/jeu.ts), donc l'image
 * et le son ne peuvent pas se décaler.   npx tsx outils/sons.ts   → public/sons/*.wav + public/son.json (lu par mixer.js)
 */
import * as fs from "fs";
import { solve, DIM } from "../src/kit/pose";
import { T, ecran, jeu } from "../src/jeu";

const SR = 48000, DUREE = 9; fs.mkdirSync("public/sons", { recursive: true });
let g = 7; const bruit = () => { g = (g * 16807) % 2147483647; return (g / 2147483647) * 2 - 1; };
const ecrire = (nom: string, duree: number, f: (t: number, i: number) => number) => {
  const n = Math.round(duree * SR), b = Buffer.alloc(44 + n * 2), x = Array.from({ length: n }, (_, i) => f(i / SR, i)), pic = Math.max(...x.reduce((m, v) => [Math.max(m[0], Math.abs(v))], [1e-6])) / 0.9;
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round((v / pic) * 32767 * Math.min(1, i / 60, (n - i) / 600)), 44 + i * 2)); fs.writeFileSync(`public/sons/${nom}.wav`, b);
};
const filtre = (k: number) => { let y = 0; return (x: number) => (y += k * (x - y)); };
const frottement = (k1: number, k2: number) => { const a = filtre(k1), b = filtre(k2); return (x: number) => a(x) - b(x); };
// pas dans la neige : grains qui craquent sous un bruit filtré
for (const p of [0, 1, 2]) { const f = frottement(0.35 + p * 0.04, 0.08); let grain = 0; ecrire(`pas${p}`, 0.22, (t, i) => { if (i % (180 + p * 37) === 0) grain = Math.abs(bruit()); return f(bruit()) * (0.3 + grain) * Math.exp(-t * 16) * Math.min(1, t * 90); }); }
// élan : souffle qui monte puis retombe
{ const f = frottement(0.12, 0.02); ecrire("elan", 0.55, (t) => f(bruit()) * Math.pow(Math.sin((Math.PI * t) / 0.55), 2)); }
// réception : coup sourd qui descend + neige tassée
{ const f = filtre(0.1); let ph = 0; ecrire("choc", 0.5, (t) => { ph += (2 * Math.PI * (48 + 90 * Math.exp(-t * 26))) / SR; return Math.sin(ph) * Math.exp(-t * 9) + 0.8 * f(bruit()) * Math.exp(-t * 14); }); }
// clochettes : une note + ses partiels non entiers, c'est ce qui fait « cloche »
const cloche = (f0: number, t: number, tau: number) => (t < 0 ? 0 : [[1, 1, 1], [2.76, 0.5, 0.6], [5.4, 0.22, 0.35], [8.93, 0.1, 0.2]].reduce((s, [r, a, d]) => s + a * Math.sin(2 * Math.PI * f0 * r * t) * Math.exp(-t / (tau * d)), 0));
ecrire("eclat", 1.6, (t) => [1046.5, 1318.5, 1568, 2093, 2637].reduce((s, f, i) => s + cloche(f, t - i * 0.055, 0.5) * 0.6, 0));
// « Vive le vent » (James Lord Pierpont, 1857, domaine public) en boîte à musique, 176 à la noire
const NOTE: Record<string, number> = { c: 523.25, d: 587.33, e: 659.26, f: 698.46, g: 783.99 }, noire = 60 / 176;
const air = "e1 e1 e2 e1 e1 e2 e1 g1 c1.5 d.5 e4 f1 f1 f1.5 f.5 f1 e1 e1 e.5 e.5 g1 g1 f1 d1 c4".split(" "); let q = 0; const notes = air.map((n) => { const o = { f: NOTE[n[0]], t: q * noire }; q += Number(n.slice(1)); return o; });
ecrire("musique", DUREE, (t) => notes.reduce((s, n) => (t >= n.t && t < n.t + 1.6 ? s + cloche(n.f, t - n.t, 0.55) : s), 0) + 0.5 * [0, 1, 2, 3, 4, 5, 6].reduce((s, m) => s + [0, 1, 2, 3].reduce((u, b) => { const d = t - (m * 4 + b) * noire; return d >= 0 && d < 1 ? u + cloche([261.63, 392, 329.63, 392][b] * (m === 4 || m === 6 ? 1.125 : 1), d, 0.35) : u; }, 0), 0));

/** instants où un pied se pose : lus dans le jeu, pas tapés à la main */
const pas: number[] = []; const bas = (t: number, c: "L" | "R") => { const e = jeu(t), a = solve(e.pose)[c].ankle; return a.y + e.pos[1] < DIM.ankle + 0.03; };
for (const c of ["L", "R"] as const) for (let t = 1 / 60; t < T.arrive; t += 1 / 60) if (bas(t, c) && !bas(t - 1 / 60, c)) pas.push(t);
const effets = [...pas.sort((a, b) => a - b).map((t, i) => ({ fichier: `sons/pas${i % 3}.wav`, t, gain: -7 })), { fichier: "sons/elan.wav", t: T.decolle - 0.12, gain: -6 }, { fichier: "sons/eclat.wav", t: T.pose, gain: -3 }, { fichier: "sons/choc.wav", t: T.touche, gain: -1 }, { fichier: "sons/pas1.wav", t: ecran(T.repose), gain: -4 }];
fs.writeFileSync("public/son.json", JSON.stringify({ duree: DUREE, musique: { fichier: "sons/musique.wav", gain: -9 }, effets, voix: [] }, null, 1));
console.log(`${effets.length} effets posés, pas à ${pas.map((x) => x.toFixed(2)).join(" ")} s`);
