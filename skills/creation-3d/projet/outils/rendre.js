#!/usr/bin/env node
/**
 * Rendu long sans bloquer l'ordinateur : par tronçons, en priorité basse, reprise là où il s'est arrêté, son posé à la fin.
 *   node outils/rendre.js Exemple                      tout le film → sortie/Exemple.mp4
 *   node outils/rendre.js Exemple --refaire 300-450    ne refait que les tronçons qui touchent ces images
 *   options : --tranche 600 (images)  --pages 2 (rendus en parallèle)  --echelle 0.5 (essai rapide)
 * Le bundle est fait UNE fois. Un mix présent dans sortie/mix.wav est posé sur l'image sans la réencoder.
 */
const fs = require("fs"), os = require("os"), path = require("path"), { spawnSync } = require("child_process");
const A = process.argv.slice(2), val = (k, d) => { const i = A.indexOf("--" + k); return i >= 0 ? A[i + 1] : d; }, comp = A[0];
if (!comp || comp.startsWith("--")) { console.error("usage : node outils/rendre.js <Composition> [--tranche 600] [--pages 2] [--echelle 1] [--refaire a-b]"); process.exit(2); }
const lance = (a, muet) => { const r = spawnSync(process.execPath, [path.join("node_modules", "@remotion", "cli", "remotion-cli.js"), ...a], { stdio: muet ? "pipe" : "inherit", encoding: "utf8" }); if (r.status !== 0) { console.error(muet ? r.stdout + r.stderr : "échec du rendu"); process.exit(1); } return r.stdout; };
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch { /* droits insuffisants : tant pis */ }   // les programmes lancés ensuite en héritent
const dir = path.join("sortie", "troncons-" + comp); fs.mkdirSync(dir, { recursive: true });
lance(["bundle", "src/index.ts", "--out-dir", "sortie/build", "--log=error"], true);
(async () => {
const c = (await require("@remotion/renderer").getCompositions(path.resolve("sortie/build"))).find((x) => x.id === comp); if (!c) { console.error(`composition ${comp} introuvable`); process.exit(1); }
const N = c.durationInFrames, PAS = Number(val("tranche", 600)), ref = val("refaire", null), [ra, rb] = ref ? ref.split("-").map(Number) : [1, 0], L = [];
for (let a = 0; a < N; a += PAS) {
  const b = Math.min(N - 1, a + PAS - 1), f = path.join(dir, `${String(a).padStart(6, "0")}.mp4`); L.push(f);
  if (fs.existsSync(f) && a <= rb && b >= ra) fs.unlinkSync(f);
  if (fs.existsSync(f)) { console.log(`${a}-${b} : déjà rendu`); continue; }
  const t0 = Date.now(), tmp = f.replace(".mp4", ".tmp.mp4");
  lance(["render", "sortie/build", comp, tmp, `--frames=${a}-${b}`, `--concurrency=${val("pages", 2)}`, `--scale=${val("echelle", 1)}`, "--muted", "--timeout=120000", "--log=error"], true);
  fs.renameSync(tmp, f); console.log(`${a}-${b} : ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
fs.writeFileSync(path.join(dir, "liste.txt"), L.map((f) => `file '${path.basename(f)}'`).join("\n"));
const son = fs.existsSync("sortie/mix.wav") ? ["-i", "sortie/mix.wav", "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"] : [], out = `sortie/${comp}.mp4`;
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(dir, "liste.txt"), ...son, "-c:v", "copy", "-movflags", "+faststart", out], { encoding: "utf8" });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); } console.log(`${N} images${son.length ? " + son" : ""} → ${out}`);
})();
