# 09. L'image finale (post-traitement)

Ce qu'on applique à l'image déjà calculée. Bien dosé, on ne le remarque pas ; coupé, l'image paraît vide.

`<PostFX fx={{…}} />` se pose une fois, en dernier, dans le `<ThreeCanvas>`.

| Réglage | Mot du métier | Effet | Bonne plage |
|---|---|---|---|
| `ao`, `aoR` | occlusion ambiante | ombre douce dans les coins et sous les objets : ils touchent enfin le sol | 1 ; rayon 0,5 à 1 m |
| `haze`, `hazeColor` | perspective atmosphérique | le lointain pâlit : profondeur | 0,004 dehors, 0,02 dans la neige |
| `rim` | liseré | bord du sujet éclairé à contre-jour | 0,5 à 0,9 |
| `rays` | lumière volumétrique | rayons dans l'air | 0,02 à 0,08 |
| `bloom`, `bloomT` | halo lumineux | les sources débordent | 0,1 à 0,25 ; seuil 0,8 et plus |
| `surf` | matière procédurale | grain léger sur les grands aplats | 0,5 à 1 |
| `sat`, `contrast` | étalonnage | ambiance de couleur | 1 à 1,12 ; 0,1 à 0,2 |
| `vignette` | vignettage | bords assombris, œil au centre | 0,15 à 0,28 |
| `impact` | image d'impact | 2 images en noir et blanc sur LE gros coup | 0 sinon |

## Dans quel ordre régler
1. Couper tous les effets. L'image doit déjà être bonne : si elle ne l'est pas, retourner à la [lumière](04-matieres-et-lumiere.md).
2. Occlusion, puis brume : ce sont elles qui donnent le volume et la profondeur.
3. Liseré.
4. Halo, en dernier et moins qu'on n'en a envie. Blancs brûlés, texte qui bave, visage qui luit : monter le seuil `bloomT`, puis baisser `bloom`.
5. Étalonnage : une teinte dans les ombres, une autre dans les lumières.
6. Comparer avec et sans, côte à côte. Si on hésite, c'est trop.

## Autres mots utiles
- **Profondeur de champ** : fond flou, sujet net. À réserver aux gros plans et aux objets ; en plan large, elle fait maquette.
- **Tone mapping** : la façon de ramener une lumière très forte dans l'écran. `ACES` donne du contraste, `AgX` garde mieux les couleurs vives, aucun = couleurs exactes (dessin animé).
- **Grain** : un peu de bruit fin unifie une image trop propre et cache les bandes dans les dégradés.
- **Flou de mouvement** : utile pour le réaliste ; en dessin animé, préférer une forme étirée.
- **Anticrénelage** : si les contours scintillent, rendre plus grand puis réduire.

Un pixel invalide (division par zéro, racine d'un nombre négatif) entre dans le halo et noircit l'image entière. Dans un shader : borner avant `pow`, `sqrt`, `normalize`.
