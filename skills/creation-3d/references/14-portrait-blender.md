# 14. Un portrait en code, étape par étape

`projet/blender/portrait.py` fabrique un lutin de A à Z : pas de modèle à télécharger, pas d'image, un seul fichier. Il s'arrête à l'étape voulue, pour montrer ce que chacune apporte.

```bash
blender --background --python blender/portrait.py -- --etape 5 --sortie sortie/portrait.png
```
Blender 4.2 ou plus récent. S'il n'est pas reconnu, donner son chemin complet (Windows : `"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"`). Une carte graphique récente met environ 15 secondes ; sans elle, ajouter `--cpu --px 500 --ech 32`.

| Étape | Ce qui s'ajoute | Ce que l'œil gagne |
|---|---|---|
| 1. Argile | une boule et des bosses douces (`RELIEFS`) | la forme se juge seule, sans couleur pour la sauver |
| 2. Peau | lumière qui entre et ressort rouge, joues et nez rosés, pores, brillance irrégulière | ce n'est plus du plastique |
| 3. Yeux | globe, iris **en creux**, cornée transparente bombée, paupière sur le haut de l'iris | quelqu'un regarde |
| 4. Poils | cheveux, sourcils, cils au brin, et un duvet presque invisible | l'échelle devient humaine |
| 5. Lumière | grande source chaude de côté, liseré froid derrière, focale de 85 mm, fond flou | c'est un plan de film |

## Changer le personnage
- **La tête** : chaque ligne de `RELIEFS` est une bosse (direction, largeur, hauteur, poussée, décalage). Bouger une ligne, rendre l'étape 1 en petit, regarder, recommencer. Ne passer à l'étape 2 que quand l'argile est juste.
- **La coiffure** : `implantation()` dit où ça pousse, `peigne()` dans quel sens, `l = …` la longueur, `lever` le volume, `meches()` le paquet. Une coiffure ratée vient presque toujours du sens, pas du nombre de brins.
- **La couleur des poils** : deux nombres, la mélanine (0 blanc, 1 noir) et la rousseur.
- **Le regard** : la direction `vers` dans `oeil()`. L'ouverture des paupières : les nombres `haut` et `bas`.

## Ce qui trahit une image de synthèse, et le remède
| On voit | C'est | Faire |
|---|---|---|
| un masque de cire | pas de relief fin, brillance uniforme | pores en relief, rugosité entre 0,38 et 0,62 selon l'endroit |
| une bougie | trop de lumière sous la peau | profondeur de 5 à 8 mm sur une tête de 22 cm, pas plus |
| un regard fou | iris visible en entier | paupière du haut sur 15 à 20 % de l'iris |
| un regard mort | pas de reflet, ou iris noir | une grande lampe visible dans l'œil ; cornée ignorée par les ombres |
| une perruque | bord net, brins tous pareils | brins plus courts et clairsemés au bord, 3 % de rebelles, mèches de deux tailles |
| des cheveux qui grésillent | brins tirés au hasard à chaque image | tirage unique, graine fixe |
| un visage découpé au cutter | pas de duvet | 20 000 poils très fins et clairs, visibles seulement à contre-jour |

## Pour ressembler à une vraie personne
Même recette, mais la forme se **mesure** au lieu de s'inventer : voir [05, « Vers le réaliste »](05-personnages.md). Toujours avec l'accord de la personne.

## Le faire bouger
Rendre une suite d'images à fond transparent (`scene.render.film_transparent = True`), puis les jouer dans le film Remotion à la bonne image. Compter 1 à 3 secondes par image en 960 × 720 avec une carte récente : décider des plans d'abord, rendre ensuite.
