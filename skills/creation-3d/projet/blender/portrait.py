"""
Un portrait au niveau « cinéma », entièrement en code, sans modèle ni image à télécharger.

  blender --background --python blender/portrait.py -- --etape 5 --sortie sortie/portrait.png

  --etape 1  l'argile : la forme seule          --etape 4  + cheveux, sourcils, cils, duvet
  --etape 2  + une peau qui laisse passer       --etape 5  + vraie lumière et profondeur de champ
  --etape 3  + des yeux en trois couches
  --angle 25 (degrés)   --px 900   --ech 96 (échantillons)   --cpu (sans carte graphique)

Le personnage est un lutin inventé. Pour changer de tête : la liste RELIEFS. De coiffure : peigne(). De peau : TEINT.
Unité de travail : 1 = un rayon de tête, remis à l'échelle d'une vraie tête (11 cm) à la fin.
Axes de Blender : x vers sa gauche, -y devant, z en haut.
"""
import bpy, sys, os, math, numpy as np
from mathutils import Vector

A = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = lambda nom, defaut: type(defaut)(A[A.index(nom) + 1]) if nom in A else defaut
ETAPE, SORTIE, ANGLE, PX, ECH = opt("--etape", 5), opt("--sortie", "portrait.png"), opt("--angle", 24.0), opt("--px", 900), opt("--ech", 96)
H = 0.11
TEINT = (0.72, 0.42, 0.29)
R = np.random.default_rng(7)

unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
doux = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
scene = bpy.context.scene

# ───────────────────────────────────────── 1. la forme : une boule et des bosses douces
# (direction visée, rayon en largeur, rayon en hauteur, poussée vers l'extérieur, décalage x y z)
def deux(d, rl, rh, p, dec=(0, 0, 0)):
    return [((s * d[0], d[1], d[2]), rl, rh, p, (s * dec[0], dec[1], dec[2])) for s in (-1, 1)]
OEIL = np.array([0.325, -0.700, 0.05]); R_OEIL = 0.225
RELIEFS = [
    *deux((0.38, -0.90, 0.07), 0.25, 0.21, -0.085),             # orbites
    *deux((0.36, -0.90, 0.36), 0.28, 0.12, 0.05),             # arcades
    ((0, -1, 0.02), 0.085, 0.24, 0, (0, -0.11, 0)),            # arête du nez
    ((0, -1, -0.17), 0.125, 0.105, 0, (0, -0.235, 0.035)),     # bout du nez
    *deux((0.125, -1, -0.20), 0.07, 0.065, 0, (0.02, -0.085, 0)),   # ailes du nez
    *deux((0.55, -0.80, -0.22), 0.28, 0.22, 0.12),            # pommettes
    ((0, -0.90, -0.45), 0.34, 0.20, 0.05, (0, -0.02, 0)),      # le museau, sous les lèvres
    ((0, -0.72, -0.80), 0.22, 0.17, 0.085, (0, -0.05, 0)),     # menton
]
def sourire(x): return 0.62 * x * x                             # les coins de la bouche remontent
LEVRES = [(-0.385, 0.030, 0.040), (-0.432, 0.010, -0.050), (-0.485, 0.040, 0.052)]  # (hauteur, épaisseur, poussée) : haut, fente, bas

def forme(d):
    """d : directions unitaires (n, 3) → points de la surface. Même fonction pour la peau et pour la racine des poils."""
    p = d * np.array([0.84, 0.95, 1.02]); bas = doux(0.05, -0.95, d[:, 2])
    p[:, 0] *= 1 - 0.20 * bas; p[:, 1] = p[:, 1] * (1 - 0.10 * bas) - 0.05 * bas          # la mâchoire s'affine
    for c, rl, rh, pousse, dec in RELIEFS:
        c = unit(np.array(c, float)); e = d - c; w = np.exp(-(e[:, 0] ** 2) / rl ** 2 - (e[:, 2] ** 2) / rh ** 2) * doux(0.1, 0.5, d @ c)
        p += w[:, None] * (d * pousse + np.array(dec))
    x = d[:, 0] / 0.27; large = np.clip(1 - x * x, 0, 1) ** 0.6 * (d[:, 1] < 0)
    for h, e, pousse in LEVRES:
        z = d[:, 2] - h - sourire(d[:, 0]) * (1.3 if pousse > 0 else 1.6) + (0.016 * np.exp(-(d[:, 0] / 0.035) ** 2) if h > -0.4 else 0)
        p += (np.exp(-(z / e) ** 2) * large * pousse)[:, None] * d
    return p
def normale(d, e=0.004):
    t1 = unit(np.cross(d, np.where(np.abs(d[:, 2:3]) > 0.9, [[1.0, 0, 0]], [[0, 0, 1.0]]))); t2 = np.cross(d, t1)
    n = np.cross(forme(unit(d + e * t1)) - forme(unit(d - e * t1)), forme(unit(d + e * t2)) - forme(unit(d - e * t2))); n = unit(n); return n * np.sign((n * d).sum(1, keepdims=True))

def objet(nom, sommets, faces, mat, lisse=True):
    m = bpy.data.meshes.new(nom); m.from_pydata((np.asarray(sommets) * H).tolist(), [], [list(map(int, f)) for f in faces]); m.polygons.foreach_set("use_smooth", [lisse] * len(m.polygons)); m.materials.append(mat); m.update()
    o = bpy.data.objects.new(nom, m); scene.collection.objects.link(o); return o
def boule(n=7):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1); o = bpy.context.object; m = o.data; v = np.empty(len(m.vertices) * 3); m.vertices.foreach_get("co", v); f = np.array([p.vertices[:] for p in m.polygons]); bpy.data.objects.remove(o); return unit(v.reshape(-1, 3)), f

# ───────────────────────────────────────── 2. les matières
def noeuds(nom):
    m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; p = t.nodes["Principled BSDF"]
    def ajoute(type_, **regle):
        n = t.nodes.new(type_)
        for k, v in regle.items():
            if hasattr(n, k): setattr(n, k, v)
            else: n.inputs[k.replace("_", " ")].default_value = v
        return n
    return m, t, p, ajoute
def argile():
    m, t, p, _ = noeuds("Argile"); p.inputs["Base Color"].default_value = (0.42, 0.40, 0.38, 1); p.inputs["Roughness"].default_value = 0.65; return m
def peau():
    """la lumière entre, se colore de rouge, ressort : c'est ce qui sépare une peau d'un plastique"""
    m, t, p, n = noeuds("Peau"); L = t.links.new
    rouge = n("ShaderNodeAttribute", attribute_name="rouge"); taches = n("ShaderNodeTexNoise", Scale=38.0, Detail=5.0); geo = n("ShaderNodeTexCoord"); L(geo.outputs["Object"], taches.inputs["Vector"])
    a = n("ShaderNodeMix", data_type="RGBA"); a.inputs[6].default_value = (*TEINT, 1); a.inputs[7].default_value = (TEINT[0] * 0.98, TEINT[1] * 0.56, TEINT[2] * 0.52, 1); L(rouge.outputs["Fac"], a.inputs[0])
    b = n("ShaderNodeMix", data_type="RGBA", blend_type="MULTIPLY"); b.inputs[0].default_value = 0.35; L(a.outputs[2], b.inputs[6]); r = n("ShaderNodeValToRGB"); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = 0.35, 0.65; r.color_ramp.elements[0].color = (0.80, 0.70, 0.66, 1); L(taches.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs[7]); L(b.outputs[2], p.inputs["Base Color"])
    p.inputs["Subsurface Weight"].default_value = 0.35; p.inputs["Subsurface Radius"].default_value = (1.0, 0.28, 0.13); p.inputs["Subsurface Scale"].default_value = 0.006
    # le grain : pores fins + plis plus larges, en relief ; et un gras de peau irrégulier
    pores = n("ShaderNodeTexVoronoi", Scale=1100.0); grain = n("ShaderNodeTexNoise", Scale=420.0, Detail=6.0); [L(geo.outputs["Object"], x.inputs["Vector"]) for x in (pores, grain)]
    b1 = n("ShaderNodeBump", Strength=0.16, Distance=0.0004); L(pores.outputs["Distance"], b1.inputs["Height"]); b2 = n("ShaderNodeBump", Strength=0.22, Distance=0.0005); L(grain.outputs[0], b2.inputs["Height"]); L(b1.outputs[0], b2.inputs["Normal"]); L(b2.outputs[0], p.inputs["Normal"])
    g = n("ShaderNodeMapRange"); g.inputs[3].default_value, g.inputs[4].default_value = 0.38, 0.62; L(taches.outputs[0], g.inputs[0]); L(g.outputs[0], p.inputs["Roughness"]); return m
def poil(nom, melanine, rousseur=0.35, rug=0.28):
    m = bpy.data.materials.new(nom); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); h = t.nodes.new("ShaderNodeBsdfHairPrincipled"); h.parametrization = "MELANIN"; s = t.nodes.new("ShaderNodeOutputMaterial"); t.links.new(h.outputs[0], s.inputs[0])
    for k, v in (("Melanin", melanine), ("Melanin Redness", rousseur), ("Roughness", rug), ("Radial Roughness", 0.4), ("Random Color", 0.25), ("Random Roughness", 0.2)): h.inputs[k].default_value = v
    return m
def tricot(couleur):
    m, t, p, n = noeuds("Laine"); L = t.links.new; p.inputs["Base Color"].default_value = (*couleur, 1); p.inputs["Roughness"].default_value = 0.95; p.inputs["Sheen Weight"].default_value = 0.5; return m

PEAU = peau() if ETAPE >= 2 else argile(); GRIS = argile()

# ───────────────────────────────────────── la tête, les oreilles, les paupières, le cou
D, F = boule(7 if ETAPE > 1 else 6); P = forme(D)
def rougeur(d):
    z = np.zeros(len(d))
    for c, r, k in [((0, -1, -0.17), 0.17, 0.75), ((0.55, -0.78, -0.2), 0.27, 0.55), ((-0.55, -0.78, -0.2), 0.27, 0.55), ((0, -0.7, -0.8), 0.2, 0.25)]: z = np.maximum(z, k * np.exp(-((d - unit(np.array(c, float))) ** 2).sum(1) / r ** 2))
    x = d[:, 0] / 0.26; zz = d[:, 2] + 0.435 - sourire(d[:, 0]) * 1.45; return np.maximum(z, 1.15 * doux(0.082, 0.052, np.abs(zz) / np.clip(1 - x * x, 0.05, 1) ** 0.5) * (np.abs(x) < 0.97) * (d[:, 1] < 0))
def colorer(o, v): o.data.attributes.new("rouge", "FLOAT", "POINT").data.foreach_set("value", v.astype(np.float32))
tete = objet("Tete", P, F, PEAU); colorer(tete, rougeur(D))

def oreille(s):
    d, f = boule(5); p = d * np.array([0.06, 0.20, 0.27]); haut = doux(0.0, 1.0, d[:, 2]); p[:, 2] += 0.30 * haut ** 2; p[:, 1] = p[:, 1] * (1 - 0.72 * haut) + 0.16 * haut ** 1.6                  # la pointe de lutin
    creux = np.exp(-((d[:, 1] + 0.12) / 0.55) ** 2 - ((d[:, 2] - 0.02) / 0.62) ** 2) * doux(0.05, 0.6, d[:, 0]); p[:, 0] -= 0.085 * creux; p[:, 0] += 0.10 * p[:, 1]                                       # la conque
    a = 0.42; x, y = p[:, 0].copy(), p[:, 1].copy(); p[:, 0], p[:, 1] = x * math.cos(a) + y * math.sin(a), -x * math.sin(a) + y * math.cos(a); p += [0.90, 0.02, -0.02]; p[:, 0] *= s
    o = objet("Oreille", p, f if s > 0 else f[:, ::-1], PEAU); colorer(o, 0.35 + 0.4 * haut)
def paupieres(s):
    """une coque autour du globe, percée d'une amande : elle couvre le haut de l'iris, sinon le regard est halluciné"""
    d, f = boule(6); u, v = d[:, 0] * s, d[:, 2] + 0.10 * d[:, 0] * s; haut, bas = 0.48 * np.sqrt(np.clip(1 - (u / 0.86) ** 2, 0, 1)), 0.50 * np.sqrt(np.clip(1 - (u / 0.86) ** 2, 0, 1)) ** 1.2
    ferme = ~((v < haut) & (v > -bas) & (d[:, 1] < 0)); g = f[ferme[f].any(1)]; bord = np.where(v > 0, np.abs(v - haut), np.abs(v + bas)); p = d * (R_OEIL * (1.055 + 0.045 * np.exp(-(bord / 0.07) ** 2)))[:, None]
    if s < 0: p[:, 0] *= 1
    o = objet("Paupiere", p + OEIL * [s, 1, 1], g, PEAU); colorer(o, 0.30 + 0.35 * np.exp(-(bord / 0.10) ** 2)); o.modifiers.new("ep", "SOLIDIFY").thickness = 0.014 * H; return o
for s in (-1, 1): oreille(s); paupieres(s)
d, f = boule(5); cou = d * [0.40, 0.42, 0.9] + [0, 0.10, -1.35]; colorer(objet("Cou", cou, f, PEAU), np.full(len(d), 0.15))
# le col roulé : un tube tricoté, chaque maille est une vraie bosse
nu, nv = 560, 120; U, V = np.meshgrid(np.arange(nu) / nu * 2 * np.pi, np.arange(nv) / nv * 2 * np.pi, indexing="ij"); maille = np.abs(np.sin(U * 28)) ** 0.7 * (0.75 + 0.25 * np.cos(V * 11 + np.sign(np.sin(U * 28)) * 1.1)); r = 0.135 + 0.030 * maille; ray = 0.50 + r * np.cos(V)
col = np.stack([ray * np.cos(U), ray * np.sin(U) * 1.02 + 0.10, -1.22 + r * 1.55 * np.sin(V)], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(nu), np.arange(nv), indexing="ij"); k = lambda a, b: ((a % nu) * nv + b % nv).ravel(); LAINE = tricot((0.030, 0.20, 0.10)) if ETAPE >= 2 else GRIS
objet("Col", col, np.stack([k(i, j), k(i + 1, j), k(i + 1, j + 1), k(i, j + 1)], 1), LAINE)
d, f = boule(6); objet("Pull", d * [1.35, 0.72, 0.85] + [0, 0.16, -2.22], f, LAINE)

# ───────────────────────────────────────── 3. les yeux : un globe, un iris en creux, une cornée
def oeil(s):
    c = OEIL * [s, 1, 1]; d, f = boule(6); vers = unit(np.array([0.16 - 0.06 * s, -1, 0.0]))[None]; cos = (d @ vers[0]); r_iris = 0.54
    if ETAPE < 3: objet("Globe", c + d * R_OEIL, f, GRIS); return
    bord = math.cos(math.asin(r_iris)); p = d.copy(); creux = cos > bord; plan = d - cos[:, None] * vers; p[creux] = plan[creux] + vers * (bord - 0.10 * (1 - np.linalg.norm(plan[creux], axis=1, keepdims=True) / r_iris) - 0.03)
    m, t, b, n = noeuds("Globe"); L = t.links.new; q = n("ShaderNodeAttribute", attribute_name="couleur"); L(q.outputs["Color"], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.35; b.inputs["Subsurface Weight"].default_value = 0.2; b.inputs["Subsurface Scale"].default_value = 0.002
    o = objet("Globe", c + p * R_OEIL, f, m); rho = np.linalg.norm(plan, axis=1) / r_iris; t1 = unit(np.cross(vers, [[0, 0, 1.0]]))[0]; an = np.arctan2(plan[:, 2], plan @ t1)
    fibre = 0.5 + 0.5 * np.sin(an * 46 + 5 * np.sin(an * 7)) * np.sin(an * 27 + 1.7); iris = np.array([0.10, 0.24, 0.12]) * (0.55 + 1.5 * fibre[:, None] * doux(0.3, 0.7, rho)[:, None]) + np.array([0.30, 0.17, 0.03]) * np.exp(-((rho[:, None] - 0.46) / 0.13) ** 2)
    iris *= (1 - 0.85 * doux(0.84, 1.0, rho))[:, None]; iris *= doux(0.36, 0.41, rho)[:, None]; blanc = np.array([0.78, 0.70, 0.66]) - np.array([0.05, 0.22, 0.22]) * doux(0.25, 0.95, np.abs(d[:, 0]))[:, None]
    coul = np.where(creux[:, None], iris, blanc * (0.55 + 0.45 * doux(1.0, 1.12, rho))[:, None]); o.data.color_attributes.new("couleur", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.concatenate([coul, np.ones((len(d), 1))], 1).astype(np.float32).ravel())
    # la cornée : transparente, bombée devant l'iris, invisible pour les ombres (sinon l'iris est noir)
    g = d * (1.012 + 0.085 * doux(bord - 0.05, 1.0, cos))[:, None]; m2 = bpy.data.materials.new("Cornee"); m2.use_nodes = True; t = m2.node_tree; t.nodes.clear(); v = t.nodes.new("ShaderNodeBsdfGlass"); v.inputs["IOR"].default_value = 1.33; v.inputs["Roughness"].default_value = 0.0; tr = t.nodes.new("ShaderNodeBsdfTransparent"); lp = t.nodes.new("ShaderNodeLightPath"); mx = t.nodes.new("ShaderNodeMixShader"); so = t.nodes.new("ShaderNodeOutputMaterial"); ma = t.nodes.new("ShaderNodeMath"); ma.operation = "MAXIMUM"; t.links.new(lp.outputs["Is Shadow Ray"], ma.inputs[0]); t.links.new(lp.outputs["Is Diffuse Ray"], ma.inputs[1]); t.links.new(ma.outputs[0], mx.inputs[0]); t.links.new(v.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], so.inputs[0]); objet("Cornee", c + g * R_OEIL, f, m2)
for s in (-1, 1): oeil(s)

# ───────────────────────────────────────── 4. au brin : cheveux, sourcils, cils, duvet
def brins(nom, points, rayon, mat):
    """points : (n brins, k points, 3). Chaque brin s'affine vers sa pointe."""
    n, k = points.shape[:2]; c = bpy.data.hair_curves.new(nom); c.add_curves([k] * n); c.attributes["position"].data.foreach_set("vector", (points * H).astype(np.float32).ravel()); r = np.repeat(np.asarray(rayon, float).reshape(-1, 1) * np.ones((n, 1)), k, 1) * (1 - 0.8 * np.linspace(0, 1, k) ** 1.7)
    (c.attributes.get("radius") or c.attributes.new("radius", "FLOAT", "POINT")).data.foreach_set("value", (r * 1e-3).astype(np.float32).ravel()); c.materials.append(mat); o = bpy.data.objects.new(nom, c); scene.collection.objects.link(o)
def semis(n, dens):
    """n racines tirées au hasard là où dens(direction) est fort"""
    S = []
    while sum(map(len, S)) < n: d = unit(R.normal(size=(n * 4, 3))); S.append(d[R.random(len(d)) < dens(d)])
    return np.concatenate(S)[:n]
def implantation(d):
    """1 où poussent les cheveux : la ligne de front ondule, descend aux tempes, contourne l'oreille"""
    x, y, z = np.abs(d[:, 0]), d[:, 1], d[:, 2]; front = 0.70 - 0.10 * np.cos(x * 9) * np.exp(-x * 3) - 0.75 * doux(0.45, 0.86, x); ligne = np.where(y < 0.02, front, np.where(y < 0.32, 0.36, -0.55 * doux(0.3, 0.9, y))); return doux(-0.03, 0.05, z - ligne) * doux(0.24, 0.32, np.linalg.norm(d - unit(np.array([[0.97, 0.02, 0.0]])) * np.sign(d[:, :1] + 1e-9) ** [[1, 0, 0]], axis=1))
def peigne(d, n):
    """le sens où part le cheveu : du front vers l'arrière et vers une raie sur le côté, puis vers le bas"""
    raie = np.tanh((d[:, 0] - 0.30) * 14); sens = np.stack([raie * (0.55 + 0.5 * np.abs(d[:, 0])), 0.62 + 0.25 * d[:, 2], -0.55 + 0.55 * d[:, 2]], 1); sens -= n * (sens * n).sum(1, keepdims=True); return unit(sens)
def pousser(d, long_, lever, k=9, mou=0.55):
    """le brin sort de la peau, se couche dans le sens du peigne, retombe, et reste toujours au-dessus du crâne"""
    n = normale(d); p = forme(d); v = unit(n * lever[:, None] + peigne(d, n)); pts = [p]; pas = long_ / (k - 1)
    for i in range(1, k):
        v = unit(v + np.array([0, 0.02, -mou * 0.16]) * (i / k) ** 0.8); p = p + v * pas[:, None]; e = unit(p / [0.84, 0.95, 1.02]); sol = np.linalg.norm(forme(e), axis=1) + 0.018 + 0.05 * (i / k) * lever; h = np.linalg.norm(p, axis=1); q = np.where((h < sol)[:, None], p * (sol / h)[:, None], p); v = unit(q - pts[-1]); p = q; pts.append(p)
    return np.stack(pts, 1)
def meches(pts, taille, force):
    """les cheveux se collent par mèches : chaque brin glisse vers le brin chef le plus proche, surtout à la pointe"""
    n, k = pts.shape[:2]; chef = R.choice(n, max(1, n // taille), replace=False); proche = np.empty(n, int)
    for a in range(0, n, 4000): proche[a:a + 4000] = chef[((pts[a:a + 4000, 0][:, None] - pts[chef, 0][None]) ** 2).sum(2).argmin(1)]
    return pts + (pts[proche] - pts) * (force * np.linspace(0, 1, k)[None, :, None] ** 1.2) * (0.55 + 0.45 * R.random((n, 1, 1)))
if ETAPE >= 4:
    n = 42000; d = semis(n, implantation); l = (0.24 + 0.42 * doux(0.25, 0.9, d[:, 2])) * (0.8 + 0.35 * R.random(n)) * (0.35 + 0.65 * implantation(d)); pts = pousser(d, l, 0.18 + 0.75 * doux(0.45, 0.95, d[:, 2]) * doux(0.5, -0.4, d[:, 1]) + 0.12 * R.random(n)); pts = meches(meches(pts, 26, 0.75), 420, 0.45)
    fou = R.random(n) < 0.03; pts[fou] += np.cumsum(R.normal(0, 0.012, (fou.sum(), 9, 3)), 1); brins("Cheveux", pts, 0.050 + 0.02 * R.random(n), poil("Cheveux", 0.70, 0.85))
    # sourcils : la racine monte, la pointe se couche vers la tempe
    n = 1500; s = np.where(R.random(n) < 0.5, -1, 1); u = R.random(n); ep = 0.030 * (1 - 0.6 * u) ; d = unit(np.stack([s * (0.13 + 0.42 * u), -0.92 + 0.22 * u, 0.335 + 0.085 * np.sin(u * 2.5) - 0.05 * u + R.normal(0, 1, n) * ep * 0.55], 1)); no = normale(d); sens = unit(np.stack([s * (0.45 + 0.7 * u), 0.15 * u, 0.55 * (1 - 1.5 * u)], 1)); t = np.linspace(0, 1, 6)[None, :, None]; lo = (0.085 + 0.05 * R.random(n))[:, None, None]; brins("Sourcils", forme(d)[:, None] + lo * (sens[:, None] * t + no[:, None] * (0.35 * t - 0.30 * t ** 2)), 0.045, poil("Sourcils", 0.72, 0.8))
    # cils : plantés sur le bord de la paupière du haut, courbés vers le ciel
    n = 260; s = np.repeat([-1, 1], n // 2); u = np.tile(np.linspace(-0.80, 0.80, n // 2), 2) + R.normal(0, 0.006, n); b = 0.48 * np.sqrt(1 - (u / 0.86) ** 2) - 0.10 * u; e = np.stack([u * s, -np.sqrt(np.clip(1 - u * u - b * b, 0.01, 1)), b], 1); rac = OEIL * np.stack([s, np.ones(n), np.ones(n)], 1) + unit(e) * R_OEIL * 1.115; out = unit(e * [1.2, 1, 0.3]); lo = (0.085 + 0.03 * R.random(n))[:, None, None] * (0.7 + 0.3 * np.abs(u))[:, None, None]; brins("Cils", rac[:, None] + lo * (out[:, None] * t + np.array([0, 0, 1.0]) * (0.75 * t ** 2 - 0.12 * t)), 0.05, poil("Cils", 0.95, 0.3))
    # le duvet : presque invisible de face, c'est lui qui accroche la lumière sur le contour de la joue
    n = 26000; d = semis(n, lambda q: (1 - implantation(q)) * (q[:, 1] < 0.35) * (np.abs(((q - unit(OEIL)) ** 2).sum(1)) > 0.05) * 0.9); no = normale(d); bas = unit(np.array([0, 0.25, -1.0]) - no * (no @ np.array([0, 0.25, -1.0]))[:, None]); t = np.linspace(0, 1, 4)[None, :, None]; lo = (0.018 + 0.022 * R.random(n))[:, None, None]; brins("Duvet", forme(d)[:, None] + lo * (no[:, None] * t * 0.7 + bas[:, None] * t), 0.010, poil("Duvet", 0.10, 0.6, 0.4))

# ───────────────────────────────────────── 5. la lumière d'un portrait
def lampe(nom, pos, taille, watts, couleur, vers=(0, 0, 0)):
    d = bpy.data.lights.new(nom, "AREA"); d.energy, d.size, d.color = watts, taille * H, couleur; o = bpy.data.objects.new(nom, d); scene.collection.objects.link(o); o.location = Vector(pos) * H; o.rotation_euler = (Vector(vers) * H - o.location).to_track_quat("-Z", "Y").to_euler()
monde = bpy.data.worlds.new("Monde"); scene.world = monde; monde.use_nodes = True; fond = monde.node_tree.nodes["Background"]
if ETAPE < 5:
    lampe("Plate", (0, -14, 3), 9, 9, (1, 1, 1)); fond.inputs[0].default_value, fond.inputs[1].default_value = (0.32, 0.36, 0.34, 1), 0.9
else:
    lampe("Cle", (-4.5, -8.0, 7.0), 4.2, 19, (1.0, 0.86, 0.70)); lampe("Appoint", (7, -9, -1), 8, 6.5, (0.62, 0.80, 1.0)); lampe("Liseré", (6.5, 6.5, 5), 3, 15, (0.70, 0.88, 1.0)); lampe("Liseré chaud", (-7, 6, 2), 2.5, 7, (1.0, 0.55, 0.30)); fond.inputs[0].default_value, fond.inputs[1].default_value = (0.010, 0.045, 0.034, 1), 1.0
    for i in range(46):  # des guirlandes floues loin derrière : le flou d'arrière-plan a besoin de points lumineux
        d, f = boule(3); m, t, p, _ = noeuds("Point"); p.inputs["Emission Color"].default_value = [(1, 0.42, 0.08, 1), (1, 0.06, 0.03, 1), (0.05, 0.45, 1, 1)][i % 3]; p.inputs["Emission Strength"].default_value = 7; objet("Point", d * 0.10 + [R.uniform(-13, 13), R.uniform(16, 26), R.uniform(-7, 9)], f, m)

# ───────────────────────────────────────── la caméra : une focale longue, comme en studio
cam = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera")); scene.collection.objects.link(cam); scene.camera = cam; a = math.radians(ANGLE); cible, dist = Vector((0, 0, -0.13)) * H, 13.5 * H
cam.location = cible + Vector((math.sin(a) * dist, -math.cos(a) * dist, 0.45 * H)); cam.rotation_euler = (cible - cam.location).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 85; cam.data.sensor_width = 24; cam.data.clip_start = 0.01
if ETAPE >= 5: cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (cam.location - Vector((OEIL[0] * math.copysign(1, ANGLE), OEIL[1] - R_OEIL, OEIL[2])) * H).length; cam.data.dof.aperture_fstop = 2.8

r = scene.render; r.engine = "CYCLES"; r.resolution_x = r.resolution_y = PX; r.resolution_percentage = 100; r.image_settings.file_format = "PNG"; r.filepath = os.path.abspath(SORTIE); c = scene.cycles; c.samples = ECH; c.use_denoising = True; c.max_bounces = 10; c.transparent_max_bounces = 12; scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Medium High Contrast" if ETAPE >= 5 else "None"
if "--cpu" not in A:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for type_ in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try: prefs.compute_device_type = type_; prefs.get_devices()
        except TypeError: continue
        bons = [x for x in prefs.devices if x.type == type_]
        if bons:
            for x in prefs.devices: x.use = x.type == type_
            c.device = "GPU"; print("carte graphique :", bons[0].name); break
os.makedirs(os.path.dirname(r.filepath), exist_ok=True); bpy.ops.render.render(write_still=True); print("écrit :", r.filepath)
