# M/Y Jewel — 2.3.45, 29 novembre 2026

## Stores et rideaux

- `shade-checks.json` : 61 contrôles, deux motorisations dans chacun des dix espaces. Fermeture puis arrêt, ouverture puis arrêt, maintien de la position, cible 37 %, indépendance des circuits, fins de course et déplacement global progressif. Les commandes passent par les boutons et curseurs du GUI.
- `shade-continuity.json` : quatre contrôles, changement de pièce pendant le déplacement, position arrêtée conservée après rechargement, fermeture et ouverture globales des vingt motorisations.
- `shade-pixels.json` : dix contrôles de pixels SVG effectivement dessinés. Opacité des baies fermées, protection des objets photographiés et transparence hors des vitrages. Les points de côte à proximité des objets sont aussi couverts pour éviter les trous laissés par une sélection de couleur trop large.
- `all-rooms-contact.jpg` : dix espaces ouverts, à 37 % et fermés.
- `before-after-shades.jpg` : commande globale de fermeture, avant et après, trois thèmes en colonnes. Les prises avant précèdent la modification du moteur.

Les toiles SVG restent une simulation de textile. Leurs coordonnées sont propres aux photos Riviera. Les surfaces sont découpées par vitrage, en perspective ; des sélections de couleur limitées aux silhouettes enregistrées protègent le mobilier et le métal. Les autres ponts restent ouverts sur la mer : les screens sont sous toiture ou devant les portes du Beach Club. Aucun équipement physique commandé.

## Cadrage des TV

- `framing-checks.json` : dix contrôles sur deux TV et cinq dimensions. Les quatre coins projetés restent à l'intérieur du verre photographié, et la surface projetée occupe plus de 90 % de sa surface, retrait de bord compris. Le retrait de 1,2 % préserve la bordure noire.
- `before-after-tv.jpg` : trois thèmes en colonnes.
- `Cinema-tv-framed.jpg` et `Living-tv-framed.jpg` : fond seul au rapport d'écran signalé par Donatien.

## Secteur Yacht

Le onzième contrôle de `framing-checks.json` confirme la présence de Yacht et de M/Y Jewel, sans lien Yacht2. Le catalogue et le sitemap n'exposent plus de deuxième secteur Yacht. Une redirection permanente Vercel conserve les anciennes adresses et leurs paramètres. Adresse canonique : https://crestrongui.vercel.app/interfaces/yacht/my-jewel/phone.

## Régression et qualité

`gui-checks.json` : 270 vues sans débordement ; `accessibility.json` : 39 vues (contraste DOM, cibles, aucun son) ; `host-checks.json` : 40 contrôles des supports et modes applicables. Le plein écran brut séparé ne s'applique pas au smartphone. `lighting-checks.json` : 30 contrôles des deux circuits, dix pièces et cinq niveaux. `dynamic.json` : 14 contrôles des scénarios, stores, TV, musique, climat et pixels de mer animés. Le test de store démarre maintenant à la fermeture réelle de fin de course avant l'ouverture et l'arrêt : les scènes ne ferment plus instantanément les stores.

Build et lint passent. Les avertissements historiques sont conservés dans `lint.log`. CH5Z, CPZ slot 1 et LPZ slot 2 non modifiés.


## Publication vérifiée

Version 2.3.45, commit applicatif final `95f2a9ee`, déploiement Vercel `dpl_2r3gxz55Ci93XJwV9M6GJ9VXF5WY` READY. Huit fichiers applicatifs identiques aux blobs Git, deux redirections 308 vérifiées, paramètres `lang` et `kiosk` conservés (`production-assets-navigation.json`).

En production : treize contrôles de mouvement du salon et du Beach Club, dont ouverture, fermeture, arrêt, cible et commande globale ; dix contrôles de pixels couvrant tous les espaces ; onze contrôles TV/navigation, sans erreur navigateur. Les rapports locaux détaillent les 61 contrôles de mouvement des dix espaces. La première passe TV publique a signalé les chemins relatifs de deux médias de programme hérités : remplacés par leurs adresses publiques partagées, puis nouvelle passe TV verte. Le rapport initial est conservé pour la traçabilité.
