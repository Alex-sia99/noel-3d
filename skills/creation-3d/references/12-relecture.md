# 12. Relire comme un inconnu

Le défaut qu'on ne voit pas est celui qu'on a fabriqué. D'où une relecture en étages, du moins cher au plus cher.

## 1. Sans image (secondes)
`npx tsc --noEmit` (erreurs de code), `controle-corps.ts` (corps), `controle-cadre.ts` (rien ne sort de l'image), ancres sur des mots qui existent, textes assez longtemps à l'écran.

## 2. Une image par plan (minutes)
Rendre le **début**, le milieu et la fin de chaque plan, une image à la fois : `npx remotion still src/index.ts Exemple sortie/essai.png --frame=150 --scale=0.5`. Pour chacune, écrire ce qu'on voit, pas ce qu'on voulait :
- Où va l'œil en premier ? Est-ce le sujet ?
- Que comprend quelqu'un qui n'a pas lu le script ?
- Quelque chose flotte, traverse, touche le bord, sort d'une tête ?
- Les mains tiennent-elles vraiment ? Les pieds sont-ils posés ?
- Le texte est-il lisible en vignette de 384 px ?
- Couleurs du personnage : les mêmes qu'au plan précédent ?

## 3. Le fichier final, en entier
```bash
node outils/planche.js sortie/film.mp4 --step 2        # tout le film
node outils/planche.js sortie/film.mp4 --step 0.2 --from 41 --to 44   # chaque choc, chaque transition
node outils/images-isolees.js sortie/film.mp4          # images ratées
```
Ouvrir **chaque** planche et la décrire. Toujours le fichier final, jamais seulement les images d'essai : certains défauts n'apparaissent qu'au rendu en séquence.

## 4. Le son du fichier final
Niveau, transcription comparée au script, chaque événement visible a son bruit.

## 5. Un regard neuf
Quelqu'un (ou un autre agent) qui **n'a pas lu le script** regarde et raconte l'histoire. Là où son récit diverge, le film n'est pas clair. Lui demander dix défauts classés par gravité, avec la seconde.

## Corriger
- Grouper les corrections en **deux lots**, pas en dix allers-retours.
- Ne refaire que les tronçons touchés, puis relire ces passages **et** leurs voisins.
- Une correction peut en casser une autre : repasser les contrôles sans image à chaque fois.
- Terminer par une phrase honnête : ce qui est vérifié, ce qui ne l'est pas, ce qui reste imparfait.

## La grille de dix secondes
Avant de dire « c'est prêt » : silhouette lisible, lumière principale évidente, liseré, contacts au sol, arrière-plan calme, un accent de couleur, du mouvement secondaire, un son par événement, texte lisible en petit, première image forte.
