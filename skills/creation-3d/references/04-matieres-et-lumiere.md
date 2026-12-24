# 04. Matières et lumière

## Choisir son style, et s'y tenir
| Style | Matière | Lumière | Ce qui le trahit |
|---|---|---|---|
| **Dessin animé** (toon, cel shading) | aplats à 2 ou 3 tons, contour encré | une source nette, ombres franches | des reflets réalistes au milieu des aplats |
| **Jouet, vinyle** | couleur unie, reflet doux | grande lumière douce, sol clair | des textures photo |
| **Peint, stylisé** | dégradés, bruit léger, teintes par sommet | ambiance colorée | un contour noir |
| **Réaliste** (PBR) | rugosité, métal, relief, peau translucide | image d'environnement + lumières de surface | matières trop propres, reflets vides |

Mélanger deux styles dans un même plan se voit toujours. Un décor photo derrière un personnage dessiné donne un collage.

## Les matières, en mots simples
- **Couleur de base** : jamais noir pur ni blanc pur (rester entre 4 % et 90 %). Une couleur saturée au maximum ne laisse plus de place à la lumière.
- **Rugosité** (roughness) : 0 = miroir, 1 = craie. C'est elle qui dit « plastique », « peau », « béton ». Une rugosité qui **varie** sur la surface fait la moitié du réalisme.
- **Métal** : 0 ou 1, rien entre les deux. Un métal sans environnement à refléter est noir.
- **Relief** (normal map) : fausses bosses fines. **Déplacement** : vraies bosses, la silhouette change.
- **Translucidité** (subsurface scattering) : la lumière entre et ressort rougie. Peau, cire, feuille, neige. Sans elle, une peau ressemble à du plastique.
- **Fresnel** : tout devient plus réfléchissant en vue rasante. Bon marché, et excellent pour l'eau, le verre, un liseré.
- **Émissif** : la surface brille par elle-même. Elle n'éclaire pas les voisins : ajouter une vraie lampe à côté.

`toon.tsx` : `toon(couleur)` pour l'aplat à trois tons, `outlineMat` pour le contour (coque inversée), `<Piece>`/`<T>` pour les deux. Le contour se met sur les personnages et ce qu'ils tiennent, pas sur le décor : l'œil les trouve tout de suite.

## Éclairer, dans cet ordre
1. **La principale** (key) : une seule direction, de trois quarts, plus haute que le sujet. C'est elle qui fait les ombres. Face à la caméra, elle aplatit tout.
2. **L'ambiance** : jamais grise. Ciel bleu en haut, rebond du sol en bas (`hemisphereLight`). Le jour, l'ombre est bleue ; près d'un feu, la lumière est chaude et l'ombre froide.
3. **Le liseré** (rim) : derrière le sujet, il dessine son bord et le décolle du fond. Le changement le plus rentable de toute la liste.
4. **Les pratiques** : lampes, fenêtres, écrans visibles à l'image. Ils justifient la lumière.
5. **Le débouchage** (fill) : juste assez pour lire le visage.

Contrôles : plisser les yeux, le visage doit rester la zone la plus lisible. Passer l'image en noir et blanc : si le sujet disparaît, c'est la **valeur** (clair / sombre) qu'il faut changer, pas la couleur.

## Heures et palettes
Une heure et une palette par scène ; le spectateur sent le temps passer sans qu'on le dise.
| Moment | Principale | Ambiance | Émotion |
|---|---|---|---|
| Matin | jaune pâle, basse | bleu clair | départ, espoir |
| Midi | blanche, haute | bleu franc | quotidien, action |
| Heure dorée | orange, rasante | violet doux | nostalgie, victoire |
| Heure bleue | presque rien | bleu profond, fenêtres chaudes | attente, mystère |
| Nuit | lune froide, faible | bleu sombre, jamais noir | danger, solitude |

Une palette tient en trois rôles : une dominante (60 %), un appui (30 %), un accent (10 %) réservé au sujet.

## Pièges de lumière
- Une couleur « signature » (cheveux, costume) vire sous une lumière colorée. Lui donner une part d'émissif de sa propre couleur, et la vérifier sous chaque lumière du film.
- Nuit illisible : ce n'est pas la nuit qui manque, c'est le liseré et les fenêtres. Remonter l'ambiance bleue, garder les noirs pour les bords.
- Ombre en escalier ou absente : le cadre de la caméra d'ombre est trop grand ou ne suit pas le sujet (`size`, `target` de `<Sun>`).
- Ciel noir : le rayon du ciel dépasse la distance `far` de la caméra.
