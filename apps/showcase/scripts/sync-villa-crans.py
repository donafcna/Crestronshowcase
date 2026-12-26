#!/usr/bin/env python3
"""
Synchronise la vitrine « Villa Crans-Montana » (public/showcases/villa-gemini-frequencetv/)
avec le GUI CH5 réel du projet VillaCrans (dossier src/ du dépôt VillaCrans).

Usage :
    python3 scripts/sync-villa-crans.py "C:/dev/crestron/repo/projects/villa-ftv/ch5/src"

Ce que fait le script :
  1. copie index.html, iphone.html, version.js, build_date.json, config.js / config.json ;
  2. remplace le chargement de js/webxpanel.js (connexion CP4) par js/local-feedback.js
     (moteur d'état 100 % front-end, joins globaux du contrat v4) ;
  3. masque l'indicateur Online/Offline et neutralise la console d'administration
     (moniteur de joins, terminal CP4) qui n'ont pas de sens sans processeur ;
  4. produit un villa_config.json / villa_config.js « vitrine » : mêmes structures que le
     fichier réel, mais avec des noms de pièces / scènes / sources de démonstration
     (le fichier de développement contient des noms de test), meta.mode = "showcase" et tous les
     pilotages actifs.

Le moteur js/local-feedback.js n'est PAS écrasé : il est maintenu à la main dans ce dépôt.
"""
import copy
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "public" / "showcases" / "villa-gemini-frequencetv"

ROOM_NAMES = ["Salon", "Cuisine", "Salle à manger", "Suite parentale", "Chambre 1", "Chambre 2",
              "Bureau", "Home Cinéma", "Chambre 3", "Suite invités", "Pool House",
              "Piscine & Spa", "Sauna & Hammam", "Bar & Lounge", "Garage & Ateliers", "Simulateur de golf", "Local technique"]
ROOM_ICONS = {"Salon": "🛋️", "Cuisine": "🍳", "Salle à manger": "🍽️", "Suite parentale": "🛏️",
              "Chambre 1": "🛏️", "Chambre 2": "🛏️", "Bureau": "💼", "Home Cinéma": "🎬",
              "Chambre 3": "🛏️", "Suite invités": "🚪", "Pool House": "🏖️",
              "Piscine & Spa": "🏊", "Sauna & Hammam": "🧖", "Bar & Lounge": "🍸",
              "Garage & Ateliers": "🚗"}
SCENES = ["OFF", "CINÉMA", "REPAS", "TOTAL"]
SOURCES = [{"id": 1, "nom": "APPLE TV"}, {"id": 2, "nom": "SKY Q"}, {"id": 3, "nom": "SWISSCOM TV"},
           {"id": 4, "nom": "IPTV"}, {"id": 5, "nom": "MUSIQUE"}]
# Termes de test présents dans le fichier de développement : jamais dans la vitrine publique
TEST_TERMS = ["baise", "sex", "alcool", "pirate", "maman", "papa", "jeux", "repas2", "total3",
              "suite amis", "chambre amis", "humax", "jukebox"]

SHOWCASE_STYLE = ("    <!-- Vitrine : pas de processeur, indicateur de connexion masqué -->\n"
                  "    <style>#connection-status{display:none !important}</style>\n"
                  "    <script>window.updateConnectionStatusUI = function () {};</script>\n")
SHOWCASE_SCRIPT = ("<!-- Vitrine : console d'administration (joins, terminal CP4) sans objet -->\n"
                   "<script>window.openAdminModal = function () {};</script>\n")


# iphone.html (v1.0.165) : dictionnaire « ru » tronqué (chaîne non terminée) qui rend tout le
# script métier invalide. Réparé ici tant que la source n'est pas corrigée (voir AUDIT VillaCrans).
IPHONE_BROKEN = 'source_video: "А            // Configuration de secours'
IPHONE_FIXED = """source_video: "Активный Источник :",
                    circuits_title: "Свет :",
                    motors_title: "Моторы :",
                    tab_lights: "СВЕТ",
                    tab_shades: "ШТОРЫ",
                    motors_title_section: "МОТОРЫ",
                    widgets_title: "Виджеты",
                    weather_title: "Местная погода",
                    weather_wind: "Ветер",
                    weather_humidity: "Влажность",
                    news_title: "Новости",
                    video_title: "Smart Home Video"
                }
            };

            // Configuration de secours"""


def patch_html(src: Path, dest: Path) -> None:
    html = src.read_text(encoding="utf-8")
    if IPHONE_BROKEN in html:
        html = html.replace(IPHONE_BROKEN, IPHONE_FIXED)
        print(f"{src.name} : dictionnaire ru tronqué réparé (bug connu de la source)")
    # iphone.html : panneaux Circuits / Moteurs / Caméras / Centralisation posés avec display:flex en dur,
    # donc ouverts au chargement (ils sont ouverts/fermés en JS avec block/none)
    html, n = re.subn(r'(<div id="[a-z-]+-overlay" class="custom-overlay-panel" style="[^"]*?)display: flex;',
                      r"\1display: none;", html)
    if n:
        print(f"{src.name} : {n} panneau(x) overlay masqué(s) au chargement")
    n = html.count('<script src="js/webxpanel.js"></script>')
    assert n == 1, f"{src.name}: balise webxpanel.js introuvable ou multiple ({n})"
    html = html.replace('<script src="js/webxpanel.js"></script>',
                        '<script src="js/local-feedback.js"></script>')
    assert html.count("</head>") == 1 and html.count("</body>") == 1
    html = html.replace("</head>", SHOWCASE_STYLE + "</head>")
    html = html.replace("</body>", SHOWCASE_SCRIPT + "</body>")
    dest.write_text(html, encoding="utf-8")


def strip_admin_monitors_js(src: Path, dest: Path) -> None:
    txt = src.read_text(encoding="utf-8")
    txt = re.sub(r',\s*"admin_monitors"\s*:\s*\[[^\]]*\]', "", txt, flags=re.S)
    dest.write_text(txt, encoding="utf-8")


# Cohérence vitrine / photos (demande de Donatien du 25/12/2026) : pas d'onglet Source sans écran
# (12 Piscine & Spa, 13 Sauna & Hammam, 17 Local technique) ; le Garage n'a qu'une porte sectionnelle motorisée.
SHOWCASE_PILOTAGES = {12: {"audioVideo": False}, 13: {"audioVideo": False}, 17: {"audioVideo": False}}
def _moteurs(*items):
    liste = [{"nom": n, "type": t} for n, t in items]
    return {"actif": bool(liste), "nombre": len(liste), "liste": liste}

V, S = ("Volet ext.", "volet"), ("Store", "store")
R1, R2 = ("Rideau", "rideau"), ("Rideau", "rideau")   # paire de panneaux = un moteur, libellé au singulier (demande Donatien)
# Un moteur par élément visible sur la photo de la pièce (cohérence fond photo <-> GUI) :
# volet + store sur chaque baie, rideau simple ou paire selon la photo, rien dans les pièces sans fenêtre.
SHOWCASE_MOTEURS = {
    1: _moteurs(V, R2, S), 2: _moteurs(V, S), 3: _moteurs(V, R1, S), 4: _moteurs(V, R1, S),
    5: _moteurs(V, R2, S), 6: _moteurs(V, R2, S), 7: _moteurs(V, R1, S), 8: _moteurs(),
    9: _moteurs(V, R2, S), 10: _moteurs(V, R2, S), 11: _moteurs(V, R1, S), 12: _moteurs(),
    13: _moteurs(), 14: _moteurs(V, S), 15: _moteurs(("Porte de garage", "porte")), 16: _moteurs(), 17: _moteurs(),
}
GARAGE_DOOR_NAMES = {"en": "Garage door", "de": "Garagentor", "es": "Puerta de garaje", "ru": "Гаражные ворота"}


def clean_config(src: Path) -> dict:
    c = json.loads(src.read_text(encoding="utf-8"))
    c["meta"]["version"] = c["meta"].get("version", "1.0.0") + "-showcase"
    c["meta"]["mode"] = "showcase"   # drapeau lu par js/local-feedback.js (déploiement = "deploiement")
    c["valeursParDefaut"]["scenesEclairage"] = SCENES
    c["sourcesAudioVideo"] = SOURCES
    for w in ("meteoActualites", "bandeauActualites"):
        if w in c.get("widgets", {}):
            c["widgets"][w]["actif"] = True
    # Page « Vidéo » = recherche YouTube en autoplay : pas dans une vitrine publique en démo automatique
    if "video" in c.get("pagesSpeciales", {}):
        c["pagesSpeciales"]["video"]["actif"] = False
    # Jeux / Animation retirées du menu (09.09.2026) — code conservé, réactivables dans villa_config
    for k in ("jeux", "animation"):
        if k in c.get("pagesSpeciales", {}):
            c["pagesSpeciales"][k]["actif"] = False
    # Additional virtual room and controls belong to the showcase, not the physical house.
    for extra_id in (16, 17):
        if not any(p['id'] == extra_id for p in c['pieces']):
            extra = copy.deepcopy(c['pieces'][0]); extra['id'] = extra_id; extra['icone'] = ''; c['pieces'].append(extra)
    for p in c["pieces"]:
        p['actif'] = True
        p["nom"] = ROOM_NAMES[p["id"] - 1] if p["id"] <= len(ROOM_NAMES) else p["nom"]
        p["icone"] = ROOM_ICONS.get(p["nom"], p.get("icone", "🏠"))
        pl = p["pilotages"]
        pl["eclairages"]["actif"] = True
        pl["eclairages"]["scenes"] = {"nombre": 4, "noms": list(SCENES)}
        circ = ["Spots & suspensions", "Lampes d’ambiance", "Corniches", "Appliques murales", "Bandeaux LED"]
        pl["eclairages"]["circuits"] = {"nombre": len(circ), "noms": circ}
        if p['id'] in (1, 2, 3, 14):
            pl['moteurs']['liste'][5] = {'nom': 'Store banne extérieur', 'type': 'store'}
        # v5.0 : lamelles sur tous les volets et stores de la vitrine (rangée Horaire / Stop / Antihoraire)
        for m in pl['moteurs'].get('liste', []):
            m['lamelles'] = m.get('type') in ('volet', 'store')
        for k in ("moteurs", "cvc", "controlesGeneraux", "audioVideo"):
            pl[k]["actif"] = True
        # Cohérence avec les photos de la vitrine (25/12/2026) : pas de sources sans écran, pas de moteurs sans baie.
        for k, actif in SHOWCASE_PILOTAGES.get(p["id"], {}).items():
            pl[k]["actif"] = actif
        if p["id"] in SHOWCASE_MOTEURS:
            pl["moteurs"] = copy.deepcopy(SHOWCASE_MOTEURS[p["id"]])
    for lang, d in c.get("traductions", {}).items():
        for k in list(d):
            if any(t in k.lower() or t in str(d[k]).lower() for t in TEST_TERMS):
                del d[k]
        for s in SOURCES:
            d.setdefault(s["nom"], s["nom"])
        if lang in GARAGE_DOOR_NAMES:
            d["Porte de garage"] = GARAGE_DOOR_NAMES[lang]
    return c


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = Path(sys.argv[1])
    for name in ("index.html", "iphone.html", "villa_config.json", "config.js", "config.json"):
        assert (src / name).exists(), f"{name} manquant dans {src}"

    patch_html(src / "index.html", DEST / "index.html")
    patch_html(src / "iphone.html", DEST / "iphone.html")
    # Feuilles de composants partagés (global-, alarm-, scene-, room-, wellness-controls.css…) :
    # toutes celles de la source, pour qu'un composant ajouté à la GUI (v4.6 alarm, v4.7 scene)
    # ne manque jamais à la vitrine.
    for css in sorted((src / "themes").glob("*-controls.css")):
        shutil.copy(css, DEST / "themes" / css.name)
    # Modules de composants partagés (room-, wellness-, slats-controls.js…) : tous ceux de la source.
    for js in sorted((src / "js").glob("*-controls.js")):
        shutil.copy(js, DEST / "js" / js.name)
    # Interface Connect du Core (v5.4) : chargée par les deux HTML, inerte sans meta.interface = "connect".
    # v6.1 : navigation entre pièces (menu de gauche optionnel, ?menu=0&room=N pour le site et les QR codes).
    for rel in ("js/connect-ui.js", "themes/connect.css", "js/nav-pieces.js", "themes/nav-pieces.css", "js/quick-actions.js", "themes/quick-actions.css"):
        if (src / rel).exists():
            shutil.copy(src / rel, DEST / rel)
    # v5.3 : slats-controls.* remplacés par motors-controls.* (fenêtre Moteurs paginée, 12 moteurs).
    for old in (DEST / "js" / "slats-controls.js", DEST / "themes" / "slats-controls.css"):
        if old.exists():
            old.unlink()
    # Vues des caméras de démonstration (photos de la villa, recadrées).
    shutil.copytree(src / "assets" / "cameras", DEST / "assets" / "cameras", dirs_exist_ok=True)
    for name in ("version.js", "build_date.json"):
        if (src / name).exists():
            shutil.copy(src / name, DEST / name)
    # Contrat de joins v3 : la couche de traduction des joins doit suivre les HTML.
    # En mode showcase elle est inerte (meta.mode != "deploiement") mais le fichier
    # doit exister, sinon le <script src="js/villa-joins.js"> tombe en 404.
    if (src / "js" / "villa-joins.js").exists():
        (DEST / "js").mkdir(parents=True, exist_ok=True)
        shutil.copy(src / "js" / "villa-joins.js", DEST / "js" / "villa-joins.js")
    strip_admin_monitors_js(src / "config.js", DEST / "config.js")
    cfg_json = json.loads((src / "config.json").read_text(encoding="utf-8"))
    cfg_json.pop("admin_monitors", None)
    (DEST / "config.json").write_text(json.dumps(cfg_json, ensure_ascii=False, indent=2), encoding="utf-8")

    # The root configuration is canonical; src/ can contain a stale build copy.
    canonical_config = src.parent / "villa_config.json"
    c = clean_config(canonical_config if canonical_config.exists() else src / "villa_config.json")
    (DEST / "villa_config.json").write_text(json.dumps(c, ensure_ascii=False, indent=2), encoding="utf-8")
    (DEST / "villa_config.js").write_text("window.villaConfigEmbedded = "
                                          + json.dumps(c, ensure_ascii=False, indent=2) + "\n;\n",
                                          encoding="utf-8")
    print("Vitrine Villa Crans-Montana synchronisée depuis", src)
    print("Vérifier : npm run build, puis /interfaces/residentiel/villa-gemini-frequencetv/wallpanel et #demo")


if __name__ == "__main__":
    main()
