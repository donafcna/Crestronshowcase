# Villa FTV — recette après publication, 28 novembre 2026

Version 2.3.42, commit be1b2aa. Aucun changement au site publié pendant cette recette.

## Vérification directe sur Vercel

Parcours réel par les commandes de la GUI smartphone en Mode Scène : 17 pièces + vue générale affichées. OFF/TOTAL essayés dans chaque pièce. Sources SKY Q visibles sur les 14 TV/projections (pièces 1 à 11, 14 à 16). Piscine, sauna et local technique sans TV photographiée : non applicable. Rideaux fermés vérifiés sur les pièces 1 à 7, 9 à 11 ; le cinéma sans fenêtre ne montre pas d'occultation. Montée/descente volet et store, ouverture/fermeture rideaux et arrêt TV contrôlés dans le salon. Les trois familles de moteurs n'ont pas été testées individuellement dans chaque pièce. Aucun avertissement/erreur de console capturé. Dialogue de choix audio dans Suite invités traité normalement, pas un échec TV.

Les captures du navigateur montrent les effets attendus : ambiance OFF/TOTAL, fenêtre occultée, programme automobile et écran noir après arrêt. Pas de validation des circuits individuels ni de matériel Crestron.

## Fluidité — méthode et limites

La lecture de performance n'étant pas disponible directement par l'outil navigateur, une sonde locale temporaire a servi les fichiers réellement téléchargés de crestrongui.vercel.app. Aucun remplacement par le build local, aucune publication. Une seule page animée à partir de la deuxième mesure. Mesures au format 1280 × 720, fenêtres de 3 secondes avec navigation puis TOTAL ; la première mesure inclut un autre onglet actif.

22 mesures dans performance.json. Cadence généralement 29,6–30,3 i/s. Témoin sans moteur graphique : 29,95 i/s, p95 33,5 ms : plafond propre à ce navigateur de test, pas une preuve d'une limite de Villa FTV à 30 i/s sur les appareils des visiteurs. Ne pas réutiliser les anciennes mesures locales de 60 i/s comme résultats en ligne.

Pic à 417,5 ms lors de la première visite de la suite parentale ; deux répétitions à environ 30,2 i/s, max 33,8 et 34,2 ms. Quelques premières transitions à 65–67 ms. Cause du pic non attribuée : chargement, décodage ou charge de l'environnement restent à distinguer. Pas de garantie de fluidité parfaite à froid. Aucun échec de texture ni erreur JS sur le parcours instrumenté.

Les scripts de sonde et proxy restent dans test-results (ignoré Git). Serveurs temporaires arrêtés à la fin. Rapport local, non committé ni publié.
