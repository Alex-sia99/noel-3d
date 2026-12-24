#!/usr/bin/env node
/**
 * Voix : `script.json` → une voix par réplique + `src/timeline.json` (début, fin et instant de chaque MOT).
 *   node outils/voix.js script.json            voix ElevenLabs (clé ELEVENLABS_API_KEY dans .env, voix dans le script)
 *   node outils/voix.js script.json --muet     sans clé et sans rien payer : durées estimées, pour régler l'image d'abord
 * script.json : { "voix": "<id ElevenLabs>", "modele": "eleven_v4", "langue": "fr",
 *                 "lignes": [ { "id": "l01", "texte": "…", "pause": 0.35, "voix": "<autre id>" } ] }
 * Une réplique déjà faite est reprise du cache (public/voix/<empreinte>.mp3) : corriger un mot ne coûte que sa réplique.
 */
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { spawnSync } = require("child_process");
const src = process.argv[2], MUET = process.argv.includes("--muet");
if (!src) { console.error("usage : node outils/voix.js script.json [--muet]"); process.exit(2); }
const S = JSON.parse(fs.readFileSync(src, "utf8")), DIR = path.join("public", "voix"); fs.mkdirSync(DIR, { recursive: true });
const cle = process.env.ELEVENLABS_API_KEY || (fs.existsSync(".env") ? (fs.readFileSync(".env", "utf8").match(/^ELEVENLABS_API_KEY=(.+)$/m) || [])[1] : null);
const duree = (f) => Number(spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim());
const sansBalise = (s) => s.replace(/\[[^\]]*\]\s*/g, "");
/** lettres minutées → mots minutés (les balises d'émotion [rire] ne comptent pas) */
const mots = (al) => {
  const out = []; let m = null, dans = false;
  al.characters.forEach((c, i) => {
    if (c === "[") dans = true; const saute = dans; if (c === "]") dans = false; if (saute) return;
    if (/\s/.test(c)) { if (m) out.push(m); m = null; return; }
    m = m || { w: "", start: al.character_start_times_seconds[i], end: 0 }; m.w += c; m.end = al.character_end_times_seconds[i];
  });
  if (m) out.push(m); return out;
};
const estime = (texte) => { let t = 0; const l = sansBalise(texte).split(/\s+/).filter(Boolean).map((w) => { const d = 0.12 + 0.052 * w.length, o = { w, start: t, end: t + d }; t += d + (/[.!?…]$/.test(w) ? 0.28 : /[,;:]$/.test(w) ? 0.14 : 0.03); return o; }); return { mots: l, duree: t }; };
(async () => {
  let t = S.debut ?? 0.4, payes = 0; const lines = [];
  for (const l of S.lignes) {
    const voix = l.voix || S.voix, modele = S.modele || "eleven_v4", reglages = { stability: l.stabilite ?? S.stabilite ?? 0.4, similarity_boost: 0.8 };
    let w, d, fichier = null;
    if (MUET) ({ mots: w, duree: d } = estime(l.texte));
    else {
      if (!cle) throw new Error("clé absente : mettre ELEVENLABS_API_KEY=… dans .env, ou lancer avec --muet");
      const h = crypto.createHash("md5").update([l.texte, voix, modele, JSON.stringify(reglages)].join("|")).digest("hex").slice(0, 16), mp3 = path.join(DIR, h + ".mp3"), js = path.join(DIR, h + ".json");
      if (!fs.existsSync(mp3) || !fs.existsSync(js)) {
        const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voix}/with-timestamps?output_format=mp3_44100_128`, { method: "POST", headers: { "xi-api-key": cle.trim(), "Content-Type": "application/json" }, body: JSON.stringify({ text: l.texte, model_id: modele, language_code: S.langue || "fr", voice_settings: reglages }) });
        if (!r.ok) throw new Error(`${l.id} : ${r.status} ${(await r.text()).slice(0, 300)}`);
        const j = await r.json(); fs.writeFileSync(mp3, Buffer.from(j.audio_base64, "base64")); fs.writeFileSync(js, JSON.stringify(j.alignment)); payes += l.texte.length;
      }
      w = mots(JSON.parse(fs.readFileSync(js, "utf8"))); d = duree(mp3); fichier = `voix/${h}.mp3`;
    }
    const r3 = (x) => Math.round(x * 1000) / 1000;
    lines.push({ id: l.id, text: sansBalise(l.texte), qui: l.qui, file: fichier, start: r3(t), end: r3(t + d), words: w.map((x) => ({ w: x.w, start: r3(t + x.start), end: r3(t + x.end) })) });
    t += d + (l.pause ?? S.pause ?? 0.3);
  }
  fs.writeFileSync(path.join("src", "timeline.json"), JSON.stringify({ duration: Math.round((t + (S.fin ?? 1)) * 1000) / 1000, lines }, null, 1));
  console.log(`${lines.length} répliques, ${t.toFixed(1)} s${MUET ? " (durées estimées, sans voix)" : `, ${payes} caractères payés`} → src/timeline.json`);
})().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
