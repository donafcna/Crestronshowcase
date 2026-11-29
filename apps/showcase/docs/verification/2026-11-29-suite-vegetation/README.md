# Suite parentale — brise et végétation

Le média v4 à ondulation sinusoïdale locale est remplacé par une boucle de 48 secondes à rafales irrégulières communes aux groupes de feuillage. Les graminées et les arbustes ont un poids de flexion nul à leur pied et croissant vers les extrémités ; la composante verticale est réduite. Le support spatial est plus large et lissé pour éviter de déformer séparément les pixels de feuilles voisines.

Masque alpha spécifique combiné à la géométrie des vitres et des objets au premier plan. Troncs et fourches principales, montants, rochers, marches, bouquet intérieur et mobilier exclus avec une marge. Les pixels exclus restent ceux de la photographie originale. Aucun nouveau média généré par IA.

## Résultats locaux

Boucle finale : 1152 images / 24 i/s / 48 s. Différence des pixels rigides après composition = 0. Déplacement du feuillage P90 1,19 px ; raccord de boucle P90 0,106 px. Comparaison navigateur après 6,5 secondes : troncs, montant, rocher et marches identiques pixel par pixel ; cime, graminées et arbuste inférieur animés. La transition de flexion entre les massifs utilise des poids spatiaux continus, sans limite rectangulaire qui couperait un massif. Lecture vérifiée sur les quatre supports et trois thèmes, aucun message console d’erreur. Build et lint passent (avertissements préexistants).

## Production

Commit 57972e5409c1f6f8fa8a5e5cddbfe03aabbe9d78 déployé READY. Vidéo de 48 s en lecture effective (readyState 4), masque Master chargé, aucune erreur console. Captures publiques espacées de 6,5 s : troncs, montant, rocher et marches identiques pixel par pixel ; cime, graminées et arbuste inférieur évoluent. La vidéo, le masque et le code servis correspondent aux fichiers vérifiés localement. Voir production-playback.json, production-pixel-check.json et production-assets.json.
