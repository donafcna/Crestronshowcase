# M/Y Jewel — éclairages Riviera

Révision 2.3.44. Implémentation le 28 novembre 2026, vérifications finales et publication le 29 novembre.

- `lighting-checks.json` : dix pièces, OFF/ON et deux circuits testés séparément aux niveaux 0, 25, 50, 75, 100. Lecture des pixels réellement produits par WebGL ; progression mesurée du contraste des sources et concordance avec les curseurs. Le niveau moyen de toute la photo est informatif : le soleil reste dominant.
- `lighting-extra.json` : blanc chaud/froid et extinction, WebGL puis Canvas forcé.
- `gui-checks.json` : 270 vues sur trois formats et trois thèmes, sans débordement.
- `host-checks.json` : 40 contrôles des quatre supports et modes hôtes, synchronisation et isolation du canal. Le contrôle historique `light-sync` porte sur l'ancien voile ; les nouvelles preuves de pixels sont dans `lighting-checks.json`. Le téléphone n'a pas de plein écran brut séparé.
- `accessibility.json` : 39 vues ; contraste DOM, cibles de 40 px, absence de son.
- `water-checks.json` : mouvement réel de l'eau dans les dix espaces, protections des côtes et éléments fixes, réduction des animations, absence de son.
- `before-after-themes.jpg` : thèmes en colonnes, même commande OFF. L'avant est reconstruit en masquant le nouveau moteur : photo initiale avec luminaires encore allumés.
- `all-rooms-contact.jpg` : OFF / LED seules / spots seuls pour les dix espaces.
- `provenance.json` : références OFF générées et fichiers sources.

Le rendu est une simulation visuelle. Les surfaces restent éclairées naturellement en journée ; les références OFF sont appliquées localement aux luminaires et plafonds, avec de légères différences photographiques possibles. Le mobilier conserve sa photo d'origine et des variations diffuses. Les fenêtres, écrans et pixels de mer sont protégés. Aucun équipement physique n'est commandé.

Build et lint passent ; les avertissements historiques du dépôt sont conservés dans `lint.log`. CH5Z, CPZ slot 1 et LPZ slot 2 : non concernés.


## Publication vérifiée — 29 novembre 2026

Version 2.3.44, commit applicatif `66693c5f`, déploiement Vercel `dpl_FLR7MruhaziY3FKRoH3bxKcAhbXR` READY. URL : https://crestrongui.vercel.app/interfaces/yacht2/my-jewel/phone. Les 16 fichiers contrôlés correspondent octet pour octet aux blobs Git (`production-assets.json`). Les 30 contrôles des dix pièces passent en production, aucune erreur navigateur (`production-lighting.json`). La première passe avait signalé une ancienne référence CSS au plan de Villa Stark : requête supprimée, sans importer d'image de villa dans le yacht. Le rapport initial est conservé pour la traçabilité.
