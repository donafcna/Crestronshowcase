// ============================================================================
// SOURCE DE VÉRITÉ DU CONTENU DU SITE
// ----------------------------------------------------------------------------
// Ce fichier est le seul endroit à modifier pour ajouter / retirer / corriger
// un secteur, un support ou un projet. Voir docs/GUIDE-MARKETING.md pour la
// marche à suivre pas à pas (sans connaissance de React).
//
// Chaque projet possède :
//   id            identifiant technique, sans accent ni espace (sert dans l'URL)
//   status        "realisation" (projet réellement livré par Fréquence TV)
//                 ou "concept" (démonstration / étude de style)
//   client        libellé affiché (générique pour les concepts)
//   sectors       liste d'ids de `sectors`
//   devices       liste d'ids de `devices` (ordre = ordre des boutons)
//   year          année affichée
//   thumbnailUrl  vignette (600 px de large environ)
//   text          textes FR / EN / DE : name (facultatif), description
//                 (1 phrase), details (paragraphe), features (liste)
//   isInteractive true = simulateur React ; false = interface CH5 réelle
//                 embarquée via embedUrl / embedPhoneUrl
// ============================================================================

export const sectors = [
  { id: `residentiel`, name: `Résidentiel`, iconName: `Home` },
  { id: `hotellerie`, name: `Hôtellerie`, iconName: `Hotel` },
  { id: `meeting`, name: `Salle de Réunion`, iconName: `Briefcase` },
  { id: `conference`, name: `Salle de Conférence`, iconName: `Tv` },
  { id: `discoteque`, name: `Discothèque`, iconName: `Music` },
  { id: `yacht`, name: `Yacht`, iconName: `Ship` },
  { id: `boutique`, name: `Boutique`, iconName: `ShoppingBag` },
  { id: `restaurant`, name: `Restaurant`, iconName: `Utensils` },
];

// Supports d'affichage. `viewport` fait le lien avec les gabarits physiques
// définis dans devices.js (DEVICES). `simulatorType` est ce que reçoivent les
// simulateurs React (un TSW-1080 affiche la même GUI qu'un TSW-1070, à
// l'échelle 1,5).
export const devices = [
  { id: `xpanel`, name: `Xpanel`, viewport: `desktop`, simulatorType: `desktop`, iconName: `Monitor`,
    label: { fr: `PC / Xpanel`, en: `PC / Xpanel`, de: `PC / Xpanel` } },
  { id: `web_xpanel`, name: `XPanel Climate`, viewport: `web-xpanel`, simulatorType: `desktop`, iconName: `Monitor`,
    label: { fr: `XPanel Climat`, en: `XPanel Climate`, de: `XPanel Klima` } },
  { id: `crestron`, name: `TSW-1070`, viewport: `wallpanel`, simulatorType: `wallpanel`, iconName: `LayoutGrid`,
    label: { fr: `Dalle TSW`, en: `TSW panel`, de: `TSW Panel` } },
  { id: `crestron_1080`, name: `TSW-1080`, viewport: `wallpanel_hd`, simulatorType: `wallpanel`, iconName: `LayoutGrid`,
    label: { fr: `Dalle TSW-1080`, en: `TSW-1080 panel`, de: `TSW-1080 Panel` } },
  { id: `ios_tablet`, name: `iPad`, viewport: `tablet`, simulatorType: `tablet`, iconName: `Tablet`,
    label: { fr: `Tablette`, en: `Tablet`, de: `Tablet` } },
  { id: `android_tablet`, name: `Tablette Android`, viewport: `tablet`, simulatorType: `tablet`, iconName: `Tablet`,
    label: { fr: `Tablette`, en: `Tablet`, de: `Tablet` } },
  { id: `ios_phone`, name: `iPhone`, viewport: `phone`, simulatorType: `phone`, iconName: `Smartphone`,
    label: { fr: `Smartphone`, en: `Smartphone`, de: `Smartphone` } },
  { id: `android_phone`, name: `Smartphone Android`, viewport: `phone`, simulatorType: `phone`, iconName: `Smartphone`,
    label: { fr: `Smartphone`, en: `Smartphone`, de: `Smartphone` } },
];

export const PROJECT_STATUS = {
  realisation: { fr: `Réalisation Fréquence TV`, en: `Delivered by Fréquence TV`, de: `Realisiert von Fréquence TV` },
  concept: { fr: `Concept de démonstration`, en: `Demo concept`, de: `Demo-Konzept` },
};

export const projects = [
{
  "id": "my-jewel",
  "name": "M/Y Jewel",
  "status": "concept",
  "client": "Motor yacht de démonstration",
  "sectors": [
    "yacht"
  ],
  "devices": [
    "crestron",
    "xpanel",
    "ios_tablet",
    "ios_phone"
  ],
  "isInteractive": false,
  "autoDemo": true,
  "embedUrl": "/showcases/my-jewel/index.html?mode=panel",
  "embedPhoneUrl": "/showcases/my-jewel/index.html?mode=panel",
  "thumbnailUrl": "/showcases/my-jewel/assets/hero.png",
  "year": "2026",
  "text": {
    "fr": {
      "description": "Votre yacht, en un geste.",
      "details": "Un motor-yacht fictif de luxe inspiré de la Riviera : teck, ivoire et mer turquoise. GUI issu de Villa Stark, dix espaces, éclairages, stores, climat et médias synchronisés avec les fonds marins animés.",
      "features": [
        "Dix espaces à bord",
        "Mer et reflets animés, horizon stable",
        "Scénarios À bord, À terre, Réception, Cinéma et Bonne nuit",
        "Trois thèmes, dalle, XPanel, iPad et smartphone",
        "Simulation de confort sans équipement réel ; aucune commande de navigation"
      ]
    },
    "en": {
      "description": "Your yacht, at a touch.",
      "details": "A fictional luxury motor yacht with Riviera-inspired teak, ivory and turquoise water. Villa Stark-based controls synchronise ten spaces, lighting, shades, climate and media with animated marine backgrounds.",
      "features": [
        "Ten spaces aboard",
        "Animated water and reflections, stable horizon",
        "Boarding, ashore, reception, cinema and night scenes",
        "Three themes, touch panel, XPanel, iPad and smartphone",
        "Comfort simulation without connected equipment; no navigation controls"
      ]
    },
    "de": {
      "description": "Ihre Yacht mit einer Berührung.",
      "details": "Fiktive Luxus-Motoryacht mit Teak, Elfenbein und türkisblauem Meer. Die von Villa Stark übernommene Oberfläche synchronisiert zehn Bereiche, Licht, Beschattung, Klima und Medien mit animierten Meereshintergründen.",
      "features": [
        "Zehn Bereiche an Bord",
        "Animiertes Wasser und Reflexionen, stabiler Horizont",
        "An Bord, Landgang, Empfang, Kino und Nacht",
        "Drei Designs für Touchpanel, XPanel, iPad und Smartphone",
        "Komfortsimulation ohne verbundene Geräte; keine Navigation"
      ]
    }
  }
},
{
  "id": "villa-stark",
  "name": "Villa Stark",
  "status": "concept",
  "client": "Villa de démonstration",
  "sectors": [
    "residentiel"
  ],
  "devices": [
    "crestron",
    "xpanel",
    "ios_tablet",
    "ios_phone"
  ],
  "isInteractive": false,
  "autoDemo": true,
  "embedUrl": "/showcases/villa-stark/index.html?mode=panel",
  "embedPhoneUrl": "/showcases/villa-stark/index.html?mode=panel",
  "thumbnailUrl": "/showcases/villa-stark/assets/original/hero-on.webp",
  "year": "2026",
  "text": {
    "fr": {
      "description": "Une villa qui réagit à chaque geste.",
      "details": "Démonstration interactive Villa Stark : une architecture fictive originale en pierre, bois et zinc, dans un jardin au pied du Jura. Explorez ses pièces et ses ambiances. Éclairage, stores, climat, musique, télévision, sécurité et interphone sont simulés en direct.",
      "features": [
        "Scénarios Je rentre, Je pars, Je reçois, Mon film et Bonne nuit",
        "Villa et intérieurs interactifs",
        "Éclairages, stores, climat et médias",
        "GUI dans le châssis choisi, fond animé synchronisé",
        "Simulation sans équipement réel"
      ]
    },
    "en": {
      "description": "A villa that responds to every touch.",
      "details": "Villa Stark interactive demonstration: original fictional stone, timber and zinc architecture in a garden beneath the Jura. Explore its rooms and scenes. Lighting, shades, climate, music, television, security and intercom are simulated live.",
      "features": [
        "Arrival, departure, hosting, movie and night scenes",
        "Interactive villa and interiors",
        "Lighting, shades, climate and media",
        "GUI in the selected device frame; synchronised animated background",
        "Simulation without connected equipment"
      ]
    },
    "de": {
      "description": "Eine Villa, die auf jede Berührung reagiert.",
      "details": "Interaktive Demonstration Villa Stark: eigenständige fiktive Architektur aus Stein, Holz und Zink in einem Garten am Jura. Räume und Szenen erkunden. Licht, Beschattung, Klima, Musik, Fernsehen, Sicherheit und Gegensprechanlage werden live simuliert.",
      "features": [
        "Ankunft, Abwesenheit, Empfang, Film und Nacht",
        "Interaktive Villa und Innenräume",
        "Licht, Beschattung, Klima und Medien",
        "GUI im ausgewählten Gerät; synchronisierter animierter Hintergrund",
        "Simulation ohne angeschlossene Geräte"
      ]
    }
  }
},
  {
    id: `villa-gemini-frequencetv`,
    name: `Villa Crans`,
    status: `realisation`,
    client: `Propriétaire privé`,
    sectors: [`residentiel`],
    devices: [`crestron`, `ios_tablet`, `ios_phone`],
    isInteractive: false,
    embedUrl: `/showcases/villa-gemini-frequencetv/index.html`,
    embedPhoneUrl: `/showcases/villa-gemini-frequencetv/iphone.html`,
    thumbnailUrl: `https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=600&q=80`,
    year: `2025`,
    text: {
      fr: {
        description: `L'interface Crestron CH5 réellement livrée par Fréquence TV pour une villa à Crans-Montana.`,
        details: `Ce projet présente l'intégration réelle réalisée par Fréquence TV pour le pilotage domotique d'une villa à Crans-Montana. L'interface exploite pleinement les contrôles HTML5 de Crestron (CH5). Elle permet le pilotage des éclairages, des scénarios de vie, de la sonorisation multi-zones et de la climatisation. Une version est dédiée aux dalles murales et tablettes, une autre aux smartphones.`,
        features: [
          `Interface CH5 originale, livrée et en service`,
          `Version dalle Crestron TSW-1070 / TSW-1080 et iPad`,
          `Version smartphone dédiée`,
          `Pilotage domotique KNX / Crestron complet`,
          `Icônes et thèmes graphiques sur mesure`,
        ],
      },
      en: {
        description: `The Crestron CH5 interface actually delivered by Fréquence TV for a villa in Crans-Montana.`,
        details: `This project shows the real integration delivered by Fréquence TV to control a villa in Crans-Montana. The interface makes full use of Crestron's HTML5 controls (CH5): lighting, living scenes, multi-zone audio and climate. One layout is dedicated to wall panels and tablets, another to smartphones.`,
        features: [
          `Original CH5 interface, delivered and in daily use`,
          `Crestron TSW-1070 / TSW-1080 panel and iPad layout`,
          `Dedicated smartphone layout`,
          `Full KNX / Crestron home-automation control`,
          `Custom icon set and graphic themes`,
        ],
      },
      de: {
        description: `Die von Fréquence TV tatsächlich gelieferte Crestron-CH5-Oberfläche für eine Villa in Crans-Montana.`,
        details: `Dieses Projekt zeigt die reale Integration, die Fréquence TV für die Steuerung einer Villa in Crans-Montana umgesetzt hat. Die Oberfläche nutzt die HTML5-Steuerelemente von Crestron (CH5) vollständig: Beleuchtung, Wohnszenen, Mehrzonen-Audio und Klima. Ein Layout ist für Wandpanels und Tablets, ein weiteres für Smartphones ausgelegt.`,
        features: [
          `Originale CH5-Oberfläche, geliefert und im täglichen Einsatz`,
          `Layout für Crestron TSW-1070 / TSW-1080 und iPad`,
          `Eigenes Smartphone-Layout`,
          `Vollständige KNX-/Crestron-Gebäudesteuerung`,
          `Massgeschneiderte Icons und Grafikthemen`,
        ],
      },
    },
  },
  {
    // Démo générée depuis les archives A10 par scripts/sync-a10-demos.py.
    id: `appartement-crans`,
    name: `Six Senses A10`,
    defaultViewport: `tablet`,
    autoDemo: false,
    status: `realisation`,
    client: `Propriétaire privé`,
    sectors: [`residentiel`],
    devices: [`ios_tablet`, `ios_phone`, `xpanel`, `web_xpanel`],
    isInteractive: false,
    embedUrl: `/showcases/appartement-crans/xpanels/mobile.html`,
    embedPhoneUrl: `/showcases/appartement-crans/xpanels/mobile.html`,
    embedByViewport: {
      tablet: `/showcases/appartement-crans/xpanels/mobile.html`,
      desktop: `/showcases/appartement-crans/xpanels/main.html`,
      "web-xpanel": `/showcases/appartement-crans/xpanels/climate.html`,
    },
    thumbnailUrl: `/sheets/appartement-crans/a10-xpanel-lighting.png`,
    year: `2026`,
    text: {
      fr: {
        description: `Duplex de 350 m² à Crans-Montana avec éclairage Lutron, rideaux motorisés et climat par pièce.`,
        details: `L’interface Crestron CH5 permet de rappeler les scènes, de régler les circuits d’éclairage, de commander les stores et de modifier les consignes de climat. Le portail présente Crestron ONE sur iPhone et iPad, le XPanel principal et le XPanel Climat. Les retours sont simulés dans le navigateur.`,
        features: [`Crestron ONE sur iPhone et iPad`, `XPanel principal et XPanel Climat`, `Éclairages, scènes, stores et climat par pièce`],
      },
      en: {
        description: `A 350 m² duplex in Crans-Montana with Lutron lighting, motorised curtains and room-by-room climate control.`,
        details: `The Crestron CH5 interface recalls scenes, dims lighting circuits, operates shades and adjusts climate setpoints. The portal shows Crestron ONE on iPhone and iPad, the main XPanel and the Climate XPanel. Feedback is simulated in the browser.`,
        features: [`Crestron ONE on iPhone and iPad`, `Main XPanel and Climate XPanel`, `Room-by-room lighting, scenes, shades and climate`],
      },
      de: {
        description: `350 m² grosse Maisonette in Crans-Montana mit Lutron-Beleuchtung, motorisierten Vorhängen und Einzelraumregelung.`,
        details: `Über die Crestron-CH5-Oberfläche lassen sich Szenen aufrufen, Lichtkreise dimmen, Storen bedienen und Klima-Sollwerte einstellen. Das Portal zeigt Crestron ONE auf iPhone und iPad, das Haupt-XPanel und das Klima-XPanel. Die Rückmeldungen werden im Browser simuliert.`,
        features: [`Crestron ONE auf iPhone und iPad`, `Haupt-XPanel und Klima-XPanel`, `Licht, Szenen, Storen und Klima pro Raum`],
      },
    },
  },
  {
    // GUI CH5 réelle : la tablette Crestron d'entrée du showroom Fréquence TV de Nyon, recréée à l'identique
    // (projects/showroom-ftv-nyon). Vitrine régénérée par scripts/sync-showroom-ftv-nyon.py (jamais éditée à la main).
    id: `showroom-ftv-nyon`,
    name: `Showroom Fréquence TV Nyon`,
    status: `realisation`,
    client: `Fréquence TV`,
    sectors: [`boutique`],
    devices: [`crestron`, `ios_tablet`, `ios_phone`, `xpanel`],
    isInteractive: false,
    embedUrl: `/showcases/showroom-ftv-nyon/index.html`,
    embedPhoneUrl: `/showcases/showroom-ftv-nyon/iphone.html`,
    thumbnailUrl: `/showcases/showroom-ftv-nyon/img/rooms/showroom-bo.jpg`,
    year: `2026`,
    text: {
      fr: {
        description: `La tablette Crestron d'entrée de notre showroom de Nyon : 6 espaces sur 2 niveaux, éclairage par scènes, musique Deezer, Apple TV et caméra.`,
        details: `L'interface Crestron Home de la dalle TSW-1070 installée à l'entrée du showroom Fréquence TV de Nyon, recréée en CH5 à l'identique pour la dalle, l'iPad, l'iPhone et le XPanel. Accueil « Fréquence TV » avec ses actions (Welcome, Goodbye, Party Time, Default Lights, Relax, B&O Products), page Rooms filtrée par étage, et pour chaque espace ses actions, l'éclairage (scènes, tous les circuits, variation circuit par circuit), la musique (lecteur, navigation, minuterie de veille), la vidéo Apple TV et la caméra du stock. Le même JSON pilote le GUI, le programme C# du slot 1 et le SIMPL du slot 2.`,
        features: [
          `6 espaces sur 2 niveaux : Aquarium, bureaux JURA et LAC, Open Space, showroom Bang & Olufsen, stock`,
          `Actions maison et par pièce, scènes d'éclairage et 24 circuits gradables`,
          `Lecteur musical avec navigation, favoris et minuterie de veille`,
          `Télécommande Apple TV et caméra de surveillance`,
          `Dalle TSW-1070, iPad, iPhone (Crestron One) et XPanel`,
          `Une seule configuration JSON pour le GUI, le C# et le SIMPL`,
        ],
      },
      en: {
        description: `The Crestron panel at the entrance of our Nyon showroom: 6 spaces on 2 floors, scene lighting, Deezer music, Apple TV and camera.`,
        details: `The Crestron Home interface of the TSW-1070 panel at the entrance of the Fréquence TV showroom in Nyon, recreated identically in CH5 for the wall panel, iPad, iPhone and XPanel. A "Fréquence TV" home page with its actions (Welcome, Goodbye, Party Time, Default Lights, Relax, B&O Products), a Rooms page filtered by floor and, for each space, its actions, lighting (scenes, all circuits, per-circuit dimming), music (player, browsing, sleep timer), Apple TV video and the stock-room camera. One JSON file drives the GUI, the slot 1 C# program and the slot 2 SIMPL program.`,
        features: [
          `6 spaces on 2 floors: Aquarium, JURA and LAC offices, Open Space, Bang & Olufsen showroom, stock room`,
          `House and room actions, lighting scenes and 24 dimmable circuits`,
          `Music player with browsing, favourites and sleep timer`,
          `Apple TV remote and security camera`,
          `TSW-1070 panel, iPad, iPhone (Crestron One) and XPanel`,
          `One JSON configuration for the GUI, C# and SIMPL`,
        ],
      },
      de: {
        description: `Das Crestron-Panel am Eingang unseres Showrooms in Nyon: 6 Räume auf 2 Ebenen, Lichtszenen, Deezer-Musik, Apple TV und Kamera.`,
        details: `Die Crestron-Home-Oberfläche des TSW-1070-Panels am Eingang des Fréquence-TV-Showrooms in Nyon, in CH5 originalgetreu nachgebaut für Wandpanel, iPad, iPhone und XPanel. Startseite „Fréquence TV“ mit ihren Aktionen (Welcome, Goodbye, Party Time, Default Lights, Relax, B&O Products), Raumseite nach Ebenen gefiltert und für jeden Raum seine Aktionen, die Beleuchtung (Szenen, alle Kreise, Dimmen je Kreis), Musik (Player, Navigation, Sleep-Timer), Apple-TV-Video und die Lagerkamera. Eine JSON-Datei steuert GUI, das C#-Programm in Slot 1 und das SIMPL-Programm in Slot 2.`,
        features: [
          `6 Räume auf 2 Ebenen: Aquarium, Büros JURA und LAC, Open Space, Bang-&-Olufsen-Showroom, Lager`,
          `Haus- und Raumaktionen, Lichtszenen und 24 dimmbare Kreise`,
          `Musikplayer mit Navigation, Favoriten und Sleep-Timer`,
          `Apple-TV-Fernbedienung und Überwachungskamera`,
          `TSW-1070-Panel, iPad, iPhone (Crestron One) und XPanel`,
          `Eine JSON-Konfiguration für GUI, C# und SIMPL`,
        ],
      },
    },
  },
  {
    id: `villa-gemini`,
    name: `Villa Nyon`,
    status: `concept`,
    client: `Résidence privée`,
    sectors: [`residentiel`],
    devices: [`ios_phone`, `ios_tablet`, `xpanel`, `crestron`],
    isInteractive: true,
    interactiveComponent: `villa-gemini`,
    thumbnailUrl: `https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Domotique complète de prestige avec interfaces sur mesure pour iPhone, iPad, Xpanel et dalle murale.`,
        details: `Le concept "Villa Nyon" incarne la maison connectée haut de gamme. L'ensemble du système est piloté par un processeur Crestron 4-Series. L'utilisateur bénéficie d'un contrôle fluide de l'éclairage, de la climatisation par zone, de la sonorisation multi-pièces, du home cinéma, des stores motorisés et de la surveillance (caméras IP, alarme). Les interfaces partagent une charte épurée avec effets de transparence et de flou de verre.`,
        features: [
          `Éclairage avec variation fine (DALI / KNX)`,
          `Climatisation et chauffage au sol avec thermostat virtuel`,
          `Audio multi-zones AirPlay 2 et Sonos`,
          `Caméras de sécurité en streaming H.264`,
          `Scénarios de vie (Arrivée, Cinéma, Nuit)`,
          `Retour d'état bidirectionnel instantané`,
        ],
      },
      en: {
        description: `Complete high-end home automation with custom interfaces for iPhone, iPad, Xpanel and wall panel.`,
        details: `The "Villa Nyon" concept embodies the premium connected home. The whole system runs on a Crestron 4-Series processor. Users get seamless control of lighting, zoned climate, multi-room audio, home cinema, motorised blinds and security (IP cameras, alarm). All interfaces share a clean design language with transparency and frosted-glass effects.`,
        features: [
          `Precision lighting dimming (DALI / KNX)`,
          `HVAC and underfloor heating with virtual thermostats`,
          `AirPlay 2 and Sonos multi-zone audio`,
          `H.264 security camera streaming`,
          `Living scenes (Welcome, Movie, Night)`,
          `Instant two-way status feedback`,
        ],
      },
      de: {
        description: `Komplette Premium-Hausautomation mit massgeschneiderten Oberflächen für iPhone, iPad, Xpanel und Wandpanel.`,
        details: `Das Konzept "Villa Nyon" steht für das vernetzte Zuhause der Spitzenklasse. Das gesamte System läuft auf einem Crestron-4-Series-Prozessor. Beleuchtung, Zonenklima, Multiroom-Audio, Heimkino, Motorjalousien und Sicherheit (IP-Kameras, Alarm) lassen sich nahtlos steuern. Alle Oberflächen teilen eine klare Designsprache mit Transparenz- und Milchglaseffekten.`,
        features: [
          `Feinstufiges Dimmen (DALI / KNX)`,
          `Klima und Fussbodenheizung mit virtuellen Thermostaten`,
          `AirPlay-2- und Sonos-Mehrzonen-Audio`,
          `H.264-Streaming der Sicherheitskameras`,
          `Wohnszenen (Ankunft, Kino, Nacht)`,
          `Sofortige bidirektionale Rückmeldung`,
        ],
      },
    },
  },
  {
    // NB : l'identifiant reste `crestron-home` pour ne pas casser les liens
    // déjà partagés (/interfaces/residentiel/crestron-home/...). Seul le nom
    // affiché change.
    id: `crestron-home`,
    name: `FTV Home`,
    status: `concept`,
    client: `Interface résidentielle Fréquence TV`,
    sectors: [`residentiel`],
    devices: [`ios_phone`, `ios_tablet`, `xpanel`, `crestron`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Interface résidentielle Fréquence TV : une même expérience du smartphone à la dalle murale.`,
        details: `FTV Home reprend les codes d'usage d'une application domotique moderne — accueil avec scènes et contrôles, navigation par pièces et par étage, détail de pièce par services — dans l'identité graphique Fréquence TV. La même interface est déclinée sur quatre supports : iPhone, iPad, dalle Crestron TSW-1070 et Xpanel. Éclairages gradables, occultants, thermostats multizones avec cadran et hygrométrie, accès sécurisés, distribution vidéo et audio multiroom.`,
        features: [
          `Un design, quatre supports : iPhone, iPad, TSW-1070, Xpanel`,
          `Éclairages gradables et scènes de vie`,
          `Occultants avec position au pourcentage`,
          `Thermostats multizones : cadran, mode, ventilation, hygrométrie`,
          `Vidéo multi-écrans et audio multiroom`,
          `Thème clair / sombre et personnalisation des contrôles affichés`,
        ],
      },
      en: {
        description: `Fréquence TV residential interface: one experience from smartphone to wall panel.`,
        details: `FTV Home follows the interaction patterns of a modern home-automation app — a home screen with scenes and controls, room navigation by floor, per-room service detail — rendered in the Fréquence TV visual identity. The same interface is delivered on four targets: iPhone, iPad, Crestron TSW-1070 wall panel and Xpanel. Dimmable lighting, shades, multi-zone thermostats with dial and humidity, secure access, video distribution and multiroom audio.`,
        features: [
          `One design, four targets: iPhone, iPad, TSW-1070, Xpanel`,
          `Dimmable lighting and lifestyle scenes`,
          `Shades with percentage positioning`,
          `Multi-zone thermostats: dial, mode, fan, humidity`,
          `Multi-display video and multiroom audio`,
          `Light / dark theme and configurable controls`,
        ],
      },
      de: {
        description: `Wohnraum-Oberfläche von Fréquence TV: ein Erlebnis vom Smartphone bis zum Wandpanel.`,
        details: `FTV Home übernimmt die Bedienmuster einer modernen Smart-Home-App — Startseite mit Szenen und Steuerungen, Navigation nach Räumen und Etagen, Raumdetail nach Diensten — im Erscheinungsbild von Fréquence TV. Dieselbe Oberfläche für vier Ziele: iPhone, iPad, Crestron TSW-1070 und Xpanel. Dimmbares Licht, Beschattung, Mehrzonen-Thermostate mit Skala und Feuchte, gesicherte Zugänge, Videoverteilung und Multiroom-Audio.`,
        features: [
          `Ein Design, vier Ziele: iPhone, iPad, TSW-1070, Xpanel`,
          `Dimmbares Licht und Lebensszenen`,
          `Beschattung mit prozentualer Position`,
          `Mehrzonen-Thermostate: Skala, Modus, Lüfter, Feuchte`,
          `Video auf mehreren Displays und Multiroom-Audio`,
          `Helles / dunkles Thema und konfigurierbare Steuerungen`,
        ],
      },
    },
  },
  {
    id: `chalet-zermatt`,
    name: `Chalet Zermatt`,
    status: `concept`,
    client: `Résidence de montagne`,
    sectors: [`residentiel`],
    devices: [`ios_phone`, `ios_tablet`, `crestron`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Régulation climatique avancée, gestion de spa / piscine et domotique haut de gamme pour chalet d'exception.`,
        details: `Face au Cervin, ce chalet de cinq étages dispose d'une automatisation complète. L'interface gère les spas intérieurs et extérieurs (température, jets, éclairage subaquatique), la couverture de piscine motorisée, le déneigement automatique de la rampe d'accès et le climat intérieur par poêle de masse et géothermie.`,
        features: [
          `Contrôle complet de spa et piscine (filtration, chauffage, LED)`,
          `Déneigement automatisé des rampes selon la météo`,
          `Chauffage géothermique et dalles chauffantes régulés`,
          `Audio Sonos multi-zones`,
          `Accès biométrique et portails motorisés`,
        ],
      },
      en: {
        description: `Advanced climate control, spa / pool management and premium home automation for an exceptional chalet.`,
        details: `Facing the Matterhorn, this five-storey chalet is fully automated. The interface manages indoor and outdoor spas (temperature, jets, underwater lighting), the motorised pool cover, automatic snow-melting of the driveway and indoor climate via masonry heater and geothermal heating.`,
        features: [
          `Full spa and pool control (filtration, heating, LED)`,
          `Weather-driven automatic driveway snow melting`,
          `Regulated geothermal and underfloor heating`,
          `Sonos multi-zone audio`,
          `Biometric access and motorised gates`,
        ],
      },
      de: {
        description: `Fortschrittliche Klimaregelung, Spa-/Pool-Management und Premium-Hausautomation für ein aussergewöhnliches Chalet.`,
        details: `Mit Blick auf das Matterhorn ist dieses fünfstöckige Chalet vollständig automatisiert. Die Oberfläche steuert Innen- und Aussen-Spas (Temperatur, Düsen, Unterwasserlicht), die motorisierte Poolabdeckung, die automatische Schneeschmelze der Zufahrt sowie das Raumklima über Speicherofen und Erdwärme.`,
        features: [
          `Komplette Spa- und Poolsteuerung (Filter, Heizung, LED)`,
          `Wettergesteuerte Schneeschmelze der Zufahrt`,
          `Geregelte Erdwärme- und Fussbodenheizung`,
          `Sonos-Mehrzonen-Audio`,
          `Biometrischer Zugang und Motortore`,
        ],
      },
    },
  },
  {
    id: `yacht-monaco`,
    name: `MY Sunrise`,
    status: `concept`,
    client: `Armateur privé`,
    sectors: [`yacht`],
    devices: [`ios_tablet`, `xpanel`, `crestron`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Interface haut de gamme pour le pilotage de la domotique à bord d'un superyacht.`,
        details: `Cette interface reproduit un système Crestron CH5 embarqué sur un superyacht. Elle gère l'ambiance musicale du bord (Party Mode avec volumes multi-zones et subwoofer) et lance des scénarios de jeux de lumières spectaculaires (projecteurs asservis, machines à fumée, dimmer et vitesse) sur le Sundeck, le Music Deck et le Music Salon.`,
        features: [
          `Audio multi-zones Party Mode`,
          `Jeux de lumières asservis façon discothèque`,
          `Colorations dynamiques de la coque et du mât`,
          `Machines à fumée et dimmers`,
          `Scénarios chromatiques et presets`,
        ],
      },
      en: {
        description: `Premium interface for on-board automation control of a superyacht.`,
        details: `This interface reproduces a Crestron CH5 system aboard a superyacht. It manages the on-board music mood (Party Mode with multi-zone volumes and subwoofer) and launches spectacular light shows (moving heads, fog machines, dimmer and speed) on the Sundeck, Music Deck and Music Salon.`,
        features: [
          `Party Mode multi-zone audio`,
          `Club-style moving-head light shows`,
          `Dynamic hull and mast colouring`,
          `Fog machines and dimmers`,
          `Colour scenes and presets`,
        ],
      },
      de: {
        description: `Premium-Oberfläche für die Bordautomation einer Superyacht.`,
        details: `Diese Oberfläche bildet ein Crestron-CH5-System an Bord einer Superyacht nach. Sie steuert die Musikstimmung (Party-Modus mit Mehrzonen-Lautstärke und Subwoofer) und startet spektakuläre Lichtshows (Moving Heads, Nebelmaschinen, Dimmer und Geschwindigkeit) auf Sonnendeck, Musikdeck und Musiksalon.`,
        features: [
          `Party-Modus mit Mehrzonen-Audio`,
          `Lichtshows mit Moving Heads`,
          `Dynamische Rumpf- und Mastbeleuchtung`,
          `Nebelmaschinen und Dimmer`,
          `Farbszenen und Presets`,
        ],
      },
    },
  },
  {
  "id": "hotel-brassus",
  "autoDemo": false,
  "name": "Hotel des Horlogers",
  "status": "realisation",
  "client": "Hôtel des Horlogers",
  "sectors": [
    "hotellerie"
  ],
  "devices": [
    "crestron",
    "ios_tablet",
    "xpanel", "ios_phone"
  ],
  "isInteractive": false,
  "defaultViewport": "phone",
  "embedPhoneUrl": "/showcases/hotel-brassus/phone.html?v=lieux",
  "embedUrl": "/showcases/hotel-brassus/ch5/index.html?zone=bar&theme=actuel&nolock=1",
  "embedByViewport": {
    "tablet": "/showcases/hotel-brassus/ch5/index.html?main=1&zone=bar&theme=actuel&nolock=1",
    "desktop": "/showcases/hotel-brassus/ch5/index.html?main=1&zone=bar&theme=actuel&nolock=1"
  },
  "thumbnailUrl": "/sheets/hotel-brassus/01-gui.png",
  "year": "2026",
  "text": {
    "fr": {
      "description": "GUI CH5 de l’Hôtel des Horlogers au Brassus, sur décors photo qui suivent l’heure et les commandes.",
      "details": "Interface originale CH5 2.13.5 : bar, lobby, restaurant, salons, wellness et séminaires. Démonstration locale des commandes AV, éclairages, stores et température. Sur smartphone, huit décors photo passent du jour à la nuit et réagissent aux éclairages et aux rideaux ; images d’illustration, pas des vues de l’hôtel.",
      "features": [
        "GUI CH5 original et trois thèmes",
        "Sept espaces de démonstration",
        "Audio, éclairages, stores et température",
        "Décors photo de jour, au crépuscule et de nuit",
        "Démonstration sans connexion à l’hôtel"
      ]
    },
    "en": {
      "description": "Original CH5 GUI for Hôtel des Horlogers in Le Brassus, set in photo scenes that follow the time of day and your commands.",
      "details": "Original CH5 2.13.5 interface for the bar, lobby, restaurant, lounges, wellness and seminar rooms. Local simulation of AV, lighting, blinds and temperature. On smartphone, eight photo scenes move from day to night and respond to lighting and curtains; illustrative images, not views of the hotel.",
      "features": [
        "Original CH5 GUI and three themes",
        "Seven demonstration spaces",
        "Audio, lighting, blinds and temperature",
        "Photo scenes by day, dusk and night",
        "Offline simulation, no hotel connection"
      ]
    },
    "de": {
      "description": "Originale CH5-Oberfläche des Hôtel des Horlogers in Le Brassus mit Fotoszenen, die der Tageszeit und den Befehlen folgen.",
      "details": "Originale CH5-Oberfläche 2.13.5 für Bar, Lobby, Restaurant, Salons, Wellness und Seminarräume. Lokale Simulation von AV, Licht, Beschattung und Temperatur. Auf dem Smartphone wechseln acht Fotoszenen von Tag zu Nacht und reagieren auf Licht und Vorhänge; Symbolbilder, keine Ansichten des Hotels.",
      "features": [
        "Originale CH5-Oberfläche mit drei Designs",
        "Sieben Demonstrationsbereiche",
        "Audio, Licht, Beschattung und Temperatur",
        "Fotoszenen bei Tag, Dämmerung und Nacht",
        "Simulation ohne Verbindung zum Hotel"
      ]
    }
  }
},
  {
    // La Réserve Genève — refonte CH5 des trois panneaux VT Pro (Bar, Fitness, Lodge), mappée sur les joins des
    // programmes SIMPL existants (projects/la-reserve-geneve). Vitrine régénérée par scripts/sync-la-reserve-geneve.py.
    id: `la-reserve-geneve`,
    name: `La Réserve Genève`,
    status: `realisation`,
    client: `La Réserve Genève — Hotel & Spa`,
    sectors: [`hotellerie`],
    devices: [`crestron`, `ios_tablet`, `ios_phone`, `xpanel`],
    isInteractive: false,
    embedUrl: `/showcases/la-reserve-geneve/index.html`,
    embedPhoneUrl: `/showcases/la-reserve-geneve/iphone.html`,
    thumbnailUrl: `/sheets/la-reserve-geneve/02-bar-sous-sol.png`,
    year: `2026`,
    text: {
      fr: {
        description: `Refonte en CH5 des panneaux audio du Bar, du Fitness et du Lodge : mêmes commandes que l'interface VT Pro, design épuré et trois thèmes au choix.`,
        details: `Les trois iPad de l'hôtel pilotaient la sonorisation Bose avec une interface VT Pro. La nouvelle GUI CH5 reprend exactement les mêmes boutons (sources, zones, volume et Mute, Distribute et Off par groupe, extinction générale avec confirmation) et se branche sur les joins des programmes SIMPL existants, sans C# : elle remplace le panneau VT Pro, rien d'autre. Le client choisit lui-même le thème (Lac, Nuit ou Spa) dans les Réglages. Une configuration JSON décrit les trois espaces ; un CH5 est produit par panneau.`,
        features: [
          `Bar : 12 zones sur deux niveaux (Rez-de-chaussée, Sous-sol), 4 sources`,
          `Fitness : 5 zones, 5 sources ; Lodge : 6 zones dont micro, 4 sources`,
          `Volume maintenu, Mute, niveau affiché en temps réel par zone`,
          `Diffuser / Arrêt par groupe, extinction générale avec progression`,
          `Trois thèmes au choix du client : Lac, Nuit, Spa`,
          `Joins des programmes SIMPL existants, sans C# : remplace le panneau VT Pro`,
        ],
      },
      en: {
        description: `CH5 redesign of the Bar, Fitness and Lodge audio panels: the same controls as the VT Pro interface, a clean design and three themes to choose from.`,
        details: `The hotel's three iPads controlled the Bose sound system through a VT Pro interface. The new CH5 GUI keeps exactly the same buttons (sources, zones, volume and mute, Distribute and Off per group, global shutdown with confirmation) and plugs into the joins of the existing SIMPL programs, with no C#: it replaces the VT Pro panel and nothing else. The client picks the theme (Lac, Nuit or Spa) in Settings. One JSON configuration describes the three spaces; one CH5 is built per panel.`,
        features: [
          `Bar: 12 zones on two levels (ground floor, basement), 4 sources`,
          `Fitness: 5 zones, 5 sources; Lodge: 6 zones including a microphone, 4 sources`,
          `Press-and-hold volume, mute and live level per zone`,
          `Distribute / Off per group, global shutdown with progress bar`,
          `Three client-selectable themes: Lac, Nuit, Spa`,
          `Existing SIMPL program joins, no C#: replaces the VT Pro panel`,
        ],
      },
      de: {
        description: `CH5-Neugestaltung der Audio-Panels von Bar, Fitness und Lodge: dieselben Bedienelemente wie die VT-Pro-Oberfläche, klares Design und drei wählbare Designs.`,
        details: `Die drei iPads des Hotels steuerten die Bose-Beschallung über eine VT-Pro-Oberfläche. Die neue CH5-GUI übernimmt genau dieselben Tasten (Quellen, Zonen, Lautstärke und Stummschaltung, Distribute und Off je Gruppe, Gesamtabschaltung mit Bestätigung) und nutzt die Joins der bestehenden SIMPL-Programme ohne C#: Sie ersetzt nur das VT-Pro-Panel. Der Kunde wählt das Design (Lac, Nuit oder Spa) selbst in den Einstellungen. Eine JSON-Konfiguration beschreibt die drei Bereiche; je Panel wird ein CH5 erzeugt.`,
        features: [
          `Bar: 12 Zonen auf zwei Ebenen (Erdgeschoss, Untergeschoss), 4 Quellen`,
          `Fitness: 5 Zonen, 5 Quellen; Lodge: 6 Zonen inkl. Mikrofon, 4 Quellen`,
          `Lautstärke per Halten, Stummschaltung und Live-Pegel je Zone`,
          `Distribute / Off je Gruppe, Gesamtabschaltung mit Fortschrittsanzeige`,
          `Drei vom Kunden wählbare Designs: Lac, Nuit, Spa`,
          `Joins der bestehenden SIMPL-Programme, ohne C#: ersetzt das VT-Pro-Panel`,
        ],
      },
    },
  },
  {
    id: `hotel-geneva`,
    name: `Palace 5* Genève`,
    status: `concept`,
    client: `Hôtel de luxe (concept)`,
    sectors: [`hotellerie`],
    devices: [`xpanel`, `crestron`, `ios_tablet`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80`,
    year: `2025`,
    text: {
      fr: {
        description: `Supervision de 120 chambres et suites inspirée du tableau de bord d'administration Crestron.`,
        details: `Interface d'administration et de commande globale pour un palace genevois. Elle permet la supervision en direct de la température, du statut CVC, de la ventilation, de l'humidité et de l'occupation de chaque chambre, ainsi que le contrôle direct des éclairages et des rideaux motorisés.`,
        features: [
          `Supervision de l'occupation et des alertes`,
          `Éclairage multizone et gradation par pièce`,
          `Commande des rideaux motorisés`,
          `Suivi des mises à jour firmware`,
          `Filtres avancés par numéro de chambre`,
          `Serrures connectées`,
        ],
      },
      en: {
        description: `Supervision of 120 rooms and suites inspired by the Crestron administration dashboard.`,
        details: `Global administration and control interface for a Geneva palace hotel. It provides live supervision of temperature, HVAC status, ventilation, humidity and occupancy for every room, plus direct control of lighting and motorised curtains.`,
        features: [
          `Occupancy and alert supervision`,
          `Multi-zone lighting and per-room dimming`,
          `Motorised curtain control`,
          `Firmware update tracking`,
          `Advanced filters by room number`,
          `Connected door locks`,
        ],
      },
      de: {
        description: `Überwachung von 120 Zimmern und Suiten, inspiriert vom Crestron-Administrations-Dashboard.`,
        details: `Globale Administrations- und Steueroberfläche für ein Genfer Luxushotel. Sie bietet Live-Überwachung von Temperatur, HLK-Status, Lüftung, Luftfeuchtigkeit und Belegung jedes Zimmers sowie die direkte Steuerung von Beleuchtung und Motorvorhängen.`,
        features: [
          `Belegungs- und Alarmüberwachung`,
          `Mehrzonen-Beleuchtung und Dimmen pro Raum`,
          `Steuerung der Motorvorhänge`,
          `Firmware-Update-Verfolgung`,
          `Erweiterte Filter nach Zimmernummer`,
          `Vernetzte Türschlösser`,
        ],
      },
    },
  },
  {
    id: `boardroom-futureav`,
    name: `Boardroom Siège`,
    status: `concept`,
    client: `Siège d'entreprise (concept)`,
    sectors: [`meeting`],
    devices: [`crestron`, `xpanel`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80`,
    year: `2025`,
    text: {
      fr: {
        description: `Gestion de salle de conseil avec automatisation des caméras de visioconférence et routage des micros.`,
        details: `Conçu pour les salles de réunion exécutives, ce système centralise le contrôle sur dalle tactile Crestron et un Xpanel d'administration. Lors d'un appel Teams ou Zoom, les caméras s'orientent automatiquement vers l'orateur grâce au tracking des micros de table. Le partage d'écran sans fil et le routage des matrices de présentation sont automatisés.`,
        features: [
          `Intégration native Microsoft Teams Rooms`,
          `Tracking caméra automatique par faisceau micro`,
          `Routage vidéo 4K HDR via Crestron DM-NVX`,
          `Écran motorisé et stores occultants`,
          `Affichage d'occupation de salle`,
        ],
      },
      en: {
        description: `Boardroom management with automated video-conference cameras and microphone routing.`,
        details: `Designed for executive meeting rooms, this system centralises control on a Crestron touch panel and an admin Xpanel. During a Teams or Zoom call, cameras automatically frame the active speaker thanks to table-microphone tracking. Wireless screen sharing and presentation matrix routing are automated.`,
        features: [
          `Native Microsoft Teams Rooms integration`,
          `Automatic camera tracking by microphone beam`,
          `4K HDR video routing via Crestron DM-NVX`,
          `Motorised screen and blackout blinds`,
          `Room occupancy display`,
        ],
      },
      de: {
        description: `Sitzungszimmer-Management mit automatisierten Videokonferenz-Kameras und Mikrofon-Routing.`,
        details: `Für Executive-Sitzungsräume konzipiert, bündelt dieses System die Steuerung auf einem Crestron-Touchpanel und einem Admin-Xpanel. Während eines Teams- oder Zoom-Anrufs richten sich die Kameras dank Tischmikrofon-Tracking automatisch auf den Sprecher aus. Kabelloses Screen-Sharing und Matrix-Routing laufen automatisch.`,
        features: [
          `Native Microsoft-Teams-Rooms-Integration`,
          `Automatisches Kamera-Tracking per Mikrofonstrahl`,
          `4K-HDR-Videorouting über Crestron DM-NVX`,
          `Motorleinwand und Verdunkelung`,
          `Raumbelegungsanzeige`,
        ],
      },
    },
  },
  {
    id: `auditorium-richmond`,
    name: `Auditorium 1000 places`,
    status: `concept`,
    client: `Campus universitaire (concept)`,
    sectors: [`conference`],
    devices: [`crestron`, `xpanel`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80`,
    year: `2024`,
    text: {
      fr: {
        description: `Régie technique pour grands auditoriums avec routage audio / vidéo complexe.`,
        details: `Un environnement technique exigeant une interface robuste pour les ingénieurs du son et techniciens. Le système contrôle les projecteurs scéniques, les caméras PTZ, la console Dante et la diffusion sur écran LED géant. Un mode "Enseignant" simplifié est disponible sur un écran secondaire.`,
        features: [
          `Réseau audio Dante pour 64 micros`,
          `Pilotage de 4 caméras PTZ avec presets`,
          `Éclairage de scène DMX / Art-Net`,
          `Console d'administration Xpanel en régie`,
          `Enregistrement et streaming en un clic`,
        ],
      },
      en: {
        description: `Technical control room for large auditoriums with complex audio / video routing.`,
        details: `A demanding technical environment needing a robust interface for sound engineers and technicians. The system controls stage projectors, PTZ cameras, the Dante console and playback on a giant LED screen. A simplified "Teacher" mode is available on a secondary screen.`,
        features: [
          `Dante audio network for 64 microphones`,
          `4 PTZ cameras with presets`,
          `DMX / Art-Net stage lighting`,
          `Xpanel admin console in the control room`,
          `One-click recording and streaming`,
        ],
      },
      de: {
        description: `Technische Regie für grosse Auditorien mit komplexem Audio-/Video-Routing.`,
        details: `Ein anspruchsvolles technisches Umfeld, das eine robuste Oberfläche für Tontechniker verlangt. Das System steuert Bühnenprojektoren, PTZ-Kameras, das Dante-Pult und die Wiedergabe auf einer riesigen LED-Wand. Ein vereinfachter "Dozenten"-Modus steht auf einem Zweitbildschirm bereit.`,
        features: [
          `Dante-Audionetz für 64 Mikrofone`,
          `4 PTZ-Kameras mit Presets`,
          `DMX-/Art-Net-Bühnenlicht`,
          `Xpanel-Admin-Konsole in der Regie`,
          `Aufnahme und Streaming mit einem Klick`,
        ],
      },
    },
  },
  {
    id: `club-etoile`,
    name: `Club L'Étoile`,
    status: `concept`,
    client: `Établissement de nuit (concept)`,
    sectors: [`discoteque`],
    devices: [`ios_tablet`, `xpanel`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=600&q=80`,
    year: `2024`,
    text: {
      fr: {
        description: `Supervision et contrôle pour discothèque : climatisation de zone, sonorisation et flux caméras.`,
        details: `Pour cet établissement de nuit, l'interface offre au régisseur et au gérant un contrôle centralisé. L'accent est mis sur la climatisation intensive (régulation selon l'affluence), le volume des différents bars et du dancefloor (avec limiteurs dB) et l'affichage des caméras de sécurité sur un Xpanel dédié.`,
        features: [
          `Régulation HVAC asservie à l'affluence`,
          `Limiteur de volume de sécurité multi-zones`,
          `Éclairages architecturaux d'ambiance et secours`,
          `Grille de caméras IP temps réel`,
          `Machines à fumée et effets à distance`,
        ],
      },
      en: {
        description: `Nightclub supervision and control: zoned climate, sound system and camera feeds.`,
        details: `For this nightclub, the interface gives the stage manager and owner centralised control. The focus is on intensive climate control (regulated by attendance), the volume of each bar and the dance floor (with dB limiters) and security camera display on a dedicated Xpanel.`,
        features: [
          `Attendance-driven HVAC regulation`,
          `Multi-zone safety volume limiter`,
          `Architectural mood and emergency lighting`,
          `Real-time IP camera grid`,
          `Remote fog machines and effects`,
        ],
      },
      de: {
        description: `Überwachung und Steuerung für Diskotheken: Zonenklima, Beschallung und Kamerabilder.`,
        details: `Für diesen Nachtclub bietet die Oberfläche Betreiber und Regie eine zentrale Steuerung. Im Fokus stehen die intensive Klimatisierung (geregelt nach Besucherzahl), die Lautstärke der Bars und der Tanzfläche (mit dB-Limitern) sowie die Anzeige der Sicherheitskameras auf einem eigenen Xpanel.`,
        features: [
          `Besucherabhängige HLK-Regelung`,
          `Mehrzonen-Sicherheitslimiter`,
          `Architektur- und Notbeleuchtung`,
          `IP-Kameraraster in Echtzeit`,
          `Nebelmaschinen und Effekte aus der Ferne`,
        ],
      },
    },
  },
  {
    id: `boutique-hermes`,
    name: `Boutique Luxe Genève`,
    status: `concept`,
    client: `Maison de luxe (concept)`,
    sectors: [`boutique`],
    devices: [`crestron`, `ios_tablet`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80`,
    year: `2025`,
    text: {
      fr: {
        description: `Éclairage circadien et ambiance olfactive / sonore pour showroom haut de gamme.`,
        details: `Cette boutique de luxe utilise des drivers LED Tunable White (DALI Type 8) pour reproduire la lumière naturelle du jour en magasin, d'un blanc chaud le matin à un blanc froid à midi. Le personnel dispose d'une interface simplifiée sur iPad pour modifier l'ambiance selon les saisons ou lors de soirées privées.`,
        features: [
          `Régulation circadienne de l'éclairage (Tunable White)`,
          `Musiques d'ambiance multi-zones`,
          `Diffuseurs de parfum automatisés`,
          `Scénarios de vitrines par horloge astronomique`,
          `Alertes techniques (inondation, surchauffe)`,
        ],
      },
      en: {
        description: `Circadian lighting and scent / sound ambience for a high-end showroom.`,
        details: `This luxury boutique uses Tunable White LED drivers (DALI Type 8) to reproduce natural daylight in store, from warm white in the morning to cool white at noon. Staff have a simplified iPad interface to change the mood by season or for private events.`,
        features: [
          `Circadian lighting regulation (Tunable White)`,
          `Multi-zone background music`,
          `Automated scent diffusers`,
          `Window scenes driven by astronomical clock`,
          `Technical alerts (flood, overheating)`,
        ],
      },
      de: {
        description: `Zirkadiane Beleuchtung sowie Duft- und Klangstimmung für einen Premium-Showroom.`,
        details: `Diese Luxusboutique nutzt Tunable-White-LED-Treiber (DALI Typ 8), um das natürliche Tageslicht im Laden nachzubilden – von Warmweiss am Morgen bis Kaltweiss am Mittag. Das Personal verfügt über eine vereinfachte iPad-Oberfläche, um die Stimmung je nach Saison oder für private Events zu ändern.`,
        features: [
          `Zirkadiane Lichtregelung (Tunable White)`,
          `Mehrzonen-Hintergrundmusik`,
          `Automatisierte Duftspender`,
          `Schaufensterszenen per astronomischer Uhr`,
          `Technische Alarme (Wasser, Überhitzung)`,
        ],
      },
    },
  },
  {
    id: `sushi-bar-kyoto`,
    name: `Sushi Bar Kyoto`,
    status: `concept`,
    client: `Restaurant gastronomique (concept)`,
    sectors: [`restaurant`],
    devices: [`ios_phone`, `android_tablet`, `crestron`],
    isInteractive: true,
    thumbnailUrl: `https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80`,
    year: `2025`,
    text: {
      fr: {
        description: `Quinze pavillons gastronomiques dans un jardin architectural : salles vitrées, bar, salons et pergolas.`,
        details: `Kyoto Gardens réunit quinze espaces aux formes uniques, reliés par des promenades paysagères. Chaque pavillon possède son implantation de tables et de chaises, ses appliques, balises et luminaires de plafond. L'interface iPhone pilote les scènes, les zones lumineuses, le confort et le service ; le décor photo réagit aux choix en temps réel.`,
        features: [
          `Éclairage précis par table (luminosité, température)`,
          `Audio multi-zones (bar, salle, salon privé)`,
          `Hotte d'extraction et apport d'air neuf asservis`,
          `Mode Service pour appeler le sommelier`,
          `Extinction centralisée en fin de service`,
        ],
      },
      en: {
        description: `Per-table lighting moods, kitchen ventilation and zoned music selection.`,
        details: `In this high-end Japanese restaurant, staff easily control the overall mood. Each table's lighting can be adapted to couples or groups. The open kitchen has variable-speed hoods to minimise dining-room noise while ensuring extraction.`,
        features: [
          `Precise per-table lighting (brightness, colour temperature)`,
          `Multi-zone audio (bar, dining room, private lounge)`,
          `Controlled extraction hood and fresh-air supply`,
          `Service mode to call the sommelier`,
          `Centralised shutdown at end of service`,
        ],
      },
      de: {
        description: `Lichtstimmungen pro Tisch, Küchenlüftung und zonierte Musikauswahl.`,
        details: `In diesem gehobenen japanischen Restaurant steuert das Personal die Gesamtstimmung mühelos. Die Beleuchtung jedes Tisches lässt sich an Paare oder Gruppen anpassen. Die offene Küche verfügt über regelbare Hauben, um den Lärm im Gastraum zu minimieren und dennoch abzusaugen.`,
        features: [
          `Präzises Licht pro Tisch (Helligkeit, Farbtemperatur)`,
          `Mehrzonen-Audio (Bar, Gastraum, Séparée)`,
          `Geregelte Abzugshaube und Frischluftzufuhr`,
          `Service-Modus zum Rufen des Sommeliers`,
          `Zentrales Abschalten nach Dienstschluss`,
        ],
      },
    },
  },
  {
    id: `home-cinema-cologny`,
    name: `Home Cinéma Cologny`,
    status: `concept`,
    client: `Salle de cinéma privée`,
    sectors: [`residentiel`],
    devices: [`crestron`, `ios_tablet`, `ios_phone`],
    isInteractive: true,
    interactiveComponent: `home-cinema-cologny`,
    thumbnailUrl: `https://images.unsplash.com/photo-1598899134739-24c46f58b8c0?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Salle de cinéma dédiée : activités en un geste, projecteur laser 4K, masquage d'écran, éclairage d'ambiance, audio Atmos et sièges motorisés.`,
        details: `Sept fauteuils, un projecteur laser 4K, un écran acoustiquement transparent avec masquage motorisé 16:9 / 2.39 et un processeur Dolby Atmos 9.4.6. L'interface réunit tout ce qu'il faut pour une soirée : les activités (Film, Sport, Concert, Jeux) préparent la salle en un appui — source, projecteur, masquage, mode sonore et lumières — puis chaque détail reste ajustable : quatre zones d'éclairage graduées, molette de volume, niveau du caisson, inclinaison et chauffage de chaque siège.`,
        features: [
          `Activités en un appui (Film, Sport, Concert, Jeux, Tout éteindre)`,
          `Projecteur laser 4K avec préchauffage et mémoires optiques`,
          `Masquage d'écran motorisé 16:9 / 2.39`,
          `Quatre zones d'éclairage graduées (ambiance, marches, appliques, ciel étoilé)`,
          `Audio Dolby Atmos / DTS:X, volume et caisson`,
          `Fauteuils motorisés : inclinaison et chauffage par siège`,
        ],
      },
      en: {
        description: `Dedicated cinema room: one-touch activities, 4K laser projector, screen masking, ambience lighting, Atmos audio and motorised seats.`,
        details: `Seven recliners, a 4K laser projector, an acoustically transparent screen with motorised 16:9 / 2.39 masking and a Dolby Atmos 9.4.6 processor. The interface gathers everything needed for a movie night: activities (Movie, Sports, Concert, Gaming) prepare the room in one tap — source, projector, masking, sound mode and lights — and every detail stays adjustable: four dimmable lighting zones, a volume dial, subwoofer trim, recline and heating for each seat.`,
        features: [
          `One-tap activities (Movie, Sports, Concert, Gaming, All off)`,
          `4K laser projector with warm-up and lens memories`,
          `Motorised 16:9 / 2.39 screen masking`,
          `Four dimmable lighting zones (ambience, steps, sconces, star ceiling)`,
          `Dolby Atmos / DTS:X audio, volume and subwoofer`,
          `Motorised recliners: recline and heating per seat`,
        ],
      },
      de: {
        description: `Dediziertes Heimkino: Aktivitäten per Fingertipp, 4K-Laserprojektor, Leinwandmaskierung, Ambientelicht, Atmos-Audio und Motorsitze.`,
        details: `Sieben Sessel, ein 4K-Laserprojektor, eine akustisch transparente Leinwand mit motorisierter 16:9-/2.39-Maskierung und ein Dolby-Atmos-9.4.6-Prozessor. Die Oberfläche bündelt alles für den Filmabend: Aktivitäten (Film, Sport, Konzert, Gaming) bereiten den Saal mit einem Tipp vor — Quelle, Projektor, Maskierung, Klangmodus und Licht — und jedes Detail bleibt einstellbar: vier dimmbare Lichtzonen, Lautstärkerad, Subwoofer-Pegel, Neigung und Heizung jedes Sitzes.`,
        features: [
          `Aktivitäten per Tipp (Film, Sport, Konzert, Gaming, Alles aus)`,
          `4K-Laserprojektor mit Aufwärmphase und Objektivspeichern`,
          `Motorisierte Leinwandmaskierung 16:9 / 2.39`,
          `Vier dimmbare Lichtzonen (Ambiente, Stufen, Wandleuchten, Sternenhimmel)`,
          `Dolby Atmos / DTS:X, Lautstärke und Subwoofer`,
          `Motorsessel: Neigung und Heizung pro Sitz`,
        ],
      },
    },
  },
  {
    id: `huddle-room-nyon`,
    name: `Huddle Room Nyon`,
    status: `concept`,
    client: `Nyon Innovation Hub`,
    sectors: [`meeting`],
    devices: [`crestron`, `ios_tablet`, `xpanel`, `ios_phone`],
    isInteractive: true,
    interactiveComponent: `huddle-room-nyon`,
    thumbnailUrl: `https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Petite salle de réunion « one-touch » : rejoindre Teams ou Zoom en un geste, partage sans fil, caméra à cadrage automatique, réservation depuis la dalle.`,
        details: `Une huddle room de six places pensée pour ne jamais faire perdre de temps : la dalle affiche l'agenda de la salle, le bouton « Rejoindre » lance la visioconférence programmée en un appui (Crestron Flex, Logitech Rally Bar, micro Shure), le partage sans fil AirMedia affiche un code de session, et la salle se réserve ou se prolonge directement depuis l'écran. Le thème clair, inspiré des espaces de travail lumineux, contraste avec les interfaces résidentielles sombres.`,
        features: [
          `Rejoindre la réunion programmée en un appui (Teams, Zoom, Meet)`,
          `Agenda de la salle synchronisé et réunion instantanée`,
          `Partage sans fil AirMedia avec code de session, entrée HDMI`,
          `Caméra à cadrage automatique et préréglages`,
          `Coupure micro, volume, écran, ambiances lumineuses, stores`,
          `Occupation, température et qualité de l'air en temps réel`,
        ],
      },
      en: {
        description: `One-touch huddle room: join Teams or Zoom in a tap, wireless presenting, auto-framing camera, room booking from the panel.`,
        details: `A six-seat huddle room designed to waste no time: the panel shows the room agenda, the "Join" button starts the scheduled video call in one tap (Crestron Flex, Logitech Rally Bar, Shure microphone), AirMedia wireless presenting shows a session code, and the room can be booked or extended right from the screen. The light theme, inspired by bright workspaces, contrasts with the dark residential interfaces.`,
        features: [
          `Join the scheduled meeting in one tap (Teams, Zoom, Meet)`,
          `Synchronised room agenda and instant meeting`,
          `AirMedia wireless presenting with session code, HDMI input`,
          `Auto-framing camera and presets`,
          `Mic mute, volume, display, lighting scenes, blinds`,
          `Live occupancy, temperature and air quality`,
        ],
      },
      de: {
        description: `One-Touch-Huddle-Room: Teams oder Zoom mit einem Tipp beitreten, drahtlos präsentieren, Auto-Framing-Kamera, Buchung direkt am Panel.`,
        details: `Ein Huddle Room mit sechs Plätzen, der keine Zeit verschwendet: Das Panel zeigt die Raumagenda, die Schaltfläche „Beitreten“ startet den geplanten Videocall mit einem Tipp (Crestron Flex, Logitech Rally Bar, Shure-Mikrofon), AirMedia zeigt einen Sitzungscode zum drahtlosen Präsentieren, und der Raum lässt sich direkt am Bildschirm buchen oder verlängern. Das helle Thema, inspiriert von lichtdurchfluteten Arbeitsräumen, kontrastiert mit den dunklen Wohn-Oberflächen.`,
        features: [
          `Geplantes Meeting mit einem Tipp beitreten (Teams, Zoom, Meet)`,
          `Synchronisierte Raumagenda und Sofort-Meeting`,
          `AirMedia-Drahtlospräsentation mit Sitzungscode, HDMI-Eingang`,
          `Auto-Framing-Kamera und Voreinstellungen`,
          `Mikrofon stumm, Lautstärke, Display, Lichtszenen, Jalousien`,
          `Belegung, Temperatur und Luftqualität in Echtzeit`,
        ],
      },
    },
  },
  {
    id: `suite-palace-montreux`,
    name: `Suite Palace Montreux`,
    status: `concept`,
    client: `Hôtel 5 étoiles`,
    sectors: [`hotellerie`],
    devices: [`ios_tablet`, `crestron`, `ios_phone`],
    isInteractive: true,
    interactiveComponent: `suite-palace-montreux`,
    thumbnailUrl: `https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Tablette de suite multilingue (6 langues) : accueil personnalisé, ambiances, ne pas déranger, climat, rideaux, TV, musique et services de l'hôtel.`,
        details: `Chaque hôte trouve la tablette dans sa langue : l'interface embarque son propre sélecteur (français, anglais, allemand, italien, espagnol, japonais), indépendant du site. L'écran d'accueil salue l'hôte par son nom, propose quatre ambiances (Réveil, Lecture, Détente, Nuit) et les demandes classiques (ne pas déranger, faire la chambre, majordome). Les pages Climat, Lumières, Rideaux (voilage et occultant motorisés) et Médias pilotent la suite ; la page Services commande petit-déjeuner, room service, spa, blanchisserie ou taxi.`,
        features: [
          `Sélecteur de langue intégré à l'interface (FR, EN, DE, IT, ES, JA)`,
          `Accueil personnalisé au nom de l'hôte`,
          `Ambiances Réveil / Lecture / Détente / Nuit`,
          `Ne pas déranger, faire la chambre, appel majordome`,
          `Climat, quatre zones d'éclairage, voilage et occultant motorisés`,
          `TV, musique et commande des services de l'hôtel`,
        ],
      },
      en: {
        description: `Multilingual suite tablet (6 languages): personalised welcome, scenes, do-not-disturb, climate, curtains, TV, music and hotel services.`,
        details: `Every guest finds the tablet in their own language: the interface embeds its own selector (French, English, German, Italian, Spanish, Japanese), independent from the website. The home screen greets the guest by name, offers four scenes (Wake up, Reading, Relax, Night) and the usual requests (do not disturb, make up room, butler). The Climate, Lights, Curtains (motorised sheer and blackout) and Media pages control the suite; the Services page orders breakfast, room service, spa, laundry or a taxi.`,
        features: [
          `Language selector built into the interface (FR, EN, DE, IT, ES, JA)`,
          `Personalised welcome with the guest's name`,
          `Wake up / Reading / Relax / Night scenes`,
          `Do not disturb, make up room, butler call`,
          `Climate, four lighting zones, motorised sheer and blackout curtains`,
          `TV, music and hotel services ordering`,
        ],
      },
      de: {
        description: `Mehrsprachiges Suite-Tablet (6 Sprachen): persönliche Begrüssung, Szenen, Nicht stören, Klima, Vorhänge, TV, Musik und Hotelservices.`,
        details: `Jeder Gast findet das Tablet in seiner Sprache: Die Oberfläche hat einen eigenen Sprachwähler (Französisch, Englisch, Deutsch, Italienisch, Spanisch, Japanisch), unabhängig von der Website. Der Startbildschirm begrüsst den Gast mit Namen, bietet vier Szenen (Aufwachen, Lesen, Entspannen, Nacht) und die üblichen Wünsche (Nicht stören, Zimmer aufräumen, Butler). Die Seiten Klima, Licht, Vorhänge (motorisierte Store und Verdunkelung) und Medien steuern die Suite; die Seite Service bestellt Frühstück, Zimmerservice, Spa, Wäscherei oder Taxi.`,
        features: [
          `In die Oberfläche integrierter Sprachwähler (FR, EN, DE, IT, ES, JA)`,
          `Persönliche Begrüssung mit dem Namen des Gastes`,
          `Szenen Aufwachen / Lesen / Entspannen / Nacht`,
          `Nicht stören, Zimmer aufräumen, Butler-Ruf`,
          `Klima, vier Lichtzonen, motorisierte Store und Verdunkelung`,
          `TV, Musik und Bestellung der Hotelservices`,
        ],
      },
    },
  },
  {
    id: `appartement-eaux-vives`,
    name: `Appartement Eaux-Vives`,
    status: `concept`,
    client: `Appartement connecté`,
    sectors: [`residentiel`],
    devices: [`ios_phone`, `ios_tablet`, `crestron`, `android_phone`],
    isInteractive: true,
    interactiveComponent: `appartement-eaux-vives`,
    thumbnailUrl: `https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Appartement genevois : pièces, scènes de vie avec programme hebdomadaire éditable, climat par zone, stores motorisés (position et orientation) et énergie solaire.`,
        details: `Un appartement de 124 m² aux Eaux-Vives, piloté au quotidien depuis le smartphone. Les six pièces affichent leur état d'un coup d'œil (présence, lumières, température, stores). Sept scènes rythment la journée — Réveil, Départ, Retour, Soirée, Cinéma, Nuit, Invités — et le programme hebdomadaire se modifie directement sur l'écran : heure à ± 15 min, jours de la semaine, activation. Le climat se règle zone par zone, chaque store motorisé a sa position et l'orientation de ses lamelles, et la page Énergie suit la production solaire, la batterie et l'autoconsommation.`,
        features: [
          `Vue pièces avec présence, lumières, température et stores`,
          `Sept scènes de vie activables en un appui`,
          `Programme hebdomadaire éditable sur l'écran (heure, jours, actif)`,
          `Climat zone par zone avec pompe à chaleur`,
          `Stores motorisés : position et orientation des lamelles`,
          `Énergie : solaire, réseau, batterie, autoconsommation`,
        ],
      },
      en: {
        description: `Geneva apartment: rooms, living scenes with an editable weekly programme, zoned climate, motorised blinds (position and tilt) and solar energy.`,
        details: `A 124 m² apartment in Eaux-Vives, run every day from the phone. The six rooms show their status at a glance (presence, lights, temperature, blinds). Seven scenes shape the day — Wake up, Leave, Back home, Evening, Movie, Night, Guests — and the weekly programme is edited right on the screen: time in ± 15 min steps, weekdays, on/off. Climate is set zone by zone, every motorised blind has its position and slat tilt, and the Energy page tracks solar production, battery and self-consumption.`,
        features: [
          `Rooms view with presence, lights, temperature and blinds`,
          `Seven living scenes in one tap`,
          `Weekly programme editable on screen (time, days, enabled)`,
          `Zone-by-zone climate with heat pump`,
          `Motorised blinds: position and slat tilt`,
          `Energy: solar, grid, battery, self-consumption`,
        ],
      },
      de: {
        description: `Genfer Wohnung: Räume, Wohnszenen mit editierbarem Wochenprogramm, Zonenklima, Motorstoren (Position und Lamellen) und Solarenergie.`,
        details: `Eine 124-m²-Wohnung in Eaux-Vives, täglich vom Smartphone aus gesteuert. Die sechs Räume zeigen ihren Zustand auf einen Blick (Anwesenheit, Licht, Temperatur, Storen). Sieben Szenen prägen den Tag — Aufstehen, Verlassen, Zurück, Abend, Kino, Nacht, Gäste — und das Wochenprogramm wird direkt am Bildschirm bearbeitet: Uhrzeit in ± 15-Minuten-Schritten, Wochentage, Aktivierung. Das Klima wird Zone für Zone geregelt, jede Motorstore hat Position und Lamellenwinkel, und die Seite Energie verfolgt Solarproduktion, Batterie und Eigenverbrauch.`,
        features: [
          `Raumansicht mit Anwesenheit, Licht, Temperatur und Storen`,
          `Sieben Wohnszenen per Tipp`,
          `Am Bildschirm editierbares Wochenprogramm (Zeit, Tage, aktiv)`,
          `Zonenklima mit Wärmepumpe`,
          `Motorstoren: Position und Lamellenwinkel`,
          `Energie: Solar, Netz, Batterie, Eigenverbrauch`,
        ],
      },
    },
  },
  // --- Trois interfaces « thèmes » issues du mood board (sept. 2026) ---------
  {
    id: `villa-leman`,
    name: `Villa Léman`,
    status: `concept`,
    client: `Villa au bord du Léman`,
    sectors: [`residentiel`],
    devices: [`crestron`, `ios_tablet`, `ios_phone`],
    isInteractive: true,
    interactiveComponent: `villa-leman`,
    thumbnailUrl: `https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Villa de luxe à Cologny, thème « Obsidienne » : anthracite, un seul accent cyan, capitales condensées, cadrans circulaires et photos de pièces en fond.`,
        details: `Une villa au bord du Léman pilotée depuis une dalle TSW-1070 encastrée, l'iPad du salon et l'iPhone du propriétaire. L'accueil salue par un « Bonsoir » en grandes capitales, résume l'état de la maison en une phrase et propose quatre actions rapides (Bonjour, Soirée, Absent, Nuit). Les pièces s'affichent en tuiles photo par étage ; chaque pièce réunit éclairage, climat sur cadran circulaire, audio, stores et sécurité. Les pages Éclairage, Climat, Médias et Sécurité (clavier à code, serrures, caméras) complètent l'ensemble. Le rail d'icônes à gauche devient une barre d'onglets sur smartphone.`,
        features: [
          `Accueil en capitales condensées avec phrase d'état et actions rapides`,
          `Tuiles photo par étage : rez-de-chaussée, étage, extérieur`,
          `Cadran circulaire de climat avec consigne réglable`,
          `Éclairage global par pièce avec sliders et scènes`,
          `Médias : sources, transport, volume et zones audio`,
          `Sécurité : clavier à code, serrures, caméras`,
        ],
      },
      en: {
        description: `Luxury villa in Cologny, "Obsidian" theme: charcoal, a single cyan accent, condensed capitals, circular dials and room photos as backgrounds.`,
        details: `A villa on Lake Geneva controlled from a flush-mounted TSW-1070, the living-room iPad and the owner's iPhone. The home screen greets with a big condensed "Good evening", sums up the house in one sentence and offers four quick actions (Morning, Evening, Away, Night). Rooms appear as photo tiles per floor; each room gathers lighting, climate on a circular dial, audio, shades and security. Lighting, Climate, Media and Security pages (keypad, locks, cameras) complete the set. The left icon rail becomes a tab bar on the phone.`,
        features: [
          `Home screen in condensed capitals with status sentence and quick actions`,
          `Photo tiles per floor: ground floor, upstairs, outdoors`,
          `Circular climate dial with adjustable setpoint`,
          `Whole-house lighting per room with sliders and scenes`,
          `Media: sources, transport, volume and audio zones`,
          `Security: keypad, locks, cameras`,
        ],
      },
      de: {
        description: `Luxusvilla in Cologny, Thema «Obsidian»: Anthrazit, ein einziger Cyan-Akzent, schmale Versalien, runde Skalen und Raumfotos als Hintergrund.`,
        details: `Eine Villa am Genfersee, gesteuert über ein eingebautes TSW-1070, das iPad im Wohnzimmer und das iPhone des Eigentümers. Der Startbildschirm begrüsst mit einem grossen «Guten Abend», fasst den Zustand des Hauses in einem Satz zusammen und bietet vier Schnellaktionen (Morgen, Abend, Abwesend, Nacht). Die Räume erscheinen als Fotokacheln pro Etage; jeder Raum vereint Licht, Klima auf einer runden Skala, Audio, Storen und Sicherheit. Die Seiten Licht, Klima, Medien und Sicherheit (Codetastatur, Schlösser, Kameras) vervollständigen das Ganze. Die Icon-Leiste links wird auf dem Smartphone zur Tab-Leiste.`,
        features: [
          `Startbildschirm in schmalen Versalien mit Statussatz und Schnellaktionen`,
          `Fotokacheln pro Etage: Erdgeschoss, Obergeschoss, Aussen`,
          `Runde Klimaskala mit einstellbarem Sollwert`,
          `Licht pro Raum mit Schiebereglern und Szenen`,
          `Medien: Quellen, Transport, Lautstärke und Audiozonen`,
          `Sicherheit: Codetastatur, Schlösser, Kameras`,
        ],
      },
    },
  },
  {
    id: `siege-nyon`,
    name: `Siège Lakeside Nyon`,
    status: `concept`,
    client: `Siège d'entreprise`,
    sectors: [`meeting`],
    devices: [`crestron`, `ios_tablet`, `ios_phone`],
    isInteractive: true,
    interactiveComponent: `siege-nyon`,
    thumbnailUrl: `https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Siège d'entreprise à Nyon, thème « Atelier clair » : cartes blanches sur gris chaud, accent dégradé, tout le bâtiment lisible sur un seul écran.`,
        details: `Six salles de réunion pilotées depuis les dalles de couloir, l'iPad de la réception et le smartphone des collaborateurs. L'accueil réunit sur un seul écran l'heure et la météo, la réunion en cours ou à venir, le climat sur cadran dégradé, l'éclairage par scène, les stores et l'écran avec ses sources. La page Salles montre libre / occupée, la capacité et l'équipement, avec réservation rapide. Présentation gère les sources (PC, sans fil, Teams, Apple TV), le volume et les scènes ; Visio pilote l'appel, le micro, la caméra PTZ et ses positions ; l'Agenda du jour se lit et se modifie sur place.`,
        features: [
          `Accueil tout-en-un : heure, réunion, climat, éclairage, stores, écran`,
          `Six salles avec statut libre / occupée et réservation rapide`,
          `Présentation : sources, volume, scènes d'éclairage, stores`,
          `Visioconférence : appel, micro, caméra PTZ et positions`,
          `Agenda du jour éditable sur l'écran`,
          `Police Outfit, cadran à dégradé bleu → rose`,
        ],
      },
      en: {
        description: `Corporate headquarters in Nyon, "Light studio" theme: white cards on warm grey, gradient accent, the whole building readable on one screen.`,
        details: `Six meeting rooms controlled from corridor panels, the reception iPad and employees' phones. The home screen brings together time and weather, the current or next meeting, climate on a gradient dial, lighting by scene, shades and the display with its sources. The Rooms page shows free / busy, capacity and equipment, with quick booking. Present handles sources (laptop, wireless, Teams, Apple TV), volume and scenes; Video call drives the call, mic, PTZ camera and presets; today's Agenda is read and edited on the spot.`,
        features: [
          `All-in-one home: time, meeting, climate, lighting, shades, display`,
          `Six rooms with free / busy status and quick booking`,
          `Present: sources, volume, lighting scenes, shades`,
          `Video call: call, mic, PTZ camera and presets`,
          `Today's agenda editable on screen`,
          `Outfit typeface, blue → pink gradient dial`,
        ],
      },
      de: {
        description: `Firmensitz in Nyon, Thema «Helles Atelier»: weisse Karten auf warmem Grau, Verlaufsakzent, das ganze Gebäude auf einem Bildschirm.`,
        details: `Sechs Sitzungszimmer, gesteuert über Flurpanels, das iPad am Empfang und die Smartphones der Mitarbeitenden. Der Startbildschirm vereint Uhrzeit und Wetter, die laufende oder nächste Besprechung, das Klima auf einer Verlaufsskala, Licht nach Szene, Storen und das Display mit seinen Quellen. Die Seite Räume zeigt frei / belegt, Kapazität und Ausstattung mit Schnellbuchung. Präsentation verwaltet Quellen (Laptop, kabellos, Teams, Apple TV), Lautstärke und Szenen; Videocall steuert Anruf, Mikrofon, PTZ-Kamera und Positionen; die Tagesagenda wird direkt bearbeitet.`,
        features: [
          `Alles-in-einem-Start: Uhrzeit, Besprechung, Klima, Licht, Storen, Display`,
          `Sechs Räume mit Status frei / belegt und Schnellbuchung`,
          `Präsentation: Quellen, Lautstärke, Lichtszenen, Storen`,
          `Videocall: Anruf, Mikrofon, PTZ-Kamera und Positionen`,
          `Tagesagenda am Bildschirm editierbar`,
          `Schrift Outfit, Verlaufsskala blau → rosa`,
        ],
      },
    },
  },
  {
    id: `appartement-carouge`,
    name: `Appartement Carouge`,
    status: `concept`,
    client: `Appartement familial`,
    sectors: [`residentiel`],
    devices: [`ios_phone`, `ios_tablet`, `crestron`, `android_phone`],
    isInteractive: true,
    interactiveComponent: `appartement-carouge`,
    thumbnailUrl: `https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=600&q=80`,
    year: `2026`,
    text: {
      fr: {
        description: `Appartement familial à Carouge, thème « Spectre » : fond anthracite et une couleur par système — médias cyan, éclairage ambre, climat ardoise, stores rose, accès violet.`,
        details: `Un appartement de famille où chacun retrouve un système à sa couleur avant même de lire : le cyan des médias, l'ambre de l'éclairage, l'ardoise du climat, le rose des stores, le violet de l'accès, le vert de la sécurité, l'indigo des routines. L'accueil est une mosaïque de tuiles larges avec leurs commandes directes (lecture, ± consigne, stores) et quatre pilules d'ambiance. Chaque page développe son système : sources et zones audio, sliders d'éclairage, climat par pièce, stores avec visuel de lamelles, interphone et serrures, routines familiales (Réveil, Devoirs, Dîner, Coucher, Film, Week-end) planifiables.`,
        features: [
          `Une couleur par système, lisible avant le texte`,
          `Accueil en tuiles larges avec commandes directes`,
          `Médias : sources, transport, volume, zones audio`,
          `Éclairage et climat pièce par pièce`,
          `Stores avec visuel de lamelles, interphone et serrures`,
          `Routines familiales planifiées et activables en un appui`,
        ],
      },
      en: {
        description: `Family apartment in Carouge, "Spectrum" theme: charcoal background and one colour per system — cyan media, amber lighting, slate climate, pink shades, purple access.`,
        details: `A family apartment where everyone finds a system by its colour before reading: cyan for media, amber for lighting, slate for climate, pink for shades, purple for access, green for security, indigo for routines. The home screen is a mosaic of wide tiles with direct controls (play, ± setpoint, shades) and four mood pills. Each page expands its system: sources and audio zones, lighting sliders, climate per room, shades with a slat visual, intercom and locks, family routines (Wake up, Homework, Dinner, Bedtime, Movie, Weekend) that can be scheduled.`,
        features: [
          `One colour per system, readable before the text`,
          `Wide-tile home screen with direct controls`,
          `Media: sources, transport, volume, audio zones`,
          `Lighting and climate room by room`,
          `Shades with slat visual, intercom and locks`,
          `Scheduled family routines, one tap to run`,
        ],
      },
      de: {
        description: `Familienwohnung in Carouge, Thema «Spektrum»: anthrazitfarbener Hintergrund und eine Farbe pro System — Medien cyan, Licht bernstein, Klima schiefer, Storen rosa, Zugang violett.`,
        details: `Eine Familienwohnung, in der jedes System an seiner Farbe erkannt wird, noch bevor man liest: Cyan für Medien, Bernstein für Licht, Schiefer für Klima, Rosa für Storen, Violett für Zugang, Grün für Sicherheit, Indigo für Routinen. Der Startbildschirm ist ein Mosaik breiter Kacheln mit direkten Bedienelementen (Wiedergabe, ± Sollwert, Storen) und vier Stimmungs-Pillen. Jede Seite entfaltet ihr System: Quellen und Audiozonen, Lichtregler, Klima pro Raum, Storen mit Lamellengrafik, Gegensprechanlage und Schlösser, planbare Familienroutinen (Aufstehen, Hausaufgaben, Abendessen, Schlafenszeit, Film, Wochenende).`,
        features: [
          `Eine Farbe pro System, erkennbar vor dem Text`,
          `Startbildschirm mit breiten Kacheln und direkter Bedienung`,
          `Medien: Quellen, Transport, Lautstärke, Audiozonen`,
          `Licht und Klima Raum für Raum`,
          `Storen mit Lamellengrafik, Gegensprechanlage und Schlösser`,
          `Geplante Familienroutinen, per Tipp aktivierbar`,
        ],
      },
    },
  },
];

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------
export const getProjectText = (project, lang) => {
  if (!project) return { description: ``, details: ``, features: [] };
  const tx = project.text || {};
  return tx[lang] || tx.fr || tx.en || { description: ``, details: ``, features: [] };
};

export const getProjectName = (project, lang) => {
  const tx = getProjectText(project, lang);
  return tx.name || project.name;
};

export const getStatusLabel = (status, lang) => {
  const s = PROJECT_STATUS[status] || PROJECT_STATUS.concept;
  return s[lang] || s.fr;
};

export const getDeviceById = (id) => devices.find((d) => d.id === id);

export const bgVideos = {
  dashboard: 'https://assets.mixkit.co/videos/41541/41541-720.mp4',
  residentiel: 'https://assets.mixkit.co/videos/24728/24728-720.mp4',
  hotellerie: 'https://assets.mixkit.co/videos/4196/4196-720.mp4',
  meeting: 'https://assets.mixkit.co/videos/4547/4547-720.mp4',
  conference: 'https://assets.mixkit.co/videos/13222/13222-720.mp4',
  discoteque: 'https://assets.mixkit.co/videos/46722/46722-720.mp4',
  yacht: 'https://assets.mixkit.co/videos/47193/47193-720.mp4',
  boutique: '/videos/boutique.mp4',
  restaurant: 'https://assets.mixkit.co/videos/29050/29050-720.mp4'
};

export const bgGradients = {
  dashboard: 'linear-gradient(135deg, #e2e8f0 0%, #f8fafc 100%)',
  residentiel: 'linear-gradient(135deg, #e0f2fe 0%, #faf5ff 100%)',
  hotellerie: 'linear-gradient(135deg, #fef3c7 0%, #fafaf9 100%)',
  meeting: 'linear-gradient(135deg, #dcfce7 0%, #f0fdf4 100%)',
  conference: 'linear-gradient(135deg, #ffedd5 0%, #fff7ed 100%)',
  discoteque: 'linear-gradient(135deg, #f3e8ff 0%, #faf5ff 100%)',
  yacht: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)',
  boutique: 'linear-gradient(135deg, #fae8ff 0%, #fdf4ff 100%)',
  restaurant: 'linear-gradient(135deg, #fee2e2 0%, #fef2f2 100%)'
};
