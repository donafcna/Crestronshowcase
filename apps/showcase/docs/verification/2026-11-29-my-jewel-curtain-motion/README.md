# M/Y Jewel — rideaux ivoire perle, 2.3.56

Le nombre de plis matériels reste constant dans chaque vitrage. Leurs sommets sont reprojetés à partir de la position réelle du moteur : largeur = 8 % + 92 % × fermeture. Les plis se regroupent côté droit à l’ouverture, et se déploient à la fermeture. Un léger espacement irrégulier fixe évite un accordéon parfaitement uniforme. La palette, la trame fixe et les reflets ivoire perle sont conservés. Décision de rendu : paquet visible de 8 % à ouverture complète, également dans le GUI.

- `curtain-motion.json` : quatre pièces, neuf positions aller-retour, nombre constant de plis, compression monotone, retour aux mêmes sommets et arrêt stable en position intermédiaire. Le test attend la fin du trajet du curseur avant de tester un nouveau mouvement.
- `textile-stability.json` : mouvement des rideaux, fréquence rAF mesurée et raster SVG stable au repos. Mesure indicative sur cette machine ; ce n’est pas une mesure de la fréquence moteur (32 ms).
- `daylight-checks.json` : six contrôles Dining/Master, lumière naturelle progressive et contribution électrique conservée.
- `gui-checks.json` : 270 vues ; `host-checks.json` : 40 cas ; `accessibility.json` : 39 vues. Aucun scroll, débordement ni erreur signalés par ces scripts. Le contraste automatisé porte sur les fonds solides, avec inspection visuelle complémentaire des captures.
- `before-after-themes.jpg` : comparaison à 35 % dans les trois thèmes. Les sources précédentes SVG/CSS/JS sont interceptées dans le navigateur pour les captures avant, sans mutation du site.
- Captures des quatre pièces à 0, 25, 50 et 100 %.

Build et lint passent ; avertissements historiques conservés dans les logs. Les coordonnées et contours des vitrages, les stores bateaux et les moteurs existants sont conservés. Aucun matériel, CH5Z, CPZ slot 1 ou LPZ slot 2 modifié. Réalisation SVG/CSS native, aucun média externe.

Production vérifiée : 2.3.56, commit 8eaa4a14, déploiement dpl_CDVdg1iZ7H8LcL8cTzTYoF2FyKsC READY. Les quatre sources publiques correspondent aux objets Git par SHA-256. Le contrôle Dining en ligne passe aux neuf positions aller-retour ainsi que l’arrêt intermédiaire, sans erreur console.
