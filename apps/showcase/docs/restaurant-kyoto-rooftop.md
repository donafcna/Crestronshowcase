# Kyoto Rooftop — restaurant 3D

Version 2.2.0, 26 septembre 2026.

Le projet Sushi Bar Kyoto devient un restaurant gastronomique de trois niveaux inspiré des deux références visuelles fournies par Donatien : une salle sombre avec bar architectural et un restaurant isométrique avec rooftop. La maquette reste une création conceptuelle originale et ne reproduit pas un bâtiment réel.

La maquette devient Kyoto Gardens, un ensemble paysager d'environ 88 × 53 unités, soit plus de quatre fois l'emprise de la première étude. Quinze pavillons remplacent le volume rectangulaire : formes rondes, ovales, hexagonales, triangulaires, en L, en éventail, en croissant et en îlots, reliées par trois promenades. Chaque pavillon combine une architecture, une implantation de mobilier et une couverture différentes. Il reçoit au minimum quatre tables, seize chaises, huit balises au sol, huit appliques et plusieurs sources de plafond.

Chaque choix du GUI possède un cadrage de caméra propre et isole visuellement le pavillon ciblé. La molette descendante revient au domaine complet ; la molette montante retourne à la dernière zone. Le GUI pilote aussi cinq scènes et les circuits des tables, du bar, des pergolas et des plantations.

Le fond 3D est réservé au support Smartphone. Dalle TSW, Tablette et autres grands supports conservent la vidéo d'arrière-plan. Le modèle est procédural et optimisé pour la démonstration web ; il ne constitue pas une étude architecturale.

Vérification locale : compilation et lint réussis, quinze architectures et quinze caméras distinctes, mobilier minimum par zone, éclairages de sol/mur/plafond, emprise, isolation des pavillons, deux sens de molette, scène Rooftop, synchronisation lumineuse, présence de la vidéo sur Dalle et Tablette, absence d'erreur navigateur.

## 27/09/2026 — Architecture extérieure et cadrages, vitrine 2.2.4

La vue générale devient un domaine fermé et paysager : enceintes minérales, façades vitrées, toitures complètes, pergolas, bassin, plantations, promenades balisées, appliques, bandeaux de rive et lanternes sur poteaux. Les coordonnées des quinze pavillons utilisent désormais correctement les axes hauteur et profondeur, ce qui supprime les salles enterrées ou flottantes et les artefacts de sol associés.

La Cave à vins reçoit deux grands rayonnages remplis de bouteilles et des tables de dégustation. Le Salon privé, la Salle signature, le Teppanyaki, le Lounge, la Galerie, le Belvédère et la Terrasse disposent de compositions dédiées. Le Lounge comprend cinq canapés, plusieurs tables basses, lampadaires et un bar. Pour les quinze vues rapprochées, les toitures, façades, enseignes, toiles et bandeaux susceptibles de masquer la pièce sont retirés. Chaque caméra surplombe l'espace et conserve au moins quatre tables visibles.

Restaurant ouvre désormais le support Smartphone par défaut avec la maquette 3D. Les grands supports conservent leur vidéo.

## 27/09/2026 — Façade frontale et éclairages par zone, vitrine 2.2.5

La vue générale regarde désormais le domaine depuis l’entrée principale. Le jardin et les clôtures reçoivent un réseau dense d’appliques, lampadaires, lanternes, spots de sol et balises de cheminement. L’interface ajoute « Extérieur » aux zones, avec quatre circuits et cinq scènes dont « Tout allumé ». Chacune des quinze pièces possède aussi ses propres circuits de suspensions, appliques et corniches, spots plafond et balises décoratives. Les réglages sont indépendants : modifier l’extérieur ou une pièce ne change pas les autres zones.

La vue extérieure 2.2.6 rapproche la caméra au maximum utile : le domaine remplit maintenant le cadre disponible tout en conservant la façade, les clôtures et les lampadaires entièrement visibles.

## 27/09/2026 — Sols visibles dans les vues rapprochées, vitrine 2.2.8

Les quinze cadrages de zone sont relevés pour offrir une vue plongeante plus lisible. Chaque espace reçoit un socle de sol clairement délimité sous son architecture propre. Un contrôle géométrique vérifie désormais que les quatre coins du sol restent visibles pour chaque vue zoomée.

## 27/09/2026 — Cadrages rapprochés maximum, vitrine 2.2.10

Les quinze caméras de zone utilisent désormais tout l’espace libre entre le smartphone et le sélecteur de supports. Chaque cible et chaque distance ont été recalculées individuellement afin de conserver le sol dans le cadre tout en rapprochant au maximum le mobilier.

## 25/12/2026 — Décors photo : vue globale et seize zones, vitrine 2.3.78

Sur Smartphone, la maquette 3D laisse la place à dix-sept photos dynamiques : la vue globale du bâtiment, l’Extérieur et les quinze pavillons. Chaque vue réunit deux images générées au même cadrage (lampes éteintes et allumées) et trois cartes de lumière, recomposées en WebGL par `src/components/restaurantPhoto.js` : les quatre circuits du GUI agissent chacun sur leurs luminaires, avec une gradation progressive. Pluie et feuillage mobile (pas de pluie sur le Rooftop) ; tout est immobile si le système demande moins d’animations.

La page s’ouvre sur la vue globale, bâtiment entièrement illuminé (extérieur en « Tout allumé », pavillons en « Accueil », voir `openingScene`) ; la démo automatique y revient après la fermeture. Choisir une zone affiche sa photo ; molette descendante : vue globale ; molette montante : retour à la zone. Dans la vue globale, l’extérieur suit ses quatre circuits et chaque groupe de fenêtres suit l’éclairage d’un pavillon (`ROOMS`, `pieces.png`) ; Jardin suspendu, Rooftop et Pergola sont sur le toit.

Trois photos au plus restent en mémoire. La maquette 3D n’est plus chargée, sauf en secours si une photo ou WebGL est indisponible ; `scripts/test-restaurant-3d.mjs` la teste en bloquant les photos.

Ajouter ou retoucher une vue : `scripts/prepare-kyoto-photos.py` (positions des luminaires par zone) et `scripts/prepare-kyoto-photo.py` pour la Salle vitrée, puis `PHOTO_ZONES`. Originaux 1344 × 756 hors dépôt, dans les fichiers du projet Claude (`decors-3d/kyoto-originaux/`). Images d’illustration : aucun lieu réel.
