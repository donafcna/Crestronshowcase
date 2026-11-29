# Salle à manger — troncs et vent cohérent

Le petit bouleau derrière la suspension et ses fourches sont exclus du calque animé, ainsi que les autres troncs, les montants, la pierre, le luminaire et le bouquet intérieur. Le masque alpha est combiné par intersection avec la géométrie des vitres et des objets au premier plan.

Les cimes et les massifs suivent un vent partagé à 88 %, avec seulement 12 % de variation locale et des retards de réponse limités à quelques images. Le mouvement n’utilise plus les phases sinusoïdales différentes en chaque point de la photo. Les zones fixes exposent la photo originale, sans bruit de compression vidéo animé. Boucle de 48 secondes, 24 images/s, amplitude limitée.

Les médias des autres pièces sont conservés ; la correction précédente de la cuisine reste incluse.

## Contrôles locaux

Après composition : pixels rigides identiques, mouvement feuillage P90 1,38 px ; raccord de boucle P90 0,105 px. Dans le navigateur : petit bouleau, tronc central, montant et suspension identiques pixel par pixel entre les captures, cime et graminées animées. Média v5 de 48 s chargé, masque combiné par intersection, aucune erreur console. Build et lint terminés avec succès (avertissements préexistants).

## Production

Commit 4fc79db81fdae35b6c5507ef99eda8ea338fe966 déployé READY. Lecture réelle du média Dining v5 sur le domaine public : durée 48 s, readyState 4, masque alpha actif combiné par intersection. Aucun message console d’erreur. Vidéo, masque et code servis identiques aux fichiers vérifiés localement. Les mesures pixel par pixel sont locales ; le navigateur public a été vérifié en lecture avec les mêmes médias et masques.
