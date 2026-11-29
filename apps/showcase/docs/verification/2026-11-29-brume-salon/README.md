# Villa Stark 2.3.48 — contrôles du 29 novembre 2026

## Brume extérieure

Variation de transmission, sans translation du relief. Cycle lent de 80 secondes, pause hors vue ou onglet caché, préférence de mouvement réduit respectée. `mist-cycle-check.json` enregistre la dissipation puis le retour ; captures finales dense, thin et return. Le masque reste hors du toit.

## Végétation du salon

Mouvement tiré du flux optique du média existant, lissé dans le temps, amplitude limitée à 4,2 pixels à 720p. Verrouillage des troncs, rochers et montants. `living-motion-check.json` : mouvement des feuilles P90 1,85 px, troncs 0,009 px, pierres 0,016 px, montant 0,006 px (résidus de compression). Ce contrôle ne constitue pas une nouvelle validation des autres pièces, qui conservent leurs médias v4.

## Continuité TV et GUI

Swisscom / journal au salon ; Apple / football au cinéma, en boucle et allumés par défaut. Lecteur partagé entre vue globale et zoom. `tv-timeline-check.json` : 0,1934 s avant / 0,4163 s après zoom, sans remise à zéro. `tv-flow-check.json` : pause, arrêt conservé en extérieur, sélection cinéma, Menu tvOS, retour football, reset et changement de source. Source sélectionnée vérifiée sur TSW, PC, tablette, smartphone et trois thèmes.

Captures : `living-default.png`, `cinema-default.png`. Vérifications réalisées via le navigateur local. Publication à vérifier séparément sur le domaine public.

## Publication

Production Vercel READY, commit a4aff3dd113cd2e456d34cd256e0c46f289ae9e3. Contrôle du domaine public : journal au salon / Swisscom sélectionné, football au cinéma / Apple sélectionné, brume active. Médias et scripts servis identiques (texte normalisé CRLF/LF). Vidéo salon SHA-256 9ca97790dbbdd05689d96df1d5f8efe0b337af006f7bebdd0676078d099e89f3. Voir production-checks.json et production-assets.json.
