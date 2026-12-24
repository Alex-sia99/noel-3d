# 06. Corps, contacts et objets tenus

Ce que l'œil remarque en premier, sans savoir le nommer : un pied qui glisse, une main qui flotte à côté de l'objet, un bras dans le ventre.

## Les règles
1. **L'objet commande, la main suit.** On place l'objet, on en déduit où va la paume et dans quel sens, puis le bras. L'inverse donne des mains posées dans le vide.
2. **Une main tient par le bon endroit** : l'anse, le manche, les deux bords. Doigts autour, pouce en face. Main sur un objet = surface de l'objet + l'épaisseur de la main (3 à 4 cm).
3. **Le poids se voit** : objet lourd = bras tendus, buste penché en arrière, pas plus courts. Avant de soulever, on se baisse.
4. **Un support épouse le corps** : coussin qui se creuse, matelas qui s'enfonce. Bassin et dos touchent vraiment l'assise.
5. **Meubles à la bonne taille** : assise 0,43 à 0,46 m, table 0,73 m, plan de travail 0,90 m. Beaucoup de jambes « dans le fauteuil » viennent d'une assise trop haute.
6. **Travailler, c'est faire face à l'outil** : buste vers le clavier, mains sur les touches, regard sur l'écran.
7. **Un objet qui change de main** a un instant où les deux mains le touchent.
8. **Objet animé et double fixe** : quand on prend une tasse sur la table, celle du décor doit disparaître à la même image.

## Contrôler sans rendre
Le jeu est une fonction pure, donc un script peut le relire image par image en quelques secondes : `npx tsx outils/controle-corps.ts`. Il cherche membres hors de portée, plis impossibles, mains dans la tête ou le buste, pieds sous le sol, pieds qui glissent, mains qui se traversent.
- **0 défaut avant la première planche.** Rendre pour découvrir un bras dans un torse coûte cent fois plus cher.
- Pas de 1/30 s sur tout le film ; 0,01 s sur les coups et les chutes, où un défaut dure deux images.
- Ne jamais élargir une tolérance pour faire passer un défaut. Si l'exception est légitime (bras croisés), la nommer avec ses instants.
- Pour un nouvel accessoire ou un meuble, ajouter son volume au contrôle : une boîte ou une capsule suffit.
- Le contrôle ne voit ni les cheveux, ni les capes, ni la fumée, ni le beau. La planche reste obligatoire.

## Réglages qui reviennent
- Bras levé à côté d'une grosse tête : l'écarter d'au moins 30°, sinon l'avant-bras traverse la joue.
- Courir : les mains balancent d'avant en arrière à 5 cm du torse, elles ne le croisent pas.
- S'asseoir : le bassin part **en arrière** avant de descendre.
- Se retourner : les pieds font des petits pas, ou le personnage saute ; le corps ne pivote pas sur des pieds collés.
- Main posée sur le visage : la tête cesse de tourner, ce sont les yeux qui bougent.
- L'avant-bras porte la torsion de la main. Une torsion entière au poignet le casse visuellement.
