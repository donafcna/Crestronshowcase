# Cuisine — végétation et mur fixe

Le masque navigateur est distinct du média H.264 : le mur en pierre, les montants et les troncs sont exclus avec une marge de sécurité. Les zones exclues affichent la photo d’origine, sans bruit de compression animé.

Les groupes de feuilles suivent un vent commun avec décalage de réponse et petites variations locales. Courbes cubiques périodiques irrégulières sur 48 secondes ; amplitude horizontale maximale 3,6 pixels à 720p, verticale 0,55 pixel. Le joint de boucle conserve la continuité de vitesse. Aucun déplacement du mur ou de caméra.

Contrôles : masque alpha des surfaces rigides, différence des pixels fixes avant compression, lecture effective du nouveau média dans le navigateur, mesures du feuillage et de la stabilité après composition, build/lint.

## Résultats locaux

Vidéo 48 s / 1152 images. Après composition : différence des pixels rigides = 0 ; mouvement du feuillage P90 = 1,27 px ; raccord de boucle P90 = 0,12 px. Dans le navigateur, captures séparées de six secondes : mur et panneau de bois strictement identiques ; feuillage différence moyenne 4,87 / 255. Lecture effective v5, masque PNG chargé, aucune erreur console. Les captures sont prises en 1440 × 1000.

## Publication

Commit 8f3c41df1b308000044d3e141ccedb359b1a3226 déployé READY. Média cuisine v5 de 48 s et masque alpha vérifiés sur le domaine public, lecture effective readyState 4. Voir production-playback.json.
