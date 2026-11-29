# Vue générale Villa FTV — végétation animée, 29 novembre 2026

Candidat local 2.3.43, non publié. Même principe que Villa Stark : masque végétal et verrouillage des structures. Ici le déplacement est effectué par le shader existant, sans vidéo, sans nouveau contexte WebGL ni boucle d'animation. Photographies approuvées intactes, commandes GUI inchangées.

## Rendu

Arbres proches, forêt distante, haies, massifs fleuris, plantes en pots et gazon : phases décalées avec rafale commune. Déplacement maximum théorique des feuillages proches ~5 px dans la photo 1672×941 ; forêt distante atténuée, gazon ~0,3 px. Masque RGB de données ~86 Ko ; deux échantillonnages supplémentaires uniquement pour la vue extérieure. Même vent sur les images jour et nuit. Bâti, troncs repérés, murets et clôtures exclus ; dégagement progressif supérieur au déplacement près des attaches. `prefers-reduced-motion` désactive ce vent. Si le masque manque, la photo reste affichée sans vent. Texture partagée libérée à la fermeture.

## Vérification

Script reproductible du masque : scripts/villa-overview-foliage.py. Harnais scripts/verify-villa-foliage.html, à copier dans un build de test avec public/plan3d/villa-photo.js de be1b2aa nommé plan3d/villa-photo-before-wind.js. Aucun harnais livré dans public.

Comparaison GPU t=0/t=3, jour et nuit : zéro pixel modifié dans les cinq rectangles témoins toit, façade/garage, Pool House, clôture et tronc. Mouvement détecté dans arbres, haies, fleurs, gazon et plante en pot. Ces échantillons ne constituent pas une segmentation exhaustive de chaque élément rigide. mask-review.jpg montre le premier tracé (les clôtures latérales ont ensuite reçu une protection supplémentaire).

Deux passages avant/après : ~59,9–60 i/s, trois appels de rendu des deux côtés ; p95 après 16,9 ms. GUI complète : extérieur 60,08 i/s, entrée Salon + TOTAL 59,52 i/s (pic initial 50 ms), retour extérieur 60,16 i/s. Aucun avertissement ni erreur de console. Mesures locales limitées à ce navigateur ; ne prouvent pas l'absence de pic au premier chargement sur tous les périphériques.

## Prévisualisation

http://127.0.0.1:4351/interfaces/residentiel/villa-gemini-frequencetv/phone — bouton Vue générale. Comparaison interactive : http://127.0.0.1:4351/verify-villa-foliage.html (Avant fixe / Après vent / Jour-nuit).
