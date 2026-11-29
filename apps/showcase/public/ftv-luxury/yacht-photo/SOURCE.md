# M/Y Asteria — aperçu photographique animé

Version locale 2.3.55-preview.1 / moteur 2026-11-29-photo-motion-1.

Les 38 photographies de la version 2.3.54 sont conservées : yacht entier et 37 espaces. Les générations et prompts sont documentés dans le dossier de vérification photo-only du dépôt. Aucun modèle 3D n’est utilisé.

La mer et les reflets de neuf vues extérieures sont animés par déplacement subpixel de la photographie. Des masques locaux érodés et adoucis protègent la coque, les côtes, les garde-corps et les meubles. Les bassins des vues concernées suivent le même principe. Seule la bande contenant l’eau est redessinée, à définition inchangée. Les neuf PNG supplémentaires pèsent ensemble environ 82 Ko et sont chargés avec la vue demandée.

Les stores sont des toiles 2D projetées dans les vitrages de 24 espaces, avec contours arrondis et masquage des objets au premier plan. Les écrans de quatre espaces reçoivent les programmes et l’accueil Apple TV du moteur vidéo déjà utilisé dans Villa Stark. Sources internes : public/showcases/villa-stark/tv-broadcast.js et ses médias locaux. Un seul programme visible est décodé ; pause, changement de source ou de pièce arrêtent les vidéos inutilisées. Aucun son n’est émis.

Les éclairages restent des couches photographiques et des champs de relighting, avec des approximations pour les images ne disposant pas d’une paire ON/OFF. Le décor ne constitue pas une simulation optique ou un plan naval d’exécution. La musique utilise un retour visuel de lecture, source, volume et muet. Les réglages sont simulés et indépendants par espace, sans connexion à un yacht réel.

Canvas 2D, cache de trois vues, eau à 30 i/s au maximum, TV à 24 i/s au maximum, interactions et transitions à la cadence de l’écran. Les mouvements réduits arrêtent l’eau ; les vues masquées suspendent leur rendu. Les images, masques et médias sont servis localement, sans service de génération à l’exécution.

Cet aperçu est demandé avant publication. Aucun déploiement Vercel ou matériel n’est effectué par ce lot.
