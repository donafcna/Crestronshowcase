# M/Y Jewel — lumière naturelle, 2.3.47

## Lumière naturelle et conservation des éclairages

`daylight-checks.json` : 31 contrôles sur dix espaces. Les deux motorisations passent réellement par 0, 25, 50, 75 et 100 % via les curseurs du GUI ; la luminance de la photo baisse à chaque palier. Les réglages des rubans (37 %) et spots (68 %) restent constants. Une mesure avant/après extinction électrique, occultations ouvertes puis fermées, compare la contribution des sources sur les pixels éclairés : elle conserve leur contribution, au lieu de multiplier toute la photo par un filtre sombre. Les pixels extérieurs de référence restent identiques. L'arrêt en cours d'ouverture immobilise le niveau de jour.

`fallback/daylight-fallback.json` : même contrôle sur le salon avec WebGL volontairement désactivé. `lighting-extra.json` : quatre contrôles, blanc chaud/froid et OFF avec occultations fermées, en WebGL puis Canvas. Les niveaux et couleurs électriques restent indépendants de la transmission du jour. Les petits écarts de contribution mesurés viennent notamment de la quantification RGB 8 bits ; ce n'est pas une calibration photométrique.

## Qualité et captures

- `gui-checks.json` : 270 vues sur trois formats et trois thèmes, sans débordement.
- `host-checks.json` : 40 contrôles des supports et modes hôtes applicables ; le plein écran brut séparé ne s'applique pas au smartphone.
- `accessibility.json` : 39 vues, contraste DOM, cibles de 40 px, absence de son.
- `before-after-daylight.jpg` : trois thèmes en colonnes ; les occultations sont fermées et les mêmes spots restent à 100 % dans les deux captures.
- `all-rooms-contact.jpg` : lumière naturelle avec occultations ouvertes, à 50 % et fermées, rubans 37 % et spots 68 %.
- `fallback/` : captures et mesures sans WebGL.

La composante naturelle seule est atténuée. Les fenêtres, la mer et les TV restent protégées, les encadrements intérieurs s'assombrissent. Les textiles suivent aussi l'ambiance. La transmission des deux occultations se multiplie, avec un minimum de présentation : 24 % pour l'intérieur, 55 % au pont arrière, 82 % au Beach Club. Le rendu des ponts reste celui d'espaces ouverts. Ces valeurs sont des choix visuels, pas une mesure de lumière réelle. Le moteur d'occultation et les réglages d'éclairage sont conservés ; aucun matériel commandé.

Build et lint passent ; les avertissements historiques sont conservés dans `lint.log`. CH5Z, CPZ slot 1 et LPZ slot 2 non modifiés.


## Publication vérifiée — 2.3.47

Commit applicatif `981f15a3`, déploiement Vercel `dpl_HpKSd6Evp7ws8TDfTBjKs2QTKVUo` READY. Sept fichiers servis correspondent octet pour octet aux blobs Git (`production-assets.json`). Dix contrôles publics sur salon, cinéma et Beach Club passent : progression, pixels extérieurs conservés, contribution électrique préservée, maintien à l'arrêt. Aucune erreur navigateur (`production-daylight.json`). Les 31 contrôles locaux couvrent les dix espaces ; les tests Canvas et chaud/froid avec occultations fermées passent également. Adresse : https://crestrongui.vercel.app/interfaces/yacht/my-jewel/phone.
