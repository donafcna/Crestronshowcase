# Recette AV Channel

## Résultat local

77 contrôles réussis, aucune erreur JavaScript observée. Catalogue : 32 films, 39 versions. Les 39 médias ont été chargés et lus dans Chrome ; dimensions et durées comparées au catalogue. Lecture HTTP Range vérifiée (206).

Filtres des cinq catégories, recherche sans accents ni différence de casse, état vide, filtre portrait, tri alphabétique, lien profond, changement paysage/portrait, copie du lien, sous-titres WebVTT sans doublon avec les sous-titres incrustés, accès depuis le site et le catalogue tactile. Contraste au moins 4:1 et absence de débordement horizontal contrôlés sur ordinateur, mobile et pour les interfaces FR/EN/DE.

La grille ne déclenche aucun téléchargement MP4 et ne crée aucun lecteur avant l’ouverture d’un film. Le lecteur ne démarre pas le son automatiquement. Les tests de lecture sont effectués en mode muet.

Build réussi. Lint global terminé sans erreur, avec les avertissements existants du dépôt. Lint ciblé des nouveaux composants et scripts : aucun avertissement. Les premiers passages de recette ont nécessité deux corrections d’attente/sélecteur dans le script de test ; le test complet a ensuite réussi. L’affiche native du lecteur portrait a été séparée de la vignette 16:9 pour conserver une image de bonne taille avant lecture.

Page éditoriale autonome, un thème. Les matrices des thèmes/modes des GUI sont non applicables au canal ; leurs sources ne sont pas modifiées. La navigation vers les interfaces a été vérifiée.

Preuves : `local.json`, `desktop-catalogue.png`, `mobile-catalogue.png`, `mobile-lecture.png`. Les fichiers de la maquette et les originaux locaux ne sont pas remplacés.

## Publication

Contrôle du déploiement et des médias publics à effectuer après le push Git sur `main`. Les résultats de production sont conservés séparément des résultats locaux.
