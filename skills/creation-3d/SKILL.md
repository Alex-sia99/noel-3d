---
name: creation-3d
description: Créer en 3D entièrement en code (Three.js, React Three Fiber, Remotion, Blender en ligne de commande) - vidéos, personnages, décors, effets, scènes de site ou de jeu, images fixes. Donne la méthode complète (histoire, voix, minutage, formes, matières, lumière, corps, caméra, impact, image finale, son, rendu, relecture), un projet de départ qui tourne, des outils de contrôle et un lexique des mots du métier avec la phrase à dire. À utiliser dès qu'on parle de vidéo 3D, de personnage 3D, d'animation, de décor, de lumière, d'effet, de rendu plus beau, plus réaliste ou plus « jeu vidéo », ou quand un rendu fait plat, rigide, vide ou amateur.
---

# Création 3D en code

Ce skill réunit ce qu'une vingtaine de films 3D entièrement codés ont appris : ce qui rend une image belle, ce qui rend un mouvement crédible, et surtout comment **voir ses propres erreurs avant le spectateur**.

La personne qui te parle n'est pas forcément technique. Elle décrit un résultat (« c'est plat », « on dirait qu'il flotte »). Ton travail : trouver le mot du métier qui correspond, l'appliquer, regarder l'image, corriger. Le [lexique](references/lexique.md) fait la traduction dans les deux sens.

## Les huit lois

1. **Regarder, toujours.** Une image rendue s'ouvre et se décrit trait par trait avant d'être annoncée comme bonne. « Ça compile » ne dit rien de l'image.
2. **Le temps est le seul paramètre.** Tout mouvement est une fonction pure de `t`. Ni `Math.random()`, ni compteur qui s'accumule : les images se calculent dans le désordre.
3. **L'image suit les mots.** On écrit, on enregistre la voix, on obtient l'instant de chaque mot, puis on place l'image dessus. Jamais l'inverse, jamais de secondes tapées au hasard.
4. **Un vrai objet d'abord.** Avant de modéliser, regarder deux ou trois photos ou images de référence et noter les proportions. On copie des mesures, pas un souvenir.
5. **La lumière avant le détail.** Un cube bien éclairé bat un modèle détaillé éclairé à plat. Une lumière principale, une ambiance colorée, un liseré qui détache le sujet.
6. **Le poids se voit au contact.** Pieds qui ne glissent pas, mains qui tiennent vraiment l'objet, corps qui s'enfonce puis remonte. Le contact se calcule et se contrôle (voir `outils/controle-corps.ts`).
7. **Une idée par plan.** Le spectateur a une seconde pour comprendre où regarder. Silhouette lisible, fond calme derrière, un seul mouvement important.
8. **Le défaut trouvé devient un contrôle.** Une erreur vue deux fois mérite un script qui la cherche sur toutes les images du film.

## Choisir son chemin

| Ce qui est demandé | Lire d'abord | Partir de |
|---|---|---|
| Une vidéo 3D | [01](references/01-demarrer.md), [02](references/02-histoire-et-minutage.md), [07](references/07-camera.md) | `projet/` |
| Un personnage | [05](references/05-personnages.md), [06](references/06-corps-et-contacts.md) | `projet/src/kit/Bonhomme.tsx`, `pose.ts` |
| Un personnage réaliste, un portrait, un visage ressemblant | [14](references/14-portrait-blender.md), puis [05, « réaliste »](references/05-personnages.md) | `projet/blender/portrait.py` |
| Un décor, un monde | [03](references/03-formes-et-decors.md), [04](references/04-matieres-et-lumiere.md) | `projet/src/kit/nature.tsx` |
| « C'est plat », « ça fait amateur » | [04](references/04-matieres-et-lumiere.md), [09](references/09-image-finale.md) | `projet/src/kit/PostFX.tsx` |
| « Les coups n'ont pas de poids » | [08](references/08-impact-et-effets.md) | `projet/src/kit/impact.ts` |
| Du son, une musique, une voix | [10](references/10-son.md) | `projet/outils/sons.ts`, `mixer.js`, `voix.js` |
| Rendu trop lent, ordinateur à genoux | [11](references/11-rendu.md) | `projet/outils/rendre.js` |
| Livrer sans défaut | [12](references/12-relecture.md) | `projet/outils/planche.js`, `images-isolees.js` |
| Un bug bizarre | [13](references/13-pieges.md) : symptôme → cause → remède | |
| Un mot inconnu, une idée d'effet | [lexique](references/lexique.md) | |

## La marche à suivre pour un film

1. **Cadrer** en quatre lignes : sujet, durée, format (16:9 ou 9:16), style. S'il manque le style, proposer une image de référence plutôt qu'une question abstraite.
2. **Écrire** le script : une réplique par ligne, et pour chaque réplique ce qu'on voit ([02](references/02-histoire-et-minutage.md)).
3. **Minuter** : `node outils/voix.js script.json --muet` donne tout de suite une timeline gratuite. La vraie voix vient quand le texte ne bouge plus.
4. **Poser le jeu** : qui est où, dans quelle pose, à l'instant `t`, dans un fichier sans React (`src/jeu.ts`).
5. **Contrôler le corps** : `npx tsx outils/controle-corps.ts` jusqu'à 0 défaut, avant toute image. Puis `npx tsx outils/controle-cadre.ts` : tête, pieds et sujet restent à l'écran.
6. **Une image par plan**, regardée et décrite. Corriger la composition et la lumière ici, pas après le rendu.
7. **Ajouter le poids et l'air** : anticipation, arrêt sur contact, poussière, liseré, halo ([08](references/08-impact-et-effets.md), [09](references/09-image-finale.md)).
8. **Sons** posés sur les instants du jeu, puis mixage.
9. **Rendre** par tronçons, **relire** le fichier final en entier ([12](references/12-relecture.md)), ne refaire que les tronçons fautifs.
10. **Dire** ce qui a été vérifié et ce qui ne l'a pas été.

## Démarrer un projet

```bash
cp -r .claude/skills/creation-3d/projet mon-film     # Windows : copier le dossier « projet » du skill
cd mon-film
npm install
npm run studio                                       # aperçu en direct dans le navigateur
npx tsx outils/sons.ts                               # les sons de l'exemple, fabriqués en code
node outils/mixer.js                                 # leur mixage
node outils/rendre.js Exemple                        # le film → sortie/Exemple.mp4
```

L'exemple dure neuf secondes : un bonhomme arrive dans la neige, prend son élan, pose l'étoile et le sapin s'allume. Tout y est : marche sans glissement, anticipation, arrêt sur contact, secousse, lumière qui réagit, sons calés. Le lire est la meilleure introduction. Il faut Node 20 ou plus, et `ffmpeg` avec `ffprobe` accessibles dans le terminal. Le premier rendu télécharge un navigateur : c'est normal, et une seule fois. Ne pas lancer `npm audit fix --force`, qui casse les versions.

## Façon de travailler avec la personne

- Prendre les décisions techniques seul, et poser une question seulement si la réponse change le résultat qu'elle verra (style, durée, public).
- Montrer tôt : une image vaut mieux qu'un plan écrit. Dire ce qu'on voit, défauts compris.
- Annoncer toute dépense avant (voix, images ou modèles générés). Tout le reste du skill est gratuit.
- Quand elle dit « j'aime pas », chercher **le trait précis** : cheveux, yeux, couleur, vitesse, cadrage. Proposer deux ou trois variantes côte à côte plutôt qu'une nouvelle version au hasard.
- Vérifier la licence de tout modèle, son ou police téléchargé avant de l'utiliser, et la noter.
