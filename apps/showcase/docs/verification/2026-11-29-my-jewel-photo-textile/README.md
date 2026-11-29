# M/Y Jewel — tissu dans la scène photo, 2.3.59

Stores bateaux et rideaux ivoire perle : fils fins irréguliers, petites fibres, grain fixe et modulation douce de lumière sur la hauteur. Les reflets des plis varient légèrement pour éviter la répétition uniforme. La graine des fibres ne change pas pendant le déplacement.

Décision de rendu : trame fine (grain 0,16), préférée à la variante plus texturée (0,28), comparées dans les détails Living et Office. Les variantes sont réalisées dans le navigateur seulement. Rendu SVG natif, aucun média extérieur ni génération d’image.

- `scope-preserved.json` : géométrie, fonction de déplacement, app.js et jewel.css inchangés. Le GUI, y compris ses aperçus de tissus, reste identique.
- `textile-stability.json` : les quatre pièces à rideaux, fréquence rAF indicative de la machine de contrôle et raster stable au repos.
- `office-fit/after-fit.json` et `dining-fit/after-fit.json` : vingt contrôles de contours sur cinq tailles, stores et occultations.
- `gui-checks.json`, `host-checks.json`, `accessibility.json` : 270, 40 et 39 vues/cas. Le contraste automatisé couvre les fonds solides ; inspection visuelle complémentaire des captures.
- `before-after-themes.jpg` : salon, rideau fermé, trois thèmes. La source précédente est interceptée dans le navigateur pour la capture avant. `before-shade-scene.js.txt` conserve cette source.
- Détails Living/Office : variantes `fine` retenue et `textured` ; captures des stores Office/Dining à 75 %.

Build et lint passent avec les avertissements historiques des logs. Aucun CH5Z, CPZ slot 1, LPZ slot 2 ou matériel modifié.

Production : version 2.3.59, commit e600021a, déploiement dpl_5hC8c8nj39NFy5v1ZEneNVeXcB4w READY. Quatre sources publiques conformes par SHA-256 ; captures de détail Living (rideau) et Office (store bateau) réalisées en ligne sans erreur console.
