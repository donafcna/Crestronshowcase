# M/Y Jewel — textile Riviera, 2.3.55

Choix de conception : lin-soie ivoire perle, reflet satiné discret, grain très fin et plis souples. `textile-options.jpg` compare l'ivoire perle recommandé, le champagne plus brillant et le pierre plus mat. La matière perle est appliquée aux stores, rideaux et aperçus du GUI ; aucun sélecteur supplémentaire n'est introduit.

`before-after-themes.jpg` compare les trois thèmes ; `before-Office.jpg` / `after-Office.jpg` et `before-Dining.jpg` / `after-Dining.jpg` montrent les stores à 75 %. Les images avant sont reconstituées dans le navigateur par interception des sources SVG et CSS du commit indiqué dans `baseline.json`, conservées en `.txt` ; le site et les positions sont identiques. `curtain-pearl.jpg` montre le rideau coordonné. Les variantes ne sont appliquées que dans le navigateur de comparaison, pas dans le code de production.

- `geometry-motion-preserved.json` : blocs de coordonnées/projection et de déplacement identiques octet pour octet aux sources précédentes.
- `office-fit/after-fit.json` et `dining-fit/after-fit.json` : vingt contrôles de contours, deux occultations et cinq dimensions, aucun débordement des cadres validés.
- `daylight-checks.json` : six contrôles, lumière naturelle et contribution électrique conservées dans Office et Dining.
- `textile-stability.json` : trame stable entre deux rasterisations au repos, mouvement mesuré sur Office, Dining et Master.
- `gui-checks.json` : 270 vues ; `host-checks.json` : 40 cas des supports et modes applicables ; `accessibility.json` : 39 vues. Pas de plein écran brut séparé sur smartphone.

Build et lint passent, avertissements historiques dans `lint.log`. Réalisation SVG/CSS native ; aucun générateur d'image ni média externe utilisé. Le grain a une graine fixe et les motifs ne sont pas animés. Il s'agit d'un rendu textile, pas d'une référence de fournisseur. Aucun CH5Z, CPZ slot 1, LPZ slot 2 ou matériel modifié.

Production : version 2.3.55, commit 8e4dba4f, déploiement Vercel READY. Les trois sources publiques correspondent exactement aux objets Git (SHA-256). Captures Office et Dining sans erreur ; dix contrôles des arrondis Office en ligne passent, deux occultations sur cinq dimensions.
