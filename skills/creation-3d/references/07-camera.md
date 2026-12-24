# 07. Caméra et mise en scène

## Tailles de plan (personnage de 1,75 m)
| Plan | Distance | Champ vertical | Sert à |
|---|---|---|---|
| Très large | 15 à 60 m | 45 à 55° | le lieu, l'échelle, la solitude |
| Large (pied) | 5 à 6 m | 35 à 40° | l'action du corps entier |
| Moyen (taille) | 2,5 à 3 m | 32 à 36° | la parole, les gestes |
| Serré (visage) | 1,2 à 1,6 m | 25 à 30° | l'émotion |
| Insert (objet) | 0,4 à 0,8 m | 25 à 35° | ce qu'il faut absolument comprendre |

Le champ étroit (longue focale) flatte les visages et rapproche le fond. Le champ large donne de la vitesse et de la profondeur, et déforme de près.

## Règles qui se voient tout de suite
- **Hauteur des yeux** par défaut. Plus bas = le sujet est puissant ; plus haut = il est petit. Choisir exprès.
- **Règle des tiers** : yeux au tiers haut, de l'air devant le regard.
- **Axe** : dans un dialogue, rester du même côté des deux personnages. Le franchir fait croire qu'ils ont échangé leurs places.
- **Raccord** : changer de taille de plan ou d'angle (30° au moins) d'un plan à l'autre ; sinon l'image « saute ».
- **Un mouvement de caméra a une raison** : suivre, découvrir, se rapprocher d'une émotion. Il démarre et finit en douceur. Un plan fixe avec un sujet vivant vaut mieux qu'une dérive sans but.
- **Près d'un contact** (main sur l'épaule, poing, objet posé), cadrer le contact, pas le décor.

## Écrire une caméra
```ts
const k = doux(2.4, 3.2, t);                                    // 0 → 1 en douceur
<Cam p={[melange(-1.1, 0.7, k), 1.45, 5.2]} look={[melange(-1.5, 0.9, k), 1.1, 0]} fov={34} />
```
- Une caméra qui suit un sujet vise un point **lissé**, pas sa tête : sinon chaque pas secoue l'image.
- Position et point visé se calculent depuis le sujet (`pos`, tête résolue), pas en coordonnées tapées : quand le sujet bouge de 20 cm, le cadre reste bon.
- Regarder le **premier** et le **dernier** instant de chaque plan, pas seulement le milieu. C'est au départ d'un mouvement que la caméra se trouve dans un mur ou derrière une tête.

## Contrôler le cadre par le calcul
Projeter la tête du sujet à l'écran, à chaque image : elle doit rester dans le cadre, hors des textes, à plus de 0,5 m de l'objectif, sans obstacle entre les deux (un rayon suffit). Ce petit script trouve en quelques secondes ce qu'une relecture à l'œil met une heure à voir.

## Zones à laisser libres
- **Vidéo longue** : coin bas droit (durée affichée sur la miniature), bande basse (sous-titres).
- **Vertical 9:16** : rien d'important dans les 14 % du haut, les 28 % du bas, et à droite sur la moitié basse (boutons de l'application).
