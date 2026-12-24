# 13. Pièges : symptôme, cause, remède

## Image
| Symptôme | Cause probable | Remède |
|---|---|---|
| Objet tout noir | métal sans environnement, normales à l'envers, aucune lumière sur cette face | ajouter un environnement ou baisser `metalness` ; recalculer les normales |
| Image entièrement noire sur quelques images | un pixel invalide (NaN) dans un shader, propagé par le halo | borner avant `pow`, `sqrt`, `normalize`, division |
| Surfaces qui scintillent | deux faces au même endroit | les écarter de 2 mm, ou `polygonOffset` ; augmenter `near` |
| Bandes dans un dégradé (ciel) | pas assez de nuances | un bruit d'une demi-nuance dans le shader |
| Ombre qui rampe en rayures sur les objets | biais d'ombre trop faible | `shadow.bias` −0,0004, `normalBias` 0,02 |
| Ombre décollée du pied | biais trop fort | le baisser, resserrer le cadre de la lumière |
| Couleurs délavées ou trop sombres | espace de couleur appliqué deux fois ou pas du tout | textures de couleur en sRGB, relief et rugosité sans ; `#include <colorspace_fragment>` dans un shader maison |
| Fumée ou aura en carrés | point ou carte sans texture | texture ronde (`glowTexture`) |
| Transparents dans le mauvais ordre | tri par centre d'objet | `depthWrite: false`, `renderOrder` ; découpe franche pour les feuilles |
| Ciel ou décor lointain absent | au-delà de `far` | augmenter `far`, rapprocher le ciel |
| Halo qui mange un visage | seuil trop bas | `bloomT` 0,8 et plus |
| Texte qui bave | il passe dans le halo | le poser en HTML par-dessus la 3D |

## Mouvement
| Symptôme | Cause probable | Remède |
|---|---|---|
| Personnage qui patine | pose pilotée par le temps | marche pilotée par la **distance** |
| Objet qui saute d'une image à l'autre | condition qui bascule (`if t > …`) sans fondu | `doux(a, b, t)` |
| Mouvement différent à chaque rendu | hasard ou état qui s'accumule | `hasard(i, graine)`, fonction pure de `t` |
| Dérive lente au fil du rendu | une constante partagée est modifiée | toujours copier un vecteur avant de le changer (`.clone()`) |
| Bras qui se retourne | la cible passe par l'axe de l'épaule | donner une direction de coude (`pole`) constante |
| Tête qui tourne par le mauvais côté | angle qui passe de +180° à −180° | ramener l'écart entre −π et π avant de mélanger |
| Tout paraît mou | mêmes courbes partout | varier : `freine`, `accelere`, `depasse` ; ajouter une anticipation |

## Visage ressemblant
| Symptôme | Cause probable | Remède |
|---|---|---|
| « On dirait une greffe de cheveux » | racines plantées trop profond, front dégarni, brins trop courts | racines à 1 mm sous la peau au plus : un brin couché planté à 2 mm fait reculer la lisière de 6 à 8 mm ; cuir chevelu assombri sous les cheveux |
| « On dirait du maquillage autour des yeux » | la photo projetée contient déjà les cils et l'ombre des paupières | les remplacer dans la texture par la couleur de la joue ; la lumière refait l'ombre |
| Front qui a l'air mal rasé | l'ombre du dégradé déborde sous la ligne du front | dégradé sur la tempe seulement, front nu juste sous la lisière |
| Mèches qui virent au roux | cheveu coloré par sa mélanine | couleur directe : brins clairs francs à côté de brins presque noirs, pas un châtain moyen |
| Barbe posée comme un autocollant | même densité jusqu'au bord | densité qui tombe sur les 6 derniers mm, la peau se devine au travers |
| « C'est quelqu'un d'autre » alors que le visage est mesuré | épaules, cou et coupe ne sont pas les siens | mesurer aussi le corps ; juger toujours **collé à côté d'une vraie image**, jamais seul |

## Rendu et outils
| Symptôme | Cause probable | Remède |
|---|---|---|
| Rendu qui ralentit puis plante | mémoire : formes créées à chaque image | cache ou `useMemo` + `dispose` |
| Rendu très lent dès le départ | 3D calculée par le processeur | `--gl=angle`, bonne carte graphique ([11](11-rendu.md)) |
| Première image vide ou modèle absent | chargement non attendu | `delayRender` / `continueRender`, charger avant de monter la scène |
| Personnage du plan d'avant au début d'un plan | composant réutilisé avec son ancien état | donner une `key` par plan |
| Image figée après un chargement | la scène ne se redessine pas seule | charger avant le montage du canevas |
| L'ancienne vidéo est toujours là | le rendu a échoué en silence | supprimer la sortie avant, lire le code de fin |
| Versions Remotion différentes | un `^` dans `package.json` | même version exacte pour tous les `@remotion/*` et `remotion` |
| Son décalé de quelques images | son rendu avec l'image | rendre l'image seule, poser le son avec FFmpeg |

## Modèles 3D
| Symptôme | Cause probable | Remède |
|---|---|---|
| Fentes aux coutures quand il bouge | sommets dédoublés | fusionner les sommets proches avant de calculer les poids |
| Coude ou épaule écrasés | poids trop nets | adoucir les poids, ajouter un os de torsion |
| Vêtement qui traverse la peau | deux surfaces trop proches | cacher la peau dessous, ou écarter de 4 mm |
| Modèle minuscule ou géant | unités différentes (cm, pouces) | mesurer la boîte englobante, remettre en mètres |
| Modèle couché | axe vertical `z` au lieu de `y` | rotation de −90° en x, appliquée une fois |

## Méthode
- **Un défaut vu deux fois devient un contrôle automatique.**
- **Ne jamais annoncer une cause avant de l'avoir vérifiée** : changer une seule chose, regarder, conclure.
- **Garder la version validée** avant de toucher à quoi que ce soit.
- **Noter ici chaque nouveau piège** : symptôme, cause, remède. C'est ce fichier qui rend chaque projet plus rapide que le précédent.
