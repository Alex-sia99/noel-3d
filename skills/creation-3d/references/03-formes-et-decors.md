# 03. Formes et décors

## Fabriquer une forme en code
| Technique | Bon pour | Piège |
|---|---|---|
| **Primitives arrondies** (`G.rbox`, capsules, sphères écrasées) | objets, meubles, personnages simples | une arête parfaitement vive n'existe pas : toujours un petit chanfrein, il accroche la lumière |
| **Tour** (`LatheGeometry`) : un profil qui tourne | bouteille, verre, sapin, chapeau, buste | le profil part de l'axe (x = 0) aux deux bouts, sinon il y a un trou |
| **Extrusion** d'un contour 2D | étoile, lettre, panneau, engrenage | contour décrit dans le sens trigonométrique ; petit biseau |
| **Tube** le long d'une courbe (`tube.tsx`) | câble, queue, tentacule, corde, guirlande | un corps souple = un seul tube continu, jamais une chaîne de boules |
| **Déplacement** (displacement) : une forme dense dont chaque point bouge selon un bruit | roche, terrain, neige, tissu froissé | assez de points (détail < taille du relief), puis recalculer les normales |
| **Champs de distance** (SDF) : on additionne des volumes qui fusionnent | visages, créatures, nuages, mains | plus lourd ; fabriquer une fois et garder en cache |
| **Copies instanciées** (`InstancedMesh`) | herbe, foule, forêt, cailloux | varier taille, angle et teinte de chaque copie, sinon la répétition saute aux yeux |

**Modèles tout faits** : bibliothèques gratuites (Poly Haven, Quaternius, Kenney : domaine public), modèles générés depuis une image, scans. Toujours vérifier la licence, remettre à l'échelle réelle, poser au sol, puis regarder en quatre vues. Un modèle généré se nettoie dans Blender : sommets de couture fusionnés, débris retirés, nombre de faces réduit.

## Un décor qui a l'air vivant
1. **Trois plans** : un premier plan flou ou sombre qui encadre, le lieu de l'action, un fond simplifié et plus clair.
2. **Des traces de vie** : un objet déplacé, une porte entrouverte, une fenêtre allumée, de l'usure là où on passe.
3. **De l'irrégularité** : rien n'est parfaitement droit, espacé ou identique. Deux degrés de rotation suffisent.
4. **Du mouvement secondaire** : herbe, poussière dans la lumière, fumée, passants, lampe qui oscille. Lent et discret.
5. **Une échelle** : un objet connu (porte, voiture, humain) près de ce qui doit paraître grand.

`nature.tsx` fournit falaises, rochers, éboulis, sol ondulé, herbe au vent, arbres à vraies feuilles, poussière en suspension. Le relief des roches vient de trois couches : grandes masses, strates, fissures (Voronoï).

## Composer
- Le regard va d'abord au **contraste** le plus fort, au visage, puis au mouvement. Mettre les trois au même endroit.
- **Test de la silhouette** : remplir le sujet en noir. Si l'action ne se lit plus, changer la pose ou l'angle, pas le détail.
- Lignes de fuite (route, rangée d'arbres, toits) qui mènent au sujet.
- De l'air du côté où le personnage regarde. Jamais une ligne verticale du décor qui sort de sa tête.

## Tenir la mémoire
Une géométrie ou une matière **créée pendant le rendu** à chaque image finit par remplir la mémoire et planter le rendu au bout de quelques minutes. Tout passe par un cache à clé (`G`, `toon`, `once` du kit) ou un `useMemo`. C'est le bug de rendu long le plus fréquent.
