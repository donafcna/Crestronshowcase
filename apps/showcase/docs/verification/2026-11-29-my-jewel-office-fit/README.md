# M/Y Jewel — arrondis du bureau capitaine, 2.3.52

Le contour fixe du vitrage du bureau suit les joints photographiques, avec des courbes cubiques dans les coins. La toile et sa barre basse partagent ce clip. Les coins haut gauche et bas gauche ne recouvrent plus l'arrondi du cadre. Le contour est commun au store bateau et au blackout.

`before-fit.json` reproduit les coins remplis par l'ancien rectangle. `after-fit.json` rasterise le SVG réellement dessiné après fermeture depuis le GUI : cinq points intérieurs couverts, huit points de coins extérieurs transparents, sur deux occultations et cinq formats d'écran. Les dix contrôles passent. Les commandes d'ouverture sont exécutées jusqu'à zéro entre les deux occultations. `before-roman-detail.png` et `after-roman-detail.png` montrent les deux coins gauches dans le même cadrage ; `before-after-themes.jpg` compare les trois thèmes en colonnes.

`dining-regression/after-fit.json` vérifie que les contours du carré restent corrects après mutualisation du clip. `daylight-checks.json` vérifie la progression de lumière naturelle, les pixels extérieurs et les réglages électriques sur le bureau. `gui-checks.json` couvre 270 vues, `host-checks.json` 40 cas des supports et modes applicables, `accessibility.json` 39 vues. Pas de plein écran brut séparé sur smartphone. Build et lint passent ; avertissements historiques conservés dans `lint.log`.

Aucun changement au moteur de déplacement, aux autres coordonnées de vitrages ou au matériel.

Le masque de lumière naturelle réutilise les contours arrondis : les coins du cadre restent des surfaces intérieures, sans triangle artificiellement éclairé. Les six contrôles de lumière sur Office et Dining passent, contribution électrique conservée.


## Publication vérifiée — 2.3.52

Sources `93fcd87d`, déploiement Vercel `dpl_BWW4PnE4MMEKHZApU4q4H7C3ePBF` READY. Index, géométrie et moteur de lumière identiques aux blobs Git (`production-assets.json`). Les dix contrôles du store et du blackout passent en ligne, sans erreur navigateur (`production-fit.json`). `public-roman-detail.png` montre les deux coins gauches de la version publique.
