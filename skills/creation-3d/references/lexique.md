# Le lexique : 100 mots pour demander, 100 mots pour comprendre

Deux usages. La personne décrit un défaut avec ses mots : chercher la ligne la plus proche dans le premier tableau, appliquer les mots dans l'ordre, un par un, en regardant l'image à chaque fois. La personne emploie un mot du métier : la définition et l'effet attendu sont dans les tableaux suivants.

Les mêmes mots en images animées : https://alex-sia99.github.io/noel-3d/

## « C'est plat », « il flotte » : du ressenti au mot

| Ce qu'on entend | À appliquer |
|---|---|
| C'est plat | éclairage trois points, rim light, occlusion ambiante, perspective atmosphérique |
| On dirait un jouet en plastique | rugosité, carte de normales, HDRI, translucidité |
| Il flotte, il n'est pas posé | ombres de contact, collisions, cinématique inverse, poids |
| C'est rigide, on dirait un robot | anticipation, arcs, suivi, easing, ligne d'action |
| Le coup n'a pas de force | anticipation, smear, hit stop, tremblement de caméra, image d'impact |
| On ne sait pas où regarder | silhouette, valeur de plan, profondeur de champ, règle des tiers |
| On ne comprend pas la taille | échelle, contre-plongée, perspective atmosphérique |
| Le décor est vide | habillage de décor, dispersion, météo, herbe et vent |
| Ça fait trop ordinateur | chanfrein, rugosité, caméra portée, flou de mouvement, étalonnage |
| Le visage ne dit rien | expression, regard, repos animé, synchronisation labiale |
| C'est mou, ça traîne | coupe sur le temps, ralenti, raccord dans le mouvement |
| Je veux un style dessin animé | toon shading, contour, animer par deux, smear |
| Je veux que ça fasse cinéma | caméra de cinéma, profondeur de champ, clair-obscur, étalonnage, vignette |

## Idée, style et prompt

Ce qui se décide avant la première image.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Prompt** | La demande que tu écris à l'IA : plus elle est précise, moins l'IA devine à ta place. | trois mots, l'IA devine → qui, où, quand, lumière, cadre | Fais une scène 3D : un bonhomme en pull rouge ouvre un cadeau, de nuit, sous la neige, caméra proche, lumière chaude venue du paquet. |
| **Image de référence** (Reference image) | Une image que tu donnes à l'IA pour montrer ce que tu veux au lieu de le décrire. | l'IA invente au hasard → le résultat suit le modèle | Voici mon image de référence : reprends sa palette, sa lumière et ses proportions, mais avec mon personnage. |
| **Planche d'ambiance** (Moodboard) | Un collage de quelques images qui fixe l'humeur, les couleurs et la matière avant de créer. | des idées éparpillées → une seule humeur, des couleurs communes | Avant de coder, propose-moi une planche d'ambiance : cinq couleurs, trois matières, une lumière, et explique ce qui les relie. |
| **Direction artistique** (Art direction) | Le choix d'un style unique, tenu partout : formes, couleurs, matières et lumière vont ensemble. | chaque objet a son style → tout vient du même monde | Garde la même direction artistique partout : formes rondes, trois couleurs, matières mates, lumière chaude à gauche. |
| **Storyboard** | La suite des plans dessinée en petites cases avant de produire quoi que ce soit. | on tourne sans savoir où on va → chaque plan est décidé avant | Fais-moi d'abord un storyboard en six cases : pour chacune, le cadrage, l'action et la durée. Ne code rien avant mon accord. |
| **Fiche personnage** (Character sheet) | La planche qui montre un personnage de face, de profil et de dos pour qu'il reste le même partout. | il change à chaque image → le même, sous tous les angles | Fais la fiche de mon personnage : face, trois quarts, profil, dos, couleurs exactes et accessoires, puis garde-la pour tous les plans. |
| **Prompt négatif** (Negative prompt) | La liste de ce que tu ne veux pas voir, écrite en plus de ta demande. | des intrus dans l'image → ce qui gêne est écarté | À éviter : texte à l'écran, mains déformées, objets qui flottent, couleurs fluo, flou en arrière-plan. |
| **Itération** (Iteration) | Améliorer par petites versions : tu regardes, tu corriges une chose, tu recommences. | la première version, telle quelle → la cinquième, corrigée pas à pas | Rends une image, dis-moi les trois plus gros défauts que tu vois, corrige seulement le premier, puis montre-moi la nouvelle version. |
| **Une histoire** (Story) | Quelqu'un veut quelque chose, un obstacle l'en empêche, et à la fin quelque chose a changé. | il est là, il ne se passe rien → il veut, il lutte, il change | Raconte une histoire en trois temps : ce que mon personnage veut, ce qui l'en empêche, ce qui a changé à la fin. |

## Forme et modélisation

Donner un volume juste, puis le soigner.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Blockout** | La maquette en formes simples qui sert à vérifier les tailles et les places avant les détails. | des détails, mais mal placés → les volumes d'abord, bien posés | Commence par un blockout en cubes et en sphères : juste les tailles et les places. Je valide, puis tu détailles. |
| **Maillage** (Mesh) | La peau d'un objet 3D : des points reliés par des arêtes qui forment de petites faces. | un volume lisse → les faces qui le composent | Montre-moi le maillage en fil de fer de l'objet, et ajoute des faces seulement là où la forme tourne. |
| **Subdivision** (Subdivision surface) | Couper chaque face en plus petites et les lisser pour arrondir une forme grossière. | un bloc à facettes → la même forme, arrondie | Applique deux niveaux de subdivision à la forme, en gardant nettes les arêtes importantes. |
| **Low poly** | Un style volontairement fait de peu de faces, où chaque facette se voit. | beaucoup de faces, tout lisse → peu de faces, style net | Fais ce décor en low poly : peu de faces, facettes visibles, ombrage plat, trois couleurs. |
| **Chanfrein** (Bevel) | Casser légèrement une arête vive pour qu'elle accroche la lumière comme un vrai objet. | des arêtes coupantes → des bords qui accrochent la lumière | Ajoute un petit chanfrein sur toutes les arêtes : aucun objet réel n'a d'angle parfaitement coupant. |
| **Extrusion** | Tirer une forme plate dans une direction pour en faire un volume. | un dessin plat → un volume tiré du dessin | Prends ce contour d'étoile et extrude-le de cinq centimètres, avec un petit chanfrein. |
| **Sculpture** (Sculpting) | Pousser et tirer la surface comme de la pâte à modeler pour créer des reliefs doux. | des pièces collées → un seul volume modelé | Sculpte le visage dans un seul volume : creuse les orbites, tire le nez, gonfle les joues, sans coller de pièces. |
| **Silhouette** | Le contour d'un personnage : s'il se reconnaît tout en noir, l'image se lit d'un coup d'œil. | bras collés, on ne lit rien → on comprend la pose en noir | Vérifie la silhouette : rempli en noir, on doit reconnaître la pose et l'action. Écarte les bras du corps. |

## Couleur, matières et textures

Ce que la surface raconte quand la lumière la touche.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Couleur et palette** (Color palette) | Un petit nombre de couleurs choisies pour aller ensemble, au lieu de tout laisser gris ou de tout mélanger. | du gris partout → une palette choisie | Utilise une palette de cinq couleurs : une dominante, deux d'appui, une d'accent et un neutre. Rien d'autre. |
| **Matières** (Materials) | Ce qui dit de quoi un objet est fait : bois, tissu, pierre ou métal, même de loin. | tout en plastique → bois, laine, neige, métal | Donne une vraie matière à chaque chose : bois veiné, laine tricotée, neige qui scintille, métal brossé. |
| **Rugosité** (Roughness) | Le réglage qui fait passer une surface de brillante comme un miroir à mate comme de la craie. | mat, reflet étalé → poli, reflet net | Rugosité à 0,2 pour la boule vernie, à 0,9 pour la laine : jamais la même valeur partout. |
| **Métal** (Metalness) | Le réglage qui dit si la surface réfléchit comme du métal : son reflet prend alors sa propre couleur. | du plastique jaune → de l'or qui reflète le décor | Passe la cloche en métal : metalness 1, rugosité 0,3, couleur or, avec un décor à refléter. |
| **Carte de normales** (Normal map) | Une image qui fait croire à la lumière que la surface a du relief, sans ajouter de faces. | un mur lisse et plat → du relief… en trompe-l'œil | Ajoute une normal map de briques sur le mur : du relief dans la lumière, mais le contour reste droit. |
| **Déplacement** (Displacement map) | Une image qui pousse vraiment la surface : le relief se voit jusque dans le contour. | une boule lisse → un vrai relief, même au bord | Utilise une displacement map sur le rocher, avec assez de faces pour que le contour devienne vraiment irrégulier. |
| **Toon shading** (Cel shading) | Une lumière découpée en deux ou trois aplats nets, comme dans un dessin animé. | ombrage doux de 3D → aplats nets et trait noir | Passe le personnage en toon shading : trois tons par couleur, bords d'ombre nets, contour noir fin. |
| **Contour** (Outline) | Le trait qui entoure les formes et les détache du fond, comme à l'encre. | les formes se fondent → un trait les détache | Ajoute un contour sombre de deux pixels autour du personnage, plus épais dehors que dedans. |
| **Effet Fresnel** (Fresnel effect) | Une surface devient plus claire et plus réfléchissante sur ses bords, là où on la voit de biais. | la même clarté partout → les bords s'illuminent | Ajoute un léger effet Fresnel bleuté sur la glace : le centre reste sombre, les bords s'éclairent. |
| **Translucidité** (Subsurface scattering) | La lumière entre dans la matière et ressort plus loin : peau, cire, neige ou feuilles s'éclairent de l'intérieur. | une matière opaque, morte → la lumière traverse les bords | Ajoute du subsurface scattering à la peau : les oreilles et les doigts rougeoient un peu à contre-jour. |

## Lumière et ombres

Ce qui donne l'heure, l'humeur et le poids.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Éclairage trois points** (Three-point lighting) | Une lumière principale, une plus douce pour déboucher les ombres, une derrière pour détacher le sujet. | une seule lampe de face → clé, remplissage, contre | Éclaire en trois points : clé chaude à gauche, remplissage faible à droite, contre-jour derrière la tête. |
| **Rim light** | Un filet de lumière sur le bord du personnage, venu de derrière, qui le détache du fond. | il se noie dans le fond → un liseré le détache | Ajoute une rim light chaude derrière lui : un liseré fin sur les cheveux et les épaules, pas sur le visage. |
| **Heure dorée** (Golden hour) | Juste après le lever ou avant le coucher du soleil : lumière basse et chaude, ombres longues et douces. | la lumière plate de midi → soleil bas, ombres longues | Place la scène à l'heure dorée : soleil bas sur le côté, lumière orange, ombres longues et bleutées. |
| **Rayons et brume** (Volumetric light) | Un peu de brume ou de poussière dans l'air rend visible le chemin de la lumière. | un air vide → la lumière se voit dans l'air | Ajoute une brume légère et des rayons volumétriques qui traversent les branches, sans cacher le personnage. |
| **HDRI** (HDRI / image-based lighting) | Une photo à 360° d'un lieu qui sert à la fois de lumière et de reflet. | une lampe, des reflets vides → tout un lieu éclaire et se reflète | Éclaire la scène avec une HDRI de rue enneigée au crépuscule, et tourne-la jusqu'à ce que la fenêtre se reflète sur la boule. |
| **Température de couleur** (Color temperature) | La teinte d'une lumière, du orange de la bougie au bleu du ciel couvert, mesurée en kelvins. | blanc neutre partout → chaud dedans, froid dehors | Intérieur à 2 700 K, extérieur à 8 000 K : le contraste chaud-froid doit se voir par la fenêtre. |
| **Lumière douce** (Soft light) | Plus la source est grande, plus le bord des ombres est flou et plus le visage est flatté. | petite source, ombre coupante → grande source, ombre fondue | Remplace la lampe par une grande source douce : bord des ombres flou, visage sans marque dure. |
| **Clair-obscur** (Low-key lighting) | Beaucoup d'ombre, une seule zone éclairée : le regard va là où tu veux. | tout est éclairé pareil → une source, le reste dans l'ombre | Éclaire en clair-obscur : une seule source sur le côté, le reste dans le noir, pas de lumière de remplissage. |
| **Lumière qui rebondit** (Global illumination) | La lumière touche une surface, repart en emportant sa couleur, et teinte ce qui est à côté. | les ombres sont grises et vides → le mur rouge teinte tout autour | Active l'illumination globale : le mur rouge doit teinter légèrement la neige et la joue du personnage. |
| **Ombres portées** (Cast shadows) | La forme sombre qu'un objet projette : elle dit d'où vient la lumière et où il est posé. | tout semble collé sur le fond → chaque chose a sa place au sol | Active les ombres portées : une lumière principale, ombres sur le sol et sur les personnages. |
| **Ombres de contact** (Contact shadows) | La petite zone sombre juste là où deux choses se touchent : elle pose l'objet au sol. | les pieds flottent → il est posé, on sent le sol | Ajoute des ombres de contact sous les pieds et les objets : très sombres au point de contact, vite estompées. |
| **Occlusion ambiante** (Ambient occlusion) | Les coins et les creux reçoivent moins de lumière : les assombrir un peu donne du volume. | des coins sans volume → les creux s'assombrissent | Ajoute une occlusion ambiante discrète dans les coins, sous les meubles et entre les briques. |

## Décor et nature

Le monde autour du personnage.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Décor** (Environment) | Le lieu où se passe l'action : sans lui, le personnage flotte dans le vide. | un personnage dans le vide → un lieu où il vit | Construis un vrai décor : une place de village enneigée, avec un avant-plan, un lieu d'action et un fond. |
| **Échelle** (Scale reference) | Mettre un objet de taille connue à côté d'un autre pour qu'on sente s'il est minuscule ou immense. | impossible de savoir la taille → il est gigantesque, ça se sent | Donne l'échelle : place un personnage minuscule au pied du sapin et filme d'en bas pour qu'il paraisse immense. |
| **Herbe et vent** (Grass & wind) | Des milliers de brins qui se penchent ensemble par vagues : le décor se met à vivre. | un sol figé → des vagues de vent dans l'herbe | Ajoute de l'herbe instanciée et un vent en rafales qui passe en vagues, avec de petites différences entre les brins. |
| **Dispersion** (Scattering) | Semer automatiquement cailloux, arbres ou touffes au hasard, avec des tailles et des angles variés. | trois objets bien rangés → un semis naturel et varié | Disperse cent cailloux et vingt sapins au hasard : tailles et rotations variées, rien sur le chemin. |
| **Habillage de décor** (Set dressing) | Les petits objets qui racontent qu'on vit là : une tasse, des traces, un gant oublié. | une pièce vide et neuve → une pièce habitée | Habille le décor : des objets qui racontent une histoire, un peu de désordre, jamais deux fois le même. |
| **Perspective atmosphérique** (Aerial perspective) | Plus c'est loin, plus c'est pâle et bleuté : l'air lui-même donne la profondeur. | tout semble à la même distance → le lointain pâlit, on voit loin | Ajoute une perspective atmosphérique : chaque rangée de montagnes plus claire et plus bleue que la précédente. |
| **Relief du terrain** (Terrain heightmap) | Un sol créé à partir d'une image en niveaux de gris : le blanc monte, le noir descend. | un sol plat comme une table → collines et vallée | Génère le terrain à partir d'un bruit : collines douces, une vallée au centre, plat là où marche le personnage. |
| **Eau** (Water) | De petites vagues, le reflet du ciel et un bord d'écume : les trois ensemble font croire à l'eau. | une plaque bleue → vagues, reflets, écume | Fais une eau crédible : deux vagues qui se croisent, reflet du ciel plus fort au loin, écume au bord. |
| **Ciel** (Sky / skybox) | Le dégradé, les nuages et les étoiles qui entourent la scène et donnent l'heure. | un fond uni → un ciel qui donne l'heure | Peins un ciel de nuit d'hiver : dégradé du bleu profond au vert, étoiles, un voile d'aurore qui ondule. |
| **Météo** (Weather particles) | Neige, pluie ou feuilles : des centaines de particules qui tombent et réagissent au vent. | un air immobile → il neige sur trois plans | Fais tomber la neige sur trois profondeurs : gros flocons flous devant, petits flocons derrière, un peu de vent. |

## Personnage et rig

Un corps qui se tient, se plie et regarde.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Squelette** (Rig) | Des os et des articulations cachés dans le personnage : on bouge les os, le corps suit. | une statue qu'on déplace → des articulations, il bouge | Donne un squelette au personnage : bassin, colonne, tête, bras et jambes, avec coudes et genoux qui plient dans le bon sens. |
| **Skinning** (Skin weights) | Dire à chaque point de la peau quel os il suit, et de combien, pour que les plis soient souples. | le coude casse → le coude se plie en souplesse | Peins les poids de peau sur les coudes et les genoux : la transition doit s'étaler sur trois centimètres. |
| **Cinématique inverse** (Inverse kinematics (IK)) | Tu places la main ou le pied, et l'ordinateur plie le reste du membre tout seul. | la main passe à côté → la main reste sur l'objet | Utilise la cinématique inverse : les pieds restent collés aux marches et la main tient la rampe pendant qu'il monte. |
| **Collisions** (Collision detection) | Empêcher les choses de se traverser : une main s'arrête à la surface, un pied reste sur le sol. | le bras traverse la caisse → la main s'arrête dessus | Vérifie les collisions à chaque image : rien ne traverse rien, la main s'arrête sur la table, les pieds sur le sol. |
| **Proportions** | Le rapport entre la tête, le corps et les membres : il décide si le personnage est mignon, réaliste ou héroïque. | la même taille partout → des rapports choisis exprès | Fais un personnage de trois têtes de haut : grosse tête, petit corps, grandes mains, pour un style mignon. |
| **Expression** (Facial expression) | Yeux, sourcils et bouche qui changent ensemble : une émotion ne tient jamais sur un seul des trois. | un visage figé → une émotion se lit | Joue la surprise avec les trois : sourcils levés, yeux grands ouverts, bouche ronde, puis un petit recul de la tête. |
| **Synchronisation labiale** (Lip sync) | Caler la forme de la bouche sur les sons de la voix : fermée sur M, ronde sur O, ouverte sur A. | la bouche s'ouvre au hasard → la bouche forme chaque son | Synchronise la bouche sur la voix : une forme par son, fermée sur M, B et P, en avance d'une ou deux images. |
| **Regard** (Eye direction) | Là où vont les yeux : le spectateur regarde ce que le personnage regarde. | les yeux dans le vide → il regarde, et nous aussi | Les yeux partent en premier, puis la tête, puis le corps ; ajoute un clignement à chaque changement de regard. |
| **Ligne d'action** (Line of action) | Une seule courbe qui traverse tout le corps, de la tête au pied, et donne de l'élan à la pose. | une pose droite et raide → tout le corps suit une courbe | Reprends la pose autour d'une ligne d'action en C : du talon au bout des doigts, une seule courbe. |
| **Tissu** (Cloth simulation) | Écharpe, cape ou drapeau qui suivent le corps avec un temps de retard et retombent avec leur poids. | une écharpe en carton → elle flotte et retombe | Simule l'écharpe : accrochée au cou, elle suit avec du retard, flotte au vent et ne traverse pas le dos. |

## Animation

Ce qui fait croire que ça vit.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Images clés** (Keyframes) | Tu fixes les poses importantes, l'ordinateur calcule toutes les images entre les deux. | quatre poses, rien entre → les images entre sont calculées | Pose quatre images clés : attente, élan, sommet, réception. Montre-les-moi avant de calculer les images entre. |
| **Easing** | Accélérer au départ et ralentir à l'arrivée, au lieu d'avancer toujours à la même vitesse. | vitesse constante, robotique → ça démarre et ça freine | Mets un easing sur chaque mouvement : départ doux, arrivée amortie, jamais de vitesse constante. |
| **Anticipation** | Le petit mouvement en arrière avant une action : il prévient l'œil et donne de la force. | le coup part sans prévenir → il s'arme, puis ça part | Ajoute une anticipation de six images avant le coup : il recule, plie les genoux, arme le bras, puis frappe. |
| **Squash & stretch** | Un corps souple s'étire quand il va vite et s'écrase à l'impact, sans changer de volume. | une bille dure et sans vie → elle s'étire et s'écrase | Ajoute du squash and stretch à la balle : étirée en tombant, écrasée au sol, volume constant. |
| **Arcs** | Un membre vivant tourne autour d'une articulation : sa trajectoire est une courbe, pas une ligne droite. | la main file tout droit → la main décrit une courbe | Fais passer la main par un arc : vérifie sa trajectoire, aucune ligne droite, aucun point qui saute. |
| **Suivi** (Follow-through) | Quand le corps s'arrête, ce qui y est attaché continue un peu : cheveux, écharpe, pompon. | tout s'arrête d'un coup → l'écharpe finit le geste | Ajoute du suivi : quand il s'arrête, l'écharpe et le pompon continuent, dépassent, puis se calment. |
| **Cycle de marche** (Walk cycle) | Deux pas qui se répètent sans couture : le bassin monte et descend, les bras s'opposent aux jambes. | il glisse, les jambes raides → chaque pied se pose et pousse | Fais un cycle de marche : contact, descente, passage, montée ; les pieds ne glissent pas, les bras s'opposent aux jambes. |
| **Poids** (Weight) | Un objet lourd se soulève lentement, fait plier le corps et retombe vite : c'est le temps qui dit le poids. | soulevé comme du carton vide → il force, on sent les kilos | Fais sentir le poids : il plie les genoux, tire, le cadeau décolle en retard, le corps se penche à l'opposé. |
| **Repos animé** (Idle animation) | Même immobile, un personnage respire, bascule son poids et cligne des yeux. | un mannequin en vitrine → il respire, il cligne | Ajoute une animation de repos : respiration lente, léger transfert de poids, clignements irréguliers. |
| **Animer par deux** (Animating on twos) | Garder chaque dessin deux images de suite, soit douze poses par seconde : le grain du dessin animé. | 24 images fluides, froides → 12 poses tenues, style dessin animé | Anime le personnage par deux, douze poses par seconde, mais laisse la caméra bouger à pleine cadence. |
| **Boucle parfaite** (Seamless loop) | Une animation dont la fin rejoint exactement le début : on ne voit jamais la couture. | ça saute au raccord → impossible de voir le raccord | Fais une boucle parfaite de quatre secondes : chaque mouvement fait un nombre entier de tours, fin égale début. |

## Caméra et cadrage

Où l'on se place pour raconter.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Caméra de cinéma** (Cinematic camera) | Une caméra qui a une intention : elle avance, tourne ou suit pour montrer ce qui compte à ce moment-là. | une caméra de surveillance → elle avance et tourne avec l'action | Filme comme au cinéma : lente poussée vers son visage, léger décalage de côté, elle s'arrête quand il comprend. |
| **Focale** (Focal length) | Courte, elle élargit et déforme ; longue, elle resserre et rapproche le fond du sujet. | 24 mm : grand angle → 85 mm : visage juste, fond proche | Utilise un 24 mm pour le décor et un 85 mm pour les visages. |
| **Profondeur de champ** (Depth of field) | La zone nette de l'image : ce qui est devant ou derrière devient flou et l'œil va au bon endroit. | tout est net, l'œil hésite → le sujet net, le fond fondu | Profondeur de champ courte : point sur les yeux, guirlandes floues derrière en ronds de lumière. |
| **Dolly zoom** | La caméra avance pendant que le zoom recule : le personnage garde sa taille, le décor se déforme derrière. | un plan ordinaire → le décor s'éloigne derrière lui | Fais un dolly zoom : la caméra avance pendant que la focale s'élargit, le personnage garde la même taille. |
| **Valeur de plan** (Shot size) | La place du personnage dans le cadre : large pour le lieu, moyen pour l'action, gros plan pour l'émotion. | toujours le même cadre → large, moyen, gros plan | Enchaîne trois valeurs de plan : large pour le lieu, moyen pour le geste, gros plan pour la réaction. |
| **Règle des tiers** (Rule of thirds) | Couper l'image en neuf et poser le sujet sur une ligne plutôt qu'au milieu. | au milieu, sans tension → sur un point fort | Compose selon la règle des tiers : ses yeux sur la ligne du haut, le chalet sur le tiers droit. |
| **Contre-plongée** (Low angle) | Filmer d'en bas pour grandir le sujet ; filmer d'en haut, la plongée, le rapetisse. | à hauteur d'yeux, neutre → vu d'en bas, il domine | Filme-le en contre-plongée, caméra au ras de la neige : il doit paraître deux fois plus grand. |
| **Travelling** (Tracking shot) | La caméra se déplace avec l'action, sur des rails ou à côté du personnage, au lieu de pivoter sur place. | la caméra regarde passer → elle l'accompagne | Suis-le en travelling latéral à sa vitesse, avec des sapins qui passent au premier plan. |
| **Caméra portée** (Handheld camera) | De petits tremblements lents, comme si quelqu'un tenait la caméra : on se sent sur place. | un trépied parfait → quelqu'un tient la caméra | Ajoute un léger mouvement de caméra portée : lent, irrégulier, moins de deux degrés, jamais une vibration. |
| **Espace du regard** (Look room) | Laisser plus de place devant le visage que derrière : le personnage a où regarder. | le nez contre le bord → de la place devant lui | Laisse de l'espace devant son regard : décale-le du côté opposé à ce qu'il regarde. |
| **Parallaxe** (Parallax) | Quand la caméra glisse, ce qui est près défile vite et ce qui est loin bouge à peine : ça crée la profondeur. | tout glisse d'un bloc → chaque couche a sa vitesse | Sépare l'image en cinq couches et fais-les défiler à des vitesses différentes pendant le travelling. |

## Montage, rythme et image finale

Assembler les plans et finir l'image.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Raccord dans le mouvement** (Match on action) | Changer de plan au milieu d'un geste : l'œil suit le geste et ne voit pas la coupe. | le geste reprend de zéro → le geste continue, coupe invisible | Coupe pendant le geste : le bras part en plan large et finit en gros plan, sans le répéter. |
| **Plan de coupe** (Cutaway) | Un plan très court sur un détail, glissé au milieu d'une scène pour donner une information. | un seul plan, on rate le détail → le détail, puis la réaction | Glisse un plan de coupe d'une seconde sur la poignée qui tourne, juste avant sa réaction. |
| **Ralenti** (Slow motion / speed ramp) | Étirer le temps au moment fort, puis revenir d'un coup à la vitesse normale. | l'instant passe trop vite → le temps s'étire au bon moment | Fais une rampe de vitesse : normal, ralenti à 15 % pendant l'impact, puis retour d'un coup à la vitesse normale. |
| **Coupe sur le temps** (Cutting on the beat) | Changer de plan pile sur les temps de la musique : l'image et le son frappent ensemble. | les coupes tombent à côté → chaque plan tombe sur le temps | Cale chaque coupe sur un temps fort de la musique à 120 battements par minute : une coupe toutes les deux secondes, puis chaque seconde. |
| **Temps de pause** (Beat / hold) | Laisser une seconde sans action avant ou après le moment fort, pour qu'on ait le temps de le ressentir. | tout s'enchaîne, rien ne marque → une seconde suspendue, puis l'éclat | Avant la révélation, garde une seconde de silence et d'immobilité ; après, tiens le plan sur son visage. |
| **Règle des 180°** (180-degree rule) | Rester du même côté de la ligne qui relie deux personnages, pour que chacun garde sa gauche et sa droite. | ils changent de côté à la coupe → chacun garde sa place | Respecte la règle des 180 degrés : toutes les caméras du même côté de la ligne entre les deux personnages. |
| **Fondu enchaîné** (Cross dissolve) | Une image disparaît pendant que la suivante apparaît : on comprend que du temps a passé. | une coupe sèche → la nuit se fond dans le matin | Passe de la nuit au matin par un fondu enchaîné d'une seconde et demie, chalet au même endroit dans les deux plans. |
| **Étalonnage** (Color grading) | Le réglage final des couleurs de toute l'image : contraste, teinte des ombres, teinte des lumières. | l'image brute, terne → ombres froides, lumières dorées | Étalonne l'image : ombres vers le bleu-vert, lumières vers l'or, un peu plus de contraste, peau naturelle. |
| **Vignette** | Assombrir doucement les bords de l'image pour ramener l'œil au centre. | l'œil part dans les coins → les bords s'effacent | Ajoute une vignette légère, à peine visible : 20 % plus sombre dans les coins, jamais sur un visage. |

## Impact et effets

Quand un geste doit se sentir.

| Mot | Ce que c'est | Avant → après | Phrase à dire |
|---|---|---|---|
| **Hit stop** | Figer l'image quelques centièmes de seconde pile au contact : le coup paraît deux fois plus fort. | le coup passe à travers → l'image se fige, ça cogne | Ajoute un hit stop de quatre images au contact, puis repars d'un coup à pleine vitesse. |
| **Tremblement de caméra** (Camera shake) | Secouer la caméra au moment du choc, très fort puis de moins en moins. | le choc ne pèse rien → le sol tremble avec le coup | Secoue la caméra à l'impact : fort pendant deux images, puis amorti en un tiers de seconde. |
| **Image d'impact** (Impact frame) | Une ou deux images presque noir et blanc, très contrastées, glissées pile sur le coup. | le contact, comme les autres → un éclair noir et blanc | Sur LE plus gros coup seulement, glisse deux images d'impact : noir et blanc, silhouettes, traits qui partent du choc. |
| **Lignes de vitesse** (Speed lines) | Des traits qui filent autour du sujet, ou vers lui, pour dire que ça va très vite. | il court, sans vitesse → les traits filent, ça fonce | Ajoute des lignes de vitesse vers le point d'arrivée, fines, irrégulières, seulement pendant l'accélération. |
| **Smear** (Smear frame) | Étirer la forme d'un objet sur une seule image pour montrer tout le chemin qu'il vient de faire. | le bras saute d'un point à l'autre → la forme s'étire en chemin | Sur l'image la plus rapide du geste, étire le poing en smear : une seule forme allongée, une image, pas plus. |
| **Flou de mouvement** (Motion blur) | Ce qui va vite laisse une trace floue, comme sur une photo prise trop lentement. | des images nettes qui sautent → la vitesse étire l'image | Active le flou de mouvement, obturateur à 180 degrés : net à l'arrêt, étiré seulement quand ça va vite. |
| **Onde de choc** (Shockwave) | Un anneau qui s'ouvre très vite depuis le point d'impact et soulève ce qu'il traverse. | le coup s'arrête au point de contact → l'énergie se propage | À l'impact, fais partir une onde de choc au sol : un anneau rapide qui s'efface, la neige se soulève sur son passage. |
| **Débris** (Fracture / debris) | L'objet se casse en morceaux de tailles variées qui volent, retombent et restent au sol. | l'objet disparaît d'un coup → il éclate, les morceaux retombent | Casse la caisse en vingt morceaux de tailles variées : ils partent du point d'impact, rebondissent une fois et restent au sol. |
| **Aura et éclairs** (Aura & lightning) | L'énergie rendue visible : une flamme colorée autour du corps, des arcs qui claquent. | il est fort… paraît-il → l'énergie se voit | Entoure-le d'une aura dorée qui monte comme une flamme, avec de petits éclairs brefs et la neige qui se soulève. |
| **Bloom** | Un halo doux qui déborde des zones très lumineuses, comme si la lumière éblouissait un peu. | des ampoules peintes → elles éclairent vraiment | Ajoute un bloom léger sur les guirlandes et les fenêtres seulement : la peau et la neige ne doivent pas briller. |
