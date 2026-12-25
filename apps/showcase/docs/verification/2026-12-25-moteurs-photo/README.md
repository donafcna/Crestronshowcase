# Moteurs photoréalistes des fonds photo — lot 1 Villa Gemini (25/12/2026)

Demande de Donatien : réalisme maximal de tous les moteurs (volets, stores, rideaux) des fonds photographiques, texture et mouvement, après validation du rideau du salon. Lot 1 = Villa Gemini, les 11 vues photo qui possèdent une baie (pièces 1 à 7, 9, 10, 11, 14). Les pièces sans fenêtre (cinéma, piscine, sauna, garage, golf, local technique) n'ont rien à afficher.

## Diagnostic de départ

- « Les rideaux ne bougent pas » (Suite invités) : la chaîne GUI → joins 64-66 / 81-98 → `R.shades.rideau` fonctionne (vérifié au navigateur : `daylight()` passe de 1 à 0,30 quand les rideaux se ferment). Ce qui ne bougeait pas visuellement : hors salon, les rideaux étaient un aplat beige à plis cosinus, impossible à distinguer d'un store enroulé ; le volet était une trame `sin()` grise et le store un rectangle uni.
- Aucun défaut dans les retours moteurs, le CH5, le C# ou le SIMPL : rien n'y est modifié.

## Ce qui change (fond photo uniquement)

- `public/plan3d/shade-materials.js` (nouveau) : matières et dynamique communes.
  - Volet roulant : lames alu laquées anthracite (RAL 7016, satiné) de pas 3,1 % de la baie, profil convexe (joint sombre, lèvre brillante, bas de lame), brossage horizontal, variation de teinte par lame, lame finale haute avec joint caoutchouc, coulisses latérales, ombre du linteau et ombre portée du tablier sur le vitrage. **Pendant la course, les lames s'écartent (ajours, le paysage filtre entre les lames) puis se referment à l'arrêt**, comme un vrai tablier qui se tend puis se tasse.
  - Store enrouleur screen : toile beige à facteur d'ouverture (le paysage et sa luminosité traversent la toile à 26 %), grain tissé fin, irrégularités lentes, ombre du coffre, barre de lestage alu avec ombre portée, léger affaissement de la toile entre les coulisses et ondulation pendant la course.
  - Dynamique : vitesses lissées par famille et écart des lames (ouverture en 0,35 s au départ, retour à zéro après l'arrêt), remis à zéro au changement de pièce et après un onglet caché.
- Rideaux : le modèle « tissu lesté » du salon (chariots, plis, ourlet) est appliqué à toutes les baies ; le rail et les paquets latéraux débordent de la baie comme sur la référence du salon (−2,5 % / +5 % en largeur, rail à −5 % en hauteur, ourlet arrêté au bas de la baie — premier retour de Donatien : en Bureau l'ourlet descendait devant le dossier du fauteuil). Une pièce qui s'estompe pendant une transition garde la fermeture rigide de son propre moteur ; la chaîne redémarre au changement de pièce.
- `villa-photo.js` : branchement des trois matières, nouveaux uniforms (`shadeNoise`, `motorSpeeds`, `shutterSpread`, `windowAspect`), rectangle de rideau par pièce. Textures des pièces, TV, photos : inchangées. Les couleurs sont exprimées en linéaire (sortie sRGB par `colorspace_fragment`).

## Tests numériques

- `node --test scripts/test-shade-dynamics.mjs` : 4/4 — tuile procédurale carrée, répétable, déterministe et contrastée sur les quatre canaux ; écart des lames > 0,85 pendant la course et exactement 0 deux secondes après l'arrêt ; vitesses signées par famille ; remise à zéro au changement de pièce et après un intervalle > 2 s ; présence des uniforms et des deux fonctions dans la source GLSL.
- `node --test scripts/test-curtain-drape.mjs` : 11/11 (inchangés).
- `npm run build` ✓, `npm run lint` exit 0 (avertissements préexistants).

## Observations navigateur (Chromium headless SwiftShader, 1500×900, page réelle `/interfaces/residentiel/villa-gemini-frequencetv/phone`, GUI iPhone dans l'iframe, démo mise en pause par un clic réel sur le châssis, châssis masqué pour les captures)

- `planche-avant-apres.jpg` : 10 pièces × {volet 55 %, store 50 %, rideaux 50 %, tout fermé} avant / après (le salon, déjà validé, passe par la vue extérieure pendant la capture et n'est pas répété).
- `gros-plans.jpg` : volet (Bureau), store (Bureau), rideaux (Suite invités), tout fermé lumières éteintes (Suite parentale).
- `mouvement-suite-invites.jpg` : fermeture puis réouverture de chaque famille par `__plan3d.shade(famille, 'down'/'up')` (vitesse moteur 0,25/s), 8 images par famille à ≈ 1 image/s : ajours visibles pendant la course du volet puis tablier fermé ; ondulation du store ; plis déployés depuis le bord d'attaque pour les rideaux.
- Aucune erreur console hors ressources externes bloquées dans cet environnement (Unsplash, Google Fonts, cdnjs).
- Fréquence d'images non mesurable ici (rendu logiciel).

## Limites connues

- Chambre 2 : le débord de toit photographié en haut à gauche de la baie est à l'extérieur ; volet et store passent devant, ce qui est physiquement juste. La lampe et les branches qui mordent sur la baie n'ont pas de masque de premier plan (comme avant ce lot).
- Les paysages animés (vent) restent ceux des masques existants.
- Validation esthétique : à faire par Donatien dans l'aperçu actif avant publication.

## Retours de Donatien sur le lot 1 et reprise (25/12/2026, après-midi)

1. **Bureau : ourlet devant le dossier du fauteuil** → l'ourlet des panneaux de baie s'arrête au bas de la baie.
2. **Chambre 1 / Suite invités : « pourquoi les grands rideaux montent au plafond ? »** — incohérence : 8 photos contiennent déjà de grands rideaux du plafond au sol de part et d'autre de la fenêtre ; ajouter un petit panneau dans la baie était faux. Correction : **les rideaux photographiés deviennent les rideaux motorisés** (`curtainStyle = 1`, `PHOTO_ROOMS[id].curtains`) :
   - ouvert = la photo telle quelle, rien n'est dessiné ;
   - en fermant, chaque panneau part du bord intérieur de son paquet photographié et traverse jusqu'au point de rencontre (milieu pour deux rideaux ; tableau opposé pour un rideau unique : Salle à manger, Suite parentale, Bureau, Pool House), du rail au sol ;
   - la matière est **prélevée dans la photo** : la colonne du paquet est balayée (`repeat` plis) à la même hauteur, donc l'éclairage, la teinte et l'ombre au sol sont ceux de la pièce, en version jour comme en version éteinte ; le grain lin est ajouté à 45 % ; les plis, vallées, ourlet et inertie restent ceux du modèle à chariots ;
   - **les meubles devant le plan du rideau restent devant** : masques `<pièce>-curtain-mask.png` segmentés par Segment Anything (`scripts/villa-curtain-masks.py`, rembg/SAM, un sous-processus par objet, trous comblés) — fauteuils, lits, lampes, tables, plantes, bougies, suspension, chaises, bureau, 26 objets dans 8 pièces ; le même masque protège aussi volets et stores (plante devant la fenêtre de la Suite) ;
   - Pool House : la colonne du paquet est traversée par un lampadaire et le canapé, une bande propre est désignée (`sample`).
   - Cuisine et Bar n'ont aucun rideau photographié : panneaux de baie conservés (à retirer si Donatien préfère).
3. **Bar : bord de l'écran TV peu réaliste** → l'image remplit désormais le panneau photographié (marge noire de 1 % dans le cadre, plus de rectangle 16:9 centré laissant une bande claire), shader d'écran avec bords assombris et léger reflet de dalle ; appliqué aux 11 TV (`tv-ecrans.png`).

Preuves : `rideaux-avant-apres.jpg` (8 pièces, rideaux 50 % et tout fermé, avant/après), `rideaux-photographies.jpg` (ouvert / 50 % / fermé après), `mouvement-chambre1-rideaux.jpg` (fermeture, arrêt, réouverture ; énergie 0 au repos), `masques-premier-plan.jpg` (contrôle des segmentations). Tests : 15/15, build, lint exit 0 ; aucune erreur console.
