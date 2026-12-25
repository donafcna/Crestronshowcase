# Bibliothèque TV — intégration du 25 décembre 2026

![Frequence TV](../../../public/assets/logo-frequence-tv-5LGUrtbd.png)

Le programme aventures utilise désormais la version de **60,125 secondes**. Le nouveau programme de **ski alpin, 10,042 secondes**, rejoint le catalogue partagé. Les copies web sont locales, H.264, 1280 × 720, 24 i/s, sans piste audio.

## Utilisation

Sur Villa FTV en vue Smartphone, le sélecteur **Programme TV** se trouve sous les autres outils de présentation. Choisir une pièce équipée d’une TV, puis un programme. La source correspondante est aussi sélectionnée dans le GUI simulé.

| Programme | Source de la simulation | Durée |
|---|---|---:|
| Film d’aventures | Apple TV | 60,125 s |
| Course automobile | Sky Q | 10,042 s |
| Football | Swisscom TV | 20 s |
| Tennis | IPTV | 10 s |
| Ski alpin | IPTV, sélection explicite du programme | 10,042 s |

Les quatre correspondances par défaut restent conservées. Les commandes de chaîne ne décalent pas la liste des programmes. Le choix ski est propre à la pièce et le choix d’une autre source restaure son programme attendu. Les écrans, joins, fichiers CH5 et programmes matériels ne sont pas modifiés.

## Validation locale effectuée

Build et lint réussis. Lint comporte les avertissements préexistants du dépôt. Tests réalisés dans Chrome sur la version compilée servie par Vite preview à `http://127.0.0.1:4286`.

- Les cinq choix du sélecteur sont ouverts ; le bon bouton source du GUI est sélectionné à chaque fois.
- Film : durée navigateur 60,125 s ; ski : 10,041667 s. Lecture active, boucle et mode muet vérifiés sur les éléments vidéo réels.
- Une seule vidéo est en lecture ; les autres sont en pause.
- Pause du ski stable à 3,0412 s ; Lecture reprend, CH+ conserve le ski, extinction A/V met tous les lecteurs en pause.
- Le sélecteur est désactivé dans Sauna & Hammam, sans téléviseur.
- Trois thèmes (Sombre, Clair, Verre) en Mode normal puis Mode Scène : sélection conservée, aucun débordement horizontal du nouveau panneau, champ de sélection de 44 px.
- Tablette et dalle TSW : aucun sélecteur ajouté ; les vidéos TV cachées ont été retirées lors du changement de support.
- Aucune erreur console relevée pendant le parcours local Smartphone.

Les captures visuelles de l’interface et du ski ont été examinées pendant les tests. Le placement final du panneau, sous les autres outils, a été contrôlé : bas du champ à 413 px en Mode normal et 474 px en Mode Scène, dans une fenêtre de 529 px de hauteur, sans débordement horizontal. Les pages et modales CH5 non modifiées ne font pas l’objet d’une nouvelle recette exhaustive ; aucune recette matérielle n’est revendiquée.

## Médias et provenance

| Fichier public | Poids | SHA-256 |
|---|---:|---|
| `plan3d/media/adventure-60s-v1.mp4` | 12 319 485 octets | `01b141e355454a66948d0f08734ba8d7f2a68c4f9140153831b7ee82e66d2431` |
| `plan3d/media/ski-alpin-v1.mp4` | 2 273 046 octets | `899f1cfc7c6c509d2370de817ac20addf4748168ad5e490be3d341179ff2ce6a` |

Fichiers préparés et validés lors du lot précédent ; aucune génération supplémentaire ni dépense de crédits Runway n’est nécessaire à cette intégration. Les masters 1080p restent dans le dossier de création local. Le début du film d’aventures reste issu d’une source 720p.

## Publication

Publication autorisée par la demande d’intégration sur le site. Départ : commit de production `60958b184fca91f9b0cc5a806a5f9da0cc96dfea`, dépôt `donafcna/Crestronshowcase`, projet Vercel `crestrongui`. Flux : push sur main puis contrôle du déploiement et des deux médias publics. Le résultat public est consigné séparément dans le rapport local de livraison, avec le commit et l’identifiant du déploiement effectivement vérifiés.
