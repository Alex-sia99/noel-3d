/**
 * L'OUVERTURE — une nuit de neige, un paquet, un ruban qui se dénoue, un couvercle qui saute.
 * Tout est une fonction de T (secondes depuis le clic) et de t (horloge) : `temps = null` = paquet fermé.
 */
import { creerKit, THREE, mix, doux, lin, borne, ease, hasard } from "./demo-kit.js";

export const DUREE = 4.6, FAMILLE_COULEURS = ["#facc15", "#d63a43", "#f08a3c", "#fde68a", "#3fae72", "#4fa8c9", "#b84a62", "#8a7bd8", "#e8eef0", "#ff6f59"];
const S = 1.5, HB = 1.12, G = 9.8; // côté et hauteur du paquet
const NUIT = { haut: "#05122a", bas: "#1a5155", sol: "#c4d4ec", hemi: ["#86a6dc", "#5a5468", 1.1], soleil: ["#cfdcff", 1.9, -4, 6, 4.5], contre: ["#ffc98a", 1.1, 3.5, 3, -4], brume: [9, 30] };

/** papier : étoiles et points d'or sur bordeaux */
const papier = (k) => k.texture(512, 512, (g) => { g.fillStyle = "#8f1f2f"; g.fillRect(0, 0, 512, 512); const r = hasard(5); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,220,200" : "40,0,10"},.035)`; g.fillRect(r() * 512, r() * 512, 40 * r(), 1.5); } for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 128 + (y % 2 ? 96 : 32), Y = y * 128 + 64; g.save(); g.translate(X, Y); g.rotate((x * 1.3 + y) * 0.7); g.fillStyle = "#f3c74a"; g.beginPath(); if ((x + y) % 2) { for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832, R = i % 2 ? 6 : 25; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } } else g.arc(0, 0, 6.5, 0, 7); g.fill(); g.restore(); } }, { repete: 1 });
/** géométrie de k.boite avec un dépliage à plat (1 unité de texture = `ech` mètres) */
const uvPlan = (geo, ech) => { const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], m = a.indexOf(Math.max(...a)); u.setXY(i, (m === 0 ? p.getZ(i) : p.getX(i)) / ech + 0.5, (m === 1 ? p.getZ(i) : p.getY(i)) / ech + 0.5); } return geo; };

/** bande de satin souple : suit une ligne [x, y] dans son plan, largeur selon z ; mise à jour à chaque image */
function bande(mat, n = 26) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 6), N = new Float32Array(n * 6), ix = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  m.tracer = (f) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), [x, y, w] = f(u, i), [x0, y0] = f(Math.max(0, u - 0.02), i), [x1, y1] = f(Math.min(1, u + 0.02), i), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1; for (let j = 0; j < 2; j++) { P.set([x, y, (j ? 1 : -1) * w], (i * 2 + j) * 3); N.set([-dy / l, dx / l, 0], (i * 2 + j) * 3); } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; return m;
}
const bez = (a, b, c, d, u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };

export function creerOuverture(moteur, canvas) {
  const k = creerKit(moteur), p = k.plateau({ ambiance: NUIT, etendue: 4.2, brume: 1, fov: 30 }), s = p.scene, g = canvas.getContext("2d", { alpha: false }), R = hasard(11);
  p.soleil.shadow.mapSize.set(1536, 1536); p.soleil.shadow.radius = 4;

  /* --- le décor : une clairière, des sapins, deux lampadaires au loin, un chalet qui veille --- */
  const sapins = []; for (let i = 0; i < 17; i++) { const a = mix(-1.45, 1.45, i / 16) + (R() - 0.5) * 0.12, d = 5.2 + (i % 3) * 2.3 + R() * 1.2, x = p.ajouter(k.sapin(2.2 + R() * 1.9, { guirlande: i % 3 === 1, etoile: i % 6 === 1 })); x.position.set(Math.sin(a) * d * 1.18, -0.03, -Math.cos(a) * d * 0.92 + 0.6); x.rotation.y = R() * 6; if (i % 3 === 1) sapins.push(x); }
  const chalet = p.ajouter(k.chalet(1.35, { fenetres: 3 })); chalet.position.set(-3.1, 0, -7.6); chalet.rotation.y = 0.35;
  for (const [x, z] of [[2.7, -3.9], [-3.3, -3.2]]) { const l = p.ajouter(k.lampadaire(2.5, { lampe: false })); l.position.set(x, 0, z); const h = p.ajouter(k.halo(1.1, "#ffc56e", 0.55)); h.position.set(x, 2.16, z); }
  p.ciel.material.uniforms.courbe.value = 0.5;
  const neige = p.ajouter(k.neige({ n: 420, zone: [12, 6.5, 11], taille: 0.05 })); neige.material.depthWrite = true; // les flocons ont leur propre profondeur : le flou les traite comme de vrais objets

  /* --- le paquet --- */
  const paquet = p.ajouter(new THREE.Group()); paquet.rotation.y = 0.5; const boite = new THREE.Group(); paquet.add(boite);
  const tex = papier(k); k.jeter(tex); const mp = k.mat("#ffffff", { map: tex, rugosite: 0.5 }), mi = k.mat("#5b1220", { rugosite: 0.9, side: THREE.DoubleSide, lueur: "#ff9d3c", force: 0 }), mr = k.mat("#ffc12e", { rugosite: 0.36, metal: 0.12, side: THREE.DoubleSide, lueur: "#a86400", force: 0.32 }), ep = 0.05;
  for (let i = 0; i < 4; i++) { const w = i % 2 ? S - ep * 2 : S, m = k.maille(uvPlan(k.boite(w, HB, ep, 0.018), 1.05), mp), q = new THREE.Group(); q.rotation.y = (i * Math.PI) / 2; m.position.set(0, HB / 2, S / 2 - ep / 2); q.add(m); const d = k.maille(new THREE.PlaneGeometry(S - ep * 2, HB - 0.03), mi, false); d.position.set(0, HB / 2, S / 2 - ep - 0.002); d.rotation.y = Math.PI; q.add(d); boite.add(q); }
  const fond = k.maille(new THREE.PlaneGeometry(S - 0.06, S - 0.06), mi, false); fond.rotation.x = -Math.PI / 2; fond.position.y = 0.03; boite.add(fond);
  const LC = S * 1.07, HC = 0.26, couvercle = new THREE.Group(), cc = k.maille(uvPlan(k.boite(LC, HC, LC, 0.035), 1.05), mp); cc.position.y = HC / 2; couvercle.add(cc); paquet.add(couvercle); const YC = HB - 0.06; // le couvercle coiffe le bord
  const contact = p.ajouter(k.ombreContact(1.55, 0.5)); contact.position.y = 0.008;

  /* --- le ruban : quatre pans, deux boucles, deux bouts, un nœud --- */
  const HT = YC + HC + 0.006, X0 = LC / 2 + 0.012, Lp = HT + X0, pans = [], ruban = new THREE.Group(); paquet.add(ruban);
  for (let i = 0; i < 4; i++) { const b = bande(mr, 44); b.rotation.y = (i * Math.PI) / 2; ruban.add(b); pans.push(b); }
  const noeud = new THREE.Group(); noeud.position.y = HT; ruban.add(noeud); const boucles = [0, Math.PI].map((a) => { const b = bande(mr, 34); b.rotation.y = a + 0.42; noeud.add(b); return b; }), bouts = [1.15, Math.PI + 1.0].map((a) => { const b = bande(mr, 30); b.rotation.y = a; noeud.add(b); return b; });
  const coeur = k.maille(new THREE.SphereGeometry(0.105, 24, 18), mr); coeur.scale.set(1.15, 0.85, 1); coeur.position.y = 0.075; noeud.add(coeur);
  const TH = Array(45); // angle du pan à chaque pas : 90° le long du paquet, 180° sur le dessus, 0° une fois tombé dans la neige
  const pan = (b, u, dec) => { const N = 88, ds = Lp / N; let x = X0, y = 0.012; const X = [x], Y = [y]; for (let i = 0; i < N; i++) { const q = ((i + 0.5) * ds) / Lp, h0 = HT / Lp, a0 = mix(Math.PI / 2, Math.PI, doux(h0 - 0.02, h0 + 0.02, q)), v = ease.inOut(borne(u * 1.75 - (1 - q) * 0.75 - dec)), a1 = 0.10 * Math.sin(q * 9 + dec * 20) * q + 0.04, a = mix(a0, a1, v); x += Math.cos(a) * ds; y = Math.max(0.012, y + Math.sin(a) * ds); X.push(x); Y.push(y); } b.tracer((q) => { const f = q * N, i = Math.min(N - 1, f | 0), m = f - i; return [mix(X[i], X[i + 1], m), mix(Y[i], Y[i + 1], m), 0.125]; }); };
  const nouer = (u) => { // u = 0 nœud fait, 1 nœud défait
    const e = ease.inOut(borne(u)), T1 = 1 - e; for (const b of boucles) { const Lx = 0.62 * T1 + 0.02, Ly = 0.44 * T1 + 0.01; b.tracer((q) => { const [x, y] = bez([0, 0.06], [Lx * 0.45, Ly * 1.75], [Lx * 1.9, Ly * 0.75], [0, 0.05], q); return [x, y, (0.035 + 0.12 * Math.sin(Math.PI * q) ** 0.7) * (0.35 + 0.65 * T1)]; }); }
    bouts.forEach((b, i) => { const l = mix(0.6, 1.05, e); b.tracer((q) => [q * l, 0.055 + Math.sin(q * 5 + i) * 0.05 * (1 - q * 0.4) + (1 - q) * 0.03, 0.05 + 0.075 * doux(0, 0.35, q)]); }); coeur.scale.set(1.15 * T1 + 0.05, 0.85 * T1 + 0.05, T1 + 0.05); noeud.visible = u < 1.35; const c = 1 - doux(1.0, 1.35, u); noeud.scale.setScalar(Math.max(0.001, c)); };

  /* --- ce qui sort du paquet --- */
  const chaud = new THREE.PointLight("#ffc27a", 16, 9, 1.7); chaud.position.set(2.5, 2.3, 2.9); p.ajouter(chaud); // lueur chaude à droite : le bleu de la lune d'un côté, l'or de l'autre
  const lampe = new THREE.PointLight("#ffb14d", 0, 9, 1.6); lampe.position.set(0, HB * 0.62, 0); paquet.add(lampe); const lueur = k.halo(1.5, "#ffb950", 0); lueur.position.set(0, HB + 0.25, -1.35); p.ajouter(lueur); // derrière le paquet : le halo ne passe jamais devant ses faces
  const rayon = k.faisceau({ pos: [0, HB - 0.02, 0], cible: [0, 7, 0], rayon: 2.6, rayonHaut: 0.6, couleur: "#ffe2b0", force: 0 }); p.ajouter(rayon);
  const heros = k.bonhomme({ echarpe: "#f0b429" }); paquet.add(heros); heros.position.y = 0.04; heros.rotation.y = -0.42; const noel = FAMILLE_COULEURS.map((c, i) => { const b = p.ajouter(k.boule(0.15 + (i % 3) * 0.018, c)); b.userData.a = (i / 10) * Math.PI * 2; return b; });
  const petits = [k.sucreOrge(0.62), k.sapin(0.85), k.cadeau(0.3, { papier: "#1f8a55" })]; petits.forEach((x) => paquet.add(x));
  // étincelles : une gerbe au moment du saut, puis une poussière d'or qui monte sans fin
  const NE = 300, dir = new Float32Array(NE * 3), sd = new Float32Array(NE * 2); for (let i = 0; i < NE; i++) { const a = R() * 6.283, e = Math.pow(R(), 0.6) * 0.95; dir.set([Math.cos(a) * e, 1, Math.sin(a) * e], i * 3); sd.set([R(), i < 190 ? 0 : 1], i * 2); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.BufferAttribute(dir, 3)); ge.setAttribute("sd", new THREE.BufferAttribute(sd, 2));
  const me = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, blending: THREE.AdditiveBlending, uniforms: { tau: { value: -1 }, t: { value: 0 }, f: { value: 0 }, ech: { value: 400 } },
    vertexShader: `attribute vec2 sd; uniform float tau, t, f, ech; varying float o; varying vec3 c; void main(){ vec3 q; float r = sd.x;
      if (sd.y < .5) { float v = 3.2 + r * 5.2, d = (1. - exp(-tau * 1.7)) / 1.7; q = vec3(position.x * v * d * .62, ${HB.toFixed(2)} + v * d * 1.05 - 1.35 * tau * tau, position.z * v * d * .62); o = step(0., tau) * smoothstep(1.5 + r * 1.7, .5 + r, tau) * (.55 + .45 * sin(t * 24. * (.5 + r) + r * 90.)); }
      else { float u = fract(t * (.09 + r * .07) + r * 7.31); q = vec3(position.x * (.62 + u * 1.5) + sin(t * .9 + r * 40.) * .16, ${HB.toFixed(2)} * .7 + u * 3.9, position.z * (.62 + u * 1.5)); o = f * smoothstep(0., .1, u) * smoothstep(1., .55, u) * (.45 + .55 * sin(t * 5. * (.5 + r) + r * 60.)); }
      c = mix(vec3(1., .62, .16), vec3(1., .93, .7), r); vec4 m = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp((.05 + .075 * r * r) * projectionMatrix[1][1] * ech / -m.z, 1.5, 34.); }`,
    fragmentShader: `varying float o; varying vec3 c; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p), e = max(0., 1. - abs(p.x) * 14.) * max(0., 1. - abs(p.y) * 2.) + max(0., 1. - abs(p.y) * 14.) * max(0., 1. - abs(p.x) * 2.); float al = clamp((smoothstep(.22, 0., d) + e * .7) * max(o, 0.), 0., 1.); if (al < .05) discard; gl_FragColor = vec4(c * 2.4, al); }` }), etin = p.ajouter(new THREE.Points(ge, me)); etin.frustumCulled = false;
  // confettis : étoiles de papier qui retombent et restent dans la neige
  const NC = 54, conf = new THREE.InstancedMesh(k.etoileGeo(0.055, 0.008), k.mat("#ffffff", { rugosite: 0.5 }), NC); conf.castShadow = true; conf.frustumCulled = false; const C = Array.from({ length: NC }, (_, i) => { conf.setColorAt(i, new THREE.Color(["#facc15", "#d63a43", "#fff5dc", "#2f9e63"][i % 4])); const a = R() * 6.283; return { a, d: 1.25 + R() * 2.6, h: 1.4 + R() * 2.1, r: [R() * 6, R() * 6, R() * 6], v: 2 + R() * 4, w: 1.25 + R() * 1.5 }; }); p.ajouter(conf); const O = new THREE.Object3D();

  /* --- cadrage : le paquet garde sa place quelle que soit la forme de l'écran --- */
  let W = 0, H = 0, ech = 1; const cam = p.camera, cible = new THREE.Vector3();
  const cadrer = (m, sx, sy) => { const as = W / H, por = as < 0.86, tan = Math.tan((cam.fov * Math.PI) / 360), dist = (w, h, fw, fh) => Math.max(h / (2 * tan * fh), w / (2 * tan * as * fw)), d0 = por ? dist(2.35, 2.2, 0.8, 0.44) : dist(2.4, 2.2, 0.62, 0.47), d1 = por ? dist(4.0, 3.5, 1.02, 0.52) : dist(4.6, 3.55, as > 1.25 ? 0.56 : 0.8, 0.86), d = mix(d0, d1, m), dec = por ? [mix(0, 0.02, m), mix(-0.26, as > 0.6 ? -0.42 : -0.47, m)] : as > 1.25 ? [mix(0, 0.44, m), mix(-0.1, -0.13, m)] : [0, mix(-0.26, -0.42, m)];
    const yaw = sx * 0.09 + mix(0, -0.1, m), el = mix(0.2, 0.235, m) - sy * 0.03, cy = mix(0.85, 1.35, m); cible.set(0, cy, 0); cam.position.set(Math.sin(yaw) * Math.cos(el) * d, cy + Math.sin(el) * d, Math.cos(yaw) * Math.cos(el) * d); cam.up.set(0, 1, 0); cam.lookAt(cible); cam.aspect = as; cam.far = 140; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] -= dec[0]; cam.projectionMatrix.elements[9] -= dec[1]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); return d; };

  /** place tout pour l'instant T (null = fermé) */
  const poser = (T, t, calme) => {
    const f = T === null, X = f ? -1 : T, u = f ? 0 : lin(0.05, 0.8, X) * 1 + lin(0.8, 1.05, X) * 0.4, chute = f ? 0 : lin(0.62, 1.5, X), POP = 1.72, tau = X - POP;
    nouer(u); pans.forEach((b, i) => pan(b, chute * 1.2, [0, 0.12, 0.05, 0.17][i]));
    // il frémit : un petit sursaut toutes les 3,4 s tant qu'il est fermé, puis de plus en plus fort avant de s'ouvrir
    const c = (t % 3.4) / 0.55, att = f && !calme && c < 1 ? Math.sin(c * Math.PI) * Math.sin(c * 19) : 0, fort = f ? 0 : doux(1.05, POP, X) * (tau < 0 ? 1 : 0) * Math.sin(X * 62); paquet.rotation.z = att * 0.022 + fort * 0.02; paquet.position.y = Math.abs(att) * 0.02 + Math.abs(fort) * 0.018;
    const recul = tau > 0 ? Math.exp(-tau * 7) * Math.sin(tau * 26) : 0; boite.scale.set(1 - recul * 0.05, 1 + recul * 0.1, 1 - recul * 0.05); // la boîte encaisse le départ du couvercle
    // le couvercle saute, fait un tour, retombe à plat dans la neige
    const v0 = 6.4, vol = (v0 + Math.sqrt(v0 * v0 + 2 * G * YC)) / G, w = borne(tau, 0, vol), pose = tau > vol ? Math.exp(-(tau - vol) * 9) * Math.abs(Math.sin((tau - vol) * 16)) * 0.09 : 0, q = w / vol;
    couvercle.position.set(1.95 * q, Math.max(0.0, YC + (tau > 0 ? v0 * w - (G / 2) * w * w : doux(1.45, POP, X) * 0.05 * (0.6 + 0.4 * Math.sin(X * 50)))) + pose, -1.35 * q); couvercle.rotation.set(-q * Math.PI * 2, q * 0.85, -q * 0.0 + pose * 0.8);
    // lumière : elle filtre par la fente, éclate, puis se calme
    const fente = f ? 0 : doux(1.1, POP, X) * 0.35, eclat = tau > 0 ? Math.exp(-tau * 2.2) : 0, tient = tau > 0 ? doux(0, 0.35, tau) : 0, vac = 1 + Math.sin(t * 2.3) * 0.05 + Math.sin(t * 5.1) * 0.03; lampe.intensity = (fente * 9 + tient * 9.5 + eclat * 24) * vac; lueur.material.opacity = Math.min(1, fente * 0.8 + tient * 0.42 * vac + eclat * 0.9); lueur.scale.setScalar(3 + eclat * 3.5); rayon.force(tient * 0.1 * vac + eclat * 0.4); mi.emissiveIntensity = tient * 1.1 + eclat * 2 + fente;
    me.uniforms.tau.value = tau; me.uniforms.t.value = t; me.uniforms.f.value = tient; etin.visible = tau > 0;
    // le bonhomme surgit, dépasse un peu, se pose, puis salue
    const hu = lin(0.12, 0.85, tau), h = hu <= 0 ? 0 : ease.back(hu); heros.visible = hu > 0; heros.scale.setScalar(Math.max(0.001, 0.3 + 0.82 * borne(h, 0, 1.2))); heros.position.y = mix(-0.35, 0.46, h) + Math.sin(borne((tau - 0.12) / 0.8) * Math.PI) * 0.35; heros.poser(k.melPose(k.poses.joie(hu < 1 ? 0 : t * 0.8), { ...k.poses.salut(t), jambeG: [0, 0, 0.05], jambeD: [0, 0, 0.05] }, doux(0.9, 1.4, tau))); heros.visage({ sourire: 1, bouche: 0.35 * (1 - doux(1.2, 1.8, tau)) + 0.12, large: 0.6, ouverts: t % 3.7 < 0.13 ? 0.12 : 1 });
    [[-0.42, 0.42, 0.55, 0.55, 0.25], [0.4, 0.5, -0.4, 0.4, -0.12], [-0.44, 0.72, -0.38, 0.62, 0.2]].forEach(([x, y, z, dl, r], i) => { const e = lin(dl * 0.6, dl * 0.6 + 0.6, tau); petits[i].visible = e > 0; petits[i].position.set(x, y * ease.back(e), z); petits[i].rotation.z = r + Math.sin(t * 1.3 + i) * 0.03; petits[i].scale.setScalar(Math.max(0.001, [0.65, 0.42, 1][i] * borne(ease.back(e), 0, 1.15))); });
    // les boules des dix familles s'élèvent et forment une arche au-dessus de lui
    noel.forEach((b, i) => { const e = ease.out(lin(0.05 + i * 0.045, 1.35 + i * 0.045, tau)), a = Math.PI * (1 - (i + 0.5) / 10), ba = Math.sin(t * 0.8 + i * 0.9); b.visible = tau > 0.05 + i * 0.045; b.position.set((Math.cos(a) * 1.98 + ba * 0.05) * e, mix(0.8, 1.28 + Math.sin(a) * 1.62 + (i % 2 ? 0.12 : -0.08), e) + Math.sin(t * 1.1 + i * 1.7) * 0.05 * e, (-0.35 + (i % 2 ? 0.3 : -0.25)) * e); b.rotation.set(Math.sin(t + i) * 0.14, i, ba * 0.12); b.scale.setScalar(0.3 + 0.7 * e); });
    for (let i = 0; i < NC; i++) { const c = C[i], q = borne(tau / c.w, 0, 1), y = HB + (c.h + HB * 0 + 1.2) * 4 * q * (1 - q) * 0.62 - HB * q; O.position.set(Math.cos(c.a) * c.d * ease.out(q), Math.max(0.014, y), Math.sin(c.a) * c.d * ease.out(q) * 0.85 + 0.15); const r = 1 - q; O.rotation.set(-Math.PI / 2 + c.r[0] * r * c.v, c.r[1] * r * c.v, c.r[2]); O.scale.setScalar(tau > 0 ? 1 : 0.0001); O.updateMatrix(); conf.setMatrixAt(i, O.matrix); } conf.instanceMatrix.needsUpdate = true;
    sapins.forEach((x, i) => x.guirlande(t + i, 1 + eclat)); neige.image(calme ? 3 : t, 0.05, 1); contact.force(0.5); p.contre.intensity = 1.1 + tient * 0.6;
    return { m: f ? 0 : ease.inOut(lin(POP + 0.35, DUREE - 0.6, X)), eclat, tient };
  };
  return {
    scene: s, camera: cam, kit: k,
    /** compile les shaders sans bloquer : à attendre avant la première image */
    async preparer() { const r = moteur.gl(); if (!r) return false; for (const T of [null, 3]) poser(T, 1); moteur.fx.taille(64, 64); r.setRenderTarget(moteur.fx.a); const attente = r.compileAsync(s, cam); r.setRenderTarget(null); if (!moteur.fxPret) { moteur.fxPret = true; moteur.fx.compiler(); } await attente; return true; },
    taille(w, h, e) { ech = e; W = Math.max(2, Math.round(w * e)); H = Math.max(2, Math.round(h * e)); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } },
    image(T, t, { sx = 0, sy = 0, calme = false, leger = false } = {}) { const { m, eclat, tient } = poser(T, t, calme), d = cadrer(m, sx, sy), sec = eclat > 0.05 ? eclat * 0.03 : 0; if (sec) { cam.position.x += Math.sin(t * 71) * sec; cam.position.y += Math.sin(t * 83) * sec; } me.uniforms.ech.value = H / 2;
      return moteur.rendreLibre(s, cam, { bloom: 0.42 + tient * 0.1 + eclat * 0.3, seuilBloom: 0.85, flou: leger ? 0 : 0.42, nettete: d - 0.2, vignette: 0.28, flash: eclat > 0.9 ? (eclat - 0.9) * 2.2 : 0, ombres: "#00100f", contraste: 1.03 }, t, g, W, H); },
  };
}
