# Journal M/Y Jewel

## 2.3.39 — 28 novembre 2026

Ajout du secteur Yacht2 et de M/Y Jewel : GUI Villa Stark, dix espaces de yacht, visuels originaux, mer et reflets animés, fonds synchronisés, trois thèmes, quatre supports et fiche trilingue. Corrections des dispositions téléphone et du contraste des boutons d’état. Voir `public/showcases/my-jewel/SOURCE.md` pour les limites visuelles.

## 2.3.40 — 28 novembre 2026

Riviera conservé. Dix vues individuelles plus détaillées, baie marine au cinéma, déformation continue de la mer en deux dimensions, reflets, profondeur et protections des éléments fixes. Photos et calages regroupés dans `scene-manifest.js` ; chargement isolé par pièce et réduction des animations respectée.


## 2.3.44 — 29 novembre 2026 — M/Y Jewel : luminaires synchronisés

Les dix espaces Riviera disposent de deux circuits photographiques indépendants : rubans LED et spots. OFF retire les sources lumineuses dans les plafonds et diffuseurs ; les curseurs font varier chaque circuit de 0 à 100 %, avec blanc chaud/froid. Dix références OFF générées, masques par pièce, surfaces diffuses et transition 260 ms. Rendu WebGL à la demande avec repli Canvas, cache limité à deux pièces ; fenêtres, mer et TV protégées. Simulation showcase uniquement, aucun changement CH5Z, CPZ slot 1 ou LPZ slot 2, aucun déploiement matériel. Sources et limites : public/showcases/my-jewel/SOURCE.md. Preuves : docs/verification/2026-11-28-my-jewel-lighting/.


## 2.3.45 — 29 novembre 2026 — M/Y Jewel : occultations, TV et secteur Yacht

### Stores et rideaux

Dix espaces équipés de deux motorisations indépendantes : store bateau/screen et blackout/rideau. Nouveau rendu SVG par vitrage en perspective, montants et silhouettes au premier plan protégés. Ouverture, fermeture, inversion, arrêt instantané et cible 0–100 % ; moteur commun à 6,5 s pour une course complète, une seule horloge pour les vingt motorisations. Les commandes globales et les scènes déplacent les occultations progressivement. Les positions restent synchronisées avec le fond et conservées lors des changements de pièce. Sur les ponts, les protections couvrent l'ouverture sous toiture (pont arrière) ou les portes vitrées du Beach Club ; elles ne couvrent pas la mer en plein air.

### Cadrage TV

Coins de la dalle recalibrés sur les photos du cinéma et du salon, projection perspective conservée, recalcul au redimensionnement ; les cadres restent photographiques. Vérification de l'inscription de l'image dans le verre sur cinq rapports d'écran.

### Navigation Yacht

M/Y Jewel rejoint le secteur Yacht aux côtés de M/Y Asteria. Suppression du secteur Yacht2 et de ses libellés ; redirection permanente des anciennes adresses `/interfaces/yacht2/...` vers `/interfaces/yacht/...`, requêtes conservées. Nouvelle adresse : https://crestrongui.vercel.app/interfaces/yacht/my-jewel/phone.

Preuves : docs/verification/2026-11-29-my-jewel-shades/. Showcase uniquement ; CH5Z, CPZ slot 1 et LPZ slot 2 non modifiés, aucun déploiement matériel.
