# Tennis — remplacement du média court, 29 décembre 2026

Demande : mettre la nouvelle vidéo de tennis à la place de toutes les versions courtes du site Crestron GUI Showcase. Le résultat désigné est la tâche Runway `30a55505-f699-41da-8727-b768ac5216ee`, reçue le 29 décembre : **15,041667 secondes**, pas la version finale d’une minute encore à produire. Aucun nouveau crédit Runway dépensé pour cette intégration.

## Média et portée

- Original Runway récupéré depuis l’actif autorisé : HEVC, 1920 × 1080, 24 i/s, 361 images, 12 153 761 octets, sans audio. L’aperçu navigateur de 3,46 Mo n’est pas utilisé comme source de conversion.
- Copie web : H.264, 1920 × 1080, 24 i/s, CRF 18, yuv420p, faststart, sans audio, **4 836 364 octets**. Décodage intégral réussi.
- Nouveau fichier unique : `public/plan3d/media/tennis-extended-20261229.mp4` ; SHA-256 `bd54e97f31e08b911d698ecb820575b89c39f66ce28f692226d1773ecd4fbf6e`.
- Le catalogue commun de tous les lecteurs `createTVStage` pointe sur cette vidéo, durée descriptive actualisée. Imports du catalogue, du lecteur et du moteur versionnés pour éviter un ancien module en cache.
- L’ancienne vidéo `tennis-two-angles.mp4` (10 s) est retirée du site courant. Son URL est redirigée vers la nouvelle vidéo par Vercel ; les liens existants restent utilisables.

L’inventaire du site ne trouve qu’un ancien fichier de tennis de ce type, sans copie sous un autre nom de même poids. Villa Stark utilise football et journal dans son lecteur propre, sans tennis. AV Channel ne propose actuellement aucune entrée de lecture tennis ; ses anciennes vignettes orphelines ne sont pas des vidéos et restent intactes. Le dessinateur historique `tv-programmes.js` est conservé sans import actif dans les sources examinées.

Aucun changement de GUI CH5, de mapping source, de thème, de géométrie des écrans ou de programme matériel. Aucune réintroduction du menu Programme TV retiré à la demande de Donatien. Les commandes de lecture existantes restent celles du GUI.

## Validation

Build et lint réussis (avertissements existants du dépôt). Contrôle Node du catalogue, de sa durée, de la redirection configurée et du retrait de l’ancien média réussi. Chrome sur la version compilée servie à `127.0.0.1:4292` : Salon, Home Cinéma et Chambre 1 utilisent le même nouveau fichier, durée native 15,041667 s, largeur 1920, lecture active, boucle et mode muet. Pause puis reprise et CH+ testés ; extinction A/V met tous les lecteurs en pause. Les trois thèmes ont été parcourus en Mode normal et Mode Scène, la lecture est conservée. Le passage sur Tablette retire les lecteurs TV du DOM. Aucune erreur console relevée pendant le parcours Smartphone. Capture du tennis dans le Salon examinée.

La redirection Vercel sera contrôlée sur l’alias public après livraison (Vite preview n’applique pas cette configuration). La matrice graphique complète des pages CH5, les planches de thèmes avant/après et la batterie Villa Stark sont non applicables à cette substitution de média sans modification de ces interfaces. La frappe en bord de cadre signalée dans le contrôle de production reste une limite de la vidéo choisie ; cette intégration ne revendique pas une nouvelle validation sportive image par image.

## Publication

Point de départ vérifié : `e95be4e9bab9d5bea939ec4f1715142161176938`, également servi par l’alias public au début de la tâche. Déploiement par push normal sur main, suivi du contrôle de l’alias public et de la redirection. Preuve finale conservée dans le dossier local `outputs/Tennis_Publication_20261229` du projet Montages Videos AI.
