# 10. Le son

La moitié de l'effet. Une image moyenne avec un bon son passe pour bonne ; l'inverse n'est jamais vrai.

## Trois couches
1. **La voix** : devant, toujours compréhensible.
2. **Les effets** : un son par événement visible. Ce qui casse, tape, s'ouvre, tombe, s'allume, se pose doit s'entendre.
3. **La musique** : elle porte l'émotion et se baisse toute seule quand on parle.

Plus un **fond** discret (vent, pièce, rue) : le silence absolu entre deux sons fait amateur.

## Poser un son
- L'instant vient du **jeu** (`T.touche`, pied qui se pose), pas d'une valeur tapée à côté : si le mouvement change, le son suit.
- Le pic du son tombe sur l'image du contact, ou une image après. Un son en avance se remarque plus qu'un son en retard.
- Varier : trois versions d'un bruit de pas en rotation, sinon l'oreille entend une machine.
- Un gros coup = trois sons superposés : un claquement (aigu), un corps (médium), un grave court. Un petit silence de 0,1 s **avant** le rend énorme.
- Un grave sous 100 Hz ne s'entend pas sur un téléphone : lui ajouter du médium.

## D'où viennent les sons
- **En code** (`outils/sons.ts`) : bruit filtré, notes, cloches. Gratuit, sans licence, parfaitement calé.
- **Banques libres** : Freesound et Openverse en filtrant **CC0**. Noter la source même quand la licence ne l'exige pas.
- **Générés** (effets ou musique) : payants, annoncer le coût avant.
- **Airs connus** : le domaine public concerne l'air, pas les enregistrements. Rejouer, ne pas copier un disque.

## Mixer
`outils/mixer.js` lit `public/son.json` et sort `sortie/mix.wav`.
- Cible **−14 LUFS** pour YouTube et les réseaux, crête sous **−1 dB**.
- Voix à 0 dB, effets entre −10 et −1, musique 12 à 18 dB sous la voix.
- Fondu de fin d'une demi-seconde.
- Poser le son sur l'image **après** le rendu (`rendre.js` le fait, sans réencoder l'image) : corriger le son ne demande alors aucun nouveau rendu.

## Vérifier sans oreille
Un agent n'entend pas. Il peut quand même : mesurer le niveau (`ebur128`), transcrire la voix du **fichier final** (Whisper) et la comparer au script, chercher les silences anormaux (`silencedetect`), tracer un spectrogramme et y retrouver chaque effet à son instant. Puis dire clairement ce qui reste à écouter par un humain : justesse du ton, dosage, raccords de musique.
