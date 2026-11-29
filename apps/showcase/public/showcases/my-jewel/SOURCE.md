# M/Y Jewel — provenance et périmètre

Version initiale : 2.3.39. Révision Riviera : 2.3.40, 28 novembre 2026.

- Concept fictif créé pour Frequence TV, dans le secteur Yacht.
- GUI et moteur de simulation dérivés du GUI Villa Stark, base Git 14ae7ca3. Les fichiers de Villa Stark ne sont pas modifiés par ce projet.
- Visuels originaux générés avec l’outil intégré imagegen : `hero.png` pour la vue extérieure, et dix photographies individuelles `assets/room-<id>-hd.png` pour Living, Dining, Kitchen, Office, Cinema, Fitness, Entry, Master, Bedroom et Pool. Les anciennes planches `interiors.png` et `decks.png` sont conservées dans l’historique Git (`bbb69d11`), retirées des ressources publiques.
- Chaque vue individuelle mesure 1672 × 941 pixels. Les huit intérieurs remplacent des cellules d’environ 557 × 314 pixels : environ neuf fois plus de pixels par pièce. Les deux vues de pont sont désormais au bon format plein cadre, sans étirement vertical d’une demi-planche. Matières Riviera conservées : teck, ivoire, chêne clair et bronze, mer turquoise, côte méditerranéenne basse.
- Prompts, références historiques et fichiers générés : `docs/verification/2026-11-28-my-jewel-riviera-hd/prompts.json`.
- Aucun visuel de yacht réel ni de chantier naval n’est revendiqué. Le nom M/Y Jewel désigne ici un concept de démonstration.
- La mer est animée par un shader WebGL continu en deux dimensions : plusieurs directions et rythmes de houle, petits reflets lumineux, déplacement atténué à l’approche de l’horizon. Le masque propre à chaque image protège côtes, cadres et objets au premier plan. Un repli Canvas plus simple est prévu si WebGL n’est pas disponible. Le mode de réduction des animations fige l’eau. Seule la photo active est chargée pour son fond ; une image quittée ne peut pas réapparaître par-dessus la pièce suivante pendant le chargement.
- Le cinéma possède maintenant une baie marine ; les dix espaces disposent d’une zone de mer animée. `scene-manifest.js` rassemble les photos, horizons, polygones et emplacements des stores et TV.
- Éclairage (2.3.44) : dix références photographiques générées avec imagegen, `assets/room-<id>-all-off.png`, à partir des vues Riviera. Les plafonds et sources sont masqués ; les surfaces voisines conservent leurs détails via un rapport de luminance diffus. Les circuits rubans LED et spots varient indépendamment de 0 à 100 %, avec blanc chaud/froid et transition de 260 ms. Les fenêtres, la mer et les écrans sont exclus des masques. Le rendu utilise WebGL, avec repli Canvas ; deux pièces au maximum restent en cache. Cette simulation visuelle ne constitue pas une étude photométrique. Les références générées peuvent présenter de légères différences géométriques dans les régions de luminaires. Depuis la révision 2.3.45, les occultations utilisent des vitrages SVG en perspective et les TV possèdent des coins recalibrés.
- Éclairage, stores, climat, médias, sécurité et interphone sont simulés. Aucun matériel ni équipement de navigation n’est commandé.

## Direction retenue et historique

1. Riviera (confirmée par Donatien) : teck, ivoire, bronze, mer turquoise.
2. Grand Bleu : noyer, bleu nuit, mouillage en pleine mer.
3. Épure : chêne clair, verre, criques minérales.

## Architecture

Canal BroadcastChannel `my-jewel:<session>` distinct du canal Villa Stark. `app.js` porte le GUI et l’état ; `scene-manifest.js` définit les dix vues ; `marine-scene.js` anime les pixels de mer ; `jewel.css` définit les adaptations marines et les dispositions téléphone. Les composants hôtes reçoivent explicitement l’identifiant du projet.


## Occultations et écrans — 2.3.45

`shade-scene.js` définit les vitrages et les toiles de dix espaces. Les rideaux sont des textiles SVG plissés ; les stores bateau et blackouts descendent dans le plan du vitrage. Des masques protègent le mobilier ; des sélections de couleur limitées à des régions et silhouettes enregistrées extraient les objets de premier plan de la photo. Le masque du mobilier et les volumes textiles restent des approximations de démonstration. Sur les ponts, il s'agit de screens sous toiture ou devant la porte du Beach Club, pas d'une fermeture de la vue marine extérieure. `app.js` pilote une course de 6,5 secondes, l'arrêt, l'inversion et la cible en pourcentage avec une horloge commune. La restauration d'un ancien état sans le Beach Club est prise en charge. Le cinéma et le salon utilisent quatre coins de verre mesurés sur leur photo, avec un retrait de 1,2 % pour préserver la bordure.

Le journal TV et son affiche réutilisent les médias publics partagés dans `showcases/villa-stark/assets/video/`, avec des adresses absolues. Il s'agit du programme de télévision de démonstration, pas d'une vue de villa.


## Lumière naturelle — 2.3.47

La référence OFF et les champs de circuits distinguent une composante d'ambiance de la contribution électrique. L'atténuation due aux occultations est appliquée à l'ambiance seulement ; les émissions des spots et rubans, leurs intensités et leur correction de couleur sont recomposées sans cette atténuation. Les positions restent celles du moteur partagé, sans animation de luminosité retardée après un arrêt. Les vitrages enregistrés, zones marines et dalles TV sont exclus ; les encadrements et autres surfaces de la pièce sont inclus. Les textiles SVG suivent l'ambiance avec un faible remplissage lié aux éclairages. Le calcul est identique dans WebGL et Canvas. Transmissions de démonstration : bateau/screen `1 − 0,72 × fermeture`, occultant/rideau `1 − 0,96 × fermeture`, combinées, puis remplissage minimal de présentation (24 % intérieur, 55 % pont arrière, 82 % Beach Club). Ces choix conservent la lisibilité et le caractère ouvert des ponts ; ils ne mesurent pas un éclairement réel.


## Calage du carré — 2.3.51

`DINING_GLASS` dans `shade-scene.js` consigne les quadrilatères mesurés sur la photo source et les contours de vitrage arrondis en pixels. La projection de la toile suit ces quadrilatères ; un second clip fixe contient aussi la barre basse dans le verre, en préservant le joint noir et les montants. La lumière naturelle utilise les mêmes quadrilatères actualisés.


## Bureau capitaine — 2.3.52

Le vitrage du bureau possède un contour cubique arrondi en pixels photo, dans `GLASS_OUTLINES.Office`. La projection reste quadrilatérale ; ce contour fixe contient la toile et la barre basse. Le joint noir reste visible dans les coins haut et bas gauche. Les mêmes coordonnées de baie alimentent le masque de lumière naturelle.


## Textile Riviera — 2.3.55

Rendu inspiré d'un lin-soie ivoire perle, réalisé dans le SVG natif : micrograin `feTurbulence` à graine fixe 17, fibre fine irrégulière et gradient satiné discret. Les coutures sombres et le quadrillage visible sont remplacés par des plis bateau à relief doux. Les plis de rideaux sont proportionnés aux baies, environ un pli pour 23 pixels de photo. Le blackout est coordonné en ivoire mat ; les aperçus GUI suivent les mêmes teintes. L'ivoire perle est le choix de conception retenu par l'assistant ; champagne et pierre sont documentés comme variantes visuelles. Il ne s'agit pas d'une référence fournisseur ni d'un choix de tissu physique certifié. Aucun nouveau bitmap de production ou média externe n'est ajouté. La géométrie et le moteur de mouvement sont inchangés.


2.3.59 : affinement natif SVG de la matière dans la scène photo uniquement (stores bateaux et rideaux). Fils et fibres déterministes, sans média externe ni générateur raster ; aucune référence fabricant. GUI conservé.
