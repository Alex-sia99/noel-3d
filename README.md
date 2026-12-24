# 🎁 Le cadeau de Noël de Système IA : créer en 3D avec l'IA

Deux choses dans la boîte :

- **[Le mini-site](https://alex-sia99.github.io/noel-3d/)** : une centaine de mots du métier, chacun avec sa démonstration avant / après, son explication en français simple et la phrase à dire à ton IA.
- **Le skill `creation-3d`** : tout ce qu'une vingtaine de films 3D entièrement codés nous ont appris, rangé pour que Claude Code s'en serve tout seul. Avec un projet de départ qui tourne.

## Installer le skill

**La plus simple** : ouvre Claude Code dans ton projet et colle ceci.

> Installe le skill « creation-3d » du dépôt https://github.com/Alex-sia99/noel-3d dans le dossier `.claude/skills` de ce projet, puis dis-moi ce qu'il sait faire.

**À la main** : télécharge [creation-3d.zip](https://alex-sia99.github.io/noel-3d/telecharger/creation-3d.zip), décompresse-le, et mets le dossier `creation-3d` dans `.claude/skills/` de ton projet (ou dans `.claude/skills/` de ton dossier personnel pour l'avoir partout). Relance Claude Code.

**En une ligne**, si tu utilises git :

```bash
git clone --depth 1 https://github.com/Alex-sia99/noel-3d.git && mkdir -p .claude/skills && cp -r noel-3d/skills/creation-3d .claude/skills/
```

Il faut [Node 20 ou plus](https://nodejs.org) et [FFmpeg](https://ffmpeg.org/download.html). Blender est facultatif : il sert aux personnages réalistes.

## Premier essai

> Avec le skill creation-3d, copie le projet de départ dans un dossier « mon-film », installe-le et rends-moi l'exemple.

Le résultat dure neuf secondes : un bonhomme arrive dans la neige, prend son élan, pose l'étoile, et le sapin s'allume. Ensuite, demande-lui ce que tu veux :

> Remplace le sapin par une fusée. Il allume la mèche, il recule, elle décolle. Je veux de l'anticipation, un arrêt sur contact au décollage, et un liseré bleu sur lui.

> Ma scène fait plate. Regarde l'image, dis-moi ce qui manque avec les mots du lexique, et corrige les trois choses les plus rentables.

> Fais un film vertical de 30 secondes sur mon idée : écris d'abord les répliques et ce qu'on voit, montre-moi, puis avance jusqu'au bout.

## Le même visage en cinq étapes

![Argile, peau, yeux, cheveux, lumière](img/portrait-etapes.jpg)

Aucun modèle téléchargé : un seul fichier de code, `projet/blender/portrait.py`. Demande :

> Avec le skill creation-3d, lance le portrait Blender étape par étape et explique-moi ce que chacune change. Puis fais-moi une mère Noël.

## Ce qu'il y a dans le skill

| Dossier | Contenu |
|---|---|
| `SKILL.md` | les huit lois, le chemin à suivre, comment travailler |
| `references/` | 14 fiches : démarrer, histoire et minutage, formes, matières et lumière, personnages, corps et contacts, caméra, impact, image finale, son, rendu, relecture, pièges, portrait dans Blender ; et le lexique |
| `projet/src/kit/` | le kit : bonhomme animable, poses, impacts, nature, effets, contour encré, passe d'image finale |
| `projet/blender/` | `portrait.py` : un personnage niveau cinéma en un seul fichier, étape par étape, de l'argile à la lumière |
| `projet/outils/` | voix minutée au mot, sons fabriqués en code, mixage, contrôle du corps sans image, rendu par tronçons, planches de relecture |

Rien n'est payant dans ce dépôt. Seules les voix de synthèse le sont, si tu décides d'en utiliser : le projet tourne très bien sans (`--muet`).

## Licence

Code et textes sous licence [MIT](LICENSE) : utilise-les, modifie-les, gagne ta vie avec. Les bibliothèques gardent leur propre licence : Three.js (MIT), React (MIT), et [Remotion](https://www.remotion.dev/license), gratuit pour les particuliers et les petites équipes, payant au-delà de trois personnes en entreprise.

Joyeux Noël 🎄
