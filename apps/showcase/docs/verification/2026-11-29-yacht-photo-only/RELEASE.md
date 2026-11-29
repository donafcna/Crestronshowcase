# Publication M/Y Asteria — 29 novembre 2026

Version 2.3.54, intégrée sur la dernière branche principale dans un worktree isolé. Autorisation explicite de publication des 38 vues par Donatien. Seuls le viewer Asteria, ses intégrations GUI, assets et documentation sont inclus. Les expériences 3D précédentes et leurs scripts ne sont pas publiés.

Le README et les JSON de ce dossier décrivent la recette locale de la version approuvée avant cette demande de publication. Les nouvelles validations de publication seront ajoutées ici. Les 228 WebP de production (38 images × six couches) sont inclus. Les PNG originaux restent archivés dans le worktree de création ; les prompts et le script de préparation sont conservés dans ce dossier pour la traçabilité. Le script prepare.py conserve ses chemins de travail de création et ne fait pas partie du runtime.

Retour arrière : rétablir seulement les fichiers du lot Asteria par un commit Git et publier via main. Ne pas promouvoir une ancienne version globale qui effacerait des publications concurrentes. Déclencheurs : image manquante, commandes essentielles sans effet, ou erreurs empêchant la navigation.

CH5Z, CPZ slot 1 et LPZ slot 2 : non applicables, aucune modification ni installation matérielle.

## Candidat de publication

Build et lint réussis sur la dernière base main (`63901d3`). Les avertissements de lint historiques sont conservés dans le journal ; aucun échec. Nouvelle recette complète des 38 vues et commandes : `release-checks.json`, statut passed, 13 contrôles. Nouvelle mesure dans un contexte neuf : `release-performance.json`, trois passages de 20 s, moyenne 59,854 i/s, maximum 33,7 ms, zéro intervalle supérieur à 50,5 ms. Console erreur/avertissement vide (`release-console.json`). Mesure rAF locale à chaud, pas une garantie matérielle ou réseau.

La matrice de 342 cadrages de la recette approuvée est conservée sans être présentée comme réexécutée lors de cette publication ; le moteur et les 228 WebP sont identiques. Intégration locale Smartphone et visite intégrée tablette vérifiées de nouveau. Fiche FR/EN/DE et vignette du catalogue mises à jour avec les images ; captures de la vraie application jointes. Aucun changement de programmes matériels ou des simulateurs des autres projets.
