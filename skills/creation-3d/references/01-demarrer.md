# 01. Démarrer : les outils et la première image

## Ce qu'il faut sur l'ordinateur
| Outil | À quoi il sert | Vérifier |
|---|---|---|
| Node 20 ou plus | fait tourner le projet | `node -v` |
| FFmpeg et ffprobe | assemblage, son, planches de relecture | `ffmpeg -version` |
| Une carte graphique, même modeste | calcule la 3D | voir [11](11-rendu.md) |
| Blender (facultatif) | personnages réalistes, cheveux, modèles à nettoyer | `blender --version` |
| Python 3.10+ (facultatif) | mesurer un visage sur une photo | `python --version` |

## Three.js, React Three Fiber, Remotion : qui fait quoi
- **Three.js** dessine la 3D : formes, matières, lumières, caméra.
- **React Three Fiber** permet d'écrire cette scène comme une page React (`<mesh>`, `<pointLight>`).
- **Remotion** transforme une page React en vidéo : il demande « à quoi ressemble l'image 152 ? », puis assemble. D'où la règle : tout dépend du numéro d'image.

Pour un **site** ou un **jeu**, on garde Three.js et on enlève Remotion : `useFrame` remplace `useCurrentFrame`. Tout le reste du skill reste vrai, sauf qu'il faut tenir 60 images par seconde (voir [11](11-rendu.md)).

## Le projet de départ
```
projet/
  src/jeu.ts             le JEU : positions, poses, expressions à l'instant t (sans React)
  src/Exemple.tsx        l'IMAGE : décor, lumière, caméra, titre
  src/kit/               temps, impact, pose, Bonhomme, toon, tube, nature, effets, Scene, PostFX
  outils/                voix, sons, mixer, controle-corps, controle-cadre, rendre, planche, images-isolees, boucle
```
Pour un nouveau film : copier `jeu.ts` et `Exemple.tsx`, ajouter une `<Composition>` dans `Racine.tsx`, pointer `outils/quoi-controler.ts` vers le nouveau jeu et adapter `outils/sons.ts` : sinon le nouveau film reçoit les bruits de l'exemple.

## Première image d'une scène, dans cet ordre
1. Un sol, un ciel, une lumière avec ombre, une caméra. **Regarder.**
2. Le sujet, à sa vraie taille en **mètres** (un humain 1,75 m, une porte 2,04 m, un plan de travail 0,90 m, une assise 0,45 m). Tout devient plus simple quand les tailles sont vraies : lumière, ombres, caméra, physique.
3. Un objet du premier plan et un du fond : la profondeur apparaît.
4. Seulement après, le détail.

## Conventions qui évitent des heures d'erreurs
- `y` vers le haut, un personnage regarde vers `+z`, sa gauche est `+x`.
- Origine d'un personnage : au sol, entre les pieds. Origine d'un objet tenu : là où la main le prend.
- Une rotation se teste par une **rangée d'essais** (huit angles côte à côte dans une image), pas par déduction.
- Un nombre qui revient deux fois devient une constante nommée.
