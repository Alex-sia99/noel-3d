"""Fabrique ce qui se déduit du reste : le lexique du skill et l'archive à télécharger.
   python -X utf8 outils/construire.py"""
import json, os, zipfile

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILL = os.path.join(ICI, "skills", "creation-3d")
d = json.load(open(os.path.join(ICI, "data", "lexique.json"), encoding="utf-8"))
# les évidences (prompt, image de référence, décor…) n'ont rien à faire dans un lexique de 3D
SANS = {"couleur", "decor"}
d["familles"] = [f for f in d["familles"] if f["id"] != "idee"]
d["termes"] = [t for t in d["termes"] if t["famille"] != "idee" and t["id"] not in SANS]
par_id = {t["id"]: t for t in d["termes"]}
M24 = json.load(open(os.path.join(ICI, "data", "mots.json"), encoding="utf-8"))

# ce que dit quelqu'un qui n'est pas du métier -> les mots à appliquer, dans l'ordre
PLAINTES = [
    ("C'est plat", ["eclairage-trois-points", "rim-light", "occlusion-ambiante", "perspective-atmospherique"]),
    ("On dirait un jouet en plastique", ["rugosite", "normal-map", "hdri", "translucidite"]),
    ("Il flotte, il n'est pas posé", ["ombres-de-contact", "collisions", "cinematique-inverse", "poids"]),
    ("C'est rigide, on dirait un robot", ["anticipation", "arcs", "suivi", "easing", "ligne-d-action"]),
    ("Le coup n'a pas de force", ["anticipation", "smear", "hit-stop", "camera-shake", "impact-frame"]),
    ("On ne sait pas où regarder", ["silhouette", "valeur-de-plan", "profondeur-de-champ", "regle-des-tiers"]),
    ("On ne comprend pas la taille", ["echelle", "contre-plongee", "perspective-atmospherique"]),
    ("Le décor est vide", ["habillage-de-decor", "dispersion", "meteo", "herbe-et-vent"]),
    ("Ça fait trop ordinateur", ["chanfrein", "rugosite", "camera-portee", "flou-de-mouvement", "etalonnage"]),
    ("Le visage ne dit rien", ["expression", "regard", "repos-anime", "lip-sync"]),
    ("C'est mou, ça traîne", ["coupe-sur-le-temps", "ralenti", "raccord-mouvement"]),
    ("Je veux un style dessin animé", ["toon-shading", "contour", "animer-par-deux", "smear"]),
    ("Je veux que ça fasse cinéma", ["camera-de-cinema", "profondeur-de-champ", "clair-obscur", "etalonnage", "vignette"]),
]

def lexique():
    L = ["# Le lexique : 24 mots qui changent l'image, et %d de réserve" % len(d["termes"]), "",
         "Trois usages. Pour monter une image d'un cran : piocher dans les 24 mots, un par un, avec leurs réglages de départ, en regardant l'image à chaque fois. La personne décrit un défaut avec ses mots : chercher la ligne la plus proche dans le premier tableau, appliquer les mots dans l'ordre, un par un, en regardant l'image à chaque fois. La personne emploie un mot du métier : la définition et l'effet attendu sont dans les tableaux suivants.", "",
         "Les 24 mots en images, sans puis avec : https://alex-sia99.github.io/noel-3d/", "",
         "## « C'est plat », « il flotte » : du ressenti au mot", "", "| Ce qu'on entend | À appliquer |", "|---|---|"]
    for p, ids in PLAINTES:
        mots = [par_id[i]["mot"].lower() if not par_id[i]["mot"].isupper() else par_id[i]["mot"] for i in ids if i in par_id]
        manque = [i for i in ids if i not in par_id]
        if manque: print("  inconnu dans « %s » : %s" % (p, manque))
        L.append("| %s | %s |" % (p, ", ".join(mots)))
    for f in M24["familles"]:
        L += ["", "## Les 24 : " + f["nom"], "", "| Mot | Ce que l'image gagne | Consigne | Réglages de départ |", "|---|---|---|---|"]
        for t in M24["mots"]:
            if t["famille"] == f["id"]: L.append("| **%s** | %s | %s | %s |" % (t["mot"], t["effet"], t["dire"], " ; ".join(t["reglages"])))
    L += ["", "# La réserve"]
    for f in d["familles"]:
        L += ["", "## " + f["nom"], "", f["phrase"], "", "| Mot | Ce que c'est | Avant → après | Phrase à dire |", "|---|---|---|---|"]
        for t in d["termes"]:
            if t["famille"] != f["id"]: continue
            en = "" if t["en"].lower() == t["mot"].lower() else " (%s)" % t["en"]
            L.append("| **%s**%s | %s | %s → %s | %s |" % (t["mot"], en, t["def"], t["sans"], t["avec"], t["dire"]))
    open(os.path.join(SKILL, "references", "lexique.md"), "w", encoding="utf-8", newline="\n").write("\n".join(L) + "\n")

HORS = {"node_modules", "sortie", ".git", "build", "__pycache__", "package-lock.json.bak"}
def archive():
    but = os.path.join(ICI, "telecharger", "creation-3d.zip"); n = 0
    os.makedirs(os.path.dirname(but), exist_ok=True)
    with zipfile.ZipFile(but, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for r, ds, fs in os.walk(SKILL):
            ds[:] = sorted(x for x in ds if x not in HORS)
            for x in sorted(fs):
                p = os.path.join(r, x)
                z.write(p, "creation-3d/" + os.path.relpath(p, SKILL).replace(os.sep, "/")); n += 1
    print("telecharger/creation-3d.zip : %d fichiers, %.0f Ko" % (n, os.path.getsize(but) / 1024))

lexique(); archive()
