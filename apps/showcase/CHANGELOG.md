# Journal M/Y Jewel

## 2.3.39 — 28 novembre 2026

Ajout du secteur Yacht2 et de M/Y Jewel : GUI Villa Stark, dix espaces de yacht, visuels originaux, mer et reflets animés, fonds synchronisés, trois thèmes, quatre supports et fiche trilingue. Corrections des dispositions téléphone et du contraste des boutons d’état. Voir `public/showcases/my-jewel/SOURCE.md` pour les limites visuelles.

## 2.3.40 — 28 novembre 2026

Riviera conservé. Dix vues individuelles plus détaillées, baie marine au cinéma, déformation continue de la mer en deux dimensions, reflets, profondeur et protections des éléments fixes. Photos et calages regroupés dans `scene-manifest.js` ; chargement isolé par pièce et réduction des animations respectée.


## 2.3.44 — 29 novembre 2026 — M/Y Jewel : luminaires synchronisés

Les dix espaces Riviera disposent de deux circuits photographiques indépendants : rubans LED et spots. OFF retire les sources lumineuses dans les plafonds et diffuseurs ; les curseurs font varier chaque circuit de 0 à 100 %, avec blanc chaud/froid. Dix références OFF générées, masques par pièce, surfaces diffuses et transition 260 ms. Rendu WebGL à la demande avec repli Canvas, cache limité à deux pièces ; fenêtres, mer et TV protégées. Simulation showcase uniquement, aucun changement CH5Z, CPZ slot 1 ou LPZ slot 2, aucun déploiement matériel. Sources et limites : public/showcases/my-jewel/SOURCE.md. Preuves : docs/verification/2026-11-28-my-jewel-lighting/.


## 2.3.45 — 29 novembre 2026 — M/Y Jewel : occultations, TV et secteur Yacht

### Stores et rideaux

Dix espaces équipés de deux motorisations indépendantes : store bateau/screen et blackout/rideau. Nouveau rendu SVG par vitrage en perspective, montants et silhouettes au premier plan protégés. Ouverture, fermeture, inversion, arrêt instantané et cible 0–100 % ; moteur commun à 6,5 s pour une course complète, une seule horloge pour les vingt motorisations. Les commandes globales et les scènes déplacent les occultations progressivement. Les positions restent synchronisées avec le fond et conservées lors des changements de pièce. Sur les ponts, les protections couvrent l'ouverture sous toiture (pont arrière) ou les portes vitrées du Beach Club ; elles ne couvrent pas la mer en plein air.

### Cadrage TV

Coins de la dalle recalibrés sur les photos du cinéma et du salon, projection perspective conservée, recalcul au redimensionnement ; les cadres restent photographiques. Vérification de l'inscription de l'image dans le verre sur cinq rapports d'écran.

### Navigation Yacht

M/Y Jewel rejoint le secteur Yacht aux côtés de M/Y Asteria. Suppression du secteur Yacht2 et de ses libellés ; redirection permanente des anciennes adresses `/interfaces/yacht2/...` vers `/interfaces/yacht/...`, requêtes conservées. Nouvelle adresse : https://crestrongui.vercel.app/interfaces/yacht/my-jewel/phone.

Preuves : docs/verification/2026-11-29-my-jewel-shades/. Showcase uniquement ; CH5Z, CPZ slot 1 et LPZ slot 2 non modifiés, aucun déploiement matériel.


## 2.3.47 — 29 novembre 2026 — M/Y Jewel : lumière naturelle et occultations

Les positions des stores et rideaux réduisent progressivement la lumière du jour, sans modifier les réglages ni la contribution des circuits électriques. Le shader décompose la photo en ambiance naturelle et lumière électrique, atténue la première, puis conserve les émissions, intensités et couleurs des spots et LED. Les vitrages, la mer et les TV sont protégés ; leurs encadrements intérieurs sont atténués avec la pièce. Le textile s'assombrit aussi. Les positions intermédiaires et l'arrêt immobilisent immédiatement la luminosité. WebGL et repli Canvas suivent la même composition.

Choix de démonstration : une toile bateau laisse passer davantage de jour qu'un blackout ou rideau ; la combinaison des deux multiplie leurs transmissions. Un remplissage de présentation maintient la lisibilité à fermeture complète : plancher de 24 % pour les intérieurs, 55 % au pont arrière, 82 % au Beach Club ouvert sur la mer. Ce sont des paramètres visuels, pas une étude photométrique. Aucun CH5Z, CPZ slot 1, LPZ slot 2 ou matériel modifié.

Preuves : docs/verification/2026-11-29-my-jewel-daylight/. Adresse : https://crestrongui.vercel.app/interfaces/yacht/my-jewel/phone.


## 2.3.51 — 29 novembre 2026 — M/Y Jewel : calage des trois vitrages du carré

Relevé des bords intérieurs de la photo Dining en pixels 1672 × 941. Les trois occultations suivent maintenant les joints des vitrages : limites hautes abaissées à leur place, bas gauche prolongé jusqu'au joint, bord droit du vitrage central recouvert. Un contour fixe avec angles arrondis contient la toile et sa barre de charge dans chaque vitrage, pour les stores bateau comme pour les rideaux. Les autres pièces et le moteur de déplacement ne changent pas. Les coordonnées sont aussi utilisées par le masque de lumière naturelle. Preuves : docs/verification/2026-11-29-my-jewel-dining-fit/. Aucun changement matériel ni archive Crestron.


## 2.3.52 — 29 novembre 2026 — M/Y Jewel : arrondis du bureau capitaine

Les occultations du bureau sont contenues dans un contour de vitrage à courbes cubiques, relevé sur les joints de la photo. Les angles haut gauche et bas gauche laissent désormais visibles les arrondis du cadre ; la barre basse suit le même clip. Le contour fixe utilisé pour le carré est réutilisé comme composant commun sans changer ses coordonnées. Les déplacements, les réglages électriques et la variation de lumière naturelle sont conservés. Preuves : docs/verification/2026-11-29-my-jewel-office-fit/. Aucun changement matériel.


## 2.3.54 — 29 novembre 2026 — M/Y Asteria : 38 vues photographiques

Publication autorisée par Donatien après validation de l’aperçu. Le yacht entier et les 37 espaces utilisent exclusivement des images photoréalistes, avec fondus et zoom par recadrage. Canvas 2D à la demande, cache limité à trois vues, bitmaps évincés fermés et chargements obsolètes annulés. GUI, scènes, couleurs et 40 circuits extérieurs conservés ; éclairage de démonstration par couches 2D. Aucun modèle 3D ou WebGL chargé pour Asteria. Les autres projets sont préservés. Prépublication : 13 contrôles fonctionnels, 342 cadrages et trois mesures locales à 59,888 i/s ; résultats historiques de la recette approuvée, vérifications de publication consignées séparément dans docs/verification/2026-11-29-yacht-photo-only/RELEASE.md. Showcase uniquement ; aucun CH5Z, CPZ slot 1, LPZ slot 2 ou matériel modifié.

## 2.3.55 — 29 novembre 2026 — M/Y Jewel : textile Riviera ivoire perle

Matière native SVG inspirée d'un lin-soie ivoire perle : micrograin déterministe, trame irrégulière discrète, reflet satiné léger, plis bateau à ombres douces. Les rideaux reçoivent des plis plus amples proportionnés à la largeur de chaque vitrage ; le blackout conserve une finition mate coordonnée. Les aperçus du GUI reprennent cette matière. Trois propositions comparées : ivoire perle (retenu par défaut), champagne plus brillant, pierre plus mat. Les variantes sont des captures de conception, sans ajout de sélecteur dans le GUI.

Géométries et fonction de déplacement identiques aux sources validées, contours de vitrages conservés, variation de lumière et réglages électriques inchangés. Grain fixe sans animation ; stabilité et fluidité vérifiées. Preuves : docs/verification/2026-11-29-my-jewel-textile/. Aucun média externe ni changement matériel.


## 2.3.56 — M/Y Jewel : plis des rideaux

Les plis du tissu ivoire perle se compriment avec le déplacement vers la droite et se déploient à la fermeture. Le nombre de plis reste constant ; un paquet de 8 % reste visible à l’ouverture complète. Les aperçus du GUI suivent la même compression. Arrêt et reprise utilisent la position moteur existante. Les stores bateaux, masques des fenêtres et réglages des éclairages sont conservés.


## 2.3.60 — 29 novembre 2026 — Villa Stark : cohérence des branches

Remplacement des déformations dépendantes de la couleur par des rotations de groupes de feuillage. Vent partagé, ancrages fixes et compositing du feuillage déplacé pour limiter les doubles contours. Dix vues, amplitude visible conservée et contrôles des références fixes.

## 2.3.59 — M/Y Jewel : texture textile dans la scène photo

Stores bateaux et rideaux ivoire perle : fils fins irréguliers, petites fibres et variation douce de lumière sur la hauteur. Les plis des rideaux ont des reflets moins répétitifs et des ombres plus douces. Modification du rendu photographique uniquement ; aperçus et commandes du GUI conservés.

