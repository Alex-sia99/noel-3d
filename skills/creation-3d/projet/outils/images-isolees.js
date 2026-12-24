#!/usr/bin/env node
/**
 * Images isolées : une image qui diffère de celle d'avant ET de celle d'après, alors que ces deux-là se ressemblent.
 * C'est un raté de rendu (décor pas encore chargé, éclair noir) qu'une planche toutes les 2 secondes ne montre jamais.
 *   node outils/images-isolees.js sortie/film.mp4 [seuil 2.2]
 */
const { spawnSync } = require("child_process");
const [src, seuil = "2.2"] = process.argv.slice(2), W = 160, H = 90;
if (!src) { console.error("usage : node outils/images-isolees.js <video> [seuil]"); process.exit(2); }
const ips = (() => { const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", src], { encoding: "utf8" }); const [a, b] = r.stdout.trim().split("/"); return a / (b || 1); })();
const r = spawnSync("ffmpeg", ["-v", "error", "-i", src, "-vf", `scale=${W}:${H}:flags=area,format=gray`, "-f", "rawvideo", "-"], { maxBuffer: 2 ** 31 - 1 });
if (r.status !== 0) { console.error(String(r.stderr)); process.exit(1); }
const x = r.stdout, n = x.length / (W * H), ecart = (i, j) => { let s = 0; for (let k = 0, a = i * W * H, b = j * W * H; k < W * H; k++) s += Math.abs(x[a + k] - x[b + k]); return s / (W * H); };
const d = []; for (let i = 1; i < n; i++) d[i] = ecart(i, i - 1);
let nb = 0;
for (let i = 1; i < n - 1; i++) { const m = Math.min(d[i], d[i + 1]); if (m > Number(seuil) && ecart(i + 1, i - 1) < 0.45 * m) { nb++; console.log(`image ${i} (${(i / ips).toFixed(2)} s) : écart ${m.toFixed(1)}`); } }
console.log(nb ? `${nb} image(s) isolée(s) : les rendre à nouveau` : `${n} images relues, aucune isolée`); process.exitCode = nb ? 1 : 0;
