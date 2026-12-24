# 🎁 Le cadeau de Noël de Système IA : créer en 3D avec l'IA

Deux choses dans la boîte :

- **[Le calendrier](https://alex-sia99.github.io/noel-3d/)** : 24 mots de 3D, de lumière, de mise en scène et d'impact. Derrière chaque case, un plan de la vidéo « Les vingt mots » sans le mot, puis avec, la consigne à donner à ton IA et les réglages de départ.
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

> Ma scène fait plate. Regarde l'image, dis-moi ce qui manque avec les 24 mots du lexique, et corrige les trois choses les plus rentables.

> Fais un film vertical de 30 secondes sur mon idée : écris d'abord les répliques et ce qu'on voit, montre-moi, puis avance jusqu'au bout.

## Ce qu'il y a dans le skill

| Dossier | Contenu |
|---|---|
| `SKILL.md` | les huit lois, le chemin à suivre, comment travailler |
| `references/` | 14 fiches : démarrer, histoire et minutage, formes, matières et lumière, personnages, corps et contacts, caméra, impact, image finale, son, rendu, relecture, pièges, portrait dans Blender ; et le lexique |
| `projet/src/kit/` | le kit : bonhomme animable, poses, impacts, nature, effets, contour encré, passe d'image finale |
| `projet/blender/` | `portrait.py` : un visage de lutin construit en cinq étapes dans Blender, de l'argile à la lumière. Une base à faire évoluer, pas un personnage fini |
| `projet/outils/` | voix minutée au mot, sons fabriqués en code, mixage, contrôle du corps sans image, rendu par tronçons, planches de relecture |

Rien n'est payant dans ce dépôt. Seules les voix de synthèse le sont, si tu décides d'en utiliser : le projet tourne très bien sans (`--muet`).

## Licence

Code et textes sous licence [MIT](LICENSE) : utilise-les, modifie-les, gagne ta vie avec. Les bibliothèques gardent leur propre licence : Three.js (MIT), React (MIT), et [Remotion](https://www.remotion.dev/license), gratuit pour les particuliers et les petites équipes, payant au-delà de trois personnes en entreprise.

Joyeux Noël 🎄
