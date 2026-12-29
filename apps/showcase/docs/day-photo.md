# Décors photo « journée qui passe »

Pages : `appartement-crans` et `hotel-brassus`, support Smartphone. Composant `src/components/DayPhotoBackground.jsx`, moteur WebGL `src/components/dayPhoto.js`, images `public/day-photo/<vue>/`.

## Principe

Deux photos alignées par vue : jour lampes éteintes, nuit lampes allumées. Le shader les recompose selon l'heure (30 s de jour, 10 s de crépuscule, 30 s de nuit, 10 s d'aube), les circuits et les stores.

- `lampes.webp` répartit la lumière de la photo de nuit entre quatre familles : spots, corniche et bandeaux, lampes et suspensions, puis feu (Six Senses) ou appliques (Horlogers).
- `masque.webp` : vitres (rouge), zone où passe un rideau (vert), store extérieur (bleu).
- Chaque vue a son horloge. La vue globale commence de nuit, bâtiment illuminé (demande de Donatien) ; une pièce commence de jour. Avec « réduire les animations », l'heure est figée.
- Trois photos au plus restent en mémoire. L'erreur d'une photo ramène la maquette 3D ; les tests de la maquette bloquent `**/day-photo/**` pour la vérifier.

## Ajouter ou refaire une vue

1. Fournir `<vue>-jour.png` et `<vue>-nuit.png`, même cadrage au pixel près.
2. Décrire la vue dans `VIEWS` (`scripts/prepare-day-photos.py`) puis lancer `python3 scripts/prepare-day-photos.py <dossier> <vue>` (numpy, Pillow). Vitres, menuiseries et objets placés devant sont déduits des deux photos dans le contour `fenetres`.
3. Déclarer la vue et ses baies dans `DAY_PHOTOS`.

## Limites

Images générées : elles ne montrent ni les vraies pièces ni les vraies façades, d'où la mention affichée. Les circuits d'une pièce sont regroupés par famille, pas pilotés luminaire par luminaire. Le reflet d'une baie dans un miroir ne suit pas les stores. Les circuits de la façade ne modifient pas la vue globale.
