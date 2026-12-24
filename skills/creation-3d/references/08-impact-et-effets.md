# 08. Impact et effets : donner du poids

Un coup, une chute, un objet posé, un bouton pressé : la recette est la même. Tout tient dans une demi-seconde autour du contact `T0`.

## La recette d'un impact
| Quand | Quoi | Dans le kit |
|---|---|---|
| −0,45 à −0,08 s | **Anticipation** : le corps part à l'opposé (recul, accroupi) | `fenetre(...)` sur la pose |
| −0,08 à 0 s | **Frappe** : très rapide, 2 ou 3 images ; traînée ou forme étirée (smear) | `accelere`, `ecrase(+0.1)` |
| 0 à +0,10 s | **Arrêt sur contact** (hit stop) : tout se fige, l'éclat blanc dure 2 images | `tempsFige`, `eclat` |
| 0 à +0,5 s | **Secousse** de caméra qui s'amortit | `secousse` |
| +0,03 s | **Écrasement** puis étirement, volume constant | `atterrit`, `ecrase` |
| +0,03 à +1,5 s | **Matière** : poussière, éclats, onde au sol, neige | `Dust`, `Explosion` |
| +0,1 à +0,8 s | **Suite du mouvement** : cheveux, vêtements, bras qui dépassent puis reviennent | `ressort`, `depasse` |
| 0 | **Le son**, sur l'image exacte | [10](10-son.md) |

Règles :
- L'anticipation vend le coup plus que le coup. Sans elle, rien n'a de force.
- La secousse concerne la **caméra**, pas l'objet. Forte puis éteinte en une demi-seconde. Un tremblement constant fatigue et ne dit rien.
- Un gros impact par scène. Si tout tremble, plus rien ne compte. Doser : petit contact = poussière seule ; moyen = + secousse ; énorme = + arrêt, éclat, ralenti.
- Un **ralenti** se gagne : vitesse normale avant et après. Il commence juste avant le contact et finit sur le contact ou juste après.

## Mouvements qui ont l'air vivants
- **Accélérer et freiner** (easing) : rien dans la vraie vie ne démarre à pleine vitesse. Une main qui se pose : `freine`. Une chute : `accelere`. Un bouton, un titre : `depasse`.
- **Arcs** : une main, une tête ou une balle suivent une courbe, pas une ligne droite.
- **Décalage** : les parties n'arrivent pas ensemble. Bassin, puis buste, puis bras, puis main, avec 2 à 4 images d'écart.
- **Tenue** : après un geste fort, une demi-seconde presque immobile. C'est là que le spectateur comprend.

## Effets dans l'air
| Effet | Donne | Réglage qui marche |
|---|---|---|
| Poussière, neige, pollen | profondeur, échelle | 200 à 500 points, lents, dont quelques gros flous devant |
| Fumée | chaleur, après-coup | bouffées qui grossissent en s'effaçant, sans contour |
| Étincelles | énergie, métal | traits courts, additifs, redessinés 15 fois par seconde |
| Halo | source de lumière | petit et faible : s'il se voit comme un disque, il est trop fort |
| Rayons | poussière éclairée | derrière le sujet, jamais devant son visage |
| Aura, faisceau, boule d'énergie | pouvoir | cœur blanc, bord coloré ; éclaire vraiment le décor voisin (une lampe) |

- Un effet **additif** (il ajoute de la lumière) disparaît de jour et brûle de près : le tester dans les deux cas.
- Un point sans texture est un carré : `glowTexture()` le rend rond.
- Un effet doit toucher le monde : éclairer le sol, soulever la poussière, faire plisser les yeux. Sinon il est collé dessus.
