# 11. Rendre sans bloquer l'ordinateur

## Mesurer avant de lancer
1. Rendre 30 images d'une scène moyenne et 30 de la scène la plus lourde. Multiplier. Annoncer la durée.
2. Vérifier la mémoire libre et la place disque.
3. Vérifier que la **vraie** carte graphique travaille (`nvidia-smi` sur NVIDIA, gestionnaire des tâches sinon). Sur un portable, Windows confie souvent le navigateur à la petite carte : Paramètres → Écran → Graphiques, mettre Chrome / `chrome-headless-shell.exe` sur « hautes performances ». Le gain va de 3 à 10.
4. `--gl=angle` (déjà réglé dans `remotion.config.ts`).

## `outils/rendre.js`
Il rend par tronçons, en priorité basse, reprend où il s'est arrêté et pose le son à la fin.
- `--pages 2` : deux images calculées à la fois. Monter seulement si la mémoire suit : au-delà, le rendu ralentit ou plante.
- `--echelle 0.5` : essai quatre fois plus léger. Suffisant pour juger mouvement et cadrage.
- `--refaire 300-450` : après une correction, seules les images touchées sont recalculées.
- Ne pas modifier les fichiers du film pendant qu'il se prépare (bundle). Un seul gros travail à la fois.

## Quand c'est lent
| Cause | Remède |
|---|---|
| Des milliers d'objets séparés | copies instanciées, géométries fusionnées |
| Ombres très grandes | une seule lumière avec ombre, cadre serré sur l'action |
| Décor reconstruit à chaque image | `React.memo` sur tout ce qui ne bouge pas |
| Transparences empilées (fumée, herbe) | moins de couches, découpe franche (alpha test) |
| Beaucoup de lampes ponctuelles | 3 ou 4 au plus près du sujet, le reste en émissif |
| Mémoire qui grimpe | formes ou matières créées à chaque image : cache |

## Pour un site ou un jeu (60 images par seconde)
Budget indicatif sur téléphone : 100 appels de dessin, 100 000 triangles, textures de 1 024 px, une ombre, pas plus de deux passes d'effets. Limiter la densité de pixels (`dpr` 1 à 1,5), arrêter l'animation quand la scène sort de l'écran, respecter « réduire les animations », prévoir une image fixe si la 3D n'est pas disponible.

## Blender en ligne de commande
- `blender --background --python scene.py -- <options>` : aucune fenêtre, tout se rejoue.
- EEVEE pour les essais, Cycles avec débruitage pour le final (64 à 128 échantillons suffisent souvent).
- Rendre en PNG à fond transparent, image par image : une coupure ne fait perdre qu'une image.
- Activer le périphérique OPTIX / CUDA / METAL dans le script : par défaut, Blender calcule sur le processeur.
