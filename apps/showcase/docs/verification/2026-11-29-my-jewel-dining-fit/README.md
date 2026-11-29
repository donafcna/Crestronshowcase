# M/Y Jewel — calage des stores du carré, 2.3.51

Correction des trois vitrages de Dining, relevés sur la photo 1672 × 941. Les nouvelles coordonnées se trouvent dans `DINING_GLASS` (`shade-scene.js`). Les limites hautes suivent les joints noirs, le bas gauche rejoint le bord du vitrage et le bord droit central recouvre la dernière colonne de verre. Un contour arrondi fixe contient aussi la barre basse, pour chaque type d'occultation. Les montants et l'appui restent photographiques.

## Vérification du défaut et de la correction

`before-fit.json` reproduit les débordements et les jours sur l'ancienne version. `after-fit.json` teste le store bateau puis le rideau fermés depuis le GUI, à cinq dimensions : 1672×941, 1591×959, 1920×1200, 1024×768 et 900×1100. Les pixels du SVG sont effectivement rasterisés : onze points dans les bords de verre doivent être couverts et sept points hors vitrage doivent rester transparents. Les deux dernières colonnes signalées sont contrôlées explicitement. Les dix contrôles passent sans erreur navigateur. Les commandes OUVRIR sont aussi exécutées jusqu'à la fin de course entre les deux occultations.

- `before-roman-detail.png` / `after-roman-detail.png` : détail source des trois stores, sans recadrage différent entre les deux prises.
- `before-blackout-detail.png` / `after-blackout-detail.png` : même contrôle pour les rideaux.
- `before-after-themes.jpg` : Sombre, Clair et Verre en colonnes, captures du site avec GUI.
- `source-glazing.png` : agrandissement de la photo d'origine utilisé pour le relevé.

`daylight-checks.json` : trois contrôles de régression sur le carré, cinq positions d'occultation, contribution électrique et pixels extérieurs conservés. `gui-checks.json` : 270 vues sans débordement ; `host-checks.json` : 40 contrôles des supports et modes applicables ; `accessibility.json` : 39 vues. Le plein écran brut séparé n'est pas applicable au smartphone.

Build et lint passent ; avertissements historiques dans `lint.log`. Les autres géométries de pièces et le moteur ne sont pas modifiés. Aucun CH5Z, CPZ slot 1, LPZ slot 2 ou matériel modifié.


## Publication vérifiée — 2.3.51

Sources applicatives `f16815cc`, reprises par la fusion `83441d58` ; déploiement Vercel `dpl_9GrRBtFLLqLbnsALoh8XbsnGHdf6` READY. L'index et le moteur d'occultation servis correspondent aux blobs Git (`production-assets.json`). Les dix contrôles de contour passent aussi sur le site public, sans erreur navigateur (`production-fit.json`). Adresse : https://crestrongui.vercel.app/interfaces/yacht/my-jewel/phone.
