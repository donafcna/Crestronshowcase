# Villa Gemini — rideaux de la baie du salon, référence locale

Demande de Donatien : améliorer d'abord le rendu et l'animation des rideaux sur une fenêtre, puis montrer le résultat avant toute généralisation. Branche `codex/gemini-curtain-reference`, base `60958b184fca91f9b0cc5a806a5f9da0cc96dfea`. Dossier autonome `C:/dev/crestron/gemini-curtain-reference` ; les deux dossiers de travail préexistants sont préservés.

Aperçu : http://127.0.0.1:5178/prototypes/gemini-curtain-reference/index.html . Serveur : `npm run dev -- --host 127.0.0.1 --port 5178` depuis `apps/showcase`. C'est un aperçu local, pas une publication Vercel. La route de prototype n'est pas destinée au routage de production actuel.

## Réalisation

### Deuxième essai — souplesse pendant le mouvement

Retour de Donatien : la matière est meilleure, mais le tissu reste trop rigide pendant la course. Le même textile reçoit désormais une déformation visuelle amortie : 13 points verticaux, tête suivant le rail, retard progressif vers l'ourlet, deux modes de flexion et déformation locale des plis. Les deux panneaux ont une réponse légèrement différente. Aucune oscillation permanente au repos, pas de feedback moteur inventé. La préférence de réduction des animations désactive cette inertie. Le calcul se fait dans la boucle existante, avec sous-pas bornés, sans média supplémentaire.

Le comparateur actuel oppose **Mouvement précédent** (matière photographique, déformation désactivée) à **Tissu souple** (même matière, inertie activée). Il remplace l'ancien comparateur de matières Avant/Nouveau rendu. Les captures `final-*` et leur planche restent les preuves du premier essai ; elles ne montrent pas cette révision du mouvement. `v2-rest.jpg` confirme uniquement l'aspect au repos et les commandes de comparaison actuelles.

Validation de la deuxième passe : `node --test scripts/test-curtain-drape.mjs`, six tests réussis : absence de mouvement inventé au repos, tête ancrée et retard d'ourlet, stabilisation à l'arrêt intermédiaire, inversion bornée, cohérence 30/120 Hz, réduction des animations et reprise après longue pause. Pendant une fermeture régulière de quatre secondes, le retard calculé de l'ourlet atteint environ 7 % de course ; il tombe sous 0,04 % après une seconde d'arrêt et à zéro après stabilisation. La GUI conserve la position moteur exacte.

Build et lint réussis. Rechargement navigateur vérifié : nouveau shader chargé sans message erreur/avertissement ; fermeture à 100 %, énergie visuelle et retard d'ourlet revenus à zéro. L'ouverture depuis le bouton a été relancée. La capture ciblée d'un instant précis en course n'a pas abouti à cause de la latence de l'automatisation ; pas de benchmark FPS ou de validation esthétique humaine revendiquée pour cette deuxième passe. La fluidité et l'amplitude restent à apprécier dans l'aperçu actif par Donatien. Périmètre toujours limité à la baie du salon, local, non publié.

### Premier essai — matière et implantation

Une seule baie, identifiant photo 1 (Salon). Lin grège photographique, plis conservés pendant le rassemblement, petits paquets de tissu restant visibles lorsque les rideaux sont ouverts, bord central légèrement courbe, ourlet et ombres douces. Raccord central fermé sans jour. L'ouverture reçoit une légère accélération/décélération spatiale aux extrémités. Les deux panneaux utilisent la même matière en miroir : essai esthétique à valider, pas une simulation mécanique de chaque pli.

Le shader reste dans le renderer photographique existant. Le seul état de position est `R.shades.rideau.pos` : arrêt et inversion n'ajoutent ni minuterie ni feedback simulé dans la GUI. Texture demandée au premier accès au salon, préparée via la file GPU existante ; ancien rendu conservé si le chargement échoue. Une texture PNG RGBA 1024 × 1536 (2 761 649 octets), sans boucle de rendu supplémentaire en intégration. Le prototype dispose de ses propres commandes de démonstration et reprend le même module photo, avec un commutateur Avant/Nouveau rendu.

Les autres pièces gardent leur shader textile existant. Stores et volets non retouchés. Pas de modification CH5, C#, SIMPL, configuration matérielle ou signature de joins. Aucun commit/push/publication ni transfert matériel par cet essai.

## Vérification de cette session

- Build Vite réussi ; lint global sans erreur, avec avertissements préexistants. Syntaxe des modules vérifiée avec `node --check` et diff vérifié avec `git diff --check`.
- Prototype : ouvert 0 %, mi-course 50 %, fermé 100 %, jour et soir, commutateur Avant/Nouveau rendu. Arrêt observé à 75,0675 %, position identique à la lecture suivante. Inversion observée depuis 100 % : ouverture, nouvelle fermeture alors que la position affichée est 75 %, arrivée à 100 %.
- Intégration dans la page smartphone : salon choisi dans la vraie GUI de démonstration ; fermeture et ouverture commandées depuis les boutons Rideaux. Tissu visible dans le décor, TV dégagée. Aucun changement de programme matériel.
- Trois thèmes smartphone parcourus en Mode normal et Mode Scène : fichiers `integrated-{dark,light,glass}-{normal,scene}.jpg`. Ces captures sont des contrôles de compatibilité de l'habillage, pas une comparaison photométrique : l'ambiance automatique continue de varier.
- Aucun message erreur/avertissement dans les journaux navigateur consultés sur le prototype et l'intégration.
- Dalle/tablette/XPanel : hors périmètre du fond photographique smartphone. GUI, contraste des boutons, fiches FR/EN/DE et captures GUI : non modifiés par cet essai. La page de prototype a son propre habillage sombre.
- Pas de benchmark de fluidité revendiqué : l'onglet automatisé présentait des intervalles de rafraîchissement espacés. Le mouvement est à juger dans l'aperçu actif sur le poste de Donatien. Le prototype calcule la course sur le temps écoulé pour conserver une durée de quatre secondes malgré cette limitation.

Captures Avant/Après à position égale, états ouvert/fermé/mi-course et ambiance soir jointes dans ce dossier. Les captures prises avant le dernier déplacement des commandes au-dessus de la photo restent des preuves intermédiaires ; les fichiers `final-*` montrent la présentation de revue finale.

Planche de revue : `final-comparison.jpg`, produite par capture navigateur de `comparison.html` à partir de `final-before-half.jpg` et `final-after-half.jpg`. Les colonnes comparent le fond photographique, indépendant du thème GUI. `kitchen-legacy.jpg` confirme également l'ancien rendu conservé dans la Cuisine.

## Matière et prompt

Génération avec l'outil intégré **imagegen**, fond transparent demandé et alpha vérifié (pixel extérieur A=0). Original conservé dans `C:/Users/donat/.codex/generated_images/01a2abfa-89cb-7a70-82ed-b61d09628615/exec-28831060-d078-471d-b9d1-9c9b9de0f98a.png`. Copie consommée par le projet : `public/plan3d/villa-photo/linen-curtain-reference.png`. La photo du salon est inchangée.

Prompt exact :

> Use case: photorealistic-natural. Asset type: a photographic isolated curtain panel texture for architectural visualization, not an illustration. Create ONE complete rectangular, floor-length premium warm greige / oatmeal linen curtain panel, photographed perfectly front-on with a long lens, no perspective convergence. Tall portrait composition about 2:3. The panel is gently extended with 8 to 10 broad soft irregular vertical wave folds, subtle asymmetric natural creases and fine woven linen fibres, a narrow gathered heading along its full top edge, a real discreet weighted stitched bottom hem. Matte substantial medium-weight linen, gently light-filtering but visually opaque, no shiny synthetic fabric. Soft warm upper-right diffuse indoor illumination, physically convincing soft shadow in valleys, no hard dark stripes, no dramatic light beams. Curtain fills nearly the full canvas, all four edges visible, straight nearly vertical sides and a subtly uneven natural lower hem. Background MUST be fully transparent alpha; no wall, window, rail, rod, hooks, floor, room, objects, text, watermarks or cast shadows outside the fabric. Capture real-world textile photography quality suitable for compositing over a high-end photoreal living room. Do not depict a pair, an open gap, ties, swooping swags, patterned cloth, gold satin, CGI or game art.

## Troisième passe (25/12/2026) — tissu lesté : plis sur chariots

Diagnostic de la deuxième passe, par observation de la séquence capturée (`frames` du prototype, mode « Tissu souple ») : deux indices de rigidité subsistaient. La largeur du panneau était appliquée uniformément à toute la texture, donc le paquet de plis au montant s'ouvrait et se refermait en bloc, comme un panneau qui change de largeur ; et le retard de l'ourlet (≈ 7 % de la course) inclinait le bord d'attaque en diagonale sur toute la hauteur, effet voile. La dérive de texture pilotée par la vitesse ajoutait un aspect caoutchouc.

Modèle ajouté dans `curtain-reference.js` (`createCurtainDrape()`), mode `curtainMotion = 2` :

- Dix chariots par panneau sur le rail, mesurés depuis le montant ; le dernier est le bord d'attaque, imposé par la position moteur (aucun changement du retour moteur ni du CH5). Chaque pli entre deux chariots est borné entre 0,075/10 (empilé) et 0,515/10 (déployé) en unités de fenêtre, et la propagation est cinématique depuis le bord d'attaque : à la fermeture les plis se déploient un à un à partir de l'avant, le paquet au montant reste serré ; à l'ouverture les plis se compriment à partir de l'avant. Un arrêt conserve la répartition (plis serrés d'un côté, déployés de l'autre), un nouveau départ repart de là.
- Profondeur de vallée par pli : un pli relâché garde une vallée plus marquée pendant ≈ 0,2 s puis se détend ; un pli empilé se resserre immédiatement.
- Retard de l'ourlet ramené à 30 % de la chaîne précédente et appliqué comme cisaillement proportionnel de tout le train de plis (le paquet au montant bouge à peine, le bord d'attaque un peu plus), petit affaissement du tissu lâche entre deux chariots. Suppression de la dérive de texture par vitesse ; amplitude de balancement réduite. Retour exactement au repos après l'arrêt.
- Shader : correspondance écran → matière linéaire par morceaux entre chariots, texture lin inchangée, ombrage des vallées proportionnel à la compression. Photo de la pièce, TV, autres fenêtres : inchangées.

Prototype : comparateur à trois boutons « Mouvement précédent / Tissu souple / Tissu lesté » (`setCurtainMotion(0|1|2)`), « Tissu lesté » par défaut. Le fond photographique du site utilise le mode 2 pour la seule pièce 1.

Tests numériques (`node --test scripts/test-curtain-drape.mjs`) : 11/11 réussis — les six précédents plus : plis toujours bornés, ordonnés et terminés exactement au bord d'attaque sur quatre trajets ; déploiement depuis le bord d'attaque avec paquet serré au montant ; compression depuis le bord d'attaque à l'ouverture ; conservation de la répartition à l'arrêt avec énergie nulle ; détente d'une vallée en moins d'une demi-seconde sans dépassement. `npm run build` et `npm run lint` réussis (avertissements préexistants uniquement).

Observations navigateur (Chromium headless SwiftShader, 1264×928, prototype, fermeture 0→1 en 4 s puis réouverture) : `v3-strip.jpg` (12 images annotées) et `v3-sequence.gif`. Pendant la course le paquet au montant reste serré et les plis s'ouvrent à l'avant ; le bord d'attaque reste vertical ; `hemLag` interne −0,055 → −0,071 mais rendu à 30 % ; énergie 0 et retard 0 ≈ 1 s après l'arrêt ; aucune erreur shader ou console (hors avis de performance SwiftShader et un 404 d'icône préexistant). Fréquence d'images non mesurable dans cet environnement logiciel.

Correctif après premier retour de Donatien (« textures à droite et à gauche du rideau ») : le test d'appartenance au panneau du mode 2 acceptait les abscisses négatives (`sideX` l'est hors de la baie), donc le lin était échantillonné sur les murs de part et d'autre, en bandes horizontales. Condition `sideX >= 0` ajoutée au panneau et à son ombre ; bibliothèque et mur à lames réapparaissent (`v3-strip.jpg` recapturée).

Validation esthétique : non acquise. Elle revient à Donatien dans l'aperçu actif (`http://127.0.0.1:5178/prototypes/gemini-curtain-reference/index.html`) : départ, plis pendant la course, arrêt, inversion. Si le tissu paraît encore trop tendu sur la moitié déployée, la piste suivante est une géométrie textile déformable (maillage de bandes verticales par pli) au lieu d'une déformation de texture ; elle n'est pas engagée sans retour.

## Reprise

Valider avec Donatien la teinte, l'épaisseur des plis, le volume des paquets ouverts et le mouvement. Étendre uniquement après son retour. Cette validation ne vaut pas autorisation de publier sur main.
