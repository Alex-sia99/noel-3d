# 05. Personnages

## Du plus simple au plus vrai : sept marches
1. **Bâtons et rond** : la pose et le rythme se règlent ici. Une animation mauvaise en bâtons le restera en réaliste.
2. **Tête boule** (`Bonhomme.tsx`) : corps en capsules, visage dessiné par un shader. Expressif, rapide, impossible à rater. Le meilleur choix pour raconter.
3. **Volumes sculptés** : une sphère déformée par des bosses douces (nez, joues, orbites), cheveux en mèches pleines.
4. **Squelette et peau souple** : un seul maillage dont les points suivent les os. Coudes et genoux plient sans casser.
5. **Modèle généré ou scanné**, nettoyé et riggé dans Blender.
6. **Peau réaliste** : relief des pores, rugosité variable, translucidité, yeux séparés, cheveux au brin.
7. **Rendu cinéma** : tracé de rayons, profondeur de champ, vraies lumières de surface.

Monter d'une marche seulement quand la précédente raconte déjà l'histoire.

## Animer par cibles, pas par angles
On donne **où** sont le bassin, les poignets et les chevilles ; coudes et genoux se calculent (cinématique inverse, `solve` dans `pose.ts`). Un membre ne peut alors ni s'étirer ni plier à l'envers. `pole` indique vers où pointe le coude.
- **Marche** : `walk(distance)`, jamais `walk(temps)`. Le pied posé recule exactement à la vitesse du corps, donc rien ne glisse. S'arrêter quand un pied passe sous le bassin.
- **Fondu entre deux poses** : la main va en ligne droite. Si un objet ou le corps est sur le chemin, ajouter une pose intermédiaire.
- **Jamais immobile** : respiration, petits transferts de poids, clignements toutes les 3 à 5 secondes, regard qui bouge **avant** la tête, tête avant le buste.

## Le visage
- Six nombres suffisent : ouverture des yeux, regard (x, y), sourcils (hauteur, inclinaison), sourire, ouverture de bouche. L'émotion passe d'abord par les **sourcils**, puis par les yeux.
- La bouche suit le volume de la voix (moyenne sur 3 images, sinon elle grésille), et se ferme sur les silences.
- Les deux yeux regardent un **point** du monde, pas une direction : sinon le regard louche ou se perd.
- Un trait = une seule pièce. Un nez sculpté plus un nez rapporté, ça fait deux nez.
- Celui qui parle se voit de face ou de trois quarts. De profil complet, une tête simple n'a plus de visage : tourner un peu la tête vers la caméra.

## Cheveux
| Méthode | Rendu | Quand |
|---|---|---|
| Calotte + mèches pleines | dessin animé | tête boule, style jouet |
| Cartes : rubans texturés de mèches | jeu vidéo | temps réel, demi-réaliste |
| Au brin : 20 000 à 100 000 courbes | cinéma | Blender, gros plans |

Dans tous les cas : partir de la **ligne d'implantation** réelle, faire partir les cheveux dans le sens où ils poussent, garder les côtés plus courts et plus sombres que le dessus, casser la symétrie. Des mèches trop épaisses ou trop régulières font une perruque. Une barbe se plante brin à brin ou se peint en ombre sur la peau, jamais en bloc.

## Yeux crédibles
Un globe, un iris **en creux**, une cornée transparente et bombée par-dessus, une paupière qui couvre le haut de l'iris (un iris entièrement visible = un regard halluciné), une ombre portée des paupières, un reflet net, un bord humide. Le blanc de l'œil n'est jamais blanc : gris rosé, plus sombre aux coins.

## Vers le réaliste : faire ressembler quelqu'un
À faire uniquement avec des photos de soi, ou de quelqu'un qui a dit oui.
1. **Mesurer** au lieu d'estimer : 5 à 10 photos nettes (face, trois quarts, profil), repères du visage extraits par MediaPipe, proportions chiffrées (écart des yeux, longueur du nez, largeur de mâchoire).
2. Partir d'un **corps de base libre** (MakeHuman / MPFB, domaine public) : bon maillage, squelette, expressions déjà prêtes. Déformer ses points vers les mesures.
3. **Comparer** le rendu et la photo dans la même pose et la même focale, superposés, puis côte à côte. Corriger d'abord la forme générale, puis les yeux, puis le nez, la bouche en dernier.
4. **Peau** : texture tirée des photos, débarrassée de ses ombres, plus relief de pores et rugosité variable, plus translucidité.
5. **Cheveux et barbe** au brin, plantés sur la peau.
6. **Éclairer comme un portrait** : grande source douce de trois quarts, liseré, reflet dans les yeux. Focale longue (50 à 85 mm) : un grand angle de près déforme le nez.
7. Garder les **petites asymétries** : c'est là qu'est la ressemblance.
8. **Viser d'abord le « jeu vidéo récent »**, pas la photo : même forme, vraie peau, vrais cheveux, éclairage de portrait. Un visage presque photographique mais figé met mal à l'aise ; un beau personnage de jeu, beaucoup moins. Les erreurs les plus fréquentes : [fiche 13, « Visage ressemblant »](13-pieges.md).

Blender fait tout cela en ligne de commande, sans ouvrir de fenêtre : un exemple complet et commenté tourne dans `projet/blender/portrait.py` ([fiche 14](14-portrait-blender.md)). EEVEE va vite, Cycles est juste. On rend le personnage en images à fond transparent, puis on les rejoue dans le film.

## Plusieurs personnages
Une couleur et une silhouette chacun, reconnaissables en noir et en petit. Les écarter d'au moins 0,9 m : épaules, bras et cheveux ont besoin de place. Vérifier qu'aucune tête n'est dans l'axe d'une autre vue par la caméra.
