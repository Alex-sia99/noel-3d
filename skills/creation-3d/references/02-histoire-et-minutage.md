# 02. Histoire, voix et minutage

## Écrire pour l'oreille et pour l'œil
- **Une réplique = une image.** Dans le script, chaque ligne porte ce qu'on entend ET ce qu'on voit. Si la colonne « on voit » est vide, la réplique est à couper ou à montrer autrement.
- **Accroche dès la première image** : la situation la plus forte, ou la question, avant la troisième seconde. Pas de logo, pas de « bonjour ».
- **Chaque scène part de la précédente** par « donc » ou « mais », jamais par « et ensuite ». Un saut de temps doit être annoncé à l'image ou à la voix.
- Une fin répond au début : même lieu, même objet ou même phrase, avec ce qui a changé.
- Phrases courtes, présent, mots qu'on dit à voix haute. Lire le script en entier avant de l'enregistrer : tout ce qui accroche à la lecture accrochera à l'écoute.
- Environ 150 mots par minute en français posé. Mesurer sa voix : l'écart d'une voix à l'autre atteint 40 %.

## De la voix à la timeline
`outils/voix.js` lit `script.json` et écrit `src/timeline.json` : pour chaque réplique, son début, sa fin et l'instant de **chaque mot**.
- D'abord `--muet` : durées estimées, gratuit. On règle toute l'image dessus.
- Ensuite la vraie voix. Les répliques déjà faites restent en cache : corriger une phrase ne coûte que cette phrase.
- Relire la voix finale avec un outil de transcription (Whisper) : noms propres déformés, mots avalés, répliques doublées. Un nom difficile s'écrit phonétiquement dans le texte envoyé, et s'essaie seul avant le lot.

## Accrocher l'image aux mots
```ts
const R = reperes(timeline);
const allume = R.mot("l02", "étoile");                 // l'instant où le mot est dit
const k = doux(allume, allume + 0.25, t);              // la lumière monte à partir de ce mot
```
- Un élément cité apparaît **sur son mot**, pas avant (il vend la mèche), pas après (il a l'air en retard). Pour un grand mouvement, partir 0,2 s avant : il *arrive* sur le mot.
- Un texte affiché s'écrit en moins de 0,3 s et reste lisible au moins 1,2 s, plus 0,25 s par mot.
- Une phrase qui change invalide ses ancres : le code doit échouer bruyamment si le mot n'existe plus (c'est le cas de `reperes`), jamais se rabattre en silence sur zéro.

## Le découpage (la feuille de plans)
Pour chaque plan, avant d'écrire du code : qui, où, quelle action, taille de plan, mouvement de caméra, ce qui bouge pendant la réplique, son. Un film de trois minutes tient en 30 à 45 plans. Alterner large, moyen, serré ; garder le large pour les changements de lieu et le serré pour les émotions.
