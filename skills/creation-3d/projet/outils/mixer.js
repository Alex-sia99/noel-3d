#!/usr/bin/env node
/**
 * Mixage : voix devant, effets sur leur instant, musique qui se baisse toute seule quand on parle, niveau final −14 LUFS.
 *   node outils/mixer.js            lit public/son.json (+ les voix de src/timeline.json si elles existent) → sortie/mix.wav
 */
const fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const S = JSON.parse(fs.readFileSync("public/son.json", "utf8")), tl = fs.existsSync("src/timeline.json") ? JSON.parse(fs.readFileSync("src/timeline.json", "utf8")) : null;
const voix = [...(S.voix || []), ...(tl ? tl.lines.filter((l) => l.file).map((l) => ({ fichier: l.file, t: l.start, gain: 0 })) : [])], D = S.duree || tl.duration;
const ent = [], fil = [], bus = (nom, liste) => {
  const n = liste.map((x) => { const i = ent.length; ent.push(x.fichier); const ms = Math.round(x.t * 1000); fil.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${x.gain || 0}dB,adelay=${ms}|${ms}[e${i}]`); return `[e${i}]`; });
  fil.push(n.length ? `${n.join("")}amix=inputs=${n.length}:normalize=0:duration=longest,apad,atrim=0:${D}[${nom}]` : `anullsrc=r=48000:cl=stereo,atrim=0:${D}[${nom}]`);
};
bus("v", voix); bus("fx", S.effets || []); bus("mus", S.musique ? [{ ...S.musique, t: S.musique.t || 0 }] : []);
fil.push("[v]asplit[v1][v2]", "[mus][v2]sidechaincompress=threshold=0.03:ratio=6:attack=25:release=350[m2]", `[v1][fx][m2]amix=inputs=3:normalize=0,afade=t=out:st=${Math.max(0, D - 0.6)}:d=0.6[b]`);
fs.mkdirSync("sortie", { recursive: true });
const ff = (a) => { const r = spawnSync("ffmpeg", ["-hide_banner", "-y", ...a], { encoding: "utf8", maxBuffer: 1 << 26 }); if (r.status !== 0) { console.error(r.stderr.slice(-1500)); process.exit(1); } return r.stderr; };
const mesure = (f) => { const e = ff(["-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"]); return { lufs: Number(e.match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold/)?.[1] ?? e.match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0]), crete: Number(e.match(/Peak:\s+(-?[\d.]+)/)[1]) }; };
ff([...ent.flatMap((f) => ["-i", path.join("public", f)]), "-filter_complex", fil.join(";"), "-map", "[b]", "-c:a", "pcm_f32le", "sortie/brut.wav"]);
// gain fixe vers la cible puis limiteur sur-échantillonné : on garde la dynamique (loudnorm en une passe l'écrase et pompe)
const a = mesure("sortie/brut.wav"); ff(["-i", "sortie/brut.wav", "-af", `volume=${(-14 - a.lufs).toFixed(2)}dB,aresample=192000,alimiter=limit=0.8:level=false,aresample=48000`, "-c:a", "pcm_s16le", "sortie/mix.wav"]);
fs.unlinkSync("sortie/brut.wav"); const b = mesure("sortie/mix.wav");
console.log(`${voix.length} voix, ${(S.effets || []).length} effets, ${D} s → sortie/mix.wav : ${b.lufs} LUFS, crête ${b.crete} dB`);
