# AV Channel

Page publique : `/av-channel`. Chaque film possède une adresse `/av-channel/<id>`, avec une version sélectionnable par `?format=<id>`. Le canal reste accessible sur téléphone et tablette au lieu de basculer vers le catalogue des interfaces. Des liens sont présents dans la navigation du site et dans le catalogue tactile.

## Collection initiale

23 films, 29 versions :

- Deux montages du chantier Park Hyatt Zurich, dont « Du plan à la lumière » en paysage et en portrait avec sous-titres incrustés.
- Huit films thématiques Frequence TV, soit douze formats : éclairage, cinéma, rideaux, télévision et commandes.
- Douze séquences du prototype de vie connectée dans la villa.
- Le film « Une journée connectée », avec ses deux éditions déjà hébergées sur le site.

À la demande de Donatien, les cinq programmes TV (aventures, course automobile, football, tennis, ski), les capsules « Une pause au sauna », « La douche », « Un moment en famille » et les deux versions de « La lumière au rythme des stores » sont exclus du canal. Ce dernier film présentait un bouton Mute incohérent avec la commande des stores. Leurs usages dans les autres démonstrations du site restent indépendants. Les catégories vides ne sont pas affichées.

Les prises de chantier sont identifiées « Prises réelles ». Les mentions « Illustration IA » sont retirées des vignettes et des fiches, dans les trois langues, à la demande de Donatien. Les descriptions propres aux films et les métadonnées internes sont conservées. Le canal présente les versions de diffusion, pas les captures de conversation, journaux de programmation ou fichiers techniques.

## Utilisation

Recherche insensible aux accents et à la casse, filtres par thème et orientation, tris par sélection, date ou titre. Lecteur HTML5 avec lecture volontaire, plein écran et sous-titres lorsqu’ils sont disponibles. Versions regroupées dans la même fiche, téléchargement MP4, lien partageable avec le format choisi et navigation vers le film précédent ou suivant. État d’erreur et relance du lecteur. Aucun compteur de vues fictif, compte utilisateur ou service YouTube externe.

La collection est chargée à la demande dans un bundle distinct. Les grilles ne chargent que les vignettes ; le film n’est demandé qu’à l’ouverture du lecteur. Le service worker existant exclut déjà `/videos/` de son cache.

## Ajouter ou remplacer des films

Catalogue public : `src/data/avChannel.json`. Chaque entrée contient un identifiant stable, un titre, une description, une catégorie, la nature du film et une liste de versions avec URL, vignette de carte, affiche native du lecteur, durée, dimensions et empreinte.

Importer depuis un manifeste local explicite avec `node scripts/import-av-channel.mjs <manifest.json>` ; fournir le chemin de FFmpeg dans `FFMPEG_PATH` si nécessaire. Le manifeste local contient les chemins sources et ne doit pas être publié. Un exemple de forme :

```json
{
  "logoSource": "/chemin/local/logo.svg",
  "videos": [{
    "id": "mon-film",
    "title": "Mon film",
    "description": "Présentation du film.",
    "category": "chantier",
    "nature": "documentaire",
    "published": "2026-12-25",
    "variants": [{"id": "horizontal", "label": "16:9", "source": "/chemin/local/film.mp4"}]
  }]
}
```

Catégories : `chantier`, `eclairage`, `interfaces`, `vie-connectee`, `programmes`. Nature : `documentaire` ou `illustration`. L’importateur remplace le catalogue par la liste complète du manifeste, produit des copies web H.264/AAC et des vignettes, et conserve les originaux. Les chemins des médias comprennent une empreinte de source afin de distinguer les révisions. Les vidéos existantes sous `/videos/` ou `/plan3d/media/` peuvent être référencées par `existingUrl` sans être dupliquées.

Pour un sous-titre séparé, ajouter `captionSource` avec le SRT local : une piste WebVTT est créée pour le navigateur. Pour un film dont les sous-titres sont déjà incrustés, définir `burnedCaptions: true` et ne pas ajouter de piste en double.

### « Du plan à la lumière », version 2 (26/12/2026)

Remontée en Full HD (1920 × 1080 et 1080 × 1920) à partir des enregistrements Lutron Designer 1920 × 1032 d’origine, à la place de l’accéléré 1388 × 810 agrandi, donc flou. Voix, musique et sous-titres inchangés. Le manifeste local de l’importateur pointe encore vers la version 1 : y remplacer les deux sources avant tout nouvel import complet, sinon l’ancien film revient. L’importateur accepte désormais les films jusqu’à 1080p.

## Vérification

`npm run build`, `npm run lint`, puis `node scripts/test-av-channel.cjs` avec Playwright Core et Chrome disponibles. Variables optionnelles : `AV_CHANNEL_BASE`, `CHROME_PATH`, `AV_CHANNEL_QA_OUTPUT`.

Le test contrôle la bibliothèque, les cinq catégories, la recherche avec accents, les états vides, les formats, le tri, la lecture H.264/AAC, les liens de partage, les sous-titres, les changements de version, les langues FR/EN/DE, le contraste, les débordements, les accès depuis le site et le catalogue tactile, les 39 médias et les requêtes HTTP Range.

Les trois thèmes internes des GUI, les châssis et leurs modes de présentation ne s’appliquent pas à cette page éditoriale autonome. Le canal n’en modifie pas les sources ou le comportement. Les seuls ajouts aux écrans existants sont des liens de navigation.

Publication par le flux Git habituel : branche `main` → projet Vercel `crestrongui`. Aucun changement de programme Crestron ni déploiement matériel.
