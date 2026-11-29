# Yacht — remplacement des vues 3D par des images

Candidat local `2026-11-29-photo-only-1`, 29 novembre 2026. Demande explicite : toutes les vues du yacht en images photoréalistes, sans maquette 3D, y compris pendant les fondus et les zooms. Aucun commit, push, déploiement Vercel ou modification matérielle.

## Résultat

http://127.0.0.1:4338/prototypes/yacht-photo/

38 images distinctes : vue générale du yacht entier et 37 espaces. Sept salons précédemment validés réutilisés, 31 nouvelles images créées avec imagegen intégré. Les PNG et les prompts sont conservés dans `prototypes/yacht-photo/` ; les WebP servis sont dans `public/ftv-luxury/yacht-photo/`. Taille totale des assets : 10 666 124 octets. Téléchargement de la vue demandée seulement ; cache de trois vues, fermeture des bitmaps évincés, annulation des requêtes devenues inutiles.

Canvas **2D**, images et couches de lumière préparées hors animation ; aucune bibliothèque Three.js, aucun contexte WebGL, aucune géométrie de yacht, aucun repli vers la 3D. Les images restent affichées pendant le chargement de la vue suivante, puis un fondu de 650 ms est appliqué. Zoom par recadrage de l’image, limité à 1,45. Les références de lumière des sept salons sont conservées. Pour les nouvelles images, les champs lumineux et les halos extérieurs sont une approximation 2D, pas une illumination globale calculée en 3D. Les circuits restent des commandes de démonstration, sans connexion au matériel.

Le modèle n’est plus chargé depuis `LuxuryBackground.jsx` ; le viewer photographique remplace aussi la vue intégrée optionnelle dans la GUI. Le contrôleur d’éclairage est extrait dans `yacht-photo-lighting.js`, sans les anciens helpers de coque. Le bridge message existant est conservé. Les fenêtres et le mobilier sont fixes dans chaque image : aucune rotation 3D libre, aucun mouvement indépendant de meuble ou de mur.

Les trois anciens aperçus sont redirigés vers la visite photographique. `models/yacht.html` est devenu une redirection. Son contenu précédent est préservé dans `prototypes/yacht-photo/archive-yacht-3d.html`, et les anciens index dans `index-archive.html` de chaque prototype. Les autres modifications locales ont été préservées.

## Commandes et absence de 3D

`checks.json` : **13 assertions réussies** :

- 38 sélections et 38 chemins d’image distincts, bon identifiant de pièce et cache limité à trois vues ; renderer Canvas 2D, zéro modèle et absence de `THREE` pour toutes les vues.
- Treize essais réels de curseurs GUI OFF/100 % : quatre circuits dans le Grand salon, quatre dans la Cabine capitaine, cinq autour de la Piscine du sun deck. Les pixels du canvas sont comparés : chaque canal testé produit une variation visible, pas seulement un changement d’état.
- Zoom avant et arrière dans l’image, sélection interrompue pendant un chargement, retour à la bonne vue.
- Curseur réel du panneau Extérieur relayé vers le nouveau backend, puis les 40 circuits indépendants vérifiés à 73 %.
- Couleur personnalisée saisie dans la vraie GUI et relayée au viewer, restitution de la teinte initiale.
- Aucune frame de peinture supplémentaire au repos stabilisé, aucun média sonore/vidéo dans le viewer, aucun téléchargement de Three.js, des modèles 3D ou des anciens modules de mer/ciel ; le canvas ne fournit pas de contexte WebGL.

`checks-first.json` conserve un premier essai : toutes les images et les treize curseurs passaient déjà, mais le banc supposait le groupe Signature ouvert dans Extérieur. Le panneau ouvre le groupe Eau par défaut. Le sélecteur du test a été corrigé pour agir sur le circuit effectivement visible ; la recette entière a ensuite été exécutée de nouveau avec succès.

`redirect.json` : ouverture réelle de l’ancien lien `yacht-continuous-realism/`, arrivée sur `yacht-photo/`, viewer chargé avec 38 images, Canvas 2D et zéro modèle.

## Cadrages

`matrix.json` : **342 cas réussis** = 38 vues × trois thèmes × trois formats : 1280×720, 1920×1200 et 1194×834. Les photos sont contenues dans le vrai espace libre entre châssis et colonne de support, sans rogner l’image à la sélection. Le zoom manuel est un recadrage volontaire. Vérification du fond avec châssis smartphone en Mode Scène ; autres pages et modales inchangées, pas de recette matérielle CH5. Plein écran smartphone non applicable. L’override de viewport utilisé pour les captures desktop a été réinitialisé ensuite.

## Fluidité

`performance.json` : trois passages de 20 s, dans un contexte neuf sans les lectures de pixels du test fonctionnel. Six changements de vue par passage, variation continue des lumières, zoom avant puis arrière ; aucune maquette 3D chargée.

| Passage | Cadence | P95 | Maximum |
|---|---:|---:|---:|
| 1 | 59,888 i/s | 16,9 ms | 17,3 ms |
| 2 | 59,887 i/s | 16,9 ms | 17,5 ms |
| 3 | 59,889 i/s | 17,1 ms | 17,8 ms |

Moyenne **59,888 i/s**, aucun intervalle supérieur à 50,5 ms. Mesure locale rAF à chaud, pas un chronométrage GPU ni une garantie sur tous les appareils/réseaux. La référence de l’ancienne version 3D était d’environ 59,7 i/s dans la recette précédente ; ce n’est pas un nouveau comparatif à deux moteurs dans le même contexte. L’animation de la nouvelle visite reste proche de 60 i/s sur le banc présent.

## Captures, code et publication

`photo-{all,11,30,20}-{dark,light,glass}.jpg` : douze captures de l’application avec GUI. `comparaison-all.jpg`, `comparaison-11.jpg`, `comparaison-20.jpg` : trois thèmes en colonnes, ancien prototype 3D en haut et nouvelles images en bas. Les captures anciennes sont reprises du dossier de recette de la version 3D précédente, sans recharger cette version. `avant-apres.jpg` : Grand salon, même thème et commande de jour. `final-preview.jpg` et `final-metrics.json` : aperçu photographique de livraison.

`build.log` et `lint.log` : succès, syntaxe JS et `git diff --check` validés. Avertissements historiques du dépôt hors périmètre conservés. `console-final.json` relève le journal de l’onglet final neuf. Des onglets de test réutilisés avaient enregistré une erreur `MutationObserver` sans URL lors de chargements automatisés ; aucune panne fonctionnelle correspondante n’a été constatée. Les validations ci-dessus sont les résultats de cette session, pas les chiffres historiques des prototypes.

Implémentation : `public/ftv-luxury/yacht-photo.html`, `yacht-photo.js`, `yacht-photo-lighting.js`, changement de route de fond dans `LuxuryBackground.jsx`, titre dans `LuxuryControl.jsx`, adaptation yacht dans `gui.js`/`gui.html`. Les vues boutique et les projets matériels n’ont pas été convertis. Le fichier sitemap généré, déjà modifié avant ce travail, reste hors publication.

Serveur local existant sur 4338. Relance si nécessaire :

`npm --prefix "C:/Users/donat/Documents/Codex/2026-11-28/yacht-deck-transition/apps/showcase" run dev -- --host 127.0.0.1 --port 4338 --strictPort`
