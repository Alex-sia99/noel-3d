/**
 * Vérifier les clips livrés et les regarder comme sur un téléphone de 390 px : à gauche sans, à droite avec, à trois instants.
 *   node outils/clips.mjs <dossier des planches> [id …]        (ffmpeg et ffprobe dans le PATH)
 */
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ici = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), [dossier, ...choix] = process.argv.slice(2), C = path.join(ici, "clips"), { mots } = JSON.parse(fs.readFileSync(path.join(ici, "data/mots.json"), "utf8")); fs.mkdirSync(dossier, { recursive: true }); let ko = 0;
const lance = (c, a) => spawnSync(c, a, { encoding: "utf8", maxBuffer: 1 << 26 }), ids = choix.length ? choix : [...mots.map((m) => m.id), "final"].filter((id) => fs.existsSync(path.join(C, id + ".mp4")));
const sonde = (f) => { const j = JSON.parse(lance("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", f]).stdout || "{}"), v = j.streams?.find((s) => s.codec_type === "video"); return v && { l: v.width, h: v.height, ips: eval(v.avg_frame_rate), code: v.codec_name, pix: v.pix_fmt, d: +j.format.duration, son: j.streams.some((s) => s.codec_type === "audio"), ko: Math.round(fs.statSync(f).size / 1024) }; };
const rapide = (f) => { const b = fs.readFileSync(f); return b.indexOf("moov") < b.indexOf("mdat"); };
for (const id of ids) {
  const f = path.join(C, id + ".mp4"), s = sonde(f), pb = []; if (!s) { console.log(id, "ILLISIBLE"); ko++; continue; }
  if (s.l !== 1280 || s.h !== 1440) pb.push(`${s.l}x${s.h}`); if (s.code !== "h264" || s.pix !== "yuv420p") pb.push(s.code + " " + s.pix); if (Math.abs(s.ips - 30) > 0.1) pb.push(s.ips.toFixed(1) + " i/s"); const fin = path.basename(f) === "final.mp4"; if (s.d < 2.9 || s.d > (fin ? 6.1 : 5.2)) pb.push(s.d.toFixed(1) + " s"); if (s.ko > (fin ? 2560 : 1640)) pb.push(s.ko + " Ko"); if (!rapide(f)) pb.push("sans démarrage rapide (-movflags +faststart)"); if (s.son) pb.push("piste son");
  for (const [n, l, h] of [[id + ".webp", 1280, 720], [id + "-p.webp", 480, 270]]) { const x = path.join(C, n); if (!fs.existsSync(x)) pb.push("manque " + n); else { const i = sonde(x); if (i?.l !== l || i?.h !== h) pb.push(`${n} ${i?.l}x${i?.h}`); } }
  if (pb.length) ko++; console.log(`${pb.length ? "KO " : "ok "} ${id.padEnd(22)} ${s.d.toFixed(1)} s ${String(s.ko).padStart(5)} Ko  ${pb.join(" · ")}`);
  const t = [0.12, 0.5, 0.88].map((k) => (k * s.d).toFixed(2)), v = 'crop=972:720:154:';
  lance("ffmpeg", ["-v", "error", "-y", ...t.flatMap((x) => ["-ss", x, "-i", f]), "-filter_complex", t.map((_, i) => `[${i}]split[a${i}][b${i}];[a${i}]${v}0,scale=390:289[c${i}];[b${i}]${v}720,scale=390:289[d${i}];[c${i}][d${i}]hstack[r${i}]`).join(";") + ";[r0][r1][r2]vstack=inputs=3", "-frames:v", "1", "-q:v", "3", path.join(dossier, id + ".jpg")]);
}
for (const [n, l, h] of [["ouverture.mp4", 1920, 1080], ["ouverture-v.mp4", 1080, 1920], ["ouverture.webp", 1920, 1080], ["ouverture-v.webp", 1080, 1920], ["rue-noel.webp"], ["rue-noel-v.webp"]]) { const f = path.join(C, n); if (!fs.existsSync(f)) { console.log("--  " + n + " attendu"); continue; } const s = sonde(f), k = n.endsWith("mp4") && !rapide(f); console.log(`${k ? "KO " : "ok "} ${n.padEnd(22)} ${s.l}x${s.h} ${n.endsWith("mp4") ? s.d.toFixed(1) + " s " : ""}${s.ko} Ko${k ? " · sans démarrage rapide" : ""}`); }
process.exit(ko ? 1 : 0);
