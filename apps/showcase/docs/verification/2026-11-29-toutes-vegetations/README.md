# Villa Stark 2.3.57 — végétation visible dans toutes les vues

## Pièces

Salons, salle à manger, cuisine, bureau, fitness, entrée, suite parentale, chambre d’amis et piscine : vent partagé, retards de réponse légers entre les groupes de branches, pieds des plantes ancrés, boucles de 48 secondes. Le média Master v6 déjà validé est conservé ; les autres vues ont de nouveaux médias de feuillage v6. Le cinéma ne contient aucune végétation visible : aucune déformation ajoutée à cette pièce.

Chaque vue utilise un masque alpha réservé aux feuillages, combiné à la géométrie des vitres et aux objets du premier plan. Les pixels des troncs, pierres, marches et montants restent photographiques, y compris après compression. Les bouquets et le mobilier intérieur restent fixes. La piscine possède désormais sa propre animation de végétation.

## Vue extérieure

Deux calques indépendants : ciel/eau du média existant, limités à un masque atmosphérique, et feuillage des arbres/fougères/massifs sur un nouveau média. Les anciens mouvements de végétation ne passent plus sous les nouvelles zones. La brume lente existante reste indépendante. Toiture, façades, troncs, rochers, marches et bordures exclus.

## Mesures des médias

Dix vues contrôlées après décodage et composition réelle avec leur alpha : différence des pixels fixes = 0 ; mouvement du feuillage P90 entre 3,55 et 5,75 px à 720p, avec des raccords de boucle inférieurs à 0,2 px. Les fichiers composition.json et les sous-dossiers donnent les détails.

## Vérification navigateur locale

Dix vues chargées et en lecture, chacune contrôlée par deux captures après la fin du zoom. Trente points de référence indépendants sur troncs, pierres, marches et montants : différence RGB nulle entre les captures. Le contrôle ignore les captures prises pendant les transitions de caméra. Les calques extérieurs jouent ensemble et s’arrêtent lorsque l’on entre dans une pièce. Piscine vérifiée sur TSW, PC, tablette et smartphone ; trois thèmes parcourus. Aucun message console d’erreur dans la recette finale.

Build, syntaxe et lint validés. Les médias sont muets. Aucune nouvelle génération IA. La publication est contrôlée séparément sur le domaine public.

## Publication vérifiée

Commit efcd93f6451c46eb0f3a217e51d51b23ef1e5713 déployé READY en production. Dix vues parcourues sur crestrongui.vercel.app : chaque vidéo en lecture effective (readyState 4 et temps qui avance). Comparaisons publiques après stabilisation du zoom et du cadrage : trente références rigides identiques, différence RGB maximale = 0. Les deux calques extérieurs jouent ensemble. Aucun message console d’erreur dans la recette publique. Les médias et les masques servis sont identiques aux fichiers contrôlés localement : voir production-assets.json.
