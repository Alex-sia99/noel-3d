/**
 * MOTEUR — un seul contexte WebGL pour toute la page.
 * Chaque carte possède un simple canvas 2D : le moteur dessine la scène hors écran, puis copie l'image dans la carte.
 * Seules les cartes visibles tournent ; les scènes les plus anciennes sont démontées pour garder la mémoire basse.
 */
import * as THREE from "./vendor/three.module.js";
import { Cadence } from "./cadence.js";

export const L = 400, H = 300; // repère 2D de toutes les démos : 400 × 300, quelle que soit la taille réelle

/* ------------------------------------------------------------------ effets d'image */
const FX_NEUTRE = { bloom: 0, seuilBloom: 0.8, rayonBloom: 1, flou: 0, nettete: 5, ao: 0, aoRayon: 0.35, vignette: 0, grain: 0, saturation: 1, contraste: 1, exposition: 1, ombres: "#000000", hautes: "#ffffff", aberration: 0, flouX: 0, flouY: 0, flouZoom: 0, netDe: 0, netA: 0, impact: 0, inverse: 0, flash: 0, pixel: 0 };
const VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";
const LIN = "uniform float pres, loin; float lin(float d){ float z = d * 2. - 1.; return 2. * pres * loin / (loin + pres - z * (loin - pres)); }";
const passe = (uniforms, fs) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false });

class Effets {
  constructor(r) {
    this.r = r; this.w = 0; this.h = 0; this.jeux = new Map();
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.sc = new THREE.Scene(); this.sc.add(this.quad); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const u = (v) => ({ value: v });
    this.mClair = passe({ tex: u(null), seuil: u(0.8) }, `varying vec2 vUv; uniform sampler2D tex; uniform float seuil;
      void main(){ vec3 c = min(texture2D(tex, vUv).rgb, vec3(12.)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(seuil, seuil + .5, l), 1.); }`);
    this.mFlou = passe({ tex: u(null), pas: u(new THREE.Vector2()) }, `varying vec2 vUv; uniform sampler2D tex; uniform vec2 pas;
      void main(){ vec4 s = vec4(0.); float p = 0.; for (int i = -6; i <= 6; i++) { float f = float(i), w = exp(-f * f / 14.); s += texture2D(tex, vUv + pas * f) * w; p += w; } gl_FragColor = s / p; }`);
    this.mAo = passe({ prof: u(null), pres: u(.1), loin: u(100), rayon: u(.35), proj: u(new THREE.Vector2()) }, `varying vec2 vUv; uniform sampler2D prof; uniform float rayon; uniform vec2 proj; ${LIN}
      vec3 pos(vec2 q){ float z = lin(textureLod(prof, q, 0.).r); return vec3((q * 2. - 1.) * proj * z, -z); }
      void main(){ vec3 p = pos(vUv); vec3 n = normalize(cross(dFdx(p), dFdy(p))); if (-p.z > loin * .7) { gl_FragColor = vec4(1.); return; }
        float occ = 0.; float ang = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831;
        for (int i = 0; i < 14; i++) { float f = (float(i) + .5) / 14.; float r = rayon * sqrt(f); float an = ang + float(i) * 2.39996; vec2 q = vUv + vec2(cos(an), sin(an)) * r / (proj * -p.z) * .5;
          vec3 d = pos(q) - p; float l = length(d); occ += max(0., dot(n, d / max(l, 1e-4)) - .12) * smoothstep(rayon * 1.6, rayon * .2, l); }
        gl_FragColor = vec4(vec3(clamp(1. - occ / 14. * 2.4, 0., 1.)), 1.); }`);
    this.mFin = passe({ tex: u(null), prof: u(null), lueur: u(null), aoTex: u(null), res: u(new THREE.Vector2()), pres: u(.1), loin: u(100), t: u(0), bloom: u(0), ao: u(0), flou: u(0), nettete: u(5), vignette: u(0), grain: u(0), saturation: u(1), contraste: u(1), exposition: u(1), ombres: u(new THREE.Color(0)), hautes: u(new THREE.Color(1, 1, 1)), aberration: u(0), dir: u(new THREE.Vector2()), flouZoom: u(0), netDe: u(0), netA: u(0), impact: u(0), inverse: u(0), flash: u(0), pixel: u(0) }, `
      varying vec2 vUv; uniform sampler2D tex, prof, lueur, aoTex; uniform vec2 res, dir; uniform vec3 ombres, hautes; uniform float t, bloom, ao, flou, nettete, vignette, grain, saturation, contraste, exposition, aberration, flouZoom, impact, inverse, flash, pixel, netDe, netA; ${LIN}
      vec3 lire(vec2 q){ return texture2D(tex, clamp(q, .001, .999)).rgb; }
      float coc(float z){ return clamp(abs(z - nettete) / z * 3.2, 0., 1.); }
      void main(){ vec2 q = vUv; if (pixel > 0.) { vec2 g = vec2(pixel * res.x / res.y, pixel); q = (floor(q * g) + .5) / g; }
        vec3 c;
        if (aberration > 0.) { vec2 d = (q - .5) * aberration * .05; c = vec3(lire(q + d).r, lire(q).g, lire(q - d).b); } else c = lire(q);
        if (flou > 0.) { float z0 = lin(texture2D(prof, q).r), r0 = coc(z0) * flou * .028; vec3 s = c; float p = 1.; float ang = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2831;
          for (int i = 0; i < 36; i++) { float f = sqrt((float(i) + .5) / 36.), an = float(i) * 2.39996 + ang; vec2 o = vec2(cos(an), sin(an) * res.x / res.y) * f; vec2 k = q + o * max(r0, .028 * flou * .15); float z1 = lin(texture2D(prof, k).r); float rk = z1 < z0 ? max(coc(z1), .0) * flou * .028 : r0; float w = step(f * r0 * .5, rk + 1e-5) * (.15 + rk * 40.); vec3 e = lire(q + o * r0); w *= 1. + 2. * smoothstep(1., 3., max(e.r, max(e.g, e.b))); s += e * w * step(1e-4, r0); p += w * step(1e-4, r0); }
          c = s / p; }
        if (dot(dir, dir) > 0.) { vec3 s = vec3(0.); if (netA > 0.) { float z0 = lin(texture2D(prof, q).r), n = 0.; bool ici = z0 > netDe && z0 < netA; for (int i = 0; i < 16; i++) { vec2 k = q + dir * ((float(i) + .5) / 16. - .5); float z = lin(texture2D(prof, clamp(k, .001, .999)).r); if (ici) { s += z < netDe ? lire(k) : c; n += 1.; } else if (z0 < netDe || z < netDe || z > netA) { s += lire(k); n += 1.; } } c = n > 0. ? s / n : c; } else { for (int i = 0; i < 16; i++) s += lire(q + dir * ((float(i) + .5) / 16. - .5)); c = s / 16.; } }
        if (flouZoom > 0.) { vec3 s = vec3(0.); for (int i = 0; i < 18; i++) s += lire(.5 + (q - .5) * (1. - flouZoom * .35 * float(i) / 18.)); c = s / 18.; }
        if (ao > 0.) c *= mix(1., texture2D(aoTex, q).r, ao);
        if (bloom > 0.) c += texture2D(lueur, q).rgb * bloom;
        c *= exposition;
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        c = gl_FragColor.rgb; float y = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(y), c, saturation); c = (c - .5) * contraste + .5;
        c = c * hautes + ombres * (1. - smoothstep(0., .75, y));
        if (impact > 0.) { float b = smoothstep(.42, .5, y); b = mix(b, 1. - b, inverse); c = mix(c, vec3(b), impact); }
        vec2 v = vUv - .5; c *= 1. - vignette * .85 * smoothstep(.06, .5, dot(v, v));
        c += (fract(sin(dot(gl_FragCoord.xy + fract(t * 7.13) * 91., vec2(12.9898, 78.233))) * 43758.5453) - .5) * grain * .22;
        c = mix(c, vec3(1.), flash);
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`);
    this.mFin.toneMapped = true;
  }
  taille(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; const cle = w + "x" + h, vu = this.jeux.get(cle);
    if (vu) { this.jeux.delete(cle); this.jeux.set(cle, vu); Object.assign(this, vu); return; } // l'ouverture, les cartes et le grand format gardent chacun leurs tampons
    if (this.jeux.size >= 3) { const [k0, j0] = this.jeux.entries().next().value; Object.values(j0).forEach((x) => { x.depthTexture?.dispose(); x.dispose(); }); this.jeux.delete(k0); }
    const demi = this.r.extensions.has("EXT_color_buffer_float") || this.r.extensions.has("EXT_color_buffer_half_float"); const T = (x, y, o) => new THREE.WebGLRenderTarget(Math.max(2, x | 0), Math.max(2, y | 0), { type: demi ? THREE.HalfFloatType : THREE.UnsignedByteType, depthBuffer: false, ...o });
    this.a = T(w, h, { depthBuffer: true, samples: 4, depthTexture: new THREE.DepthTexture(w, h) });
    this.b = T(w / 4, h / 4); this.c = T(w / 4, h / 4); this.d = T(w / 2, h / 2); this.e = T(w / 2, h / 2); this.jeux.set(cle, { a: this.a, b: this.b, c: this.c, d: this.d, e: this.e });
  }
  /** compile les passes à l'avance, en tâche de fond */
  compiler() { const g = new THREE.Scene(); for (const m of [this.mClair, this.mFlou, this.mFin]) { const q = new THREE.Mesh(this.quad.geometry, m); q.frustumCulled = false; g.add(q); } this.r.compileAsync(g, this.cam).catch(() => {}); }
  plein(m, cible) { this.quad.material = m; this.r.setRenderTarget(cible); this.r.render(this.sc, this.cam); }
  rendre(scene, cam, fx, t, w, h) {
    const r = this.r; this.taille(w, h);
    r.setRenderTarget(this.a); r.clear(); r.render(scene, cam);
    const F = this.mFin.uniforms; F.tex.value = this.a.texture; F.prof.value = this.a.depthTexture; F.res.value.set(w, h); F.pres.value = cam.near; F.loin.value = cam.far; F.t.value = t;
    if (fx.bloom > 0) { this.mClair.uniforms.tex.value = this.a.texture; this.mClair.uniforms.seuil.value = fx.seuilBloom; this.plein(this.mClair, this.b); this.doubleFlou(this.b, this.c, 1.4 * fx.rayonBloom); this.doubleFlou(this.b, this.c, 2.6 * fx.rayonBloom); F.lueur.value = this.b.texture; }
    if (fx.ao > 0) { const U = this.mAo.uniforms; U.prof.value = this.a.depthTexture; U.pres.value = cam.near; U.loin.value = cam.far; U.rayon.value = fx.aoRayon; const ty = Math.tan((cam.fov * Math.PI) / 360); U.proj.value.set(ty * cam.aspect, ty); this.plein(this.mAo, this.d); this.doubleFlou(this.d, this.e, 0.7); F.aoTex.value = this.d.texture; }
    for (const k of ["bloom", "ao", "flou", "nettete", "vignette", "grain", "saturation", "contraste", "exposition", "aberration", "flouZoom", "netDe", "netA", "impact", "inverse", "flash", "pixel"]) F[k].value = fx[k];
    F.ombres.value.setStyle(fx.ombres, THREE.LinearSRGBColorSpace); F.hautes.value.setStyle(fx.hautes, THREE.LinearSRGBColorSpace); F.dir.value.set(fx.flouX, fx.flouY);
    r.setViewport(0, 0, w, h); this.plein(this.mFin, null);
  }
  doubleFlou(x, y, k) { const U = this.mFlou.uniforms; U.tex.value = x.texture; U.pas.value.set(k / x.width, 0); this.plein(this.mFlou, y); U.tex.value = y.texture; U.pas.value.set(0, k / x.height); this.plein(this.mFlou, x); }
}

/* ------------------------------------------------------------------ une vue = une carte */
let prochaine = 0; const borne01 = (x) => Math.min(1, Math.max(0, x));
export class Vue {
  /** canvas : l'élément <canvas> de la carte ; opts.surA(a, auto) est appelé quand le réglage change ; opts.surEtat(etat) */
  constructor(moteur, canvas, id, opts = {}) {
    this.m = moteur; this.canvas = canvas; this.g = canvas.getContext("2d", { alpha: false }); this.id = id; this.opts = opts; this.n = prochaine++;
    this.a = opts.a ?? 0; this.auto = opts.auto ?? !moteur.calme; this.visible = false; this.etat = "vide"; this.t = 0; this.dernier = 0; this.def = null; this.inst = null; this.sale = true;
  }
  dire(e) { if (this.etat !== e) { this.etat = e; this.opts.surEtat?.(e); } }
  async charger() {
    if (this.def || this.etat === "charge" || this.etat === "absente" || this.etat === "erreur") return;
    this.dire("charge");
    try { this.def = (await import(new URL(`../demos/${this.id}.js`, import.meta.url).href)).default; this.dire("prete"); this.sale = true; if (this.m.calme && !this.touche) this.a = this.def.aFixe ?? 1; this.m.reveiller(); }
    catch (e) { this.erreur = e; this.dire(/fetch|import|404/i.test(String(e?.message)) && !(e instanceof SyntaxError) ? "absente" : "erreur"); if (this.opts.bavard) console.error(e); }
  }
  /** réglage à la main (0..1) : coupe l'alternance automatique */
  regler(a) { this.a = Math.min(1, Math.max(0, a)); this.auto = false; this.touche = true; this.sale = true; this.opts.surA?.(this.a, false); this.m.reveiller(); }
  relancer() { this.auto = true; this.sale = true; this.t = 0; this.m.reveiller(); }
  get boucle() { return this.def?.mode === "boucle"; }
  get duree() { return this.def?.duree ?? 3; }
  /** instant donné à la démo : en boucle, il repart de 0 à chaque tour */
  instant() { return this.boucle ? this.t % this.duree : this.t; }
  avancer(dt) {
    this.t += dt;
    if (!this.auto) return;
    let a;
    if (this.boucle) { const tours = Math.max(1, Math.round(2.6 / this.duree)); a = Math.floor(this.t / this.duree / tours) % 2; }
    else { const G = this.def?.glisse ?? 1.4, p = this.t % (5.6 + G), s = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }; a = p < 1.5 ? 0 : p < 1.5 + G ? (G > 2 ? borne01((p - 1.5) / G) : s((p - 1.5) / G)) : p < 4.5 + G ? 1 : 1 - s((p - 4.5 - G) / 1.1); }
    if (a !== this.a) { this.a = a; this.opts.surA?.(a, true); }
  }
  liberer() { this.pret = false; if (this.vue1 || this.canvas.width > 400) { this.vue1 = false; this.canvas.width = 4; this.canvas.height = 3; } // une carte lointaine ne garde pas son image en mémoire
    this.inst = this.m.demonter(this.inst); }
}

/* ------------------------------------------------------------------ le moteur */
export class Moteur {
  constructor({ creerKit, calme, atelier = false, petit = Math.min(innerWidth, innerHeight) < 700, scenesMax = petit ? 8 : 14 } = {}) {
    this.gardesMax = petit ? 60 : 100; // un téléphone garde moins de scènes et de programmes en mémoire
    this.atelier = atelier;
    this.creerKit = creerKit; this.scenesMax = scenesMax; this.vues = new Set(); this.r = null; this.horloge = 0; this.boucle = this.boucle.bind(this);
    this.calme = calme ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.dprMax = this.dpr = Math.min(devicePixelRatio || 1, 2); this.crans = Math.ceil(Math.max(0, this.dprMax - 1) / 0.35 - 0.01); this.cadence = new Cadence(this.crans + 1); this.lent = false; this.tour = 0; this.arret = false;
    document.addEventListener("visibilitychange", () => this.reveiller());
  }
  /** le contexte WebGL n'est créé qu'à la première démo 3D */
  gl() {
    if (this.r || this.sansGl) return this.r;
    try {
      const c = document.createElement("canvas"); c.width = 16; c.height = 16;
      const r = (this.r = new THREE.WebGLRenderer({ canvas: c, antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }));
      r.setPixelRatio(1); r.debug.checkShaderErrors = this.atelier; r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setClearColor(0x0b3b2a, 1); r.autoClear = true;
      this.fx = new Effets(r);
      c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.perdu = true; });
      c.addEventListener("webglcontextrestored", () => { this.perdu = false; this.gardes = 0; for (const v of this.vues) v.sale = true; this.reveiller(); });
    } catch (e) { this.sansGl = true; }
    return this.r;
  }
  ajouter(canvas, id, opts) { const v = new Vue(this, canvas, id, opts); this.vues.add(v); return v; }
  retirer(v) { v.liberer(); this.vues.delete(v); }
  /** la carte approche de l'écran : charger, construire et dessiner une première image, sans la faire tourner */
  approcher(v, oui) { v.proche = oui; if (oui) { v.charger(); this.reveiller(); } }
  montrer(v, oui) { v.visible = oui; if (oui) { v.charger(); this.reveiller(); } }
  reveiller() { if (!this.actif && !document.hidden && !this.arret) { this.actif = true; this.avant = performance.now(); requestAnimationFrame(this.boucle); } }
  pause(oui) { this.arret = oui; if (!oui) this.reveiller(); }

  boucle(now) {
    if (document.hidden || this.arret) { this.actif = false; return; }
    if (now - this.avant < 10.5) { requestAnimationFrame(this.boucle); return; } // écran à 120 ou 144 Hz : une image sur deux suffit
    const dt = Math.min(0.1, (now - this.avant) / 1000), debut = performance.now(); this.avant = now; this.tour++;
    const vis = [...this.vues].filter((v) => v.visible && v.def && v.etat === "prete");
    // au-delà de quatre cartes visibles, chacune est redessinée une image sur deux (30 i/s), en alternance
    const saut = (vis.length > 4 && !this.cadence.bride ? 2 : 1) + (this.lent ? 1 : 0); let actifs = 0, attente = false;
    for (const v of vis) {
      if (!this.preparer(v)) { attente = true; continue; }
      const bouge = !this.calme || v.auto; if (bouge) v.avancer(dt); else v.t = v.def.pose ?? (v.boucle ? v.duree * 0.5 : 1);
      if (bouge) actifs++;
      if ((bouge && (v.n + this.tour) % saut === 0) || v.sale) { this.dessiner(v, v.a, v.instant()); v.sale = false; }
    }
    if (!attente) for (const v of this.vues) if (v.proche && !v.visible && v.def && v.etat === "prete" && !v.vue1) { if (this.preparer(v)) { this.dessiner(v, v.a, v.instant()); v.vue1 = true; } attente = true; break; }
    // si le téléphone peine, on baisse la définition avant de baisser la cadence ; on remonte quand il respire
    if (actifs && !attente && this.cadence.tic(dt, (performance.now() - debut) / 1000, now)) { const n = this.cadence.n; this.dpr = Math.max(1, this.dprMax - 0.35 * Math.min(n, this.crans)); this.lent = n > this.crans; for (const v of this.vues) v.sale = true; }
    if (this.tour % 60 === 0) this.menage();
    if (actifs || attente || [...this.vues].some((v) => (v.visible || v.proche) && v.etat === "charge")) requestAnimationFrame(this.boucle); else this.actif = false;
  }

  /** construit la scène et compile ses shaders sans bloquer la page ; vrai quand la vue peut être dessinée */
  preparer(v) {
    if (v.pret && v.inst) return true; if (v.enCours) return false;
    if (this.tour === this.monteAu) return false; this.monteAu = this.tour; // une seule construction par image
    try { const s = this.monter(v); if (!s.scene || !this.gl()) return (v.pret = true); Object.assign(s.fx, FX_NEUTRE); s.image?.(v.a, v.instant()); v.enCours = true; const fini = () => { v.enCours = false; v.pret = true; v.sale = true; this.reveiller(); }; const r = this.r; this.fx.taille(...this.pixels(v)); r.setRenderTarget(this.fx.a); r.compileAsync(s.scene, s.camera).then(fini, fini); r.setRenderTarget(null); if (!this.fxPret) { this.fxPret = true; this.fx.compiler(); } return false; }
    catch (e) { v.erreur = e; v.dire("erreur"); console.error(`Démo « ${v.id} »`, e); return false; }
  }
  /** construit la scène d'une vue si besoin */
  monter(v) {
    if (v.inst) return v.inst;
    const k = this.creerKit(this); const s = v.def.creer(k) ?? {}; v.inst = s; s.kit = k;
    if (s.plateau) { s.scene ??= s.plateau.scene; s.camera ??= s.plateau.camera; }
    if (s.scene) { s.camera ??= k.camera(35, [0, 1.6, 5], [0, 0.8, 0]); }
    s.fx = k.fx; return s;
  }
  demonter(inst) {
    if (!inst) return null;
    const vus = new Set(), jeter = (o) => { if (!o || vus.has(o) || o.userData?.partage) return; vus.add(o); o.dispose?.(); };
    inst.scene?.traverse((o) => { jeter(o.geometry); for (const m of [].concat(o.material ?? [])) { if (m.userData?.partage) continue; for (const x of Object.values(m)) if (x?.isTexture) jeter(x); jeter(m); } if (o.shadow) { o.shadow.map?.dispose(); o.shadow.map = null; } if (o.isInstancedMesh) o.dispose(); if (o.skeleton) o.skeleton.dispose(); });
    inst.kit?.jetables.forEach(jeter); inst.nettoyer?.(); return null;
  }
  menage() {
    const montees = [...this.vues].filter((v) => v.inst && !v.visible && !v.proche && !v.enCours).sort((a, b) => a.dernier - b.dernier); let n = [...this.vues].filter((v) => v.inst).length;
    while (n > this.scenesMax && montees.length) { montees.shift().liberer(); n--; }
  }

  /** un programme compilé une fois reste compilé (les premiers : au-delà, ils partent avec leur scène) */
  garder() { let n = this.gardes ?? 0; for (const p of this.r.info.programs) if (!p.garde && n < this.gardesMax) { p.garde = true; p.usedTimes++; n++; } this.gardes = n; }
  /** rend une scène hors carte (l'ouverture) sur un contexte 2D, à la taille w × h */
  rendreLibre(scene, cam, fx, t, g, w, h) {
    const r = this.gl(); if (!r || this.perdu) return false; const el = r.domElement; if (el.width < w || el.height < h) r.setSize(Math.max(el.width, w), Math.max(el.height, h), false);
    this.fx.rendre(scene, cam, { ...FX_NEUTRE, ...fx }, t, w, h); this.garder();
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(el, 0, el.height - h, w, h, 0, 0, w, h); return true;
  }
  pixels(v) { const w = Math.max(64, Math.round((v.canvas.clientWidth || 400) * this.dpr)); return [w, Math.round((w * 3) / 4)]; }
  /** dessine la démo de `v` au réglage `a` et à l'instant `t` ; cible = canvas 2D (celui de la vue par défaut) */
  dessiner(v, a, t, g = v.g, zone = null) {
    const c = g.canvas;
    if (!zone) { const [w, h] = this.pixels(v); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }
    const z = zone ?? { x: 0, y: 0, w: c.width, h: c.height }; if (z.w < 4) return;
    try {
      const s = this.monter(v); v.dernier = performance.now();
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.filter = "none"; g.shadowBlur = 0;
      if (s.scene) {
        const r = this.gl(); if (!r) { this.pasDe3D(g, z); return; } if (this.perdu) return;
        Object.assign(s.fx, FX_NEUTRE); s.image?.(a, t);
        const el = r.domElement; if (el.width < z.w || el.height < z.h) r.setSize(Math.max(el.width, z.w), Math.max(el.height, z.h), false);
        const cam = s.camera; if (cam.isPerspectiveCamera) { cam.aspect = z.w / z.h; cam.updateProjectionMatrix(); }
        this.fx.rendre(s.scene, cam, s.fx, t, z.w, z.h); // même chemin pour tous : aucun saut de couleur entre « sans » et « avec »
        this.garder();
        g.drawImage(el, 0, el.height - z.h, z.w, z.h, z.x, z.y, z.w, z.h);
      }
      const plan = s.dessus ?? s.dessiner;
      if (plan) { g.save(); g.beginPath(); g.rect(z.x, z.y, z.w, z.h); g.clip(); g.setTransform(z.w / L, 0, 0, z.h / H, z.x, z.y); g.lineCap = "round"; g.lineJoin = "round"; plan.call(s, g, a, t); g.restore(); }
    } catch (e) { v.erreur = e; v.dire("erreur"); console.error(`Démo « ${v.id} »`, e); }
  }
  pasDe3D(g, z) { g.fillStyle = "#0f4d36"; g.fillRect(z.x, z.y, z.w, z.h); g.fillStyle = "#fde68a"; g.font = `600 ${z.h / 16}px Figtree, sans-serif`; g.textAlign = "center"; g.fillText("La 3D est coupée dans ce navigateur", z.x + z.w / 2, z.y + z.h / 2); }
}
export { THREE, FX_NEUTRE };
