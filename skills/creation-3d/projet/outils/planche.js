#!/usr/bin/env node
/**
 * Planche-contact d'une vidéo rendue : une image par seconde (ou par pas choisi), horodatée, rangée en grille.
 * Sert à RELIRE un film en entier avant de l'envoyer : on ouvre chaque planche et on décrit ce qu'on voit.
 * Nécessite ffmpeg et ffprobe dans le PATH. Aucune dépendance npm.
 *
 *   node planche.js out/film.mp4                     1 image/s, grille 6x4 -> out/film-planches/planche-01.jpg …
 *   node planche.js out/film.mp4 --step 0.5          une image toutes les 0,5 s
 *   node planche.js out/film.mp4 --cols 8 --rows 5 --width 320 --out controle
 *   node planche.js out/film.mp4 --from 60 --to 90   seulement de 1:00 à 1:30
 */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const argv = process.argv.slice(2);
const val = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const src = argv.find((a, i) => !a.startsWith("--") && !(argv[i - 1] || "").startsWith("--"));
if (!src || !fs.existsSync(src)) { console.error("usage : node planche.js <video> [--step 1] [--cols 6] [--rows 4] [--width 400] [--from s] [--to s] [--out dossier]"); process.exit(2); }

const STEP = Number(val("--step", "1")), COLS = Number(val("--cols", "6")), ROWS = Number(val("--rows", "4")), W = Number(val("--width", "400"));
const base = path.basename(src).replace(/\.[^.]+$/, "");
const OUT = path.resolve(val("--out", path.join(path.dirname(src), `${base}-planches`)));

const probe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], { encoding: "utf8" });
if (probe.error || probe.status !== 0) { console.error("ffprobe introuvable ou vidéo illisible."); process.exit(1); }
const total = Number(probe.stdout.trim());
const FROM = Number(val("--from", "0")), TO = Math.min(Number(val("--to", String(total))), total);
if (!(TO > FROM)) { console.error("plage vide : vérifiez --from et --to"); process.exit(2); }

fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (/^planche-\d+\.jpg$/.test(f)) fs.unlinkSync(path.join(OUT, f));

// Horodatage incrusté (temps de la vidéo source, h:mm:ss). drawtext exige une police explicite : sans elle, ffmpeg
// plante sous Windows (pas de fontconfig). On lance ffmpeg DEPUIS le dossier de la police pour éviter d'échapper « C: ».
const FONTS = ["C:/Windows/Fonts/arial.ttf", "C:/Windows/Fonts/segoeui.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf", "/Library/Fonts/Arial.ttf",
  "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/TTF/DejaVuSans.ttf", "/usr/share/fonts/dejavu/DejaVuSans.ttf"];
const font = FONTS.find((f) => fs.existsSync(f));
const input = path.resolve(src), pattern = path.join(OUT, "planche-%02d.jpg");
const grid = `tile=${COLS}x${ROWS}:padding=4:margin=4:color=black`;
const run = (vf, cwd) => spawnSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", String(FROM), "-to", String(TO), "-copyts", "-i", input, "-vf", vf, "-q:v", "3", pattern], { encoding: "utf8", cwd });
let r = null;
if (font) {
  const stamp = `drawtext=fontfile=${path.basename(font)}:text='%{pts\\:hms}':x=8:y=8:fontsize=${Math.round(W / 18)}:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=5`;
  r = run(`fps=1/${STEP}:round=up,scale=${W}:-2,${stamp},${grid}`, path.dirname(font));
}
if (!r || r.status !== 0) {
  r = run(`fps=1/${STEP}:round=up,scale=${W}:-2,${grid}`);
  if (r.error || r.status !== 0) { console.error((r.stderr || "ffmpeg introuvable ou en échec").trim()); process.exit(1); }
  console.log("(horodatage indisponible sur cette machine : planches sans incrustation)");
}

const sheets = fs.readdirSync(OUT).filter((f) => /^planche-\d+\.jpg$/.test(f)).sort();
const per = COLS * ROWS * STEP;
console.log(`${sheets.length} planche(s) dans ${OUT}  — ${Math.round(TO - FROM)} s relues, ${COLS * ROWS} images par planche`);
sheets.forEach((f, i) => console.log(`  ${f} : de ${fmt(FROM + i * per)} à ${fmt(Math.min(TO, FROM + (i + 1) * per))}`));
function fmt(s) { return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`; }
