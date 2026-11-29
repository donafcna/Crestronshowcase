# Journal M/Y Jewel

## 2.3.39 — 28 novembre 2026

Ajout du secteur Yacht2 et de M/Y Jewel : GUI Villa Stark, dix espaces de yacht, visuels originaux, mer et reflets animés, fonds synchronisés, trois thèmes, quatre supports et fiche trilingue. Corrections des dispositions téléphone et du contraste des boutons d’état. Voir `public/showcases/my-jewel/SOURCE.md` pour les limites visuelles.

## 2.3.40 — 28 novembre 2026

Riviera conservé. Dix vues individuelles plus détaillées, baie marine au cinéma, déformation continue de la mer en deux dimensions, reflets, profondeur et protections des éléments fixes. Photos et calages regroupés dans `scene-manifest.js` ; chargement isolé par pièce et réduction des animations respectée.


## 2.3.44 — 29 novembre 2026 — M/Y Jewel : luminaires synchronisés

Les dix espaces Riviera disposent de deux circuits photographiques indépendants : rubans LED et spots. OFF retire les sources lumineuses dans les plafonds et diffuseurs ; les curseurs font varier chaque circuit de 0 à 100 %, avec blanc chaud/froid. Dix références OFF générées, masques par pièce, surfaces diffuses et transition 260 ms. Rendu WebGL à la demande avec repli Canvas, cache limité à deux pièces ; fenêtres, mer et TV protégées. Simulation showcase uniquement, aucun changement CH5Z, CPZ slot 1 ou LPZ slot 2, aucun déploiement matériel. Sources et limites : public/showcases/my-jewel/SOURCE.md. Preuves : docs/verification/2026-11-28-my-jewel-lighting/.
