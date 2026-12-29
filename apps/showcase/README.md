# Premier commit 19/7/2026 13h00

## 02/10/2026 — Villa FTV v6.2 : bouton « Recherche » (actions rapides), vitrine 2.3.8

Copie Villa FTV régénérée (config 1.0.225) : bouton loupe à gauche d'« Alarme » et fenêtre « Actions rapides » (recherche, dernières actions, suggestions) ; en mode showcase les actions passent par le feedback local comme les boutons d'origine. `sync-villa-crans.py` copie `js/quick-actions.js` et `themes/quick-actions.css`. Recette GUI : `tools/qa-quick-actions.mjs` 12/12 (dalle, iPhone) et `tools/batterie-v62.mjs` 240 contextes verts.

## 02/10/2026 — Villa FTV v6.1 : sélecteur « Espace », vitrine 2.3.7

Sélecteur « Espace » à droite du châssis (`src/components/VillaFtvTools.jsx`, modèle Hotel Brassus) sur dalle, tablette et PC : « Général » (menu de gauche, toutes les pièces, défaut) puis une entrée par pièce active lue dans le `villa_config.json` de la vitrine ; une pièce = GUI sans menu (`?menu=0&room=N`), nom de la pièce en titre. Libellés FR/EN/DE. `sync-villa-crans.py` copie `js/nav-pieces.js` et `themes/nav-pieces.css` ; copie Villa FTV régénérée (config 1.0.224). Recette : `tools/batterie-v61.mjs` côté GUI (186 contextes, 0 rouge) ; build et lint OK (avertissements préexistants).

## 26/09/2026 — Yacht Asteria : cadrages et cycle

La vue générale du yacht est recentrée dans l'espace libre à côté de l'iPhone. Les vues de zones adoptent un angle plus haut et montrent un bandeau de coque sous le pont afin de conserver un repère d'altitude au-dessus de l'eau. La molette alterne entre deux états : vers le bas, yacht entièrement dézoomé ; vers le haut, dernière zone sélectionnée, ou première zone par défaut. Les déplacements de caméra sont ralentis. Le cycle automatique dure désormais 30 secondes de jour et 30 secondes de nuit, fondu final compris dans chaque moitié.

Le cadrage rapproché 2.1.12 élargit ensuite la vue et expose un flanc de coque de 2,5 m sous le pont sélectionné. L'espace reste lisible tandis que la séparation verticale avec l'eau devient immédiatement visible.

Affinage 2.1.13 après contrôle visuel : flanc porté à 4,2 m, angle de caméra abaissé et pont inférieur présenté à 5,5 m au-dessus de l'eau dans la vue en coupe. Le volume turquoise doit occuper une bande latérale clairement visible, y compris pour le Beach club.

## 26/09/2026 — Boutique Auralis : navigation

Sushi Bar Kyoto est retiré du secteur Boutique et reste disponible dans Restaurant. La molette alterne entre la vue complète et la dernière zone sélectionnée ; sans sélection préalable, elle ouvre « Hall & escalier d’apparat » au rez-de-chaussée. Les transitions de caméra sont ralenties.

Perte de toutes les données la veille et première reconstitution des fichiers. 

Premiers tests sur Ecrans 21.5': dimensionnement des périphériques OK pour tous les projets et secteurs d'activités. 

Refaire les mêmes tests en mode plein écran

Refaire les mêmes tests sur écran 14.5'


# maj 19/7/2026 20h51

Ajout GUI pour tous les projets listés

Ajout photos dans les background de tous les GUI

Beaucoup de temps passé avec le bouton "Plein écran", encore à peaufiner

Résumé: suppréssion de presque toutes les grosses "incohérences graphiques", à part quelques petits détails: photos chalet, amérliorer les contrastes des textes sur certains GUI (Salle de conférence, ...)


# maj 5/9/2026 — Mode Démo Mobile iPhone/iPad (outil marketing)

Objectif : transformer le showcase en outil de démonstration pour l'équipe Marketing de Frequence TV, utilisable directement sur iPhone et iPad.

Nouveautés :

- **Mode démo mobile** : sur iPhone/iPad, le site ouvre automatiquement un launcher tactile (`/#demo`) listant les 11 interfaces. Chaque interface s'ouvre en **plein écran réel** (`/#demo/<id>`), sans cadre simulé — la version phone sur iPhone, la version tablette sur iPad (détection automatique, bascule manuelle possible via la pilule flottante qui se masque toute seule).
- Les projets CH5 réels (Villa Crans Montana) utilisent automatiquement `iphone.html` sur smartphone et `index.html` sur tablette.
- **PWA installable** : manifest + icônes + service worker. Sur iPad/iPhone : Partager → « Sur l'écran d'accueil » → l'outil se lance en plein écran comme une vraie app Crestron (icône « FTV Demos »).
- Corrections responsive : grille Boutique Hermès en 1 colonne sur smartphone, en-tête Chalet Zermatt compact, safe areas iOS (encoche / barre home), en-tête du launcher sur petits écrans.
- Le site desktop classique est inchangé (accessible via « Ouvrir le site complet » ou `/#site`).

Fichiers ajoutés : `src/components/DemoMode.jsx`, `src/demo.css`, `public/manifest.webmanifest`, `public/sw.js`, `public/icons/*`. Modifiés : `App.jsx`, `main.jsx`, `index.html`, `index.css`, `translations.js` (clés `demo_*` FR/EN).

À tester sur les vrais appareils : installation PWA, rotation iPad, Villa Crans Montana en portrait iPad (l'en-tête CH5 d'origine est un peu serré en portrait — prévoir la démo en paysage).


# maj 5/9/2026 (soir) — Fusion v2 marketing + mode démo mobile

Réparation du conflit entre les deux livraisons du jour (v2 « outil marketing » avec routeur/pages, et mode démo mobile iPhone/iPad) : le déploiement de l'après-midi plantait (« useRouter must be used within RouterProvider ») car `App.jsx`/`main.jsx` du mode démo avaient écrasé ceux de la v2.

- `App.jsx`, `main.jsx` et `index.html` reconstruits : RouterProvider + pages v2 (`/interfaces/...`, `/pourquoi-ch5`, `/contact`, `/fiche/:projet`, kiosque, toolbar QR/PDF) **et** mode démo mobile (`#demo`, `#demo/<id>`) + PWA + SEO/OG.
- `DemoMode.jsx` adapté à la v2 : icônes nommées (`src/icons.js`), simulateurs lazy-loadés, noms de projets multilingues (`getProjectName`), langues FR/EN/DE.
- Le `#demo` reste en hash-routing : compatible avec les rewrites Vercel, et la redirection mobile automatique ne s'applique qu'à la racine du site (les liens profonds partagés `/interfaces/...` ne sont pas détournés).
- Clés `demo_*` ajoutées en DE ; page 404 ajoutée.
- Vérifié par captures : desktop (accueil, showcase + toolbar, pourquoi-ch5, contact, fiche), iPhone (launcher démo, simulateurs, lien profond préservé). Build OK, bundle principal ~360 kB (code splitting v2 conservé).
- À surveiller : l'affichage du simulateur de la page `/interfaces` sur très petit écran (le mode démo `#demo` est la voie prévue sur mobile).


# maj 6/9/2026 — Publication de la fusion sur GitHub

- Vérification du dossier après la fusion v2 + mode démo : `App.jsx`/`main.jsx` cohérents (RouterProvider + `#demo`), build Vite OK (bundle principal ~360 kB), lint OK (seule erreur : fichier CH5 minifié dans `public/showcases`, non concerné).
- `vercel.json` : l'exclusion des rewrites visait `og-image.png` alors que le fichier est `og-image.jpg` — corrigé.
- `node_modules/` et `dist/` étaient encore suivis par git (5 296 fichiers) malgré le `.gitignore` — retirés de l'index.
- Commit `a3a8960` poussé sur `origin/main` (github.com/donafcna/Crestronshowcase).
- Déploiement : le projet Vercel `crestrongui` n'est pas connecté au repo et le déploiement CLI n'était pas possible depuis la session → à connecter dans le dashboard Vercel (Settings → Git → Connect Git Repository → `donafcna/Crestronshowcase`, branche `main`, framework Vite, output `dist`). Ensuite chaque push sur `main` déploiera la prod automatiquement.
- 6/9 (suite) : projet Vercel reconnecté au repo (Disconnect → Connect), premier déploiement Git `e6367e7` promu en production. Vérifié en prod : `/`, `/contact`, `/pourquoi-ch5`, `/fiche/chalet-zermatt` (rewrites SPA OK), `sw.js`, `manifest.webmanifest`, `sitemap.xml` (21 URLs). Désormais : push sur `main` = déploiement prod.

# maj 6/9/2026 (après-midi) — Châssis rognés + QR code

- **Châssis tablette / smartphone rognés en haut et en bas** : le CSS du stage v2 dimensionnait le boîtier via `var(--chassis-w/h)` que `DeviceFrame` ne définissait pas ; le boîtier prenait alors la taille de son contenu (écran + paddings frame + bezel = 1457 × 1113 au lieu de 1408 × 1064 pour la tablette) et débordait du stage à l'échelle calculée. Correctif : `DeviceFrame` expose `--chassis-w/h`, le boîtier est en `box-sizing: border-box` sans padding, le bezel est un simple fond absolu et l'écran est centré en absolu à sa résolution native. Mesuré en prod : boîtier = taille de conception, 0 px rogné, marge de 12 px autour.
- **QR code** : il encodait la page du site (`/interfaces/...`, châssis simulé). Il cible maintenant le mode démo `/#demo/<projet>` : sur iPhone/iPad l'interface s'ouvre en plein écran réel, version phone ou tablette détectée automatiquement. Le bouton « Copier le lien » garde l'URL de la page du site.

# maj 6/9/2026 (soir) — Villa Crans-Montana 100 % front-end, boîtiers iPhone / iPad réalistes

- **Villa Crans-Montana (projet CH5 réel, `public/showcases/villa-gemini-frequencetv/`)** : plus aucun lien avec le programme C# / processeur CP4. Supprimés : `js/webxpanel.js`, la connexion WebXPanel / IP-ID, l'indicateur Online/Offline, la console d'administration (moniteur de joins, terminal CP4, infos CPZ/CH5Z, date de validation), le logger console vers le join 100, `admin_monitors` de `config.js` / `config.json`. Nouveau `js/local-feedback.js` : moteur d'état local (pièces avec valeurs propres, scènes qui règlent les circuits, sources, volume, mute, alarme, thermostat ± avec dérive lente de la température mesurée, moteurs momentanés) branché sur le pont interne des composants CH5 (`Ch5SignalBridge.prototype.publish/send*ToNative` → moteur ; `bridgeReceive*FromNative` ← moteur). `index.html` et `iphone.html` n'appellent plus `CrComLib` ; l'ancien `frontend-feedback.js` (qui ne fonctionnait pas : `CrComLib.publishEvent` n'est pas réassignable) est supprimé. Testé sous Playwright : pièces, scènes, sources, volume/circuits (glisser), mute, alarme, consigne, iPhone (select pièce, scènes, sources).
- **Boîtiers iPhone / iPad (`DeviceFrame`, `devices.js`, `index.css`)** : proportions réelles (iPhone 16 Pro 450 × 940 pour un écran 402 × 874 ; iPad Pro 13" 1466 × 1122 pour 1376 × 1032), corps titane avec bords, coins d'écran arrondis, Dynamic Island, caméra, boutons latéraux, barre d'état iOS/iPadOS avec heure réelle + réseau + batterie, indicateur home. La GUI occupe la zone hors « safe area » (59/34 pt sur iPhone, 24/20 pt sur iPad) exactement comme en mode démo plein écran sur un vrai appareil. Marge de 28 px autour du boîtier : plus rien de rogné.

# maj 6/9/2026 (nuit) — 4 nouvelles interfaces, plein écran réparé, Xpanel Palace Genève

- **4 nouveaux simulateurs** inspirés du showcase AVstudio (chacun avec son CSS dans `src/components/simulators/`, FR/EN/DE, versions dalle/tablette/smartphone, feedback 100 % local) :
  - `home-cinema-cologny` — Home Cinéma Cologny (résidentiel) : activités en un appui, projecteur avec préchauffage, masquage 16:9 / 2.39, 4 zones d'éclairage, molette de volume Atmos, sièges motorisés.
  - `huddle-room-nyon` — Huddle Room Nyon (salle de réunion) : thème clair, agenda calé sur l'heure réelle, « Rejoindre » one-touch (Teams/Zoom/Meet), AirMedia avec code, caméra auto-framing, réservation, occupation/CO2.
  - `suite-palace-montreux` — Suite Palace Montreux (hôtellerie) : sélecteur de langue intégré (FR/EN/DE/IT/ES/JA), accueil au nom du client (`?client=`), ambiances, DND / faire la chambre / majordome, climat, rideaux, TV/musique, services.
  - `appartement-eaux-vives` — Appartement Eaux-Vives (résidentiel) : pièces, 7 scènes avec programme hebdomadaire éditable (heure ± 15 min, jours, actif), climat par zone, stores position + lamelles, énergie solaire.
  - Ajouts : entrées `projects.js`, maps SIMULATORS (`Showcase.jsx`, `DemoMode.jsx`), 33 icônes Lucide dans `icons.js`. Le launcher `#demo` et le sitemap les reprennent automatiquement.
- **Boîtiers** : 6 % d'air garanti autour du boîtier (`useFitScale` `margin`), stage en `overflow: visible` (ombres et boutons latéraux jamais coupés).
- **Plein écran réparé** : les règles génériques `position: relative / height: 100% !important` écrasaient le mode `.fullscreen-mode` (qui n'était donc pas plein écran). Désormais fixé sur tout l'écran, avec la place réservée au logo Fréquence TV et au sélecteur de support.
- **Palace 5* Genève sur PC / Xpanel** : l'écran du navigateur simulé était à 0 px de haut (règle `height: auto !important` ajoutée le matin) → GUI invisible. Corrigé.

# maj 6/9/2026 (nuit, suite) — Villa Crans-Montana v1.0.149, bouton TSW-1080 retiré

- **Villa Crans-Montana mise à jour depuis `C:\Users\donat\Desktop\VillaCrans\src` (v1.0.149, 21/7/2026)** : 15 pièces, 5 sources (dont Musique) avec logos, alarme à 4 partitions avec code, caméras, contrôle global (presets éclairage / CVC / stores), lecteur média, thèmes, `roomCircuits` par pièce. Même traitement que le matin : plus aucun lien avec le programme C# / CP4 (WebXPanel, IP-ID, indicateur de connexion, console admin, terminal, logger join 100 supprimés), `local-feedback.js` étendu aux nouveaux signaux (200 extinction, 201/202 mute et volume, 301-312 partitions, 401-411 presets globaux, modes CVC 403-409 avec consigne, 155 Musique).
- Deux bugs de la source d'origine corrigés au passage : (1) `iphone.html` avait un bloc de traductions russes tronqué (`source_video: "А…`) qui rendait tout le script iPhone invalide (SyntaxError) — reconstruit ; (2) les overlays « Circuits » et « Moteurs » de l'iPhone étaient en `display: flex` inline donc ouverts au chargement — masqués par défaut, ouverts en flex.
- Collision de numéros dans le projet d'origine : les pièces 11-15 émettaient 21-25, comme les scènes 21-24 (sélectionner « Piscine & Spa » allumait « Cinéma »). Dans la copie showcase, les boutons de pièce 11-15 utilisent 121-125.
- **Bouton « Dalle TSW-1080 » retiré** de tous les projets (`crestron_1080` retiré des listes `devices`) : la page `/…/wallpanel_hd` redirige vers le support par défaut et disparaît du sitemap.
- (suite) **Bandeau de sélection des projets** : les cartes défilaient horizontalement sans barre visible → le 6e projet (Appartement Eaux-Vives) était invisible ; les cartes sont compactées et passent à la ligne si besoin. La carte dépliée (« + ») débordait du bandeau (hauteur fixe) : pastilles et description sur une ligne, bandeau en hauteur automatique.
- **Service worker** : `/showcases/` passait en cache-first → un ancien `config.js` / `local-feedback.js` en cache avec le nouveau HTML (valeurs CVC vides sur Villa Crans-Montana après mise à jour). Désormais réseau d'abord pour `/showcases/`, cache renommé `ftv-showcase-v2` (purge automatique). Si une page semble ancienne : recharger une fois.


# maj 6/9/2026 — retrait de la page « Pourquoi le CH5 ? »

Page, entrée de navigation (desktop + mobile), boutons du dashboard, route `/pourquoi-ch5`, entrée du sitemap et styles `why-*` retirés. Le fichier `src/pages/WhyCH5.jsx` est déplacé dans `_to_delete/` (à supprimer).


# maj 6/9/2026 — démo automatique des GUI

- « Présentation » devient une **démo automatique** : sur PC (pointeur souris, écran ≥ 900 px) elle démarre seule à l'affichage d'un GUI. Un curseur animé (`DemoOverlay.jsx`) presse les boutons, glisse les curseurs, change de pièce (liste de navigation détectée dans le DOM), puis passe au support / projet suivant. Moteur générique dans `src/hooks/useAutoDemo.js` (fonctionne aussi dans l'iframe CH5 réelle : `ch5-button`, `onclick`). Timings dans `TIMING` (≈ 2 s par action, 2,4 s après un changement de pièce, 4–6 actions par pièce, 6 pièces max).
- Toute action réelle de l'utilisateur (`isTrusted`) ou un appui sur « Présentation » met la démo en pause ; chronomètre circulaire « Reprise de la démo dans X secondes » (10 s d'inactivité, `IDLE_RESUME_MS`), clic dessus = reprise immédiate. Mobile/tablette : inactive par défaut. `?kiosk=1` = plein écran + démo.
- L'ancien défilement fixe (7 s par support) est supprimé.
- À savoir : la Villa Crans-Montana appelle `window.playAudioDemo` / `window.openWeatherWebsite` qui n'existent pas dans l'export 100 % front-end (erreurs console préexistantes, déclenchées aussi par la démo).

# maj 6/9/2026 (soir) — correctifs démo automatique

- Villa Crans-Montana : la démo n'attendait que 10 s le chargement de l'iframe CH5 (plusieurs Mo de bibliothèque/thèmes/polices) et exigeait `readyState === "complete"` ; en ligne elle abandonnait avant que l'interface soit prête (pas de curseur, passage direct au support suivant). Désormais : attente jusqu'à 45 s, dès que le document est interactif et qu'au moins 3 boutons sont détectés.
- `local-feedback.js` : ajout de `window.playAudioDemo` (joue `funny.mp3` via `playFunnySound`) et `window.openWeatherWebsite` (ouvre MétéoSuisse sur un vrai clic seulement, jamais pendant la démo) → plus d'erreurs console.
- Service worker : cache `ftv-showcase-v3` (purge les anciens caches à la prochaine visite).
- Dossier `_to_delete/` supprimé.

# maj 7/9/2026 — précision du curseur de démo et faders

- Le curseur était décalé : rendu dans `.showcase-container` dont l'animation `fade-in` laisse un `transform`, ce qui fait de `position: fixed` une position relative au conteneur. Curseur et chronomètre sont maintenant rendus dans `<body>` via un portail React (`DemoOverlay.jsx`).
- Cible exacte : pour un `<input type="range">` le curseur vise le thumb (position calculée depuis la valeur, largeur de thumb ≈ 18 px sur piste fine), pour un `<ch5-slider>` la poignée noUiSlider.
- Faders : appui + maintien (260 ms, curseur « enfoncé ») puis glissement progressif (1 s) jusqu'à la nouvelle valeur — `input`/`change` pour React, vrai `mousedown/mousemove/mouseup` sur la poignée pour noUiSlider. Les pistes fines (3 px) sont désormais détectées (elles étaient filtrées par la taille minimale).
- Chaque pièce montre en priorité un fader s'il y en a un ; la liste des cibles est recalculée avant chaque action (fenêtres modales, changements d'onglet).

# maj 6/9/2026 — trois interfaces « thèmes » issues du mood board

- Trois nouveaux simulateurs (concepts) déclinant les trois directions validées sur le canevas de maquettes : **Villa Léman** (résidentiel, thème Obsidienne — anthracite, accent cyan, capitales condensées Barlow, cadran circulaire, tuiles photo par étage), **Siège Lakeside Nyon** (salle de réunion, thème Atelier clair — cartes blanches sur gris chaud, Outfit, cadran dégradé ; accueil, salles, présentation, visio, agenda) et **Appartement Carouge** (résidentiel, thème Spectre — une couleur par système, Sora/Rubik ; médias, éclairage, climat, stores, accès, routines).
- Fichiers : `src/components/simulators/{VillaLeman,SiegeNyon,AppartementCarouge}.jsx` + CSS ; entrées ajoutées dans `projects.js`, `Showcase.jsx` et `DemoMode.jsx`. Dalle TSW-1070/1080, tablette et smartphone, FR/EN/DE, compatibles démo automatique (`data-demo-nav` sur les sélecteurs de pièces).
- Polices Google chargées par un hook `useFonts` (balise `<link>` injectée) et non par `@import` CSS : un `@import` bloqué faisait échouer le chargement du chunk CSS lazy et laissait l'interface vide.
- À faire : remplacer les emplacements « Photo · … » et les vignettes Unsplash par des médias Fréquence TV.


# maj 7/9/2026 — FTV Home (ex « Crestron Home ») refondu à partir des captures de l'app Crestron Home OS

Refonte complète du simulateur `crestron-home`, à partir de 67 captures d'écran de
l'application Crestron Home OS 4.11.4 prises sur iPhone et iPad (dossier
`Downloads/iCloud Photos from Donatien Peigne`).

**Renommé « FTV Home »** dans `projects.js`. L'identifiant reste `crestron-home` :
les liens déjà partagés (`/interfaces/residentiel/crestron-home/...`) continuent de
fonctionner. Le client devient « Interface résidentielle Fréquence TV » et les textes
FR/EN/DE ont été réécrits en conséquence.

**Parti pris : réinterprétation, pas copie.** Structure et parcours repris de
l'application de référence (accueil « scènes + contrôles », pièces filtrées par étage,
détail de pièce par services, feuilles de pilotage), mais palette, typographie et
détails graphiques aux couleurs Fréquence TV — violet de marque `#6d3bf5`, cyan
d'appui `#1ea7d6`, ambre `#e8a317` pour l'éclairage, typo Outfit. Aucun logo ni nom
de service tiers.

**Nouveaux fichiers**
- `src/components/simulators/crestronHome.css` — feuille dédiée, tout est préfixé
  `ch-` sous la racine `.ch-home` (les anciennes règles `crestron-home-*` de
  `index.css` deviennent mortes, à purger un jour).
- `src/data/crestronHomeUi.js` — dictionnaire FR/EN/DE du simulateur.
  `src/data/crestronHomeTranslations.js` n'est plus importé (fichier minifié à 8
  langues, dont 5 non exposées par le site).

**Écrans couverts** — accueil (héro + 4 scènes + contrôles Lumières / Musique /
Occultants / Thermostat / Accès / Piscine / Spa), pièces (chips Toutes / Favoris /
étages, groupes repliables, cartes photo avec pastilles d'état et favori), détail de
pièce (Actions + Des services), et six feuilles : Lumières (maître + gradateurs +
interrupteurs), Occultants (position au %, Monter/Stop/Descendre), Thermostat
(cadran dégradé, consigne, mode / ventilateur / planification, hygrométrie), Vidéo
(écrans + sources + grille de chaînes), Musique (services, favoris, lecteur, volume),
Réglages (thème clair/sombre, contrôles et pièces affichés). Mini-lecteur persistant
au-dessus de la barre d'onglets.

**Quatre gabarits, un seul composant** — `deviceType` pilote les variantes :
`phone` 402×781, `tablet` 1376×988, `wallpanel` 1280×800 (dalle TSW-1070) et
`desktop` 1920×1080. Sur la dalle : pas de barre d'état iOS mais un bandeau
heure / maison / modèle, rythme vertical resserré pour tenir dans 800 px sans
défiler, et cibles tactiles élargies (48 px). Les feuilles s'ouvrent en bas sur
téléphone, en modale centrée sur tablette / dalle / Xpanel.

À faire : purger les règles `crestron-home-*` orphelines dans `index.css`, et
remplacer les vignettes Unsplash par des photos Fréquence TV (TODO déjà listé).

# maj 7/9/2026 — Villa Crans-Montana mise à jour en v1.0.165 (contrat de joins v2)

- **Villa Crans-Montana** (`public/showcases/villa-gemini-frequencetv/`) synchronisée avec `C:\Users\donat\Desktop\VillaCrans\src` (v1.0.165, sources du 6/9/2026) : menu des pièces généré depuis `villa_config.js` (icônes, 15 pièces, pages spéciales Jeux / Animation), contrat de joins v2 (`Piece.Select` 11-40, scènes 51-54, mute 55, consigne 49/50, easter egg météo 56, scènes de stores 201-204), redirection smartphone → `iphone.html` étendue à Android, réglages, thèmes, alarme 4 partitions, contrôle global.
- Nouveau script **`scripts/sync-villa-crans.py <dossier src VillaCrans>`** : copie `index.html` / `iphone.html` / `version.js` / `build_date.json`, remplace `js/webxpanel.js` par `js/local-feedback.js`, masque l'indicateur Online/Offline (`#connection-status`), neutralise la console d'administration (`openAdminModal`), et génère un `villa_config.json/.js` « vitrine » : le fichier de développement contient des noms de test (pièces, scènes, sources) qui ne doivent jamais apparaître sur le site public → pièces / scènes / sources remplacées par les noms de démonstration, traductions purgées, tous les pilotages actifs, widgets météo + bandeau affichés, page « Vidéo » (YouTube autoplay) désactivée.
- `js/local-feedback.js` réécrit pour le contrat v2 (maintenu à la main, jamais écrasé par le script) : sélection de pièce par l'analogique 10 (`Piece.Active`) ou les digitaux 11-40, feedback `receiveStateSelected` des pièces, niveau master 21, consigne ×10 (31), presets CVC globaux 407-409 appliqués à toutes les pièces, mode éco éclairage 403, mode vacances 410/411, scènes de stores, mute resynchronisé (le bouton mute du GUI émet à la fois l'impulsion `<ch5-button>` et `publishEvent(55)` / `publishEvent(201)`). Sériels 99/101/102/104 alimentés pour la page Réglages.
- Deux bugs de la **source** VillaCrans contournés dans la copie vitrine (à corriger dans le projet) : `iphone.html` dictionnaire `ru` tronqué (chaîne non terminée → tout le script métier iPhone rejeté, cf. audit du 2/9) ; panneaux `circuits/motors/cameras/global-control-overlay` posés en `display: flex` dans le HTML donc ouverts au chargement.
- Points relevés dans le GUI (non modifiés) : `sendPowerOff()` publie encore le digital 50 (= `CVC.ConsigneMoins` en v2) et `toggleMute()` le digital 201 (= `Stores.Scene 1` en v2) ; le moteur local les ignore quand ils accompagnent 200 / 55.
- `user_original_html.txt` (extrait de conversation de juillet, 84 Ko, publié sur le site) supprimé.
- Testé sous Playwright (build de production) : wallpanel, tablette, smartphone, démo automatique (curseur, changement de pièce, consigne), `#demo/villa-gemini-frequencetv` mobile, `iphone.html` (liste des pièces, changement de pièce, panneaux fermés).

# maj 9/9/2026 — Villa Crans-Montana : retours de la direction (Antoine)

Corrections demandées après la revue de l'interface par Antoine Dändliker (e-mail du 9/9/2026, 16h54), appliquées à la copie embarquée `public/showcases/villa-gemini-frequencetv/` **et** au projet source VillaCrans (`src/index.html`, `src/iphone.html`, `villa_config.json`) :

- **Scènes fonctionnelles en mode démo** : chaque scène d'éclairage mémorise les niveaux des circuits **et** les positions des stores (appui long ≈ 1,2 s sur une scène, ou bouton 💾 dans la fenêtre Circuits), les restitue visuellement au rappel (curseurs + icônes de stores), avec confirmation à l'enregistrement (« Scène « REPAS » enregistrée ») et au rappel (« … rappelée »). Un point vert marque les scènes mémorisées. Stockage `localStorage` (`villa_scene_<pièce>_<scène>`), lu aussi par le moteur de démo `js/local-feedback.js`.
- **Premier appui sur une source** = activation + ouverture immédiate de la télécommande correspondante (Musique → lecteur média). Les overlays télécommande / lecteur média, absents de la copie showcase, ont été réinjectés depuis le GUI source. Les événements synthétiques de la démo automatique n'ouvrent pas la télécommande.
- **Fil d'actualités supprimé** (Le Monde / BBC RSS + bandeau défilant) → bandeau statique « État de la villa » : alarme, portes, source active, température → consigne, consommation, état du processeur, version. Le widget météo reste affiché en permanence (plus d'alternance).
- **Majuscules uniformisées** (sentence case) : « Salle à manger », « Suite parentale », « Suite invités », « Contrôle global », « Mode actif », « Consigne demandée »… dans les libellés HTML, les 5 dictionnaires et les configurations.
- **Traductions** : 32 nouvelles clés (boutons d'entête, télécommande, sécurité, contrôle global, bandeau d'état, confirmations de scène) en FR/EN/ES/DE/RU ; `active_piece` russe corrigé ; dictionnaire russe tronqué de `iphone.html` réparé (bug qui invalidait tout le script du GUI iPhone dans le projet source).

Fichiers : `index.html`, `iphone.html`, `config.js`/`config.json`, `js/local-feedback.js` (scènes mémorisées, sériels 111/112 « portes » / « conso » pour la démo).

# maj 9/9/2026 (soir) — Villa Crans-Montana : sync v1.0.166 depuis VillaCrans/src

- Copie vitrine régénérée par `scripts/sync-villa-crans.py` depuis `C:\Users\donat\Desktop\VillaCrans\src` (source de vérité, contrat de joins v2) : retours de la direction du 9/9 **et** logique audio/vidéo v1.0.166 (télécommandes complètes Apple TV / Sky Q / Swisscom TV / IPTV ; la Musique joue sur les haut-parleurs en gardant la vidéo à l'écran, confirmation « garder la musique / audio de la vidéo », join 156 = retour audio vidéo).
- Le script pose `meta.mode = "showcase"` dans le `villa_config` vitrine ; `js/local-feedback.js` refuse de démarrer si ce drapeau n'est pas là (copié par erreur sur un CP4, il reste inerte).
- `js/local-feedback.js` (contrat v2) : scènes mémorisées `localStorage` (`villa_scene_<pièce>_<1..4>`), plus de désélection d'une scène quand un curseur renvoie la même valeur, sériels 111/112 (portes / conso) pour le bandeau « État de la villa », Musique (155) hors interlock vidéo (151-154), join 156.
- Contournements du 7/9 devenus inutiles (dictionnaire `ru`, overlays `display: flex`) : conservés dans le script, inactifs sur la source corrigée.

# maj 10/9/2026 — supports, Crestron Home, Chalet Zermatt, Home Cinéma, son Villa

- Supports : ordre fixe pour tous les projets — Dalle TSW-1070, Dalle TSW-1080, PC / Xpanel, Tablette, Smartphone (`VIEWPORT_ORDER`, `Showcase.jsx`) ; support ouvert par défaut et enchaînement de la démo dans ce même ordre.
- Crestron Home : la remise à zéro `.ch-home button { padding: 0 }` l'emportait sur les paddings des classes (textes et icônes collés au bord gauche) → `:where(button)` ; tailles de texte augmentées (corps 0,98 → 1,18 rem sur tablette / PC, 0,95 → 1,15 rem sur dalle, 0,9 → 1 rem sur téléphone ; petits textes et titres de section à l'avenant).
- Chalet Zermatt : icône « Volets & Ombrage » (`fa-blinds` n'existe pas dans Font Awesome 6) → `fa-bars-staggered` ; sélecteur de support flottant (XPanel / iPad / TS-1070 / Smartphone) retiré, le support est choisi dans la vitrine.
- Home Cinéma Cologny : toutes les tailles de texte × 1,2 (`homeCinema.css`).
- Villa Crans-Montana : son caché retiré (`playFunnySound` / `playSynthSound`, balise audio, `onclick` du titre source, compteur 3 clics du widget météo, `playAudioDemo` inerte, `funny.mp3` supprimé).
- Villa Léman : photos de pièces (Unsplash) en fond des tuiles de pièces (`photo` dans `ROOMS`, calque `.vl-tile-img` + dégradé), placeholder « Photo · … » retiré ; textes du rail de navigation agrandis (10,5 → 13 px).
- Supports : le bouton TSW-1080 n'est plus proposé sur aucun projet (gabarit conservé dans `devices`) ; libellé « Dalle TSW-1070 » → « Dalle TSW ».
- Appartement Carouge : textes du menu latéral 13 → 16 px, icônes 18 → 21 px.
- Palace Genève (Connect Dashboard) : boutons, textes et panneaux agrandis d'un bloc — `zoom` 1,35 sur la racine `.hotel-geneva-dashboard` (1,5 sur Xpanel), fin d'`index.css`.

# maj 16/9/2026 — reprise Codex du fond 3D

- Smartphone à gauche également en **Mode Scène** ; bouton d'angle repositionné et caméra cadrée dans l'espace libre entre le boîtier et la colonne de droite.
- Molette sur le décor : vers le bas, vue globale ; vers le haut, dernière pièce sélectionnée. Les commandes continuent de cibler la pièce choisie en vue globale. Les gestes dans la GUI, la colonne de droite et Ctrl/Cmd + molette sont préservés.
- Parquet texturé, textiles, rideaux plissés, mobilier/accessoires différenciés, éclairages variés, enceintes encastrées/surround, thermostats et claviers muraux détaillés. Terrain continu avec neige intégrée, jardin, cheminement et feuillage instancié. Caméra stable au repos.
- Surfaces statiques regroupées, ombre calculée à la demande, résolution adaptée aux performances, imports versionnés et ressources libérées à la sortie. Trois textures WebP CC0 ajoutées : 111 Ko. La 3D reste un fond de showcase réservé à la règle Smartphone existante ; aucune édition des GUI CH5 générées.
- Suppression de l'enregistrement de `/sw.js`, inexistant. Exclusion des bibliothèques tierces minifiées du lint, maintien de l'analyse du code applicatif.
- Conception, limites et tests : `docs/plan3d.md`. Point de départ réversible : `571f7c76`. Aucune compilation ni publication matérielle CH5/CP4/TSW dans ce lot.

# maj 16/9/2026 — obscurité, façades et navigation 3D

- OFF coupe réellement les lampes du plan, y compris après changement de pièce ou avec un ancien preset OFF mémorisé. Relecture des niveaux identiques non réémis ; TV à faible halo local, extinction de la lumière ambiante lorsque toutes les occultations sont fermées.
- Vues des pièces rapprochées ; transitions continues depuis la pose courante, y compris lors de sélections rapides et depuis la vue globale.
- Façades complètes en vue globale. Premier clic : ouverture du plan ; clic dans une pièce : zoom et sélection de cette pièce dans le Smartphone. Au zoom, disparition des façades avant le mouvement ; au dézoom, retour des façades après le trajet. Les étages éclatés sont conservés.
- Home cinéma réorganisé : écran sur mur plein, fenêtre/volet/store/rideaux sur mur latéral ; commandes et acoustique déplacées ; éclairage périphérique sans rail masquant l'écran dans la projection.
- Aucun changement des fichiers GUI, du contrat de joins, ni des règles de supports 3D. Version du moteur `2026-09-16-atlas-2`, référence précédente `5a54237f`. Tests supplémentaires : `scripts/test-plan3d-navigation.cjs`.

# maj 16/9/2026 — villa assemblée et retours du contrôle global

- Vue dézoomée : villa alpine contemporaine assemblée, parements en pierre et bois, baies, balcons, toitures/terrasses, bannes, pergola, jardin, sculpture, bassin, ruisseau/passerelle, clôture et caméras. Trois textures WebP CC0 ajoutées, 37,7 Ko. Enveloppe regroupée, intérieurs simplifiés en vue éclatée, ombres mises en cache.
- Séquence d'entrée : retrait enveloppe/toitures, séparation des étages, zoom pièce. Le retour réassemble la villa ; entre pièces, caméra directe depuis sa pose actuelle. Clic plan → sélection du Smartphone conservé. Version moteur `2026-09-16-estate-1`.
- Complément demandé pendant le lot : fondu linéaire des éclairages 3D sur 3 secondes, avec reprise au niveau affiché si la scène change en cours de variation. Halos et éclairage indirect suivent le fondu ; retours des boutons immédiats, valeurs et temporisations du CH5 matériel inchangées.
- Demande GUI supplémentaire de Donatien : correction dans `projects/villa-ftv/ch5/src`, version **1.0.178**, puis synchronisation. Smartphone : joins de retour natifs ajoutés aux commandes globales ; dalle/tablette : suppression du sélecteur CSS `[selected]` qui allumait aussi `selected="false"`. Couleurs et libellés communs via `themes/global-controls.css`, gris au repos et vert sélectionné, contraste ≥4:1, commandes ≥44 px. Aucun état DOM simulé dans la source de déploiement.
- Feedback local : interlocks éclairage/CVC/vacances, stores globaux mémorisés comme commande reçue et désélectionnés après action individuelle. Les changements individuels d'éclairage/CVC retirent un retour global devenu inexact. Les moteurs 3D de toutes les pièces suivent ouvrir/fermer/vacances.
- Synchronisation : configuration canonique à la racine CH5, noms publics nettoyés, CSS partagé copié. Fiche FR/EN/DE et capture Contrôle global mises à jour.
- Recette : 38 contrôles matrice 3D + 28 navigation + 23 fondu linéaire ; 36 combinaisons GUI et 1 292 assertions (dont injection native sans simulation), zéro exception ; contrôle de contraste complet existant à 4:1 réussi. Mesures locales accélérées : environ 53–54 images/s dans les trois vues. Preuves dans `Claude outputs/codex-plan3d-estate/`.
- Source CH5 mise à jour ; CH5Z physique, CPZ et LPZ préexistants préservés. Aucun déploiement matériel dans ce lot. Publication par le flux main → Vercel.


## 16/09/2026 — estate-2, GUI 1.0.179 : villa, animations et HVAC

Demande groupée de Donatien : sous-sol avec cinéma, sauna/hammam, garage et simulateur de golf (16 pièces showcase), grand salon/cuisine/salle à manger au RDC, rampe d'accès garage dégagée, fenêtres vers l'extérieur avec cours anglaises au sous-sol, bannes de chaque pièce RDC. Cinq circuits lumineux indépendants ; fondu linéaire 3 s conservé. Rideaux : flèches horizontales dans les GUI sources.

Audio : ondes sur sources vidéo et musique, diamètres selon le volume A/V ou le volume média distinct, arrêt sur mute/OFF ; cinéma 11 canaux dont arrière/surround/plafond. TV : programmes Canvas animés cinéma, football, tennis, course automobile, 15 images/s sans téléchargement de vidéos ni son. Jardin : luminaires, projections douces, clôtures/terrasse/piscine et lumière sous l'eau ; portiques caméra quatre coins, façades et portail. Cycle 20 s (deux demi-cycles de 10 s, transitions de 2 s). Eau déformée par shader et brise discrète sur une partie du feuillage, haies fixes ; réduction avec le niveau de qualité. Démo automatique : Smartphone 60 s, autres supports 10 s.

**Extension matérielle explicitement demandée** : ON/OFF + Auto/1/2/3 sur toutes les pages HVAC. Contrat JSON canonique, six joins digitaux 610–615, analogique 61, état par pièce C#, miroir EISC, signaux nommés du générateur SIMPL. Voir `projects/villa-ftv/ch5/docs/HVAC-2026-09-16.md`. Les noms/activations réels de la configuration physique restent conservés ; la nouvelle architecture 3D appartient à la démonstration.

Tests locaux : 24 contrôles villa, 28 navigation, 23 fondu, 40 matrice 3D, 36 combinaisons GUI HVAC et 15 contrôles réception native sans simulateur ; 76 contrôles C#/JSON/SMW. Contraste pages/fenêtres/états dans les trois thèmes : aucun texte sous 4:1. Test dédié des délais 60/10 s, volume musique, pause vidéo et shader de l'eau. Mesure locale GPU 1280×800 DPR 1,5 : environ 55–60 images/s (pièce, villa fermée et ouverte). Limite : rendu stylisé enrichi, pas promesse de photoréalisme.

Preuves dans `Claude outputs/codex-plan3d-villa2/` ; dossier `livraison-hvac` : JSON, CH5Z assemblé, SMW préparé. Le projet SIMPL original et ses modifications locales sont préservés : copie = 715 ajouts, aucune suppression. **LPZ non compilé ; aucun déploiement matériel.** C# compilé, mais Windows bloque l'empaquetage final du CPZ (`MSB3441 / 0x800711C7`, contrôle d'applications). Premier CPZ d'essai écarté de la livraison. La mise en service nécessite les bons CPZ/LPZ et la recette Debugger.


## 16/09/2026 — estate-3 : cycle jour/nuit de 70 secondes

À la demande de Donatien : jour stable 30 s, transition progressive vers la nuit 5 s, nuit stable 30 s, transition vers le jour 5 s, en boucle. Le ciel, la lumière naturelle et les luminaires extérieurs suivent la même progression douce. Changement limité au rythme du fond 3D ; GUI 1.0.179 et programmes Crestron inchangés.

Validation ciblée : un cycle complet observé au navigateur, neuf contrôles réussis (plateaux, transitions, reprise et éclairage piscine), aucune erreur JavaScript/shader. Build et lint réussis. Matrice GUI inchangée : ce lot ne modifie ni ses écrans, ni ses thèmes, ni ses interactions. Rapport local : Claude outputs/day-night-verification.json.


## 16/09/2026 — estate-4 : transitions jour/nuit de 10 secondes

Nouvel ajustement demandé : 30 s de jour, transition de 10 s vers la nuit, 30 s de nuit, transition de 10 s vers le jour. Cycle total 80 s, même variation douce et synchronisation des éclairages extérieurs.

Validation : cycle complet de 80 s observé, neuf contrôles réussis (dont les transitions et l'éclairage piscine), aucune erreur JavaScript/shader ; build et lint réussis. Rapport local : Claude outputs/day-night-80-verification.json. Aucun changement de GUI ou de programmes Crestron.

## 17/09/2026 — industrialisation 0.1.0 : registre commun et contrôles pré-bêta

Les 17 simulateurs React sont désormais enregistrés dans `src/components/simulatorRegistry.js`, utilisé par Showcase et DemoMode. Un projet absent est détecté par `scripts/check-catalogue.mjs`, ajouté au prébuild ; le repli silencieux vers Villa Nyon est supprimé. Aucun changement visuel des simulateurs dans ce lot.

Contrôles : 32 chargements navigateur du catalogue et de la démo, sans exception ; build réussi, lint sans erreur (avertissements préexistants). L'audit recense 18 projets / 8 secteurs et 18 fiches FR/EN/DE, avec 173 images présentes. Cette couverture ne qualifie pas encore les fonctionnalités des 17 concepts ni leur déploiement CH5.

Méthode et candidats matériels : `../../docs/industrialisation/`. Le correctif C# de contexte EISC, les copies de configuration et les nouveaux outils qualité sont décrits dans le journal Villa. Dossier pré-bêta Alexandre produit en local ; pas de publication Vercel par cette tâche, pas d'installation sur équipement. Les tests portent sur des snapshots et ne couvrent pas les changements 3D/Wellness ultérieurs de l'autre tâche active.

## 17/09/2026 — rooms-1, GUI 1.0.180 : décors, wellness et voisinage

Lot demandé par Donatien : local technique au sous-sol (17 pièces vitrine), vue villa rapprochée de 10 %, décoration et enceintes différenciées, cinq TV escamotables au pied des lits, écran cinéma agrandi et haut-parleurs dégagés. Ondes audio fines proportionnelles au volume ; mute, OFF et pause les arrêtent. Quatre programmes réellement 3D dans les TV via un rendu partagé 640 × 360 à 10–15 images/s, sans téléchargement vidéo ni son.

Sous-sol entièrement sans fenêtres. Wellness : deux cabines cloisonnées sauna/hammam, carrelage, douche, vasque ; coupe architecturale des plafonds pour voir l’intérieur, vapeur seulement lorsque le hammam fonctionne. Garage atelier avec deux silhouettes sportives distinctes, carrosseries courbes, roues et détails. Route devant le portail, ponts, sentiers, champs, deux ruisseaux, allées d’arbres, voisins et chalets éloignés des clôtures. Décor fixe regroupé par matériau, aucun nouveau modèle distant. Rendu enrichi mais stylisé, pas photographique.

GUI commune : onglets HVAC/Sauna/Hammam, ON/OFF indépendants, cibles sauna 60–100 °C et humidité hammam 90–100 %, plages dans le JSON ; HVAC normal 16–28 °C. Pas de ventilation sauna/hammam ni de température hammam. Joins d620–627, a/s62–65, C# WellnessState, entrées/sorties EISC nommées dans le générateur SIMPL. Détails et recette Debugger : `projects/villa-ftv/ch5/docs/WELLNESS-2026-09-17.md`. Le correctif parallèle de routage inter-écrans dans ControlSystem est préservé et ses 22 scénarios simulés revérifiés ; les autres changements d’industrialisation restent hors publication de ce lot.

Vérifications locales : 36 combinaisons HVAC (555 assertions), 36 combinaisons wellness et retours natifs sans simulateur (632 assertions), 53 tests C#/JSON/SMW wellness et 76 HVAC, 40 contrôles pièces/TV, 27 navigation, 23 fondu, 24 villa, cinq nouveaux contrôles 3D wellness/garage. Matrice 3D supports/thèmes/modes réussie ; audit page/modales/états à 4:1 réussi. Cycle jour/nuit 30/10/30/10 s revérifié. Environ 52–54 images/s mesurées localement à 1280×800, DPR 1,5, rendu GPU. Les performances dépendent de l’appareil et de la connexion.

CH5Z assemblé et CPZ compilé (assembly 1.0.180.0), copie SMW préparée ; **LPZ non compilé, aucun matériel déployé ou vérifié**. Mesures wellness physiques inconnues tant qu’aucun driver ne les fournit. Le dossier `Claude outputs/room-revision/livraison` et les planches avant/après consignent le résultat ; ne pas assimiler la version du site à celle installée sur CP4/TSW.

## 17/09/2026 — industrialisation 0.2.0 : supports et préparation commune

Registre partagé des 17 simulateurs entre Showcase et DemoMode, contrôlé au prébuild. Le mode #demo filtre les interfaces selon le téléphone/tablette déclaré au catalogue ; liens incompatibles/inconnus expliqués en FR/EN/DE, bascule limitée aux supports prévus, boutons flottants 44 px. Les écrans internes des simulateurs sont conservés.

Préparation indépendante CH5/SIMPL depuis un seul profil JSON, contrôle du contrat et empreintes du socle GUI 1.0.181 / C# 1.0.180. Exemple de banc Villa Léman à deux pièces, mêmes sources Grand Montana, CH5Z assemblé. Aucun LPZ compilé ni matériel contacté. Voir docs/industrialisation/LOT-0.2.0.md à la racine du dépôt.

Validation : 43 tests de configuration/compatibilité ; 49 contrôles navigateur démo FR/EN/DE sur téléphone/tablette ; 28 contrôles de chargement et de visibilité HVAC du pilote sur trois supports et trois thèmes ; 76 HVAC + 53 Wellness sur la copie SMW. Build et lint réussis. Workflow GitHub ajouté pour tests, catalogue, build et lint ; il ne remplace pas la recette visuelle/matérielle ni une protection de branche.

Complément de revue visuelle : en 1280 × 800, l’enveloppe Wellness empêchait les anciens sélecteurs de marge d’agir et les boutons de ventilation dépassaient de leur carte. Correction dans themes/room-controls.css commun, GUI 1.0.181 ; ON/OFF et ventilation sur une ligne en faible hauteur, cibles tactiles conservées. Matrice HVAC relancée avec succès : 555 contrôles ; premier essai parallèle expiré à la capture, conservé parmi les preuves. C# inchangé en 1.0.180.

Validation finale GUI 1.0.181 : 632 contrôles Wellness (36 combinaisons et retours natifs) et contraste 4:1 réussis. Les fiches FR/EN/DE et captures d’accueil sombre/clair décrivent la disposition compacte.

## 17/09/2026 — stadiums-1 : enceintes sportives dans les TV 3D

À la demande de Donatien, tennis, football et course automobile disposent maintenant de tribunes, public fixe, projecteurs et tableaux d'affichage. Court central en terre battue avec chaise d'arbitre et bancs ; stade de football avec tribunes couvertes, abris et marquages complémentaires ; circuit avec paddock, garages, gradins, barrières et ligne de départ. Caméras recadrées pour montrer les enceintes. Joueurs, balles et voitures restent animés.

Nouveau module `public/plan3d/tv-venues.js` : décor procédural regroupé en deux maillages instanciés et un tableau, soit trois appels de dessin par programme. 620 à 1 060 spectateurs selon le sport ; 8 090 octets de code (3 487 compressés en gzip), aucun modèle ou média distant supplémentaire. Rendu TV partagé 640 × 360, 10–15 images/s, anticrénelage deux échantillons ; le plan de la villa conserve sa cadence indépendante. Ressources graphiques libérées à la fermeture, vérifiées à zéro après destruction du banc TV.

Build et lint réussis. 31 contrôles `scripts/test-tv-stadiums.cjs` passent sur Vite preview : trois programmes × trois thèmes × deux modes, pause/reprise/menu/OFF, absence d'erreur JavaScript/shader dans la vue 3D, retour vidéo dalle/tablette. Mesures sur ce laptop, 1280×800 DPR 1,5 : 52,0 à 53,5 images/s ; ce ne sont pas des garanties tous appareils. Deux messages console préexistants dalle/tablette (WebXPanel et tracé SVG) reproduits sur Vercel avant publication, consignés séparément. Aucune modification GUI CH5/JSON/C#/SIMPL par ce lot ; GUI toujours 1.0.181. Preuves et planche avant/après : `Claude outputs/sports-stadiums/` à la racine du dépôt.

## 17/09/2026 — valley-1 : lacs, ruisseaux continus et couverture du paysage

Deux lacs alimentent les ruisseaux, dont le profil descend jusqu'au-delà du terrain visible. Relief creusé suivant la même définition que l'eau ; berges rocheuses et roseaux, ponts sur la route publique. Les chemins des chalets rejoignent la route, contournent les lacs et aboutissent aux escaliers ; soubassements et poteaux de terrasse épousent les terrains en pente. La bande beige de la capture signalée était un chemin, pas de l'eau : sa largeur et ses raccordements sont clarifiés.

Onze parcelles, bosquets de 620 conifères instanciés et 1 800 petites touffes ; texture d'herbe procédurale, feuillage densifié. Les champs évitent les pentes et les berges ; le premier plan des vues pièces reste dégagé. Aucun fichier média ou modèle distant supplémentaire ; environ 4 Ko gzip supplémentaires pour les modules de paysage. La neige reste intégrée au relief unique, sans seconde couche.

Validation : build/lint, 29 contrôles du paysage (jour/nuit, trois thèmes × deux modes, navigation, intersections réelles eau/terrain) ; les 31 contrôles TV passent aussi. Mesures locales 1280×800 DPR 1,5 autour de 53–56 images/s, dépendantes du matériel. Cycle 30/10/30/10 conservé. Preuves et planche avant/après en colonnes par thème : `Claude outputs/alpine-landscape/`. Premier essai du banc expiré en resélectionnant la pièce déjà active ; scénario corrigé pour utiliser la molette de retour, puis matrice réussie. Aucun changement GUI, JSON, C# ou SIMPL par le lot paysage ; GUI 1.0.181 inchangée.


## 17/09/2026 — audio-1 : ondes agrandies et Suite invités

Diamètre des ondes multiplié par deux, proportionnel au volume de la source audible : audio/vidéo (a52) ou lecteur musique (a254), conformément aux deux volumes indépendants existants. Mute, OFF, pause vidéo et volume nul arrêtent l'animation. Transparence légère conservée ; anneaux légèrement dégagés des façades des enceintes, sans désactiver leur occlusion par les objets.

Cause reproduite dans la Suite invités, la terrasse et la piscine : le préréglage historique source=5 ne déclenchait pas le booléen musique. L'initialisation du feedback local traduit désormais ce préréglage en musique active et source vidéo éteinte. L'enceinte gauche des deux suites est dégagée du mobilier et de la TV escamotable. Enceintes animées ajoutées dans le vestibule Wellness, le garage et le simulateur de golf. Total : 32 enceintes dans 15 pièces ; cuisine sans enceintes selon la demande précédente, local technique sans équipement AV.

Recette dédiée scripts/test-plan3d-audio.cjs : 263 contrôles locaux réussis (17 pièces, quatre sources vidéo, deux volumes, mute/OFF/pause, retour de pièce, visibilité réelle par rayons, trois thèmes, normal/Scène, feedback dalle/tablette). Les deux suites présentent chacune deux anneaux dégagés. Aucun défaut JavaScript/shader téléphone ; messages WebXPanel/SVG préexistants dalle/tablette consignés séparément. Deux assertions supplémentaires verrouillent les erreurs des modes normal et des autres supports. Build/lint réussis ; 56,0 images/s mesurées localement sur 4 secondes, 1280×800 DPR 1,5. Aucun média distant ajouté. Preuves : Claude outputs/audio-waves/qa-final, baseline et planche-avant-apres.png.

Périmètre : fond 3D et feedback local showcase uniquement. Source GUI, JSON de déploiement, C# et SIMPL inchangés ; aucune compilation ou installation matérielle par ce lot. Chargeur et API 2026-09-17-audio-1 ; imports paysage valley-1 et TV stadiums-1 conservés.


## 17/09/2026 — lighting-1 : scènes en journée et appliques de façade

Rééquilibrage des intérieurs en coupe : contribution naturelle réduite à 32 % du réglage extérieur, spot de fenêtre 32 au lieu de 90, rebond des lampes conservé également en journée. La couleur du rebond mêle progressivement ciel et éclairage chaud. Aucun changement d'exposition lié aux scènes ; le paysage reste indépendant. Jour/nuit 30/10/30/10, transmission volet × store × rideaux et fondu linéaire de trois secondes conservés. Pièces sans fenêtres sans apport naturel ; OFF ne laisse aucun éclairage artificiel de pièce.

54 appliques à double faisceau sur montants de pierre, façades et volumes des étages. Les supports en pierre sont élargis pour placer les luminaires sur le mur, sans les monter sur les vitrages. Projection chaude procédurale regroupée en un seul maillage transparent (un appel de dessin), synchronisée avec le crépuscule et avec la disparition des façades. Aucune nouvelle lumière dynamique, ombre calculée ou ressource distante ; environ 1 Ko gzip de code ajouté.

Noms choisis par Donatien : pièce 11 Terrasse & Jardin → Pool House ; pièce 14 Pool House → Bar & Lounge. Générateur sync-villa-crans.py mis à jour, deux configurations publiques régénérées par clean_config. Identifiants et pilotages inchangés. Le JSON physique garde exactement la même empreinte SHA-256 ; GUI source, C# et SIMPL inchangés, aucun matériel déployé.

Validation locale : 16 contrôles visuels/numériques du contraste (quatre scènes × jour/nuit × ouvert/fermé, salon/cinéma/bar, façades), 23 contrôles de fondu, 35 contrôles de noms/thèmes/langues/supports et d'occultations. Trois thèmes en mode normal et Scène ; faisceaux masqués dans la vue pièce. Les noms sont vérifiés sur trois supports × FR/EN/DE × trois thèmes. Les deux assertions supplémentaires du banc de contraste verrouillent la version et un écart minimal notable en journée. Build/lint réussis. Premier essai de la matrice de noms lancé avant la disponibilité des fonctions GUI : attente d'initialisation corrigée, puis matrice réussie.

Mesure sur la zone Bureau : luminosités moyennes jour OFF/CINÉMA/REPAS/TOTAL de 0,440/0,514/0,595/0,650 avant à 0,255/0,391/0,521/0,607 après ; pas une mesure lux physique. Nuit et occultations fermées restent comparables. 53,6 images/s mesurées sur ce laptop en vue villa nocturne 1280×800 DPR 1,5, dépendantes de l'appareil. Preuves : Claude outputs/scene-contrast/baseline, qa, matrix, fades et planche-avant-apres.png.


## 17/09/2026 — feedback-1 : écrans dégagés, éclairage localisé et ondes en mouvement

La TV de la salle à manger est déplacée sur une travée libre, entre buffet et cave à bouteilles, et agrandie. Le rail de spots est reculé ; l'écran reste sous les appliques, hors de l'axe de la suspension. Contrôle élargi aux autres pièces : applique du Salon décalée, rail du Bureau reculé, écran cinéma ajusté sous sa corniche avec la barre de son au-dessus du sol. Règle permanente ajoutée à CLAUDE.md et aux consignes locales : aucun mobilier, rideau ou équipement ne masque un écran allumé ; contrôler les vrais obstacles, sans contourner la profondeur.

Le blocage des scènes Salon/Suite parentale n'a pas été reproduit sur une session neuve : les quatre boutons transmettaient déjà quatre ensembles de niveaux distincts. Leur rendu est amélioré : lumière d'ambiance localisée au lampadaire du canapé et près des chevets ; contribution distincte des corniches/appliques/LED aux deux lumières existantes. Fondu linéaire 3 secondes, jour/nuit, occultations, presets mémorisés et feedbacks GUI conservés.

Ondes audio : même anneau fin, expansion visible de 60 à 100 % du diamètre maximal, puis disparition, toutes les 1,6 seconde. Diamètre maximal proportionnel au volume de la source audible ; AV/musique distincts, mute/OFF/pause/volume nul respectés. Aucun maillage, texture distante ou lumière supplémentaire.

Recettes : scripts/test-plan3d-room-feedback.cjs (boutons réels, quatre scènes Salon/Suite × jour/nuit × ouvert/fermé, rayons caméra-écran sur les 11 TV), test-plan3d-audio.cjs (mesure temporelle sur chaque enceinte) et test-plan3d-lighting.cjs (fondu et interruptions). Preuves et résultats dans Claude outputs/room-feedback. Ce lot ne change ni la GUI, ni la configuration physique, ni C#/SIMPL ; aucun déploiement matériel.

Validation du lot : 69 contrôles scènes/TV réussis, 280 contrôles audio réussis (15 pièces et 32 enceintes, amplitude mesurée pendant un cycle complet), 23 contrôles de fondu réussis. Les tests plus fins ont révélé le rail du Salon dans l'axe de la caméra en Mode normal ; tous les rails sont désormais rapprochés du mur arrière. Contrôle final normal 1280 × 800 : 6 006 rayons caméra-écran dégagés sur 11 TV, volets/rideaux ouverts et fermés. Build et lint réussis (avertissements préexistants). Mesure locale : 56,8 images/s, DPR 1,5 ; 459 octets gzip ajoutés aux deux modules, aucune ressource distante ni lumière supplémentaire. Preuves dans Claude outputs/room-feedback (before, qa, audio, normal-dense, fades).

Mode Scène 1920 × 1080 : 23 contrôles réussis, 6 006/6 006 rayons dégagés également. Trois thèmes photographiés dans les deux modes ; dalle et tablette gardent la vidéo de fond (banc audio).


## 17/09/2026 — tour-1 : séquence résidentielle dédiée à Villa Crans

Entrée par le secteur Residential/Résidentiel : Smartphone en premier, vue villa assemblée pendant 3 secondes, pièce aléatoire différente toutes les 5 secondes, passage au TSW à 60 secondes. Présentation TSW 10 secondes après chargement, puis nouvelle minute Smartphone en boucle. La dernière visite commence à t=58 et se termine à t=60. Aucune attente d'inactivité entre ces changements automatiques ; intervention manuelle prioritaire et reprise après 60 s sur téléphone, 10 s ailleurs. Le bandeau ramène la carte du projet actif dans la zone visible après navigation.

Horloge 30/10/30/10 conservée entre les châssis : scène CINÉMA basse et variée dans les 17 pièces au début du crépuscule, fermeture des rideaux ; OFF et ouverture des rideaux au début de l'aube. Les fondus restent linéaires sur 3 secondes. Le curseur visite les onglets et commandes HVAC/volume sans contredire cette ambiance. Volets, stores et bannes ne sont pas assimilés aux rideaux. États par pièce synchronisés dans le feedback local Showcase, sans sélectionner successivement toutes les pièces ni faire sauter la caméra.

Validation locale : 34 contrôles du nouveau banc test-villa-tour.cjs, cycle observé sur plus de 110 secondes (jour/nuit/aube/nuit, deux passages Smartphone), navigation par le menu depuis Appartement Carouge, rythmes, tirage sans répétition, pointeur animé et priorité manuelle. Trois thèmes × normal/Scène photographiés. Les 23 contrôles de fondu passent. Premier essai du nouveau banc : assertion trop restrictive sur le nombre de coordonnées distinctes du curseur ; remplacée par le nombre réel de déplacements, puis cycle complet repassé. Deux messages console TSW préexistants (WebXPanel absent et tracé SVG) consignés séparément ; aucune nouvelle erreur. Build/lint réussis, avertissements préexistants.

Preuves : `Claude outputs/villa-tour/qa-final`, `fades`, `comparison/index.html`. Aucun modèle, média ou éclairage dynamique ajouté. Source GUI, JSON physique, SIMPL# et SIMPL Windows inchangés par ce lot ; aucune compilation ou livraison sur matériel.

Contrôles complémentaires : 27 contrôles de navigation 3D réussis, quatre contrôles de reprise/menu/autre projet réussis. Comparatif visuel avant/après, trois thèmes en colonnes : `Claude outputs/villa-tour/comparison/index.html`.

Ajustement de chronométrage après le premier contrôle public : les pauses de déplacement du pointeur vers la liste des pièces sont plafonnées par la prochaine échéance, pour ne pas ajouter 810 ms après un ralentissement de rendu. Le banc horodate désormais les événements de sélection réels, avant le rendu synchrone, au lieu de déduire leur heure des captures échantillonnées.

Publication finale vérifiée : **b1de7af0**, main → Vercel. Les 34 contrôles du cycle complet passent sur le site public final, avec événements de sélection horodatés avant le rendu, deux passages Smartphone et TSW, ambiances de toutes les pièces, priorité manuelle et trois thèmes × normal/Scène. Aucune nouvelle erreur. Ressources publiques comparées aux octets Git et nouveau bundle React confirmé. Rapports, captures publiques et comparatif avant/après archivés dans `docs/verification/2026-09-17-tour-1/` à la racine du dépôt. Aucun programme matériel modifié ou déployé par ce lot.


## 17/09/2026 — journey-1 : parcours guidés et lisibilité nocturne

Dernière demande de Donatien : chaque pièce montre un parcours complet. Tablette/dalle/PC : pièce → éclairage → HVAC → audio/vidéo → Apple TV → IPTV → volume → OFF audio/vidéo. Les simulateurs sans ces deux sources utilisent deux sources réellement disponibles ; un lecteur audio se termine par Pause. Aucun clic aléatoire sur réglages, alarmes ou commandes générales. Trois pièces sont parcourues avant la poursuite du carrousel.

Villa Crans Smartphone : fermeture de tous les moteurs présents ; de nuit TOTAL puis CINÉMA, de jour CINÉMA puis ouverture de tous les moteurs ; ensuite HVAC, sources Apple TV/IPTV, volume, OFF A/V. Les motorisations finissent leur course et chaque fondu de scène dure trois secondes. La branche jour/nuit est choisie au début de la visite ; l'ambiance globale n'écrase pas la pièce en cours. Les autres pièces suivent toujours le cycle 30/10/30/10. Vue villa initiale conservée trois secondes. Les anciens créneaux de cinq secondes par pièce sont remplacés : la dernière pièce se termine avant le changement de châssis, les 60 secondes Smartphone et 10 secondes TSW sont désormais des durées minimales. La tablette Villa Crans montre trois visites complètes. Intervention manuelle toujours prioritaire, délai de reprise 60 secondes Smartphone / 10 secondes autres supports.

La demande « jamais de pièce dans le noir total » remplace l'ancienne exigence de rendu complètement noir : faible remplissage de présentation par les deux lumières déjà présentes (hémisphère minimum 0,32, remplissage 0,18). Les luminaires commandés et leurs retours restent strictement à zéro en OFF. Aucun ajout de lumière, modèle ou média distant. Contraste mesuré Bureau de jour OFF/CINÉMA/REPAS/TOTAL : 0,259 / 0,381 / 0,518 / 0,599 ; valeurs de pixels, pas des lux.

Corrections constatées pendant la recette : le curseur CH5 synthétique ne transmettait pas toujours le volume ; publication du même join analogique dans le simulateur local uniquement. Les ancêtres masquant un bouton ne sont plus considérés comme une cible visible ; défilement des panneaux existants avant déplacement. Seuil de taille évalué avant réduction du châssis. Appartement Carouge : contrôles du lecteur et de la liste des pièces conservés dans le DOM pendant les mises à jour React, permettant le glissement complet du volume. Villa Nyon : volume réellement contrôlé et pourcentage synchronisé. FTV Home : source Apple TV, volume par écran et OFF de l'écran ciblé ; captures et fiches FR/EN/DE actualisées.

Recette locale : 34 contrôles du cycle Villa Crans, 122 contrôles sur cinq parcours React, 23 contrôles de fondu, 18 contrôles de contraste, 8 contrôles fiches/volume/cibles et comparaison trois thèmes × normal/Scène. FTV Home possède ses deux thèmes clair/sombre, sans verre dépoli. Premiers essais ont révélé les défauts de volume, de clipping et de remontage React ci-dessus ; tous corrigés puis recontrôlés. Pas de nouvelle erreur navigateur ; messages WebXPanel/SVG préexistants TSW consignés séparément. Build/lint réussis avec avertissements préexistants.

Preuves et comparaison : `docs/verification/2026-09-17-journey-1/` à la racine du dépôt. Source GUI CH5, configuration physique, C# et SIMPL inchangés ; aucun matériel compilé ou déployé. Le tracé F1 demandé ensuite est uniquement consigné dans `apps/showcase/docs/TODO-SHOWCASE.md`, sans modification de la simulation sportive.


Publication vérifiée : **74cd4a41**, main → Vercel. Quatre ressources publiques identiques aux octets Git ; **34 contrôles Villa Crans et 122 contrôles React réussis sur le site public**, soit 156. Cycle jour/nuit, deux passages Smartphone et TSW, sources et volume réels, arrêt A/V, priorité manuelle et minimum de visibilité confirmés. Aucun nouveau défaut navigateur ; messages préexistants du TSW séparés. Preuves `production/`, `production-react/` et `production-assets.json` dans `docs/verification/2026-09-17-journey-1/`. Aucun matériel déployé. La TODO F1 est enregistrée sans réalisation.


## 20/09/2026 — reprise maquette bijouterie : TSW HTML/CSS et passages yacht

Application des dernières consignes : retrait du modèle 3D des dalles VCA/Sunrays au profit de cartes de niveaux/espaces en HTML/CSS avec états lumineux ; maintien des scènes, circuits, musique et ambiances. La présentation Smartphone conserve son fond 3D synchronisé. Dix passages latéraux (bâbord/tribord sur cinq ponts) ajoutés à Sunrays, mobilier et pavillons reculés ; export glTF vérifié.

214 contrôles dalles/géométrie/export, 43 contrôles de fond Smartphone sur 50 états, build et lint réussis. Trois thèmes, trois formats de dalle, modes normal/Scène Smartphone ; aucune exception JavaScript. Un débordement audio sur format compact a été corrigé et la matrice repassée. Captures, fiches FR/EN/DE et comparaison avant/après : `docs/verification/2026-09-20-panels-passages/`. Chromium logiciel ; pas de recette sur matériel physique. La géométrie est conceptuelle, pas un plan naval. Aucun changement CH5/C#/SIMPL.


## Mer Sunrays — 20 septembre 2026

Mer animée autour de la coque : houle douce, rides fines, reflets du ciel et horizon adouci, adaptés aux trois ambiances. Animation suspendue en mouvement réduit et mer masquée en coupe. Géométrie à budget inchangé ; aucun FPS garanti. Contrôles ciblés réussis sans erreur de shader, build/lint réussis avec avertissements préexistants. Comparaison et résultats : `docs/verification/2026-09-20-sea/`. Les interfaces et programmes matériels ne changent pas.


## Smartphone et lieux 3D — 21 septembre 2026

Yacht Sunrays et Boutique VCA s’ouvrent sur Smartphone lors du choix du projet ou d’une URL sans support. Un lien explicitement ciblé vers une dalle reste respecté. Auditorium Richmond et Club L’Étoile proposent désormais Smartphone : commandes réparties en onglets, trois thèmes, arrière-plan 3D en coupe à côté du châssis. Auditorium : gradins, scène, pupitre, écran, enceintes et caméras ; club : piste, DJ, bar, lounge et éclairage. Les scènes/circuits/couleur/écran de l’auditorium et les effets lumineux/fumée du club actualisent le modèle. Aucun son, pas de clignotement du stroboscope dans la 3D.

Les anciens supports conservent leur GUI. Les modèles sont conceptuels et la salle ne représente pas les 1000 sièges du projet commercial : 60 sièges schématiques pour garder un rendu léger. Aucun programme matériel modifié. Preuves et limites : `docs/verification/2026-09-21-venues/`. Fiches FR/EN/DE actualisées.


### 21 septembre 2026 — fond 3D continu en Mode Scène
Conférence et discothèque : le canvas adapte aussi sa largeur CSS lors du redimensionnement, supprimant la bande vide sous la colonne de droite. Logos et sélecteurs de support conservés. Vérification navigateur aux largeurs 1600 et 1280 px, aucune erreur JavaScript ; build et lint réussis (avertissements existants). Aucun écran de simulateur ni fiche projet modifié.


## 21/09/2026 — Centralisation iPhone C1 : publication de la page

Demande explicite de Donatien : publier sur Vercel la mise à jour fournie dans le paquet C1. La source commune `projects/villa-ftv/ch5/src/iphone.html` reçoit le diagnostic `CENT-20260921-1`. Sa copie publique est régénérée par la fonction `patch_html` de `scripts/sync-villa-crans.py`, limitée à cette page pour conserver les autres évolutions déjà présentes. Seul le bloc de diagnostic change ; boutons natifs CH5, joins, styles, configuration de démonstration et moteur `local-feedback.js` conservés.

La mesure démarre à la pression, conserve les retards jusqu’à 45 secondes, distingue callback/DOM/frame et exclut les appuis ambigus ou sur un état déjà actif. Le bandeau reste masqué par défaut, cinq appuis sur Centralisation pour l’afficher. En mode showcase, les diagnostics restent locaux : aucun envoi sur le sériel 100. Cette publication ne démontre pas la disparition du retard sur l’iPhone relié au CP4.

Vérifications : build et lint réussis (avertissements existants), 14 tests du diagnostic réussis, syntaxe des scripts inline et identité des attributs des boutons contrôlées. La batterie générale donne 39/43, avec les quatre mêmes échecs sur le commit initial inchangé : configuration `meta.version=1.0.201` contre profil de qualification `1.0.196`. Le profil de qualification matériel n’a pas été assoupli pour publier la vitrine. Chromium se ferme par SIGSEGV avant le chargement ; aucun résultat de rendu, de contraste ou de recette Safari/iPhone n’est revendiqué. Les écrans de présentation et fiches commerciales ne changent pas. Preuves : `docs/verification/2026-09-21-centralisation-c1/` à la racine.

Artefacts : source iPhone C1 et showcase mis à jour ; aucun CH5Z, CPZ ou LPZ compilé ou envoyé. Le C# C1 reste dans le paquet remis à Donatien et n’est pas ajouté au dépôt par cette publication du site. Le correctif matériel complet conserve son installation et sa recette séparées.


## 26/09/2026 — Hotel Brassus, vitrine 2.1.0

Nouveau projet Hôtellerie, distinct de Hotel Geneva. Import reproductible du GUI HDH CH5 2.12.16 depuis le dossier fourni, avec ses thèmes Original/Clair/Sombre et sept profils locaux. Retours natifs CrComLib simulés ; aucun contact avec un automate. Sources de l'hôtel préservées. Correction de contraste du menu et des valeurs en thème sombre dans une feuille réservée à la vitrine ; ouverture du panneau des circuits via l'adaptateur local.

Bouton Maquette 3D dans la colonne du site, avec vue agrandie hors châssis : six niveaux/extraits issus des plans AV, vue en coupe et toitures, isolation par niveau, rotation, zoom, jour/nuit. Implantation globale, hauteurs et finitions interprétées, clairement signalées ; ce n'est pas un BIM de l'ensemble du bâtiment. Plans bruts non publiés. Mobilier instancié par niveau et chargement 3D à la demande. Pas de smartphone inventé ni de parcours de démo automatique sur ce GUI imbriqué ; autres projets inchangés.

Fiches FR/EN/DE et captures ajoutées. Sources, empreintes, décisions et limites : `docs/hotel-brassus.md`. Recette : `docs/verification/2026-09-26-hotel-brassus/`. Aucun programme ni matériel Crestron modifié ou déployé.


## 26/09/2026 — Hotel Brassus iPhone, vitrine 2.1.1

Demande explicite : adaptation portrait et ouverture Hôtellerie sur Hotel Brassus / Smartphone avec maquette 3D. Dalle TSW, PC/XPanel et Tablette : GUI CH5 original et vidéo de fond. Adaptation dédiée `phone.html/css/js`, commandes locales sans transport matériel, sept espaces, trois thèmes Original/Clair/Sombre conservés, scènes/circuits, volume/sources/mute, stores avec arrêt et consigne. États conservés entre espaces durant la session. Cette adaptation web ne constitue pas un CH5Z livré au matériel. Source CH5 de l'hôtel et copie native inchangées.

La maquette ouvre en vue globale, puis suit le niveau d'un espace sélectionné ou d'une commande d'éclairage. Éclairages synchronisés, molette de zoom, cadrage entre le téléphone et la colonne en modes normal/Scène. Les limites architecturales de la maquette restent celles documentées au lot 2.1.0. Aucun modèle 3D chargé en fond sur les trois grands supports.


## 26/09/2026 — Référence Smartphone commune : grand iPhone

À la demande explicite de Donatien, tous les projets utilisent le grand format portrait iPhone 18 Pro Max (Apple FR vérifié le 26/09/2026 : https://www.apple.com/fr/iphone-18-pro/specs/). Écran 6,9 pouces, 1320 × 2868 pixels, boîtier 78 × 163,4 mm. Configuration partagée `src/data/devices.js` : écran 440 × 956 unités CSS, GUI 440 × 863 après zones réservées de présentation 59/34, boîtier graphique 488 × 1022. La taille physique calibrée et le Mode Scène utilisent cette même configuration. Remplace la référence iPhone 16 Pro antérieure ; aucune variante par projet.


## 26/09/2026 — Accès mobile exclusivement simplifié, vitrine 2.1.2

Demande de Donatien : smartphones et tablettes affichent seulement le catalogue tactile et son lecteur de GUI. Le choix est fait avant tout rendu du site complet, pour toutes les routes, paramètres et ancien hash #site. Les liens #demo/projet restent utilisables et le retour ouvre le catalogue. Suppression du bouton « Ouvrir le site complet » dans le catalogue et la page indisponible. Les ordinateurs conservent le site complet. Détection iOS/Android et iPad avec user-agent de bureau ; rotation iPad maintenue en tablette.

## 26/09/2026 — Hotel Brassus, enveloppe et caméra 2.1.3

Enveloppe 3D complète inspirée du bâtiment construit : murs, vitrages, bois, dalles, toits végétalisés, rampes et panneaux photovoltaïques. Les dimensions extérieures restent interprétées depuis les plans AV partiels. Caméra alignée sur Villa Crans : transition par espace, molette descendante vers la vue complète, molette montante progressive vers la dernière zone. Sept cibles distinctes et conservation de la sélection.

## 26/09/2026 — Auditorium Richmond, lumière et vidéo 2.1.4

Les scènes d'éclairage pilotent désormais quinze projecteurs et seize bandeaux LED dans la salle 3D avec un fondu continu de quatre secondes. La page Caméras regroupe le bouton REC, les choix PTZ, le zoom, le recentrage et une image simulée de l'estrade qui suit les mouvements. La section Captation séparée est supprimée. Les quatre boutons du mur LED pilotent directement la présentation climatique, la présentatrice fictive du journal de 20 h, la vue live de la salle ou le logo officiel Fréquence TV sur l'écran 3D, sans aperçu supplémentaire sous les commandes Smartphone. Aucun équipement réel n'est commandé.

L'Étoile Club sélectionne désormais le bâtiment ou une salle depuis un menu sous le titre. La molette alterne entre la vue complète et la dernière salle avec un déplacement progressif de la caméra. L'ancien onglet Espaces devient Écran et propose quatre sources directement synchronisées sur l'écran du modèle 3D, sans vignette sous les boutons. Les enseignes Studio 77, Neon Foundry et Sky Garden restent derrière la surface vidéo pour ne plus masquer la source active.

## 26/09/2026 — Hotel Brassus, éclairages et rideaux 2.1.5

Toutes les pièces de la maquette reçoivent corniches, spots, appliques, balises basses, suspensions ou chandeliers. Les scènes du Smartphone modulent la luminosité de la pièce sélectionnée. Le décor alterne dix secondes jour et dix secondes nuit. Les Stores du Bar, du Restaurant et des Séminaires ferment et ouvrent des rideaux visibles. La molette commute uniquement entre l'hôtel complet et la dernière pièce centrée.

## 26/09/2026 — Filtre de secteurs mobile 2.1.6

Le catalogue iPhone et tablette affiche sous le logo Fréquence TV un menu déroulant de secteurs. Le choix filtre immédiatement les projets compatibles avec le support courant. Le sous-titre est raccourci en « Interface Crestron CH5 ».

## 26/09/2026 — Kyoto Rooftop et palette Hotel Brassus 2.2.0

Le Sushi Bar Kyoto adopte un restaurant de luxe sur deux niveaux avec salle vitrée, bar, salon privé, terrasse et rooftop sous pergola. Son nouveau GUI pilote les zones, cinq scènes et quatre groupes lumineux synchronisés avec la maquette. Le modèle 3D apparaît derrière la version Smartphone ; Dalle TSW et Tablette conservent la vidéo. Description et limites : `docs/restaurant-kyoto-rooftop.md`.

Le GUI iPhone de l'Hotel Brassus reprend la palette du CH5 des autres supports : vert profond `#283b32`, vert de sélection `#517866`, fond clair et accent or `#d2ab21`. Les fonctions et la maquette restent inchangées.

## 26/09/2026 — Feedback Hotel Brassus et extension Kyoto 2.2.1

Tous les boutons de l'iPhone Hotel Brassus utilisent le même feedback que le CH5 : état inactif vert cyan foncé avec texte blanc, état actif en dégradé très sombre avec double contour or. La règle couvre Éclairages, Audio, Rideaux, Température et la navigation basse.

Kyoto Rooftop passe à quinze espaces sur trois niveaux et une emprise environ quatre fois supérieure. Chaque espace possède un mouvement de caméra distinct et s'isole lors du zoom. Molette descendante : vue complète ; molette montante : retour sur la dernière pièce sélectionnée.

## 27/09/2026 — Kyoto Gardens et éclairages Hotel Brassus 2.2.2

Kyoto abandonne le bâtiment rectangulaire au profit de quinze pavillons aux formes et couvertures distinctes, reliés par des promenades paysagères. Chaque zone zoomée montre sa propre implantation d'au moins quatre tables et seize chaises, ainsi que des balises au sol, appliques murales, spots et lignes lumineuses au plafond.

Les scènes iPhone Hotel Brassus sont émises avant le rafraîchissement de l'interface et leur contraste dans la maquette est renforcé. Le fondu reste de quatre secondes ; l'écart mesuré entre Total et Éteint dépasse un facteur 100 sur les matériaux lumineux.

## 27/09/2026 — Vue 3D en premier et bandeau de retour permanent 2.2.14

Les GUI Boutique Auralis et M/Y Asteria ouvrent sur l'onglet Vue 3D, placé en première position de la barre du bas sur iPhone et de la colonne de gauche sur les autres supports. La maquette 3D s'affiche désormais dans la carte du GUI sur tous les supports hors dalle murale, y compris quand le modèle de fond du site est actif : les commandes partent alors vers les deux vues.

Le bloc « Exploration 3D » (intitulé, sous-titre et puces de niveaux) et la liste « Explorer la 3D » disparaissent hors dalle murale ; la navigation entre espaces passe uniquement par le menu déroulant « Espace sélectionné » et le bouton de vue d'ensemble. Le bouton d'export de capture du modèle est retiré de toutes les interfaces.

En mode démo mobile, le bandeau de retour ne se masque plus après 4,5 secondes : il devient une barre fixe en bas de l'écran, sous la barre de menu de la GUI, sans recouvrement.

## 27/09/2026 — Entrée guidée rétablie, bandeau en haut, film recentré 2.2.15

Le parcours guidé de Boutique et Yacht repartait à vide depuis l'ouverture sur la Vue 3D : le moteur attendait au moins trois cibles cliquables, qui n'existent que sur l'onglet Commandes. Un parcours guidé pilote la GUI par son API : il démarre désormais dès que l'interface est prête. Le curseur ouvre lui-même l'onglet Lumière avant la première zone, puis revient sur la Vue 3D à la fin du cycle. Avec le modèle de fond du site, la maquette du châssis se charge deux secondes plus tard afin que les deux scènes WebGL ne s'initialisent pas en même temps.

Le bandeau de retour du mode démo passe en haut de l'écran, au-dessus de la GUI, toujours sans masquage automatique.

Sur l'accueil, l'espace entre le bloc d'accroche et le film tombe de 30 à 10 px et le film se dimensionne sur la hauteur réellement disponible, centré horizontalement : il tient en entier dans la fenêtre de 1280 x 720 à 1920 x 1200 sans défilement.

## 27/09/2026 — Boutique par espace, stores et yacht de jour 2.2.16

Boutique et Yacht laissent dix secondes au visiteur avant l'entrée du curseur ; Restaurant garde son entrée courte.

Boutique : une scène ne s'applique qu'à l'espace sélectionné, « Toute la boutique » restant le seul choix qui agit partout ; la vue d'ensemble montre donc les zones allumées et les zones éteintes. Le cadrage d'un espace s'élargit (champ de 74°, caméra reculée dans la pièce) pour montrer la salle entière. Chaque salon reçoit des luminaires et du mobilier distincts — suspensions, rail de spots, lampadaires, console, banquette, tapis — tandis que les bandeaux LED au sol et en corniche font désormais le tour des quatre côtés de chaque espace, aux deux niveaux. Les façades des deux niveaux reçoivent des baies vitrées avec stores motorisés : une section « Stores & éclairage général » pilote les quatre façades ou toutes à la fois en ouvert, mi-hauteur ou fermé, et allume ou éteint l'ensemble du bâtiment.

Yacht : la maquette embarquée dans le châssis reste en plein jour et cadre uniquement l'espace choisi ; le cycle jour / nuit continue sur le modèle de fond du site.

## 27/09/2026 — La scène par espace tient dans le temps 2.2.17

Une scène appliquée à un salon était bien limitée à cet espace, mais revenir à « Toute la boutique » renvoyait aussitôt l'éclairage de la zone globale à chaque pièce : tout redevenait uniforme et la fonction paraissait inopérante. La sélection d'un espace n'émet plus de commande d'éclairage globale ; seule une scène ou l'éclairage général appliqués à « Toute la boutique » touchent l'ensemble du bâtiment.

Chaque salon reçoit deux nappes lumineuses au sol, indexées sur les corniches et les spots : depuis la vue d'ensemble, un espace allumé se distingue immédiatement d'un espace éteint.

Les commandes de stores et d'éclairage général sont désormais relayées au modèle 3D de fond du site, qui les ignorait faute d'être déclarées dans la liste des commandes autorisées.

## 27/09/2026 — Restaurant en gradins, retours Boutique et ergonomie mobile 2.2.18

Kyoto Gardens abandonne l'archipel de pavillons : trois plateaux continus en gradins (sol et plafond d'un seul tenant par niveau), les salles ouvertes sur le devant de chaque terrasse derrière un garde-corps vitré, deux volées d'escalier à paliers reliant les niveaux à droite du bâtiment, le paysage (allées, bassin, lanternes) déplacé sur le parvis. En vue de zone, l'ossature située au-dessus du niveau visité s'efface, façon maquette en coupe. Les quinze zones, les scènes et les circuits restent identiques.

Boutique : plus d'applique ni de décor mural sur les murs de façade vitrés ; la section Stores pilote les baies de l'espace sélectionné (ou de toute la boutique) ; une scène jouée dans le Hall n'entraîne plus l'ambiance de tout le bâtiment, désormais calculée sur la moyenne des espaces.

L'onglet Vue 3D des GUI Boutique et Yacht est mis de côté : masqué par défaut, il revient avec le suffixe `/5` dans l'adresse et disparaît avec `/6` (mémorisé par navigateur). Le modèle 3D de fond du site n'est pas concerné.

Barre des projets : le bouton « + » et la description défilante disparaissent, les flèches du clavier ne peuvent plus rester bloquées dessus. Mode Dev : le bandeau de mesures d'écran s'affiche aussi sur l'accueil. Mode démo iPhone : la GUI occupe toute la hauteur, seul un bouton rond de retour reste en haut à gauche.

## 27/09/2026 — Entrée guidée à quatre secondes 2.2.19

Boutique et Restaurant laissent quatre secondes au visiteur avant l'entrée du curseur ; le Yacht reste à dix secondes.

## 27/09/2026 — Restaurant clos et couvert, domaine, portrait imposé 2.2.20

Kyoto Gardens reçoit son enveloppe : murs de façade à bandeau vitré sur le fond et les pignons des trois niveaux, façade avant du rez-de-chaussée entièrement vitrée avec porte double dorée, auvent, marches et tapis lumineux vers le parvis ; toit à débord au-dessus des salles du dernier niveau, le jardin suspendu restant à ciel ouvert. Deux cent trente-quatre appliques de façade, une tous les 4,2 m sur les trois niveaux, sont raccordées au circuit « Appliques de façade et clôture » de la zone Extérieur : le curseur du GUI les fait passer de 4,6 à 0,02 d'intensité. Le domaine est ceint d'un mur bas à grille, un portail à deux vantaux ouvre dans l'axe de l'entrée sur un parking de quatorze places (marquage, six véhicules, candélabres) ; le bassin passe sur le flanc ouest.

GUI téléphone en mode démo : portrait uniquement. Le verrou d'orientation est demandé quand le système l'accorde ; sinon, en paysage, la GUI se masque derrière un écran qui demande de tourner l'iPhone. Le mode iPad n'est pas concerné.

## 28/09/2026 — Hotel Brassus épuré 2.2.21

Colonne de droite du site : seul le choix de l'espace subsiste ; le sélecteur de thème et le bouton Maquette 3D (avec sa fenêtre) disparaissent, la maquette de fond du site restant pilotée par la GUI. GUI tablette : l'onglet Stores du menu du bas n'apparaît plus dans les espaces sans stores (Entrée / Lobby, Petit salon, Salle privée, Wellness) ; il reste au Bar, au Restaurant et aux Séminaires. GUI iPhone : même règle pour l'onglet Rideaux, retiré de la barre au lieu d'être grisé.

## 27/09/2026 — Appartement Crans-Montana : deuxième GUI CH5 réelle issue du Core, config-only 2.2.17

Nouveau projet `appartement-crans` (secteur Résidentiel, réalisation 2026, « Propriétaire privé ») placé juste après la Villa Crans-Montana : duplex de 350 m² sur deux niveaux, 17 zones, 101 circuits Lutron HomeWorks QS (DALI / phase) avec scènes OFF / JOUR / SOIR / NUIT par pièce dont les niveaux viennent de la séquence d'opérations de l'éclairagiste, rideaux et voilages motorisés, climat par pièce, audio-vidéo B&O dans sept pièces. Même Core CH5 que la Villa Crans : seul `villa_config.json` change. Dépôt public : aucun nom d'opérateur, de lieu-dit ni de personne ; contrôle bloquant des termes de test et des termes interdits dans le script de sync.

Vitrine `public/showcases/appartement-crans/` (dalle + tablette `index.html`, smartphone `iphone.html`) régénérée par `python3 scripts/sync-appartement-crans.py <projects/appartement-crans/ch5/src>` (importe `patch_html` / `strip_admin_monitors_js` / `TEST_TERMS` de `sync-villa-crans.py` ; configuration canonique à la racine du projet, `meta.mode = showcase`, version suffixée `-showcase`, noms réels conservés, widgets météo / bandeau actifs, pages Vidéo / Jeux / Animation désactivées, pilotages laissés tels quels). `js/local-feedback.js` est copié depuis la vitrine Villa Crans à la première synchronisation (`--refresh-feedback` pour le recopier) puis maintenu à la main : la copie lit les niveaux de scène par pièce dans `villaConfigEmbedded` (`pilotages.eclairages.scenes.niveaux`, repli sur les presets fixes), démarre sans source les pièces sans audio-vidéo, ne simule le sauna / hammam que si la pièce déclare `wellness`, et nomme le CPZ d'après `meta.projet`. À reporter dans le moteur Villa Crans lors du prochain lot commun.

Site : parcours de démo générique dédié aux GUI issues du Core dans `orderedDemo.js` (pièce visible non active → onglet Lumières s'il est fermé → scène non active → HVAC → Apple TV → IPTV → volume → OFF audio-vidéo, trois pièces par cycle, jamais un bouton déjà actif ; `useAutoDemo` transmet `isAlreadyActive`). Fiche `src/data/sheets/appartement-crans.js` (FR / EN / DE, 9 sections) et captures `public/sheets/appartement-crans/01..17` produites par `scripts/shoot-appartement-crans.cjs` puis `scripts/helpers/png-1400-256.py`. Recette `scripts/test-appartement-crans.cjs` : 70 contrôles verts (démo dalle et smartphone, 3 thèmes × dalle / tablette / smartphone × page + fenêtres Circuits / Moteurs / Contrôle global, 17 pièces, scènes SOIR / OFF, rideau, télécommande Apple TV, fenêtre Circuits smartphone, 0 erreur console hors ressources externes et message WebXPanel préexistant) ; `test-ordered-react.cjs` inchangé (122 contrôles). Contraste `check-contrast-dom.mjs --root <base>/showcases/appartement-crans` : un seul texte sous 4:1, « Alarme » de l'en-tête smartphone en thème Clair (3,88:1), identique sur la vitrine Villa Crans (Core). Défauts liés aux contenus plus longs, non corrigés dans le Core : noms de pièces tronqués par points de suspension dans le menu dalle (4 pièces) et tablette (6 pièces), sixième ligne de la fenêtre Circuits de la Salle de bains TV (11 circuits) accessible par défilement interne. Preuves : `Claude outputs/appartement-crans/`.

## 27/09/2026 — Appartement Crans-Montana : clôture du lot, Core v5.1 et fond 3D résidence 2.2.22

Les trois défauts relevés ci-dessus sont clos au niveau du système, dans le Core (`projects/villa-ftv/ch5/src`, source 1.0.207, CHANGELOG v5.1), puis propagés aux deux vitrines par `sync-villa-crans.py` et `sync-appartement-crans.py` : contraste « Alarme / Caméras / Global » du thème Clair smartphone (règle `body.theme-light .alarm-row span`), fenêtre Circuits en 2 / 3 / 4 colonnes selon 10 / 15 / 20 circuits (`#circuits-container[data-cols]`), cibles tactiles onglets / FERMER / enregistrement de scène portées à 40 px (`<style id="touch-targets">`). Le widget météo lit désormais `widgets.meteoActualites.{ville, latitude, longitude}` (Crans-Montana pour l'appartement, Nyon par défaut pour la villa). Les noms de pièces tronqués sont réglés dans la configuration du projet (noms courts : Suite parentale, Bain parental, Bain salle TV, Hall étage, Bain Twin, Bain VIP, Balcons, Entrée, WC invités) ; la disposition du fond 3D vient uniquement de `pieces[].plan3d` de cette configuration (`scripts/build-plan3d-appartement.mjs` sans surcharge).

Fond 3D « résidence » (`public/plan3d/residence.js`, `appartement-crans.json`, types de pièces entrée / escalier / WC / buanderie / salle de bains) : voir `docs/plan3d.md`, section du 27/09/2026 ; recette `scripts/test-plan3d-appartement.cjs` 30/30.

Batteries après propagation : `check-contrast-dom.mjs --min 4` : 0 défaut sur les deux vitrines ; `scripts/test-appartement-crans.cjs` 70/70 ; nouvelle batterie site `scripts/test-appartement-crans-modes.cjs` 159/159 (3 thèmes × {Mode normal, Mode Scène Taille réelle, Mode Scène Responsive, Plein écran} × {dalle, iPad, smartphone}, Plein écran non applicable sur smartphone : page et GUI sans scroll horizontal, aucun média, libellés du menu non tronqués, fenêtre Circuits à 11 circuits sans défilement, 0 erreur). Planche-contact avant / après des écrans Villa Crans touchés (thèmes en colonnes) par `scripts/planche-avant-apres.cjs` (référence = worktree du commit de départ servi sur le port 4174) : `Claude outputs/appartement-crans/planche-core/`. Les recettes 3D `test-plan3d*.cjs` conçues pour un GPU donnent les mêmes 3 assertions en échec avant et après dans cet environnement SwiftShader : hors lot. `tools/quality` : 39/43, les 4 échecs (profil runtime 1.0.196 ≠ config 1.0.205/206) préexistent au commit de départ.

## 29/09/2026 — Appartement Crans-Montana en interface « Connect », projets maquettes en retrait 2.3.0

Demande de Donatien : restyler complètement le GUI de l'Appartement Crans-Montana sur le modèle d'une application d'éclairage résidentielle grand public (iPhone / iPad) et supprimer toutes les fonctions audio-vidéo et alarme. Variante A retenue sur planche (liste des pièces + tuiles-curseurs + onglets bas). Réalisé au niveau du Core (`projects/villa-ftv/ch5`, v5.4 / 1.0.213) : `themes/connect.css` + `js/connect-ui.js`, activés par `meta.interface = "connect"` du JSON de configuration ; le Core d'origine reste chargé mais masqué, mêmes joins v4.1 ; Villa Crans inchangée. Configuration de l'appartement : `audioVideo.actif=false` partout, alarme retirée, SMW régénéré sans A/V ni alarme, C# qui ignore ces joins. Réinterprétation : aucun logo, nom, icône ni couleur d'éditeur.

Site : `sync-villa-crans.py` copie aussi les deux fichiers Connect (inertes pour la Villa) ; branche Connect de `src/hooks/orderedDemo.js` (pièce → ambiance → tuile → store → Climat +0,5 °C, jamais un bouton actif) ; fiche FR/EN/DE réécrite (12 captures, `scripts/shoot-appartement-crans.cjs`) ; vignette = capture du Salon. Batteries réécrites : `test-appartement-crans.cjs` (fonctionnel + démo) et `test-appartement-crans-modes.cjs` (3 thèmes × 4 modes × 3 châssis × 5-6 vues, contraste recomposé, troncature, cibles ≥ 40 px, aucune trace A/V/alarme).

Projets maquettes mis en retrait (demande de Donatien) : Villa Nyon (`villa-gemini`), Appartement Carouge, Appartement Eaux-Vives. Liste unique `src/data/retiredProjects.js` : `showcaseProjects.projects` les exclut (catalogue, secteurs, démo, fiches, sitemap) ; `allProjects` les garde pour `check-catalogue.mjs` ; entrées, simulateurs, fiches et captures intacts. Pour les ressortir (« ressort les projets maquettes mis en retrait ») : vider la liste, build, recette.

## 29/09/2026 — Showroom Fréquence TV Nyon : GUI CH5 réelle recréée à l'identique 2.3.1

Nouveau projet `showroom-ftv-nyon` (secteur Boutique, réalisation 2026, client Fréquence TV), placé après l'Appartement Crans-Montana : l'interface Crestron Home de la dalle TSW-1070 d'entrée du showroom de Nyon, recréée en CH5 d'après 42 photos (accueil « Fréquence TV », Rooms par étage, 6 espaces, fenêtres Lights / Select Music / lecteur / Apple TV / Video / Cameras / Manage), trois thèmes. Source unique `projects/showroom-ftv-nyon` (GUI + C# slot 1 + SIMPL slot 2 + `showroom_config.json`, voir son `CONTEXTE-CLAUDE.md`).

Vitrine `public/showcases/showroom-ftv-nyon/` régénérée par `python3 scripts/sync-showroom-ftv-nyon.py ../../projects/showroom-ftv-nyon` (jamais éditée à la main ; `meta.mode = showcase`, version suffixée `-showcase`, `webxpanel.js` et `ch5-components.js` retirés, contrôle bloquant des termes de test) ; le feedback simulé est `js/local-feedback.js` du projet lui-même, en parité mesurée avec le C#. Démo automatique : parcours générique d'`orderedDemo.js` par les attributs `data-demo-*` du GUI. Fiche FR / EN / DE `src/data/sheets/showroom-ftv-nyon.js`, 14 captures `public/sheets/showroom-ftv-nyon/`.

Recette : `scripts/test-showroom-ftv-nyon-modes.cjs` 177/177 (3 thèmes × Mode normal / Scène Taille réelle / Scène Responsive / Plein écran × dalle / iPad / smartphone, Plein écran non applicable sur smartphone ; la requête de la vidéo de fond abandonnée par Chromium sans codec H.264 n'est pas comptée comme erreur) et batterie GUI `projects/showroom-ftv-nyon/ch5/tools/qa-showroom.cjs` 720/720 (contraste mesuré sur pixels, textes tronqués, hors écran, défilement, cibles ≥ 40 px, console, médias). Build et lint : aucun nouvel avertissement.
## 29/09/2026 — Appartement Crans-Montana : plus de flash du GUI Villa au chargement 2.3.2

Retour de Donatien : en ouvrant l'Appartement Crans-Montana, le GUI Villa Crans apparaissait une fraction de seconde. Corrigé dans le Core (v5.5) : l'interface Connect est décidée dans le `<head>` dès la lecture de `villa_config.js`, le GUI d'origine est masqué avant le premier rendu. Nouveau contrôle `scripts/test-connect-flash.cjs` (observation image par image depuis la page du site : 2 à 7 images avec le GUI d'origine avant, 0 après, dalle / tablette / smartphone).

## 30/09/2026 — La Réserve Genève : refonte CH5 des panneaux Bar, Fitness et Lodge 2.3.3

Nouveau projet `la-reserve-geneve` (secteur Hôtellerie, réalisation 2026), placé après l'Hotel Brassus : les trois panneaux VT Pro de l'hôtel (Bar, Fitness, Lodge) refaits en CH5 avec exactement les mêmes commandes (sources, pages de zones du Bar, Vol + / Vol − maintenus, Mute, niveau, Distribute / Off par groupe, extinction générale avec confirmation et progression, Exit), design épuré et trois thèmes que le client choisit dans les Réglages (Lac, Nuit, Spa). Le GUI est branché sur les joins des programmes SIMPL existants, sans C#. Source unique `projects/la-reserve-geneve` (voir son `CONTEXTE-CLAUDE.md`).

Vitrine `public/showcases/la-reserve-geneve/` régénérée par `python3 scripts/sync-la-reserve-geneve.py ../../projects/la-reserve-geneve` (jamais éditée à la main ; `meta.mode = showcase`, sélecteur d'espace Bar / Fitness / Lodge visible, `webxpanel.js` et `ch5-components.js` retirés). Fiche FR / EN / DE `src/data/sheets/la-reserve-geneve.js`, 9 captures `public/sheets/la-reserve-geneve/`.

Recette : `scripts/test-la-reserve-geneve-modes.cjs` 177/177 (3 thèmes × 4 modes × dalle / iPad / smartphone, Plein écran non applicable sur smartphone) ; batterie GUI `projects/la-reserve-geneve/ch5/tools/qa-reserve.cjs` 342/342 en vitrine et 234/234 en déploiement (3 espaces × 3 thèmes × 6 châssis, chaque écran et fenêtre). Build, lint et catalogue : aucun nouvel avertissement.

## 30/09/2026 — La Réserve Genève 1.0.1 : « iPod » devient « Lecteur radio » 2.3.4

Demande de Donatien : la source iPod du Bar s'appelle désormais « Lecteur radio » (GUI, fiche, captures). Mêmes joins ; alias de retour pour un processeur qui enverrait encore « iPod ». Batteries : GUI 342/342 vitrine et 234/234 déploiement, site 177/177.

## 30/09/2026 — La Réserve Genève 1.0.2 : icône « Lecteur radio » 2.3.5

Le baladeur de la source « Lecteur radio » (Bar) est remplacé par une icône de lecteur audio (poste radio, SVG `radio`). Batteries : GUI 342/342 vitrine et 234/234 déploiement, site 177/177.

## 02/10/2026 — Hotel Brassus : GUI HDH 2.12.19, Inspiration Wiim / Commun, vitrine 2.3.6

Demande de Donatien : mettre la vitrine à jour avec les dernières modifications de l'interface de l'hôtel, sans toucher au code qu'il a testé sur son bench (CP4 + TS-1070 + iPad).
- **Copie CH5** : `scripts/sync-hotel-brassus.py` lancé sur l'archive **testée au bench** (`hdh-maison-20261001-0604.ch5z`, HDH 2.12.19, décompressée telle quelle). Aucun fichier du GUI modifié à la main. Mêmes paquets compilés que le source (`component.89647f63.js`, `projectcomponents.15ddbc7826cfcd5c0abd.css`). Les fichiers qui ne différaient que par les fins de ligne gardent leurs octets git. Les anciens paquets compilés restent en place (non référencés). La config importée porte `hdhPanelLock: false` (archive de la TS) : sans effet dans la vitrine, qui n'affiche jamais la fenêtre mot de passe.
- **Ce que la 2.12.19 change pour les visiteurs** : Restaurant sans bandeau « Wiim Restaurant » ; zone Inspiration du Restaurant **et** de l'Entrée avec un sélecteur Wiim / Commun (joins 194 / 195, retour sur le même numéro).
- **Adaptateurs de vitrine** : `demo-feedback.js` — noms de l'Entrée Lobby / Inspiration / WC400 (noms du programme v7-v8 ; « Foyer » était le nom v6), nécessaires pour que le profil de l'Entrée s'applique. `phone.js` / `phone.css` — miroir iPhone : plus de « Wiim Restaurant » ni « Wiim Inspiration » ; sélecteur Wiim / Commun sous le fader Inspiration (Restaurant, Entrée), état gardé par espace ; `phone.html` en `?v=2.3.6`.
- Textes du projet et fiche FR/EN/DE : « CH5 2.12.19 ». Captures de fiche inchangées (Bar, Éclairages : écrans non modifiés).
- **Recette** (`docs/verification/2026-10-02-hotel-brassus-inspiration/`) : 48/48 contrôles — dalle 1920×1200 Restaurant / Entrée / Bar × Original / Clair / Sombre (un seul bandeau Wiim / Commun, Commun → 195, Wiim → 194, jamais de fenêtre mot de passe), iPhone 440×863 Restaurant / Entrée / Bar / Wellness × 3 thèmes (pas de défilement, plus de « Wiim Restaurant », sélection Commun, cibles ≥ 44 px), aucune erreur JavaScript. Planches avant / après, thèmes en colonnes : `planche-dalle.png`, `planche-iphone.png`. `npm run build` et `npm run lint` réussis (avertissements préexistants seulement).
- Aucun matériel concerné par ce lot ; le SIMPL v9 de l'hôtel (sélecteur Bose `#selectfoyer`) reste à faire côté installation.

## 12/11/2026 — Six Senses A10, vitrine 2.3.9

Le titre public du projet `appartement-crans` est Six Senses A10. La dalle, la tablette et le téléphone sont complétés par les routes `desktop` (PC / XPanel) et `web-xpanel` (Web XPanel), deux présentations du même GUI Connect et du même moteur local. Le moteur simule la course des stores, leur arrêt et les positions de scènes (100/65/35/0 %) et commandes globales (100/50/0 %). Chaque page dispose de son propre état. La synchronisation de la vitrine retire le démarrage WebXPanel et les identifiants de circuits Lutron de la configuration publique.

## 12/11/2026 — XPanel A10 principal et XPanel Climat, vitrine 2.3.10

La route `desktop` utilise l'archive A10 `a10-bench-xpanel.ch5z` (interface principale). La route `web-xpanel` utilise `a10-bench-climate.ch5z` (interface limitée aux pièces à thermostat). Les deux archives partagent leur interface graphique et leur moteur local. `scripts/sync-a10-xpanels.py` extrait les ressources de présentation, filtre la configuration et retire le démarrage du transport matériel. Les pages utilisent une politique `connect-src 'none'`. Pour régénérer, passer le répertoire `A10/releases/bench` au script Python. La recette `scripts/test-a10-xpanels.cjs` vérifie les deux parcours et l'absence de requêtes de commande.

## 12/11/2026 — GUI A10 d’origine sur iPhone, iPad et TSW, vitrine 2.3.11

Les routes `phone` et `tablet` et le lecteur tactile utilisent le GUI de l’archive `a10-bench-mobile.ch5z` (Crestron ONE), qui sélectionne son agencement selon la largeur. Aucune archive TSW A10 distincte n’a été retrouvée dans les livraisons ni dans l’historique du dépôt A10. La route `wallpanel` utilise le GUI grand format de `a10-bench-xpanel.ch5z` dans le châssis TSW existant. Le générateur `scripts/sync-a10-demos.py` et la recette `scripts/test-a10-demos.cjs` couvrent désormais les cinq routes. Les anciennes recettes Connect décrivent la vitrine antérieure.

## 12/11/2026 — Hotel des Horlogers, vitrine 2.3.12

Titre public harmonisé sur la vitrine, la fiche et les pages intégrées. Dalle, iPad et XPanel partagent la copie CH5 2.13.5 avec WebXPanel désactivé, sans adresse d’automate. L’iPhone conserve sa présentation portrait et son simulateur local. Sur la copie CH5, les commandes de stores renvoient une impulsion simulée de 250 ms au GUI. Les quatre routes ont été vérifiées sous Chromium avec une scène d’éclairage, un mouvement et un arrêt de store, puis une modification de consigne.

## 12/11/2026 — Retrait du support TSW A10

Aucun GUI TSW A10 dédié. La variante de vitrine a été retirée du sélecteur et des ressources générées. L’ancienne route `wallpanel` ouvre l’iPad. Les quatre supports A10 sont Crestron ONE sur iPhone et iPad, XPanel principal et XPanel Climat.


## 22/11/2026 — A10 : synchronisation 3D et neige

100 circuits et 34 moteurs individuels synchronisés depuis A10Bench. Représentation dédiée des luminaires et occultations, commandes groupées de démonstration corrigées. Montagnes enneigées, sapins et deux pistes balisées, cycle jour/nuit conservé. Générateur de plan actualisé depuis le catalogue public A10. Recette et limites : apps/showcase/docs/verification/2026-11-22-a10/README.md (depuis la racine). Aucun programme matériel modifié.


## 22/11/2026 — A10 : neige et rivière détaillées

Neige sculptée, grain et traces de piste, sapins en rameaux, toitures enneigées et glaçons. Eau animée, reflets, écume, galets et berges enneigées ; option hivernale propre à A10. Recette jour/nuit, trois thèmes, normal/Scène et synchronisation 100 circuits/34 moteurs réussie. Planche avant/après, mesures et limites : `apps/showcase/docs/verification/2026-11-22-alpine-detail/` depuis la racine. Aucun changement matériel.


## 22/11/2026 — Chalet A10 : matériaux, vitrages et moteurs linéaires

Bardage, veinage et patine du bois, cadres ajourés, vitrages à surfaces uniques, balcons et toiture détaillés. Conflit de profondeur verre/cadre (.21/.21) supprimé ; passe du vitrage stable au zoom. Motorisations de démonstration au temps écoulé, animation 3D par image et visuels GUI conservés entre les retours ; arrêt/inversion sans palier. Génération reproductible via sync-a10-demos.py. Recette, planche et limites : `apps/showcase/docs/verification/2026-11-22-chalet-motion/` depuis la racine. Aucun programme matériel ni vidéo modifié.


## 22/11/2026 — Nightclub : fond 3D affiné sans baisse de cadence

Faisceaux RGBW à ouverture constante et atténuation progressive, facettes des miroirs nuancées et matériaux différenciés. Géométrie des faisceaux mutualisée, une seule face rendue ; étages masqués non recalculés. Cadence locale médiane avant/après : 29,94 i/s sur les quatre vues. Appels globaux 1048 → 976, géométries GPU 907 → 836, textures conservées à 14. Build, lint et syntaxe du lot isolé réussis. Rapport et limites : apps/showcase/docs/verification/2026-11-22-club-refinement/. Publication autorisée par Donatien via main → Vercel crestrongui ; aucune modification GUI ni matérielle.

## 22/11/2026 — Villa FTV : relief et matériaux validés pour publication (2.3.14)

Version approuvée par Donatien après comparaison avant/après. Mobilier aux arêtes adoucies, bois et tissus différenciés, ombres de contact précalculées. Environ 60 images/s avant/après sur le banc local ; 19 textures et appels de dessin conservés, +1,42 % de triangles dans le salon. Contrôles et limites : apps/showcase/docs/verification/2026-11-22-villa-relief/. Publication autorisée sur main vers Vercel ; aucun déploiement matériel.


## 22/11/2026 — Livraison des améliorations du yacht

Visite des 37 pièces rapprochée et latérale, noms et sélection renforcée, matériaux détaillés, section Extérieur et 40 circuits ; yacht entier agrandi en perspective. Budget de rendu conservé, banc extérieur contrôlé 58,68 → 57,52 images/s (-1,97 %). Livraison isolée des autres travaux locaux. Preuves et limites : apps/showcase/docs/verification/2026-11-22-yacht-release/ depuis la racine.


## 22/11/2026 — Yacht : matières mieux séparées et extérieur plus proche

Murs grège, literie ivoire et bleu pétrole, tête de lit brune ; remplissage lumineux adouci pour éviter le blanchiment. Palette commune aux espaces, lits partagés. Extérieur ajusté sur les sommets et vue de trois quarts adaptée à la largeur libre : caméra 8 à 39 % plus proche, coque et mât entiers sur quatre formats. Navigation 37 espaces et jour/nuit vérifiés ; bancs cabine et extérieur sans baisse significative de cadence, budgets de rendu identiques. Build/lint et dix tests noyau réussis. Preuves et limites : apps/showcase/docs/verification/2026-11-22-yacht-close-contrast/ depuis la racine.

## 22/11/2026 — Villa FTV : six espaces spécialisés, candidat local 2.3.15

Pool House, piscine, sauna/hammam, garage, simulateur de golf et local technique : matériaux et relief complétés par des détails statiques regroupés avant rendu, sans nouvelle lumière ni animation CPU. Comparaison avec la version publiée a6c3cb2, option locale specialFinish, banc transitions/fondus/stabilisé et captures identiques. Voir apps/showcase/docs/verification/2026-11-22-villa-special/ depuis la racine. Validation visuelle de Donatien attendue avant tout commit/push de ce lot ; aucune publication ni intervention matérielle. Travail isolé dans villa-relief-publication, autres modifications concurrentes préservées.


## 22/11/2026 — Villa FTV : blancs, projecteur et végétaux, candidat 2.3.16

Seconde passe locale, comparée au candidat 2.3.15 avec specialPolish. Matériaux blancs et pierre atténués uniquement dans les six espaces spécialisés ; projecteur au-dessus de l’écran et éclairage visible du golf déplacé latéralement ; couronnes sphériques remplacées par feuilles pliées et tiges statiques, sans texture supplémentaire. Le mécanisme d’éclairage et les animations restent inchangés. Preuves : apps/showcase/docs/verification/2026-11-22-villa-polish/ depuis la racine. Aucune publication, attente de validation visuelle après nouvel avant/après.


## 22/11/2026 — Publication Villa FTV validée

Donatien valide le candidat 2.3.16 (six espaces spécialisés, blancs, projecteur et végétaux) et autorise commit/push vers main pour publication Vercel. Recette et comparaisons : apps/showcase/docs/verification/2026-11-22-villa-polish/. Les changements Yacht déjà publiés sont conservés. Aucun déploiement matériel.


## 22/11/2026 — Yacht : mobilier arrondi et literie modelée

Canapés à assises et dossiers séparés, coussins bombés, fauteuils et tables aux arêtes adoucies ; matelas arrondis, couette à plis discrets et tête de lit rembourrée. Géométries mutualisées et calculées au chargement, nombre de maillages et textures conservé. Second banc contrôlé : cabine 59,75 → 59,38 i/s, salon 59,84 → 59,96, extérieur 59,90 → 59,93 ; premier passage irrégulier conservé dans les preuves. Build/lint, 37 sélections et dix tests noyau réussis. Limite du vieux test de zoom documentée. Preuves : apps/showcase/docs/verification/2026-11-22-yacht-soft-furniture/.


## 22/11/2026 — Yacht : oreillers visibles dans les cabines

Caméra des cinq pièces de type bed placée du côté du pied du lit, symétrie bâbord/tribord conservée. Même pitch (0,60 rad), même distance de cadrage, interpolation inchangée. Contrôle de huit espaces de couchage : aucune tête de lit devant les oreillers ; cabine 59,87 → 59,81 images/s. Build/lint réussis, aucun ajout au rendu. Preuves : apps/showcase/docs/verification/2026-11-22-yacht-cabin-view/.


## 22/11/2026 — Yacht : cadrage des cabines rapproché

Fit des volumes réels du mobilier et des murs, mémorisé, recentré dans le plan de caméra. Vue latérale depuis le pied du lit conservée. 32 cas sur huit espaces et quatre formats : pièce entière dans le cadre, oreillers dégagés et caméra plus proche. Cabine capitaine 59,81 → 59,68 i/s, build/lint réussis. Aucun surcoût dans la boucle animation. Preuves : apps/showcase/docs/verification/2026-11-22-yacht-cabin-close/.


## 23/11/2026 — Yacht : autres pièces rapprochées

Cadrage sur les volumes réels et recentrage étendus des cabines aux 37 espaces. 148 cas vérifiés sur quatre formats : pièces entières, distances égales ou réduites, shaders valides. Grand salon 59,66 → 59,98 i/s, build/lint réussis ; interpolation et budget de rendu conservés. Preuves : apps/showcase/docs/verification/2026-11-23-yacht-room-close/.
## 23/11/2026 — Publication Hotel des Horlogers

Publication autorisée des améliorations locales de l’hôtel : mobilier, matériaux, éclairage et ombres en cache, cadrage rapproché, paysage et toitures, façades et vitrages. Livraison isolée depuis origin/main, sans les autres modifications en cours. Fluidité locale mesurée autour de 59,9 images/s ; preuves conservées dans apps/showcase/docs/verification/2026-11-23-hotel-release/. Aucun matériel modifié.


## 23/11/2026 — Yacht : Grand salon plus latéral

Pitch du Grand salon 34,4° → 24,6°, orientation horizontale affinée. Caméra de 1 à 4 % plus proche selon le format, toute la pièce dans le cadre sur les quatre cas contrôlés. Cadence 59,94 → 59,90 i/s, build/lint réussis. Preuves : apps/showcase/docs/verification/2026-11-23-yacht-salon-lateral/.


## 23/11/2026 — Programme automobile 3D, candidat local 2.3.17

Refonte validée comme direction par Donatien : circuit asymétrique, monoplaces détaillées et deux caméras de suivi, dans le programme TV du moteur plan3d. Rendu 640 × 360/cadence TV conservés, regroupement géométrique : 118 → 14 appels au cadrage comparé ; une petite texture GPU supplémentaire. Villa ~60 i/s sur fondus et vues stabilisées ; transitions initiales légèrement plus lentes (54–56 i/s), limites documentées. Trois thèmes/deux modes, recette navigateur locale et avant/après dans apps/showcase/docs/verification/2026-11-23-race-broadcast/ depuis la racine. Aucun commit/push ni changement GUI ou matériel ; validation visuelle requise avant publication.


## 23/11/2026 — Textures du programme automobile, candidat local 2.3.18

Après validation de l'animation 2.3.17, nouvelle passe sur les matières : asphalte agrégé et réparations, herbe nuancée/tondue, béton avec joints et coulures, portes nervurées et reflets de vitrage. Textures déterministes générées au chargement, atlas unique des bâtiments ; aucune modification de la caméra ou des voitures. Deux textures GPU et un appel de rendu supplémentaires. Comparaison contre 2.3.17 et recette locale : apps/showcase/docs/verification/2026-11-23-race-materials/. Aucun changement GUI, C#, SIMPL ou matériel ; candidat non publié.


## 23/11/2026 — Publication du programme automobile validé

Donatien valide la version 2.3.18 et autorise commit/push vers main pour publication Vercel : nouvelle animation course et textures affinées. Recette locale et avant/après conservés dans apps/showcase/docs/verification/2026-11-23-race-broadcast/ et 2026-11-23-race-materials/. Aucun déploiement matériel.

## 23/11/2026 — Yacht : vue latérale des espaces de vie

Angle 24,6° du Grand salon étendu à 18 autres espaces de vie et détente, cadrage entier ajusté automatiquement. Cabines et locaux techniques conservés. 148 cas sur quatre formats réussis ; bancs Sky lounge, Salle à manger, Terrasse panoramique et Spa : écarts inférieurs à 1 %, build/lint réussis. Preuves : apps/showcase/docs/verification/2026-11-23-yacht-living-lateral/.


## 23/11/2026 — Yacht : murs de premier plan abaissés

Pièce sélectionnée : parois proches réduites en murets de 22 cm et appliques hautes masquées, selon l’orientation réelle de la caméra. Autres parois et mobilier conservés ; restauration intégrale à la désélection. Pas de transparence ni nouvel objet. 148 contrôles de cadrage et 148 contrôles de rotation/restauration réussis, 59,84 → 59,80 i/s sur trois vues, build/lint réussis. Preuves : apps/showcase/docs/verification/2026-11-23-yacht-cutaway/.


## 23/11/2026 — Publication du paysage et de la nuit de l’hôtel

Publication autorisée des derniers ajustements Hotel des Horlogers : rendu nocturne, suppression de la brume, relief/pâtures/champs/chemins, clôtures, fossés, pierres, buissons et ruisseau. Livraison isolée depuis origin/main 49136dc, sans les autres modifications locales. Preuves de fluidité et recette : apps/showcase/docs/verification/2026-11-23-hotel-rural-release/. Aucun matériel modifié.
## 23/11/2026 — Yacht : murs animés progressivement

Descente et remontée interpolées, cibles directionnelles progressives, continuité lors des changements de pièce et inversions. Appliques accompagnant le mur, mode réduction des animations respecté. Treize assertions de comportement réussies, passage rapide des 37 espaces et restauration complète. Trois bancs en rotation : écarts inférieurs à 1 %, build/lint réussis. Preuves : apps/showcase/docs/verification/2026-11-23-yacht-smooth-walls/.


## 23/11/2026 — Yacht : murs coordonnés à la caméra

Parois choisies selon la vraie position de caméra et anticipation de 240 ms. Maintien des murs quittés pendant le passage, remontée après arrivée ou sortie de zone visible. Quinze assertions réussies, 37 sélections rapides restaurées. Bancs Grand salon et Sky lounge stables ; cabine validée sur tour complet après mesures courtes dispersées. Build/lint réussis. Preuves : apps/showcase/docs/verification/2026-11-23-yacht-wall-camera-sync/.


## 23/11/2026 — Publication des arbres et transitions de l’hôtel

Publication autorisée des arbres/végétation, avec correction demandée des transitions caméra. Les pièces de départ et de destination restent visibles pendant le trajet ; départ depuis la pose courante, redirection continue lors de sélections rapides, chemin angulaire court et distance physique conservée à la sortie de la vue générale. Nettoyage à l’arrivée, ombres mises à jour aux changements de visibilité uniquement. Base isolée origin/main a0b6719, autres modifications locales préservées. Preuves : apps/showcase/docs/verification/2026-11-23-hotel-vegetation-camera-release/. Aucun matériel modifié.
## 23/11/2026 — Yacht : trajets de caméra sans traversée des pièces

Trajets cubiques amortis avec prise de hauteur si nécessaire, vérifiés à la sélection contre les enveloppes des ponts et du mobilier (marge 40 cm). Passage de pont au point dégagé, reprise continue après nouveau clic ou redimensionnement. Cadrage final proche et latéral conservé. 2664 trajets et contrôles d’interruption réussis ; cadence 59,83 → 59,89 i/s. Preuves : apps/showcase/docs/verification/2026-11-23-yacht-camera-paths/.


## 23/11/2026 — Hotel des Horlogers : scènes d’éclairage corrigées

Bogue reproduit : les scènes Restaurant donnaient 43–77 % au lieu de 0–100 %, car le niveau incluait les autres zones d’éclairage à 65 %. Téléphone : scène/niveau issus de la zone active et état synchronisé lors du changement de zone. Sources existantes renforcées, empreinte indirecte douce sur les matériaux, fondu 1,1 s et extinction réelle des luminaires. Même nombre de lumières, triangles, appels et textures ; 34 → 37 programmes précompilés. Comparaison visuelle nuit/jour, 28 scènes réelles sur sept espaces, circuits et restauration de zone validés. Banc inter-pièces ~59,9 images/s avant/après, sans image >33,4 ms ; build/lint et 37 contrôles fonctionnels réussis. Correctif préparé dans le worktree isolé hotel-lighting-scenes-release depuis 91a67ed ; preuves dans apps/showcase/docs/verification/2026-11-23-hotel-lighting-scenes-release/. Aucun matériel modifié.


## 25/11/2026 — Villa Stark

Ajout du concept Villa Stark dans Résidentiel : villa photographique et dalle interactives, commandes françaises, scénarios de vie dont Mon film, trois thèmes lisibles, agrandissement des commandes, adaptation tactile et arrêt intermédiaire des stores. Présentation immersive isolée via `immersiveDemo`, démo automatique générique désactivée. Ressources locales sous `public/showcases/villa-stark/`, fiches FR/EN/DE et captures dédiées. Recette, comparaison et limites : `docs/verification/2026-11-25-villa-stark/README.md`. Aucun programme matériel modifié.


## 25/11/2026 — Villa Stark : fond animé séparé du châssis

Correction demandée : la villa animée est le fond du site ; le GUI seul utilise DeviceFrame pour TSW, XPanel, iPad et iPhone. `mode=panel` / `mode=background` réutilisent le même moteur, état diffusé par BroadcastChannel avec identifiant de session propre au Showcase. Le GUI reste l’autorité de simulation ; le fond ne simule pas de températures indépendantes. État conservé entre supports, commandes du fond relayées au GUI, outils de scène et thème dans la colonne standard. L’accueil iPhone tient sans défilement, navigation toujours disponible. Douze combinaisons châssis/thème vérifiées, Mode Scène, éclairage bleu, stores, cinéma et visiteur synchronisés ; build/lint réussis. Captures et limites : `docs/verification/2026-11-25-villa-stark-chassis/`. Remplace la présentation immersive sans châssis du lot précédent. Aucun matériel modifié.


## 25/11/2026 — Villa Stark : cadrage dégagé et logo officiel

Châssis aligné à gauche ; villa recadrée depuis les limites réelles du châssis et des outils, vues intérieures dans la même zone dégagée. Adaptation au support et au redimensionnement. Logo officiel du site, sans recoloration, remplace le texte recréé ; captures de fiche actualisées. Recette : 24 combinaisons (quatre supports × trois thèmes × normal/Scène Responsive), neuf baies sans recouvrement dans chaque cas ; complément 960×640 et bleu intérieur synchronisé. Résultats et limites : `docs/verification/2026-11-25-villa-stark-framing/`. Aucun matériel modifié.


## 25/11/2026 — Villa Stark originale, GUI blanc par défaut

Architecture et paysage recréés : pierre gneiss, bois et zinc, volumes décalés, jardin jurassien. Quinze nouveaux visuels générés, ancien ensemble photographique et ancien plan raster retirés du public ; plan SVG et calques recalés sur 1672×941. GUI blanc par défaut (glacier, clé de préférence v2), logo officiel intégré, trois thèmes conservés. Recette : 24 combinaisons supports/thèmes/modes ajustés, neuf intérieurs, éclairages, stores, garage, couverture et interphone. Captures de fiche actualisées ; détails, limites et provenance : `docs/verification/2026-11-25-villa-stark-original/` et `public/showcases/villa-stark/SOURCE.md`. Aucun matériel modifié.

### 25 novembre 2026 — Villa Stark 2.3.19
Fond photographique unique, châssis commun et flèches conservés, logo adapté aux thèmes, stores smartphone sans superposition et sélecteurs de pièces neutres. Molette maison/dernière pièce, sélection GUI liée à la vue, animation du portail dans l'interphone, visiteur retiré. Pause automatique commune portée à 120 s après interaction. Recette ciblée et limites : docs/verification/2026-11-25-villa-stark-unified/README.md.

### 25 novembre 2026 — Villa Stark 2.3.20
Portail de l'interphone : passage photographique à la place des aplats, vantail d'origine pivotant en perspective sur sa charnière (3,2 s). Contrôles : deux commandes, ouverture/fermeture, paysage et smartphone. Preuves et prompt : docs/verification/2026-11-25-villa-stark-gate-v2/.

### 25 novembre 2026 — Villa Stark 2.3.21
Musique : tableau de 70 boutons remplacé par un lecteur de six boutons, sélecteur des dix pièces et volume sur curseur. Réglages indépendants conservés, fond lié à la pièce sélectionnée. 24 contrôles supports/thèmes/normal-Scène sans débordement. Preuves : docs/verification/2026-11-25-villa-stark-music/.

### 25 novembre 2026 — Villa Stark 2.3.22
Flèche petit écran non rognée, piste latérale supprimée ; icônes communes aux plans Éclairage/Climat ; stores alignés. TV 3D de Villa FTV réutilisée sur écrans réels de la photo, sources et extinction synchronisées. RGBW/DMX piscine seulement, dix spots et halos locaux ; badges TV/flamme extérieurs retirés. Recette et limites : docs/verification/2026-11-25-villa-stark-refinements/.


## 28/11/2026 — Yacht : changement de pont progressif

Fondu de 320 ms sur image GPU conservée, sans rendre deux ponts complets. Trajets et cadrages finaux inchangés, clics rapides et réduction des animations gérés. Douze contrôles et vingt passages couvrant les cinq ponts réussis ; 59,68 → 59,97 i/s sur le banc local. Build/lint réussis. Preuves : apps/showcase/docs/verification/2026-11-28-yacht-deck-blend/.

## 28/11/2026 — M/Y Jewel 2.3.39

Nouveau secteur Yacht2 et concept M/Y Jewel, issu du GUI Villa Stark. Dix espaces marins, visuels originaux Riviera, mer animée à partir des photographies, commandes et fonds synchronisés, trois thèmes et quatre supports. Canal de communication propre au yacht. Ajustements téléphone Climat, Sécurité et télécommandes pour garder tous les contrôles dans l’écran. Fiche FR/EN/DE et captures propres au projet. Provenance et limites : `public/showcases/my-jewel/SOURCE.md` ; recette et comparatif : `docs/verification/2026-11-28-my-jewel/`. Aucun matériel modifié.


## 28/11/2026 — M/Y Jewel Riviera 2.3.40

Riviera confirmé par Donatien. Dix photographies individuelles 1672 × 941 remplacent les planches : détails du lin, du bois et des métaux plus nets, ponts sans étirement. Baie marine ajoutée au cinéma. Mer animée par shader continu à plusieurs rythmes, reflets discrets et atténuation près de l’horizon ; géométrie propre à chaque vue pour protéger meubles et montants. GUI et canaux conservés. Provenance et limites dans `public/showcases/my-jewel/SOURCE.md` ; recette et comparatifs dans `docs/verification/2026-11-28-my-jewel-riviera-hd/`. Aucun matériel modifié.



## 23/11/2026 — Diagnostic MutationObserver et essai CPU des transitions

Candidat local 2.3.19 : mise à jour des matrices limitée aux branches visibles, activée uniquement pour la Villa. Matrices visibles identiques dans cinq pièces ; travail CPU de cette étape nettement réduit. Gain FPS global non démontré (premières transitions encore variables), ne pas annoncer les baisses corrigées. Erreur MutationObserver non reproduite sur trois chargements instrumentés ; origine non identifiée, aucun faux correctif de masquage. Preuves : apps/showcase/docs/verification/2026-11-23-transitions/. Non publié, aucun changement GUI/matériel.


## 23/11/2026 — Cause shader des transitions, candidat local 2.3.20

Profilage : le nombre de PointLights TV passe de 3 à 4 pendant le chevauchement des pièces, déclenchant des variantes de shaders. Correctif local Villa : lumière TV mutualisée, position/intensité identiques, nombre constant. Profil répété : 43→31 programmes, pire rendu 41,2→22,4 ms, pire intervalle 43,4→32,6 ms ; passages suivants ~60 i/s. Matériaux/géométrie/résolution conservés. MutationObserver non reproduit : quatre chargements complets supplémentaires, 2072 appels observe sans exception ; ne pas annoncer corrigé. Preuves : apps/showcase/docs/verification/2026-11-23-transition-profile/. Aucune publication, attente explicite de résultat concluant sur le diagnostic global.


## 23/11/2026 — Validation du candidat 2.3.20 dans la GUI complète

Parcours natif des 11 TV, OFF/TOTAL dans chaque pièce, navigation rapide 4→5→10→8 et cinq TV escamotables : états finaux et lumière TV cohérents. 75 fenêtres de deux secondes : 58,27–60,54 i/s, pic résiduel 63,9 ms (TOTAL Chambre 2). Trois thèmes × modes normal/Scène capturés. 1448 appels MutationObserver sans exception dans le dernier relevé iframe ; erreur initiale toujours non reproduite, non corrigée. Preuves : apps/showcase/docs/verification/2026-11-23-transition-gui/. Aucune publication ni changement fonctionnel dans cette étape. Tests locaux, pas de validation matérielle ni promesse de 60 i/s constants.


## 23/11/2026 — Attribution des pics résiduels, expériences non retenues

Profilage GUI : frame longue 64,5 ms, dont 40,3 ms dans le rendu intérieur avec deux nouveaux shaders lors de la première visite de Chambre 1. Six répétitions OFF/TOTAL dans Chambre 2 ~60 i/s, pic précédent non reproduit. Préparation progressive : gain causal non démontré. Stabilisation des ombres dans une copie expérimentale : 71→45 programmes, mais pauses initiales encore importantes ; non intégrée. Candidat maintenu en 2.3.20. Dernier chargement instrumenté : 578 appels MutationObserver sans exception ; origine de l'erreur initiale toujours inconnue. Preuves et limites : apps/showcase/docs/verification/2026-11-23-residual-profile/. Aucun commit/push/déploiement.



## 28/11/2026 — Publication Villa FTV photoréaliste 2.3.42

Version validée par Donatien : 18 décors, commandes et animations conservées. Intégration avec les autres évolutions de main ; preuves locales dans apps/showcase/docs/verification/2026-11-28-villa-photo/. Publication GitHub/Vercel autorisée, aucun déploiement matériel.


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
## 29/11/2026 — Villa Stark : football au cinéma et feu extérieur

Programme football Runway 5857db34-4fa2-4f0c-b744-add379e9611d, muet, converti en H.264 640×360. Boucle de 9,4 s : corps de 0,6 à 9,4 s, puis fondu de 0,6 s entre la fin et le début ; lecture toujours vers l’avant. Écran extérieur Cinema affecté au football ; Living conserve journal-tv. Même affectation sur la source Swisscom en vue intérieure, accueil Apple TV conservé. Cheminée extérieure : reprise locale du feu filmé existant, masque limité au foyer (522,424,64,20), pause hors vue, onglet masqué, scène OFF ou réduction des animations. Aucun crédit Runway supplémentaire pour le montage et le feu.

## 29/11/2026 — Végétation de la vue générale Villa FTV, candidat 2.3.43

Vent local dans le shader photo existant : arbres, haies, massifs, pots et gazon, protection du bâti et des troncs. Masque 86 Ko ; aucun appel de rendu supplémentaire, préférence de mouvement réduit respectée. Comparaison locale ~60 i/s avant/après, cinq zones rigides témoins identiques jour/nuit. GUI et transitions vérifiées ; preuves dans apps/showcase/docs/verification/2026-11-29-villa-foliage/. Non publié, aucun changement matériel.



## 29/11/2026 — Publication végétation Villa FTV 2.3.46

Version visuelle validée par Donatien, commit/push autorisés. Fusion des évolutions publiées des autres interfaces, animation et masques approuvés conservés. Aucun déploiement matériel.


## 29/11/2026 — Villa FTV : feuillages des pièces, candidat local 2.3.47

Animation sans Runway des végétations visibles dans 15 vues : salon, cuisine, repas, suite, trois chambres, bureau, invités, Pool House, piscine, sauna, bar, garage et local technique. Home cinéma et golf ne présentent pas de végétation extérieure. Masques locaux protégeant les troncs, les cadres et les intérieurs ; shader existant, aucun passage de rendu supplémentaire, cache limité à quatre décors. Occultations conservées au-dessus du décor animé. Aucun changement GUI ou matériel.

Build et lint réussis. Vérification GPU des 17 vues : zones fixes témoins inchangées, masques actifs sur les 15 vues attendues, 33 contrôles d'occultation réussis. Comparaison répétée à chaud sur salon, chambre 2 et local technique : environ 46–50 i/s avant comme après dans ce navigateur, trois appels de rendu dans les deux cas ; pas de baisse systématique observée, sans garantie de 60 i/s sur tout matériel. GUI locale : sélection salon/local technique, TOTAL, fermeture/réouverture des rideaux vérifiées. Preuves : apps/showcase/docs/verification/2026-11-29-villa-window-wind/. Aperçu localhost:4351 ; non publié, aucun commit/push, aucun crédit Runway.


## 29/11/2026 — Correctif terrasse Villa FTV, candidat local 2.3.48

Retour utilisateur : mouvement parasite sur la terrasse supérieure droite. Exclusion conservative du masque de vent, rectangle source (890,260)-(1135,465), avec marge adoucie : garde-corps, dalle et végétation basse derrière restent fixes ; seules les cimes au-dessus continuent. Aucun coût shader ajouté. Masque régénéré, photographies intactes.

Build et lint réussis (avertissements existants). Banc WebGL local : écarts de pixels nuls à t=0/t=3 sur garde-corps et dalle, jour et nuit ; cimes toujours animées. Autres témoins toit/façade/tronc/clôture inchangés, aucune erreur. Trois appels de rendu conservés. Comparaison de cadence variable (avant 51,7/49,4 i/s, après 45,0/49,7), sans garantie de cadence constante. Aperçu localhost:4351 actualisé, aucun commit/push/publication.


## 29/11/2026 — Caméra vue générale Villa FTV, candidat local 2.3.49

Zoom cyclique 1,02–1,05 et déplacement lent (0,6 % horizontal, 0,4 % vertical), période 90 s. Transformation du plan photo complet : masques de végétation et protections terrasse suivent exactement le décor. Pièces inchangées ; préférence système de mouvement réduit respectée. Aucun shader, texture ou appel de rendu supplémentaire.

Build/lint réussis (avertissements existants). Banc WebGL local : caméra générale change à 0/22,5/45/67,5/90 s, boucle revient à son cadrage initial ; salon, bureau et local technique restent strictement identiques aux cinq instants. Trois appels de rendu, aucune ressource échouée. La cadence réelle n'a pas été remesurée sur cette révision ; le coût ajouté est limité à la transformation CPU du plan photo existant. Aperçu localhost:4351 actualisé. Aucun commit/push/publication.


## 29/11/2026 — Caméra plus perceptible, candidat local 2.3.50

Retour utilisateur : mouvement invisible. Amplitude revue : zoom 1,03–1,11, déplacement horizontal 1,2 % et vertical 0,6 %, boucle 40 s. Pièces inchangées, préférence mouvement réduit conservée. Build/lint réussis. Vérification dans la GUI réelle phone : après Vue générale, métrique moving=true ; zoom observé 1,10815 puis 1,09570, largeur photo 1417,68 puis 1401,75, aucune erreur. Aperçu laissé sur Vue générale. Aucun test de cadence complet sur cette révision, aucun ajout de passe GPU. Non publié.


## 29/11/2026 — Navigation photo, candidat 2.3.51

Clarification utilisateur : vues fixes, mouvements uniquement pendant navigation. Suppression de la dérive permanente. Nouveau villa-photo-navigation.js : approche vers une ancre approximative sur la façade, zoom/fondu vers l'intérieur ; translation orientée entre pièces ; retour inverse. Durée 1,35 s, easing doux, mouvement réduit : fondu seul 0,25 s. Photo, masque et TV utilisent le même cadrage. Deux couches existantes réutilisées, pas de rendu 3D supplémentaire. Il s'agit d'une transition entre photographies, pas d'une reconstruction de volumes cachés.

Build/lint réussis. 324 paires source/destination contrôlées : cadrage final identique, mouvement réduit fixe. GUI locale instrumentée : transition générale vers pièce enregistrée, bureau vers salon avec zoom décroissant jusqu'à 1 et moving=false à l'arrivée. Mesure de 3 s : 59,81 i/s, P95 16,8 ms, maximum 33,3 ms, aucune erreur. Retour général implémenté mais le dernier clic de vérification n'a pas changé la pièce : à recontrôler visuellement, ne pas présenter comme recette exhaustive. Aperçu local actualisé, non publié.


## 29/11/2026 — Destinations de caméra, candidat 2.3.52

Positions photographiques explicites pour 17 pièces (PHOTO_DESTINATIONS). Piscine à droite (0,84 ; 0,61), cinéma bas centre (0,50 ; 0,75). Approche générale renforcée jusqu'à zoom 2,2, déplacement borné pour ne pas découvrir les bords ; fondu retardé jusqu'à 30 % de la transition (durée 1,65 s). Arrivée de la photo intérieure orientée selon la même destination. Entre pièces, direction relative conservée. Arrêt fixe maintenu.

Build/lint réussis. Calculs à 60 % : piscine centre image déplacé à gauche, donc caméra vers droite ; cinéma centre image vers haut sans déplacement horizontal, donc caméra bas centre. 324 paires contrôlées stables à l'arrivée. Aperçu navigateur actualisé et Vue générale activée ; pas de nouvelle mesure de cadence ni de recette visuelle exhaustive des trajectoires. Non publié.


## 29/11/2026 — Recette GUI navigation photo 2.3.52

17 destinations et 20 passages directs conformes aux ancres ; cadrages fixes à l'arrivée, retours généraux fonctionnels, aucune erreur console. Mesures habituellement 57–60 i/s, mais un premier passage cuisine a subi 1001,9 ms de pause ; non reproduit sur trois retests (56,86–59,89 i/s). Réserve de fluidité au premier chargement maintenue. Rapport : apps/showcase/docs/verification/2026-11-29-villa-window-wind/navigation-gui-audit.md. Aucun code produit changé, non publié.


## 29/11/2026 — Préparation GPU et trajets spécifiques, candidat 2.3.54

Textures décodées explicitement puis transférées avec renderer.initTexture, un transfert par frame de la boucle existante, avant de changer de décor. Cache 4 conservé, résolution inchangée, file rejetée à la destruction. Mesures GPU exposées dans metrics.preparation. La cause exacte de la pause historique n'est pas prouvée ; suppression du travail de premier upload pendant la transition.

Recette premier passage des 17 pièces en nouvelle instance GUI : cuisine d'abord, puis 1,3..17. Mesure depuis le changement du menu, incluant préparation et 800 ms après arrivée. 59,50–59,90 i/s, max 33,5 ms (bureau), cuisine 59,89 i/s/max17,2 ms ; tous les cadrages fixes. Aucun crédit Runway ni modification des photographies.

Chaque pièce dispose maintenant de PHOTO_SHOTS (point, zoom, seconds). Durées 4,2–4,8 s ; suite étage supérieur point .395/.28, zoom3,6. Vue extérieure visible seule durant les premiers 60 %, intérieur dévoilé sur les derniers 40 %. Retour construit avec u=1-q : même trajet et fondu inverses. 17 trajets ×99 échantillons : symétrie numérique des cadrages et opacités vérifiée. Build/lint réussis.

Recette GUI de la version prolongée : suite 59,71 i/s/max33,4 ms ; piscine et cinéma 59,89 i/s/max17,4 ms. Retour terminé : overview-closed, transition1, moving=false, zoom1, cache4, aucune erreur. Résultats locaux, pas une garantie matérielle TSW. Aperçu actualisé, aucun commit/push/publication.


## 29/11/2026 — Trajets accélérés et netteté, candidat 2.3.55

Durées réduites à 56 % : 2,35–2,69 s. Grossissements réduits de 18 % (suite 2,95), trajectoires spécifiques conservées. Dévoilement sur les derniers 22 % pour réduire la double exposition de la façade et de l'intérieur. Accentuation modérée et bornée uniquement pendant le zoom extérieur ; aucune modification des photographies. Limite explicite : la source reste 1672×941, aucune véritable augmentation de résolution ou invention de détails. Une source plus définie reste nécessaire pour des gros plans réellement HD.

Build/lint réussis. 17 allers-retours complets via GUI smartphone mode Scène, démo suspendue, attente de chaque arrivée et retour stable. Derniers 34 trajets mesurés : 59,48–59,90 i/s ; intervalle maximal 33,5 ms (bureau), autres ≤17,3 ms. 34 arrivées moving=false/zoom1, dérive x/y=0 sur les échantillons. Aucune erreur console. 17 inverses cadrages/fondus ×99 échantillons conformes. L'accentuation ne rajoute aucune passe de rendu mais des lectures de texture pendant le zoom ; cadence mesurée satisfaisante sur ce navigateur, pas une garantie matérielle universelle.

Aperçu local actualisé. Aucun commit/push/publication. Amélioration de netteté et réduction du grossissement, pas remplacement par une source haute résolution.


## 29/11/2026 — Essais haute résolution, non retenus

Deux retouches via image_gen avec référence overview.jpg et demande explicite 4K. Les deux fichiers reçus font 1672×941 : objectif haute résolution NON atteint. Premier essai réinterprète le béton en pierre ; second plus fidèle mais détails reconstruits. Aucun remplacement des assets GUI, aucune modification de version (reste 2.3.55), aucune nouvelle mesure de performance HD possible. Candidat second copié dans docs/verification/2026-11-29-villa-window-wind/hd-candidates/. Comparatif local : http://127.0.0.1:4351/hd-comparison.html. Aucun Runway, aucune publication. Une sortie effective en super-résolution ou une source supérieure reste nécessaire avant intégration et test GPU.


## 29/11/2026 — Clic ciblé et intérieur fixe, candidat 2.3.56

Le clic photo ouvrait jusque-là selectedRoom sans utiliser x/y. photoHit convertit maintenant le point écran selon le cadrage cover et choisit la pièce à l'ancre la plus proche (zone maison, seuil200 pixels source). Coordonnées exactes mémorisées par pièce dans le moteur photo pour l'aller/retour. GUI synchronisée via changeRoomIphone/selectRoomFromConfig, aucune édition GUI générée. Les pièces cachées restent des associations approximatives, pas une segmentation architecturale précise.

Toutes les photos intérieures restent désormais au cadrage final pendant leur révélation : pas de translation/zoom, uniquement fondu. Le zoom extérieur termine avant le fondu (75 % contre début78 %), vue fixe ensuite. Tests numériques des 17 intérieurs pendant toute la transition. Build/lint réussis.

Clic réel navigateur (510,208) sur chambre étage supérieur : GUI passée de Local technique à Suite parentale, puis intérieur fixe durant les 162 frames mesurées. 59,89 i/s, intervalle max17 ms, aucune erreur sonde. Source photographique validée conservée ; essais HD non intégrés. Aperçu local ouvert, aucun commit/push/publication.


## 29/11/2026 — Recette clics précis, candidat 2.3.57

Défaut découvert : le clamp du déplacement empêchait de centrer un point excentré (exemple piscine : erreur169 px sur1280). Correction : zoom minimal adapté au point exact pour conserver la couverture sans décaler la cible. Les points proches des bords peuvent nécessiter un grossissement supérieur ; limite de définition de la source inchangée. Suppression des branches mortes de mouvement intérieur.

Clics réels dans la GUI 1280×720 : (510,208) suite parentale ; (735,300) chambre2 ; (520,415) salon ; (1030,450) piscine ; (570,540) garage. Pour les cinq, coordonnées normalisées mémorisées et point atteint au centre avant fondu : erreur numérique <1e-10 px. Intérieurs fixes sur toutes les frames de révélation. Cinq retours terminés avec cadrage stable, trajet/fondu inverse vérifié sur99 échantillons par cible. Correspondances basées sur les zones configurées les plus proches, pas une identification physique des pièces cachées.

Cadence aller59,46–59,89 i/s, intervalle maximal33,6 ms ; retours max17,5 ms. Aucune erreur console. Build/lint réussis. Aperçu local actualisé, aucun commit/push/publication.


## 29/11/2026 — Survol fenêtres Villa FTV, publication autorisée

Cadre #E6CC94 2 px et fondu .25 s repris du style Villa Stark. Onze baies visibles délimitées ; même attribution de pièce au survol et au clic. Cadre masqué au clic et hors fenêtre. Publication du lot local Villa FTV autorisée par Donatien ; essais HD rejetés non intégrés.

## 2.3.47 — 29 novembre 2026 — M/Y Jewel : lumière naturelle et occultations

Les positions des stores et rideaux réduisent progressivement la lumière du jour, sans modifier les réglages ni la contribution des circuits électriques. Le shader décompose la photo en ambiance naturelle et lumière électrique, atténue la première, puis conserve les émissions, intensités et couleurs des spots et LED. Les vitrages, la mer et les TV sont protégés ; leurs encadrements intérieurs sont atténués avec la pièce. Le textile s'assombrit aussi. Les positions intermédiaires et l'arrêt immobilisent immédiatement la luminosité. WebGL et repli Canvas suivent la même composition.

Choix de démonstration : une toile bateau laisse passer davantage de jour qu'un blackout ou rideau ; la combinaison des deux multiplie leurs transmissions. Un remplissage de présentation maintient la lisibilité à fermeture complète : plancher de 24 % pour les intérieurs, 55 % au pont arrière, 82 % au Beach Club ouvert sur la mer. Ce sont des paramètres visuels, pas une étude photométrique. Aucun CH5Z, CPZ slot 1, LPZ slot 2 ou matériel modifié.

Preuves : docs/verification/2026-11-29-my-jewel-daylight/. Adresse : https://crestrongui.vercel.app/interfaces/yacht/my-jewel/phone.
## 29/11/2026 — Villa Stark : démarrage du match en entrant au cinéma

Chaque entrée dans Cinema sélectionne Swisscom TV et relance le match sans pause. Les instantanés du fond synchronisé ne modifient pas la source ; le choix manuel Apple TV reste possible tant que la pièce ne change pas. Living conserve son journal et son feu filmé. Vérification navigateur : première entrée sans commande TV puis deux alternances Cinema/Living, images des programmes et du feu évolutives, aucune erreur JavaScript. Aucun nouveau crédit Runway.


## 29/11/2026 — Villa Stark 2.3.48 : brume, brise du salon et programmes TV

La brume extérieure varie lentement en transmission sur un cycle de 80 secondes, dans un masque du relief qui exclut le toit. Le feuillage du salon reprend un flux irrégulier extrait du média existant, stabilisé spatialement et temporellement ; les troncs, pierres et montants sont verrouillés.

Les écrans partagent leurs lecteurs entre vue globale et zoom : Swisscom TV diffuse le journal au salon, Apple TV le football au cinéma, en boucle par défaut. Le GUI indique la source, conserve la pause et l’arrêt explicites ; Menu retrouve la simulation tvOS. Recette locale : continuité au zoom, pause, arrêt, sources, réinitialisation, quatre supports et trois thèmes. Mesures et captures : `docs/verification/2026-11-29-brume-salon`. Build et lint validés.


## 29/11/2026 — Villa Stark 2.3.49 : végétation de la cuisine

Le calque vidéo de la cuisine possède désormais un masque alpha réservé aux feuillages, avec exclusion stricte du pilier en pierre, des montants et des troncs. La photo originale reste visible dans ces zones fixes, y compris après compression vidéo. Le mouvement régulier v4 est remplacé par des rafales corrélées interpolées sur 48 secondes, avec réponse différée de chaque groupe de branches et amplitude limitée. Sources, commandes et autres pièces conservées. Preuves : `docs/verification/2026-11-29-cuisine-vegetation`.


## 29/11/2026 — Villa Stark 2.3.50 : troncs et végétation de la salle à manger

Masque alpha précis combiné aux vitres et objets au premier plan ; les troncs, dont le petit bouleau derrière la suspension, restent photographiques. Vent partagé par les groupes de branches et les massifs, réponse locale réduite, boucle lente de 48 secondes. Remplace l’ondulation régulière v4 de Dining. Cuisine v5 conservée. Vérifications : `docs/verification/2026-11-29-salle-manger-vegetation`.

## 2.3.51 — 29 novembre 2026 — M/Y Jewel : calage des trois vitrages du carré

Relevé des bords intérieurs de la photo Dining en pixels 1672 × 941. Les trois occultations suivent maintenant les joints des vitrages : limites hautes abaissées à leur place, bas gauche prolongé jusqu'au joint, bord droit du vitrage central recouvert. Un contour fixe avec angles arrondis contient la toile et sa barre de charge dans chaque vitrage, pour les stores bateau comme pour les rideaux. Les autres pièces et le moteur de déplacement ne changent pas. Les coordonnées sont aussi utilisées par le masque de lumière naturelle. Preuves : docs/verification/2026-11-29-my-jewel-dining-fit/. Aucun changement matériel ni archive Crestron.


## 29/11/2026 — Villa Stark 2.3.52 : mouvement de la végétation de la suite

Suite parentale : remplacement du vent sinusoïdal v4 par des rafales corrélées sur 48 secondes, graminées et arbustes ancrés au pied, support lissé pour conserver la cohérence des branches. Masque alpha réservé au feuillage ; troncs, fourches, pierres, marches et mobilier restent photographiques. Preuves : `docs/verification/2026-11-29-suite-vegetation`.

## 2.3.52 — 29 novembre 2026 — M/Y Jewel : arrondis du bureau capitaine

Les occultations du bureau sont contenues dans un contour de vitrage à courbes cubiques, relevé sur les joints de la photo. Les angles haut gauche et bas gauche laissent désormais visibles les arrondis du cadre ; la barre basse suit le même clip. Le contour fixe utilisé pour le carré est réutilisé comme composant commun sans changer ses coordonnées. Les déplacements, les réglages électriques et la variation de lumière naturelle sont conservés. Preuves : docs/verification/2026-11-29-my-jewel-office-fit/. Aucun changement matériel.


## 29/11/2026 — Villa Stark 2.3.53 : brise visible dans la suite

Amplitude de la suite parentale multipliée par quatre : le mouvement doit rester observable à l’échelle de la page, sans accélérer la brise. Ancrages, masque alpha et éléments rigides conservés. Nouveau média Master v6. Preuves : `docs/verification/2026-11-29-suite-brise-visible`.


## 2.3.54 — 29 novembre 2026 — M/Y Asteria : 38 vues photographiques

Publication autorisée par Donatien après validation de l’aperçu. Le yacht entier et les 37 espaces utilisent exclusivement des images photoréalistes, avec fondus et zoom par recadrage. Canvas 2D à la demande, cache limité à trois vues, bitmaps évincés fermés et chargements obsolètes annulés. GUI, scènes, couleurs et 40 circuits extérieurs conservés ; éclairage de démonstration par couches 2D. Aucun modèle 3D ou WebGL chargé pour Asteria. Les autres projets sont préservés. Prépublication : 13 contrôles fonctionnels, 342 cadrages et trois mesures locales à 59,888 i/s ; résultats historiques de la recette approuvée, vérifications de publication consignées séparément dans docs/verification/2026-11-29-yacht-photo-only/RELEASE.md. Showcase uniquement ; aucun CH5Z, CPZ slot 1, LPZ slot 2 ou matériel modifié.


## 29/11/2026 — M/Y Asteria 2.3.54 publié et vérifié

Commit applicatif 6d623aa publié par main → Vercel crestrongui, état READY. 38 vues sélectionnées sur le site public, GUI intérieure/extérieure et trois thèmes vérifiés ; 235 fichiers HTTP 200 avec SHA-256 conformes, console vide. Mesure locale du candidat : 59,854 i/s. Preuves : apps/showcase/docs/verification/2026-11-29-yacht-photo-only/RELEASE.md. Aucun déploiement matériel.

## 2.3.55 — 29 novembre 2026 — M/Y Jewel : textile Riviera ivoire perle

Matière native SVG inspirée d'un lin-soie ivoire perle : micrograin déterministe, trame irrégulière discrète, reflet satiné léger, plis bateau à ombres douces. Les rideaux reçoivent des plis plus amples proportionnés à la largeur de chaque vitrage ; le blackout conserve une finition mate coordonnée. Les aperçus du GUI reprennent cette matière. Trois propositions comparées : ivoire perle (retenu par défaut), champagne plus brillant, pierre plus mat. Les variantes sont des captures de conception, sans ajout de sélecteur dans le GUI.

Géométries et fonction de déplacement identiques aux sources validées, contours de vitrages conservés, variation de lumière et réglages électriques inchangés. Grain fixe sans animation ; stabilité et fluidité vérifiées. Preuves : docs/verification/2026-11-29-my-jewel-textile/. Aucun média externe ni changement matériel.


## 2.3.56 — M/Y Jewel : plis des rideaux

Les plis du tissu ivoire perle se compriment avec le déplacement vers la droite et se déploient à la fermeture. Le nombre de plis reste constant ; un paquet de 8 % reste visible à l’ouverture complète. Les aperçus du GUI suivent la même compression. Arrêt et reprise utilisent la position moteur existante. Les stores bateaux, masques des fenêtres et réglages des éclairages sont conservés.

## 29/11/2026 — Villa Stark 2.3.57 : végétations visibles dans toutes les vues

Nouvelles boucles de feuillage cohérent de 48 secondes pour les pièces donnant sur le jardin, la piscine et la vue générale. Suite parentale v6 conservée. Masques alpha propres à chaque photo : troncs, minéral, montants et mobilier fixes. La vue générale sépare désormais atmosphère/eau et feuillage ; la piscine reçoit son propre paysage animé.

Recette : dix médias décodés, mouvement P90 3,55–5,75 px à 720p, trente références rigides identiques entre captures navigateur ; lecture effective dans chaque vue et pause des vues masquées. Quatre supports et trois thèmes parcourus. Build/lint passés. Voir `docs/verification/2026-11-29-toutes-vegetations`.


## 29/11/2026 — Villa Stark : branches cohérentes (2.3.60)

Les dix vues végétalisées utilisent des rotations de groupes de branches autour de points fixes, avec un vent partagé. La couleur sert au détourage uniquement, et ne déforme plus les feuilles. Amplitude conservée, raccord adouci, troncs et éléments minéraux protégés. Contrôles : `docs/verification/2026-11-29-branches-coherentes`.

## 2.3.59 — M/Y Jewel : texture textile dans la scène photo

Stores bateaux et rideaux ivoire perle : fils fins irréguliers, petites fibres et variation douce de lumière sur la hauteur. Les plis des rideaux ont des reflets moins répétitifs et des ombres plus douces. Modification du rendu photographique uniquement ; aperçus et commandes du GUI conservés.


## 2.3.61 — 29 novembre 2026 — Villa FTV : décors plein écran

Les 17 photos de pièces remplissent désormais tout le fond derrière la GUI, avec cadrage proportionnel cover, comme la vue générale. TV et effets restent dans le repère de la photo. Le correctif local 2.3.59 fait passer les changements entre pièces par le dézoom extérieur puis le zoom de destination. Vérification navigateur des 17 pièces en 1280×720 : couverture entière et arrivée fixe ; aucune erreur console. Build et lint terminés sans erreur. Publication autorisée par Donatien après validation locale.


## 2.3.68 — Villa FTV : sources vidéo identiques dans toutes les pièces

Correspondance fixe Apple TV → aventure, Sky Q → Formule 1, Swisscom TV → football Runway 20 s, IPTV → tennis. La chaîne mémorisée par les commandes de navigation ne décale plus le programme. Lecteur vidéo et repli canvas utilisent la même correspondance.


## 2.3.69 — Films sans flash 3D et matières textiles

Suppression du repli 3D et du dessin canvas des programmes pendant le chargement : écran noir puis film prêt. Rideaux à plis irréguliers et toile de store mate, fibres peu contrastées et ourlet. Masque de premier plan de la suspension de la salle à manger pour les trois motorisations. Contrôle local navigateur sans erreur ; mesure de 3 secondes pendant le mouvement des rideaux : 60,04 fps, P95 16,9 ms, maximum 17,4 ms. Vérification isolée des quatre sources en attente, prêtes et en erreur. Non publié.


## 2.3.70 — Cadres des fenêtres et changement de source immédiat

Onze contours de fenêtres recalibrés sur les limites des menuiseries de la photo générale (hors bardage). Bordure intérieure sans débordement ; projection contrôlée sur trois formats. Lors de la sélection TV, remplacement immédiat de la texture avant la prochaine frame TV : noir si le film charge, vidéo si prête. Aucun import des programmes procéduraux dans Villa FTV. Le module canvas partagé par les autres vitrines reste conservé. Non publié.

## 25 décembre 2026 — Bibliothèque TV : aventures d’une minute et ski alpin

Le catalogue partagé des téléviseurs inclut le film d’aventures de 60,125 s et le nouveau ski alpin de 10,042 s. Sur Villa FTV Smartphone, un sélecteur Programme TV dans la colonne du site active le programme et la source correspondante dans le GUI simulé. Les quatre sources gardent leur programme par défaut ; le ski est un choix explicite sur IPTV. Pause, reprise, arrêt, lecture muette, boucle et mise en pause des lecteurs cachés sont conservés. Copies web 720p locales, noms versionnés et imports actualisés pour le cache ; anciens médias conservés. Aucun changement de GUI CH5 ni de programme matériel. Validation et suivi de publication : `docs/verification/2026-12-25-tv-library/README.md`.

## 25 décembre 2026 — AV Channel (2.3.71)

Ajout du canal vidéo `/av-channel` : 32 films et 39 versions, classés par thème, avec recherche, filtres de format, tris, fiches partageables et lecteur HTML5. Les versions paysage et portrait sont regroupées ; sous-titres français disponibles pour « Du plan à la lumière » et intégrés dans sa version verticale. Les médias locaux de diffusion sont importés en copies web ; sept versions déjà hébergées sont réutilisées. Les illustrations et simulations sont identifiées séparément des prises de chantier.

Accès depuis le menu du site et le catalogue tactile, lien direct fonctionnel sur iPhone/iPad sans redirection vers les interfaces. Aucun téléchargement vidéo ni lecture sonore à l’ouverture de la grille. Page FR/EN/DE, médias dans leur langue originale, logo officiel Frequence TV en couleur. Catalogue extensible et procédure dans `docs/AV_CHANNEL.md`. Build/lint et recette navigateur dédiée : suivi dans `docs/verification/av-channel/`.

## 25 décembre 2026 — Sélection AV Channel (2.3.72)

Retrait demandé des fiches Course automobile, Football, Tennis, Ski alpin, Film d’aventures, Une pause au sauna, La douche, Un moment en famille et des deux versions de La lumière au rythme des stores (bouton Mute incohérent avec la commande représentée). Le canal contient désormais 23 films et 29 versions. Les catégories vides sont masquées ; les neuf adresses de films retirés affichent l’état indisponible et sont exclues du sitemap. Les programmes TV des simulateurs et les originaux locaux sont conservés. Le manifeste local d’import est aligné sur cette sélection pour éviter leur réintroduction.

Les mentions « Illustration IA » et leurs équivalents EN/DE sont retirés des vignettes et des fiches à la demande de Donatien, ainsi que la note générique correspondante. Les descriptions des films sont conservées.

## 25/12/2026 — Villa Gemini : référence rideaux du salon, candidat local

Une seule baie : matière photographique de lin grège, plis resserrés à l'ouverture, paquets latéraux persistants, ourlet, raccord central et ombres adoucies. Même état moteur et même renderer. Aperçu Avant/Nouveau rendu avec ouverture, arrêt, mi-course, fermeture et jour/soir : public/prototypes/gemini-curtain-reference/index.html. Trois thèmes smartphone, Mode normal/Scène, contrôlés. Stores, volets, autres pièces et programmes matériels préservés. Essai local à valider avant généralisation ; non publié. Preuves, prompt et limites : docs/verification/2026-12-25-gemini-curtain-reference/README.md.


## 25/12/2026 — Rideaux salon, deuxième essai : souplesse du tissu

Retour de Donatien : matière améliorée, mouvement encore rigide. Ajout d'une inertie visuelle verticale amortie (tête pilotée par le rail, retard de l'ourlet, flexion et déformation locale des plis), sans oscillation de repos ni changement de feedback moteur. Comparaison Mouvement précédent/Tissu souple, même matière. Six tests de dynamique réussis, build/lint réussis, shader et retour au repos contrôlés dans le navigateur ; validation visuelle de la course à faire dans l'aperçu actif. Même fenêtre seulement, non publié. Rapport complété : docs/verification/2026-12-25-gemini-curtain-reference/README.md.

## 25/12/2026 — Rideaux salon, troisième essai : tissu lesté sur chariots (vitrine 2.3.73)

Diagnostic de la deuxième passe : largeur appliquée en bloc à tout le panneau et retard d'ourlet uniforme (effet voile). Nouveau mode : dix chariots par panneau, plis bornés, déploiement/compression propagés depuis le bord d'attaque, paquet au montant conservé à l'arrêt, détente locale des vallées, retard d'ourlet réduit, dérive de texture par vitesse supprimée. Comparateur à trois modes dans le prototype ; mode 2 branché sur la seule pièce 1 du fond photographique. 11 tests numériques, build/lint réussis, séquence navigateur capturée (`v3-strip.jpg`, `v3-sequence.gif`) ; validé par Donatien dans l'aperçu actif après correction d'un échantillonnage du lin hors de la baie ; version `2026-12-25-salon-drape-3`, publié sur main → Vercel.

## 25/12/2026 — Moteurs photoréalistes des fonds photo, lot 1 Villa Gemini (vitrine 2.3.74)

Demande : réalisme maximal de tous les moteurs des fonds photo (texture et mouvement), stores compris. Lot 1 : les 11 baies de la Villa Gemini. Nouveau `public/plan3d/shade-materials.js` : volet roulant en lames alu anthracite à profil convexe, ajours pendant la course puis tablier refermé, lame finale et coulisses ; store enrouleur screen translucide avec barre de lestage, affaissement et ondulation en course ; dynamique des vitesses par famille. Le rideau « tissu lesté » du salon est étendu à toutes les baies (rectangle par pièce, redémarrage au changement de pièce). Diagnostic des « rideaux immobiles » : la chaîne de joins fonctionnait, seul le rendu procédural était illisible. 15 tests numériques, build/lint, planche avant/après 10 pièces × 4 états, séquence de mouvement : `docs/verification/2026-12-25-moteurs-photo/`. Version `2026-12-25-shades-1`. Lots 2 (Villa Stark) et 3 (Yacht) à suivre après validation.

## 25/12/2026 — Lot 1, reprise après retours : rideaux photographiés et écrans TV

Les grands rideaux déjà présents dans huit photos (plafond → sol) deviennent les rideaux motorisés : ouvert = photo intacte, fermeture du paquet photographié vers le milieu ou le tableau opposé, matière prélevée dans la photo (éclairage jour/éteint compris), plis à chariots conservés, meubles détourés par masques SAM (`scripts/villa-curtain-masks.py`, 26 objets). Ourlet des panneaux de baie arrêté au bas de la baie (Bureau). TV : l'image remplit le panneau photographié avec bords assombris (Bar). Version `2026-12-25-shades-2`. Preuves complétées dans `docs/verification/2026-12-25-moteurs-photo/`.


## 25/12/2026 — Lot 2 : retours groupés (vitrine 2.3.75)

Villa Stark : rideau latéral de la Suite animé par le modèle à chariots commun (`curtain-reference.js` importé par `shade-scene.js`) ; stores bateau et blackout retexturés (tissus tuilés locaux, paquet de boucles à la remontée, barre de lest). Villa Gemini : plus de jour sous volets et stores fermés ; **porte de garage sectionnelle motorisée dans le fond photo** (famille `porte`, `garage-door.jpg`, rails du plafond) et GUI Core 1.0.231 (lignes de moteurs selon la configuration, ligne Porte de garage, onglet Source masqué pour Sauna/Hammam, Piscine & Spa, Local technique). Reprise après retours : débord latéral de 0,8 % des volets/stores (plus de jour sur les côtés), fin de course continue de la barre de lest, libellés de familles au singulier et traduits (Core 1.0.232), un moteur par élément photographié dans chaque pièce. Preuves : `docs/verification/2026-12-25-moteurs-photo/lot-2/`.


## 25/12/2026 — Sélecteur Programme TV retiré (vitrine 2.3.76)

Demande de Donatien : le menu déroulant « Programme TV » de la colonne Villa FTV Smartphone est retiré (`TVLibraryTools` n'est plus rendu ; composant conservé, non monté). Chaque source retrouve son programme fixe (Apple TV = film d'aventures, source 2 = course automobile, 3 = football, 4 = tennis), comme avant la bibliothèque TV ; l'API `selectTVProgramme` est retirée, le ski alpin reste dans le catalogue sans être sélectionnable. Fiche FR/EN/DE mise à jour.

## 25/12/2026 — Villa Gemini, téléphone : six corrections (vitrine 2.3.77, GUI 1.0.233)

± HVAC lisibles dans les trois thèmes, vues de caméras conformes à leur nom, télécommandes agrandies, circuits pleine largeur avec niveau en %, icônes SVG, mode Chauffage / Climatisation cohérent avec la consigne dans la simulation (`local-feedback.js`, `climateMode`). `sync-villa-crans.py` copie `assets/cameras/`. Planche : `docs/verification/2026-12-25-telephone-corrections/`.

## 25/12/2026 — Sushi Bar Kyoto en décors photo (vitrine 2.3.78)

Demande de Donatien : remplacer la maquette 3D par des décors photoréalistes et dynamiques, vue globale comprise. Dix-sept vues (bâtiment, Extérieur, quinze pavillons) composées de deux photos générées et de cartes de lumière pilotées par les quatre circuits du GUI ; dans la vue globale, les fenêtres suivent l’éclairage de chaque pavillon. La maquette 3D reste en secours. Détails : `docs/restaurant-kyoto-rooftop.md`.
## 26/12/2026 — Villa Stark : façade réaliste, tissus partagés, en-tête « Pièce » commun (vitrine 2.3.82)

Lot validé par Donatien (contrat du 26/12). **Façade** : halo rectangulaire remplacé par une floraison floutée (`.win-glow`, blur 14 px) et une nappe au sol sous chaque baie (`.win-spill`, teinte du circuit dominant) ; ruban LED en dégradé de corniche (plus de trait de 3 px) ; révélation de la photo allumée en courbe gamma ; niveaux d'accueil par pièce `WELCOME` (séjour 85, salle à manger / cuisine 90, bureau / entrée 70, fitness 80, suite 60, chambre 55, cinéma 35, piscine 70) pour « Tout allumer » et « Je rentre ». **Tissus** : `STARK_SHADES.thumb(el, type, p, side)` dans `shade-scene.js` rend les cartes Stores du GUI et les baies de la vue maison avec les mêmes générateurs que la scène (store bateau et blackout : `cloth()` + textures `assets/textile` ; rideau et voilage : nouveau `curtainCloth()` — plis contigus à largeur irrégulière, crête éclairée, vallée ombrée, ourlet et bord de fuite) ; les dégradés CSS répétitifs disparaissent (`.has-thumb`). Les scènes font désormais **rouler les stores à vitesse moteur** (`setRoomShades` → `moveShade`) au lieu de sauter. **Navigation** : en-tête `roomNav()` identique sur Lumières, Stores et Climat (‹ liste des pièces › + bouton Plan) ; la barre du bas ouvre directement la pièce affichée, les grilles deviennent les pages Plan (`lights`, `climate`, nouveau `shades:plan`) ; titre de page = nom de la pièce sur les trois. Boutons verts / rouges en blanc (contraste ≥ 4,8:1 dans les trois thèmes), icône téléphone SVG à la place de l'emoji. Batterie Playwright `scripts/verification/battery-stark.mjs` : 3 thèmes × {smartphone, tablette, dalle 1920×1200} × 12 pages = **108 cas, 0 défaut** (contraste ≥ 4:1, aucun texte tronqué, cibles ≥ 40 px, aucun scroll horizontal, aucune erreur console). Planches : `docs/verification/2026-12-26-stark-nav/`.

## 26/12/2026 — Villa Stark : curseurs fins, variation progressive des éclairages, pénombre du cinéma (vitrine 2.3.81)

Curseurs d'intensité et de volume : plus de dalle pleine hauteur ; piste de 6 px centrée dans la zone tactile de 44 px, bouton de 28 px à reflet, cerclé de l'accent du thème (`integration.css`, variantes B/C conservées sous `html[data-slider-variant]` pour les essais). **Variation progressive** : nouveau moteur `FX` dans `app.js` — chaque circuit a un niveau visuel qui rejoint sa consigne à la vitesse d'un gradateur (0→100 % en 2,5 s ; 0,4 s quand on manipule un curseur), appliqué à la façade (`circuits()`), aux calques photométriques de la pièce (`visualLights()`), à la piscine et aux deux iframes (le fond relance la rampe à chaque instantané). **Pénombre** : `relight-scene.js` reçoit un plancher d'obscurité par pièce (`FLOOR`, Cinéma 0,34 ; 0,12 ailleurs) pour que les fauteuils restent lisibles tout éteint. Vérification Playwright : rampe mesurée 91 → 59 → 19 → 0 % à 0,2 / 1 / 2 / 3,2 s dans les deux iframes, aucune erreur console.

## 26/12/2026 — Villa Stark : voilage plus dense, boutons ronds, menu par pièce ; titre « Villa Crans » (vitrine 2.3.80)

Retours de Donatien sur le voilage du salon Stark : trois densités rendues côte à côte (A légère, B moyenne, C dense) ; **B appliquée par défaut** (`VOILE_LOOK` dans `shade-scene.js`, surchargeable par `window.STARK_VOILE_LOOK` pour les essais). Boutons ronds des rideaux et voilages : icône centrée (flex), rangée de 64 px avec 14 px de marge sous l'aperçu, bouton 46 px (`html[data-mode="panel"] .shade-card.is-curtain`). **Menu du bas par pièce** : `roomFeatures(id)` dans `app.js` — Stores seulement si la baie est visible sur la photo (Cinéma et Piscine sans Stores), Climat sauf Piscine, TV seulement Salon et Cinéma ; Sécurité et Interphone restent des fonctions maison. Le sélecteur de pièce de la page Stores ne liste plus les pièces « sans baie visible » ; changer de pièce vers une pièce dépourvue de la fonction courante renvoie à l'éclairage de la pièce. Titre du projet « Villa FTV » → **« Villa Crans »** (`projects.js`, descriptions FR). Vérification Playwright : barre du bas Cinéma / Salon / Piscine / Cuisine conforme, icônes centrées (écart 0 px), aucune erreur console.

## 26/12/2026 — Rideaux photographiés hors lampes, voilage du salon Stark, stores bateau, page noire (vitrine 2.3.79)

Défaut signalé par Donatien (Chambre 1) : la matière du rideau est balayée dans la colonne du paquet photographié, et cette colonne contenait la lampe, les fleurs et la table → lampe dupliquée dans le rideau fermé. Correction au niveau du système : `scripts/villa-curtain-samples.py` cherche, dans chaque paquet, la bande de colonnes la plus propre d'après le masque de premier plan et imprime `sample` / `sampleRight` (nouvel uniforme `curtainSampleRight`, un prélèvement par panneau). Appliqué à Chambre 1, Chambre 3 et Suite invités ; masques complétés (lampe, fleurs, table ; applique, plante, commode ; lampadaire). Contrôle des 12 paquets photographiés : plus aucun objet dans la matière.

Villa Stark : le salon reçoit un **voilage « privacy »** à la place du store bateau (premier moteur, clé d'état `roman` conservée pour la synchronisation) — rideau translucide à chariots sur toute la baie (`VOILES` dans `shade-scene.js`, matière procédurale : densité continue crête/vallée, trame fine, ourlet), carte GUI « VOILAGE » avec flèches latérales, voilage latéral dans la vue extérieure. **Stores bateau** : à l'ouverture le paquet de boucles apparaissait d'un coup sur 20 % de la baie dès 1 % de course ; le paquet se comprime désormais dans la hauteur déployée (bas du store toujours à la position).

**Page noire au changement de projet (Villa Stark → Villa FTV)** : non reproduit en local ni dans le navigateur intégré du PC ; renforcement systématique : vidéo de fond affichée sous la toile tant que la présentation n'est pas prête (plus jamais de noir), présentation forcée après 4 s avec diagnostic console, nouvel essai des photos en échec toutes les 6 s (`villa-photo.js`), gestion `webglcontextlost/restored` + garde d'exception par image (`plan3d.js`, `api.healthy()` / `renderedFrames()`), chien de garde React (aucune image en 6 s ou contexte perdu → reconstruction, repli vidéo après 3 reconstructions).

## 29/12/2026 — Six Senses A10 et Hôtel des Horlogers en décors photo (vitrine 2.3.83)

Sur support Smartphone, la maquette 3D est remplacée par des photos « journée qui passe » : 17 vues pour Six Senses A10 (résidence, 15 pièces, terrasse) et 8 pour l'Hôtel des Horlogers (bâtiment, 7 zones). Le bâtiment s'ouvre de nuit, tout illuminé ; une pièce s'ouvre de jour, puis suit le cycle de 80 s. Circuits, voilages, occultants et stores extérieurs du GUI agissent sur la photo ; toucher une commande depuis la vue globale ouvre la pièce. Molette vers le bas = vue globale, vers le haut = dernière pièce. Images générées, sans valeur documentaire : la page affiche « Images d'illustration ». Sans WebGL ou si une photo manque, la maquette 3D précédente prend le relais. `phone.js` (Horlogers) transmet désormais les quatre circuits. Moteur, ajout d'une vue et limites : `docs/day-photo.md`.

## 29/12/2026 — Tennis : nouvelle version partout dans la bibliothèque TV

La nouvelle vidéo choisie par Donatien remplace le tennis court dans le catalogue partagé : 15,041667 s, H.264 1080p, 24 i/s, silencieuse, conversion depuis l’original Runway 1080p. Le fichier porte un nom versionné ; l’ancienne adresse est redirigée vers cette version unique et le média court est retiré. Imports du lecteur et du moteur actualisés pour le cache. Aucun changement de GUI, de correspondance des sources ni de menu. La version d’une minute reste à produire et le budget de production reste en pause. Détails et validation : `docs/verification/2026-12-29-tennis/README.md`.
