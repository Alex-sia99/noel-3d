#!/usr/bin/env node
/** Raccord d'une boucle : la dernière image doit être aussi proche de la première que deux images qui se suivent.
 *   node outils/boucle.js sortie/boucle.mp4 */
const { spawnSync } = require("child_process");
const src = process.argv[2], W = 160, H = 90;
if (!src) { console.error("usage : node outils/boucle.js <video>"); process.exit(2); }
const x = spawnSync("ffmpeg", ["-v", "error", "-i", src, "-vf", `scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 2 ** 31 - 1 }).stdout, n = x.length / (W * H);
const e = (i, j) => { let s = 0; for (let k = 0; k < W * H; k++) s += Math.abs(x[i * W * H + k] - x[j * W * H + k]); return s / (W * H); };
const a = e(0, 1), b = e(n - 2, n - 1), r = e(n - 1, 0), ok = r <= 2.5 * Math.max(a, b, 0.15);
console.log(`début ${a.toFixed(2)} | fin ${b.toFixed(2)} | raccord ${r.toFixed(2)} : ${ok ? "boucle propre" : "le raccord SE VOIT"}`); process.exitCode = ok ? 0 : 1;
