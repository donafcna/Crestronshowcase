# Suite parentale — brise observable

Gain horizontal et vertical multiplié par quatre par rapport à v5, sans accélération des rafales. Même vent partagé, ancrage des végétaux et masque rigide. Boucle de 48 s. Le nouveau média porte le suffixe v6 pour éviter de réutiliser la vidéo plus discrète en cache.

Objectif de contrôle : mouvement de feuillage P90 supérieur à 3,5 pixels à 720p, zones rigides identiques après composition ; observation au navigateur à l’échelle de la page, avec suivi séparé des cimes, des graminées et du massif inférieur.

## Vérification locale

Déplacement global du feuillage P90 : 4,78 px à 720p, contre 1,19 pour v5. Raccord de boucle : 0,147 px. Pixels rigides après composition : différence nulle.

Au navigateur, sans agrandir la page (1920 × 855), captures espacées de deux secondes : cime P90 6,72 px écran, graminées 3,94 px, arbuste 2,53 px. Troncs, montant, rocher et marches strictement identiques pixel par pixel. Lecture v6 active, masque rigide conservé, aucune erreur console. Build et lint validés.

## Production

Commit 63901d3c6be736dc79e6a5c81b2da6c04e094c0a déployé READY. Lecture effective de Master v6, 48 s, readyState 4, masque rigide actif et aucune erreur console. Vidéo publique identique au fichier contrôlé localement (SHA-256 129b9e119b9826741881c3d0a6a83b853976ddc668d2bf66f65b1aae318a2629). Comparaison des captures publiques : troncs, montant, pierre et marches identiques ; cime, graminées et arbuste évoluent.
