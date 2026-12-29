"""Décors « journée qui passe » : deux photos alignées par vue (jour lampes éteintes, nuit lampes allumées)
et deux cartes, recomposées en WebGL par src/components/dayPhoto.js.

Usage : python3 scripts/prepare-day-photos.py <dossier des originaux> [vue ...]
Le dossier contient <vue>-jour.(png|jpg) et <vue>-nuit.(png|jpg), même cadrage au pixel près (images générées).

Coordonnées en repère 1280 x 720. Une source lumineuse = (x, y, rayon x, rayon y[, force]).
  spots, corniche, lampe, feu  répartissent la lumière de la photo de nuit entre les circuits
  vitres   polygones donnant sur l'extérieur
  tissu    polygones où un rideau peut passer (vitres et menuiseries)
  fenetres contour des baies, menuiseries comprises : vitres, tissu et objets placés devant sont déduits des photos
  libre    partie d'une baie où rien ne passe devant (les reflets de lampes y sont ignorés)
  prairie  vrai si l'herbe visible entre les objets de « devant » reste dehors
  reflets  polygones reflétant l'extérieur (miroirs, parois de douche) ; paysage : extérieur d'une terrasse
  plein    vue extérieure, simple fondu entre les deux photos
  devant   polygones placés devant la fenêtre (canapé, lampe), retirés des deux cartes
Sorties : jour, nuit, lampes (r spots, g corniche, b lampe ; le reste est le feu), masque (r vitres, g tissu, b store extérieur).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

w, h = 640, 360
Y, X = np.mgrid[0:h, 0:w].astype(np.float32) * 2

VIEWS = {
    'a10-salon': dict(
        spots=[(552, 127, 200, 170), (918, 127, 200, 170), (1262, 127, 200, 170), (330, 200, 130, 160), (560, 620, 220, 90)],
        corniche=[(780, 70, 420, 75, 1.6), (430, 250, 60, 120, .6)],
        lampe=[(766, 364, 22, 22, 6), (900, 480, 130, 60, 1.4), (930, 640, 200, 90, .9)],
        feu=[(312, 520, 45, 60, 6), (340, 640, 70, 50, 1.2)],
        vitres=[[(476, 184), (677, 184), (677, 518), (476, 518)], [(690, 184), (888, 183), (888, 526), (690, 526)], [(914, 181), (1280, 181), (1280, 526), (914, 526)]],
        tissu=[[(460, 164), (1280, 164), (1280, 532), (460, 532)]],
        devant=[[(748, 720), (748, 466), (772, 440), (795, 433), (915, 436), (922, 433), (1041, 433), (1050, 498), (1150, 502), (1210, 512), (1242, 532), (1242, 720)],
                [(724, 348), (757, 345), (757, 340), (768, 340), (778, 370), (762, 374), (757, 353), (732, 354), (732, 600), (724, 600)]]),
    # Vues suivantes en repère 640 x 360 (echelle=2). fenetres : contour extérieur des baies, menuiseries comprises ;
    # les montants et les objets placés devant sont retirés automatiquement (voir baies()).
    'a10-overview': dict(plein=True),
    'a10-kitchen': dict(echelle=2,
        spots=[(159, 28, 90, 60), (205, 69, 80, 60), (298, 69, 80, 50), (395, 69, 80, 50), (493, 69, 90, 60), (200, 320, 200, 50)],
        corniche=[(470, 250, 100, 45, 2.2), (460, 310, 110, 30, 1.2)],
        fenetres=[[(212, 103), (517, 103), (517, 262), (212, 262)], [(517, 103), (640, 57), (640, 304), (517, 256)]],
        devant=[[(250, 215), (570, 215), (570, 304), (250, 304)]]),
    'a10-dining': dict(echelle=2,
        spots=[(48, 32, 70, 90), (118, 73, 60, 90), (160, 98, 50, 90), (607, 72, 70, 50), (120, 310, 220, 40)],
        corniche=[(330, 90, 230, 22, 1.8), (120, 45, 90, 40, 1.3), (600, 60, 60, 40, 1.2), (330, 40, 230, 50, 1.2)],
        lampe=[(428, 147, 62, 8, 5), (430, 240, 130, 55, 1.6)],
        fenetres=[[(173, 114), (535, 114), (535, 254), (173, 254)], [(535, 112), (640, 79), (640, 293), (535, 257)]]),
    'a10-entrance': dict(echelle=2,
        spots=[(214, 19, 110, 70), (427, 19, 90, 60), (245, 68, 60, 50), (392, 68, 60, 50), (90, 200, 100, 200), (300, 330, 220, 40)],
        corniche=[(320, 105, 60, 16, 4), (320, 165, 75, 60, 1.7)],
        lampe=[(588, 100, 40, 70, 3), (468, 135, 35, 60, 2.4), (520, 260, 90, 70, 1)]),
    'a10-guest-wc': dict(echelle=2,
        corniche=[(434, 130, 48, 120, 2), (434, 230, 90, 60, 1.1)],
        lampe=[(365, 128, 45, 70, 2.4), (506, 128, 45, 70, 2.4), (150, 180, 200, 200, .7), (580, 250, 80, 120, .8)]),
    'a10-laundry': dict(echelle=2,
        spots=[(238, 42, 110, 60), (406, 42, 110, 60), (574, 42, 90, 60), (90, 180, 110, 200), (320, 300, 300, 60)],
        corniche=[(285, 172, 110, 30, 2.6), (545, 172, 60, 30, 2.2), (420, 190, 150, 26, 1.2)]),
    'a10-master-bedroom': dict(echelle=2,
        spots=[(112, 40, 110, 120), (125, 48, 100, 120), (100, 200, 90, 90, .8), (150, 320, 150, 50, .8)],
        corniche=[(320, 85, 170, 22, 1.8), (150, 40, 60, 40, 1.1), (320, 40, 180, 50, 1.4), (505, 40, 40, 45, 1.3), (605, 135, 50, 28, 3), (498, 152, 24, 18, 3)],
        lampe=[(608, 238, 45, 45, 3), (467, 208, 22, 22, 3), (450, 270, 120, 60, 1.2)],
        fenetres=[[(189, 103), (450, 103), (450, 246), (189, 246)]]),
    'a10-master-bath': dict(echelle=2,
        spots=[(320, 60, 160, 60), (145, 60, 80, 120), (538, 8, 90, 40), (60, 200, 90, 200), (300, 310, 180, 60)],
        corniche=[(505, 255, 50, 22, 3), (470, 310, 70, 30, 1.2)],
        lampe=[(616, 118, 40, 60, 3), (481, 147, 25, 45, 3), (560, 60, 60, 60, 1)],
        fenetres=[[(211, 96), (429, 96), (429, 271), (211, 271)]],
        reflets=[[(507, 100), (599, 80), (599, 181), (507, 181)], [(158, 106), (195, 106), (195, 262), (158, 262)]]),
    'a10-tv-room': dict(echelle=2,
        spots=[(128, 24, 70, 70), (514, 24, 70, 70), (190, 74, 50, 40), (456, 74, 50, 40), (60, 200, 60, 110), (570, 150, 60, 130), (320, 340, 250, 30)],
        corniche=[(320, 84, 180, 20, 1.8), (90, 35, 60, 40, 1.4), (570, 35, 60, 40, 1.4), (320, 40, 180, 50, 1.2)],
        lampe=[(276, 211, 28, 28, 4), (488, 211, 28, 28, 4), (380, 250, 130, 40, 1.3)],
        fenetres=[[(154, 99), (485, 99), (485, 265), (154, 265)]], devant=[[(294, 265), (294, 214), (302, 211), (468, 211), (482, 240), (482, 265)]]),
    'a10-tv-bath': dict(echelle=2,
        spots=[(379, 21, 80, 40), (498, 21, 80, 40), (300, 65, 70, 40), (420, 65, 70, 40), (350, 310, 180, 60), (60, 200, 90, 160, .8)],
        corniche=[(330, 82, 140, 12, 1.8), (165, 45, 50, 45, 1.8), (510, 45, 50, 45, 1.4), (180, 182, 32, 26, 3)],
        lampe=[(622, 125, 40, 60, 3), (467, 155, 25, 45, 3), (540, 230, 80, 50, 1)],
        fenetres=[[(302, 91), (406, 91), (406, 289), (302, 289)]],
        reflets=[[(513, 95), (606, 91), (606, 212), (513, 206)], [(280, 100), (296, 95), (296, 285), (280, 290)]]),
    'a10-landing': dict(echelle=2,
        spots=[(238, 32, 120, 90), (416, 32, 120, 80), (595, 32, 100, 90), (200, 320, 200, 60), (90, 200, 90, 160)],
        corniche=[(545, 303, 50, 22, 4), (515, 135, 45, 60, 1.1), (450, 320, 100, 24, 1)],
        lampe=[(352, 228, 32, 32, 4), (355, 275, 60, 45, 1.8)],
        fenetres=[[(244, 96), (465, 96), (465, 254), (244, 254)]]),
    'a10-twin-bedroom': dict(echelle=2,
        spots=[(184, 24, 110, 90), (222, 68, 60, 50), (369, 68, 60, 50), (100, 200, 90, 160), (200, 320, 150, 50)],
        corniche=[(535, 170, 90, 28, 2.6), (540, 110, 90, 60, 1.2)],
        lampe=[(456, 188, 26, 30, 2.4), (602, 214, 30, 40, 2.4), (460, 270, 130, 60, 1.2)],
        fenetres=[[(191, 80), (387, 80), (387, 246), (191, 246)]], devant=[[(281, 246), (290, 226), (302, 220), (387, 219), (387, 246)]]),
    'a10-twin-bath': dict(echelle=2,
        spots=[(412, 11, 80, 50), (549, 29, 70, 70), (150, 150, 180, 200), (430, 330, 130, 50), (560, 250, 60, 90)],
        corniche=[(440, 45, 120, 18, 2.4), (330, 25, 30, 25, 1.6), (580, 45, 40, 30, 1.8), (490, 158, 34, 16, 4)],
        lampe=[(318, 130, 28, 50, 3), (431, 134, 28, 50, 3), (380, 220, 80, 40, 1.2)]),
    'a10-vip-bedroom': dict(echelle=2,
        spots=[(220, 78, 130, 70), (280, 80, 130, 70), (420, 80, 130, 70), (100, 200, 130, 130), (200, 310, 200, 60)],
        corniche=[(555, 160, 70, 26, 2.6), (560, 110, 80, 50, 1.2)],
        lampe=[(625, 215, 40, 40, 3), (469, 195, 24, 26, 3), (440, 270, 130, 60, 1.1)],
        fenetres=[[(192, 116), (447, 116), (447, 243), (192, 243)]]),
    'a10-vip-bath': dict(echelle=2,
        spots=[(336, 25, 110, 60), (408, 54, 80, 60), (590, 46, 60, 50), (120, 180, 150, 220), (420, 330, 200, 50)],
        corniche=[(335, 45, 95, 26, 2.6), (560, 75, 100, 16, 2.6), (556, 155, 75, 18, 3.4)],
        lampe=[(263, 117, 26, 50, 1.8), (406, 137, 26, 50, 1.8), (350, 230, 100, 40, 1.1)]),
    'a10-terraces': dict(echelle=2,
        spots=[(598, 334, 60, 30, 2), (560, 130, 120, 160), (540, 10, 90, 50), (480, 330, 130, 40)],
        corniche=[(570, 190, 45, 90, 1.8)],
        lampe=[(500, 130, 45, 60, 1.8), (622, 100, 40, 60, 1.8)],
        feu=[(338, 246, 34, 24, 6), (350, 270, 80, 40, 1.6)],
        paysage=[[(0, 0), (438, 0), (424, 50), (418, 62), (489, 66), (489, 190), (460, 204), (300, 205), (299, 224), (182, 224), (60, 262), (0, 283)]]),
    'hdh-overview': dict(plein=True),
    'hdh-bar': dict(echelle=2, prairie=True,
        spots=[(127, 17, 80, 50), (320, 17, 90, 50), (180, 62, 70, 40), (320, 60, 90, 40), (300, 300, 250, 60)],
        corniche=[(320, 100, 170, 14, 2), (110, 50, 60, 45, 1.6), (560, 50, 60, 45, 1.4), (320, 60, 170, 40, 1), (585, 140, 70, 45, 2)],
        lampe=[(513, 135, 20, 18, 4), (484, 142, 16, 16, 4), (460, 147, 14, 14, 4), (432, 154, 18, 12, 4), (490, 230, 90, 60, 1.4)],
        feu=[(28, 155, 45, 80, 2.6), (138, 165, 28, 55, 2.6)],
        fenetres=[[(155, 118), (484, 118), (484, 244), (155, 244)]], libre=[[(155, 118), (415, 118), (415, 190), (155, 190)]],
        devant=[[(384, 206), (420, 206), (484, 196), (484, 244), (384, 244)]], reflets=[[(58, 125), (79, 125), (79, 245), (58, 245)]]),
    'hdh-entrance': dict(echelle=2,
        spots=[(300, 30, 220, 50), (115, 18, 80, 90), (300, 320, 260, 50), (80, 90, 80, 70)],
        corniche=[(600, 150, 80, 130, 2)],
        lampe=[(385, 125, 65, 45, 3), (380, 245, 100, 40, 2)],
        feu=[(75, 200, 60, 60, 2)],
        fenetres=[[(139, 66), (498, 66), (498, 258), (139, 258)]], reflets=[[(33, 165), (117, 165), (117, 244), (33, 244)]]),
    'hdh-restaurant': dict(echelle=2, prairie=True,
        libre=[[(146, 113), (300, 113), (300, 203), (146, 203)], [(338, 113), (448, 113), (448, 203), (338, 203)], [(474, 113), (507, 113), (507, 203), (474, 203)], [(535, 113), (566, 113), (566, 203), (535, 203)]],
        spots=[(32, 14, 80, 60), (145, 78, 60, 50), (420, 44, 70, 40), (560, 40, 60, 50), (200, 310, 200, 60)],
        corniche=[(400, 98, 190, 14, 2), (200, 45, 60, 50, 1.6), (400, 60, 200, 40, 1.1), (610, 85, 40, 25, 1.6)],
        lampe=[(319, 143, 24, 24, 4), (461, 152, 18, 18, 4), (521, 141, 20, 20, 4), (420, 240, 190, 50, 1.6)],
        feu=[(131, 157, 30, 60, 3), (584, 157, 26, 60, 3)],
        fenetres=[[(146, 113), (566, 113), (566, 238), (146, 238)]], devant=[[(255, 238), (255, 222), (276, 207), (390, 204), (566, 204), (566, 238)]],
        reflets=[[(31, 118), (70, 118), (70, 236), (31, 236)], [(620, 105), (640, 103), (640, 220), (620, 220)]]),
    'hdh-salon': dict(echelle=2,
        spots=[(141, 41, 70, 50), (319, 41, 80, 50), (497, 41, 70, 50), (182, 72, 50, 40), (458, 72, 50, 40), (60, 180, 60, 110), (200, 310, 200, 60)],
        corniche=[(320, 90, 190, 16, 2), (90, 45, 60, 45, 1.5), (560, 55, 60, 40, 1.5)],
        lampe=[(356, 205, 28, 24, 4), (467, 170, 26, 24, 4), (400, 265, 130, 50, 1.6)],
        feu=[(580, 150, 65, 70, 2.4)],
        fenetres=[[(151, 98), (489, 98), (489, 261), (151, 261)]], devant=[[(252, 261), (252, 234), (278, 215), (310, 215), (346, 236), (383, 224), (420, 217), (489, 222), (489, 261)]]),
    'hdh-pdr': dict(echelle=2,
        spots=[(68, 26, 90, 40), (139, 63, 70, 40), (357, 72, 80, 24), (190, 310, 220, 50)],
        corniche=[(400, 62, 180, 20, 2), (235, 30, 50, 45, 1.6), (600, 45, 50, 30, 1.5)],
        lampe=[(425, 112, 120, 22, 4), (430, 225, 170, 50, 1.8)],
        feu=[(67, 132, 45, 80, 2.4), (169, 135, 45, 80, 2.4), (607, 132, 40, 80, 2.4)],
        fenetres=[[(239, 87), (538, 87), (538, 247), (239, 247)]], devant=[[(245, 247), (245, 216), (275, 218), (320, 205), (538, 205), (538, 247)]]),
    'hdh-wellness': dict(echelle=2,
        spots=[(14, 32, 50, 50), (174, 85, 60, 40), (320, 85, 80, 30), (465, 85, 60, 40), (400, 300, 220, 60)],
        corniche=[(320, 75, 210, 16, 2), (80, 40, 60, 40, 1.5), (560, 40, 60, 40, 1.5), (320, 40, 200, 40, 1.1)],
        lampe=[(120, 295, 120, 50, 2.4), (88, 205, 25, 25, 3), (286, 222, 28, 20, 3)],
        feu=[(75, 138, 45, 70, 2.4), (563, 138, 45, 70, 2.4)],
        fenetres=[[(121, 92), (518, 92), (518, 234), (121, 234)]]),
    'hdh-seminar': dict(echelle=2,
        spots=[(28, 22, 60, 60), (600, 22, 60, 60), (137, 80, 50, 60), (500, 80, 50, 60), (80, 180, 80, 90), (150, 310, 170, 50)],
        corniche=[(320, 86, 180, 16, 2), (100, 40, 60, 45, 1.5), (540, 40, 60, 45, 1.5), (320, 45, 180, 35, 1)],
        lampe=[(225, 68, 24, 28, 3), (408, 68, 24, 28, 3), (255, 104, 14, 14, 3), (381, 104, 14, 14, 3), (420, 270, 140, 60, 1.8)],
        fenetres=[[(149, 99), (489, 99), (489, 257), (149, 257)]], libre=[[(149, 118), (489, 118), (489, 205), (149, 205)]]),
}


def gauss(sources, k=1):
    total = np.zeros((h, w), np.float32)
    for x, y, rx, ry, *force in sources:
        x, y, rx, ry = x * k, y * k, rx * k, ry * k
        total += (force[0] if force else 1) * np.exp(-((X - x) / rx) ** 2 / 2 - ((Y - y) / ry) ** 2 / 2)
    return total


def polygons(shapes, size, k=1):
    mask = Image.new('L', (size[0] * 2, size[1] * 2))
    for points in shapes:
        ImageDraw.Draw(mask).polygon([(x * k * size[0] / 640, y * k * size[1] / 360) for x, y in points], fill=255)
    return np.asarray(mask.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7)), np.float32) / 255


def byte(a):
    return (np.clip(a, 0, 1) * 255 + .5).astype('uint8')


def rank(mask, size, kind):
    return np.asarray(Image.fromarray(byte(mask)).filter((ImageFilter.MinFilter if kind == 'min' else ImageFilter.MaxFilter)(size)), np.float32) / 255


def blur(a, radius):
    return np.asarray(Image.fromarray(byte(a)).filter(ImageFilter.GaussianBlur(radius)), np.float32) / 255


def baies(zones, front, free, day, night, meadow=False):
    """Vitres et zone de tissu : dehors, la nuit assombrit fortement la photo ; un objet devant la fenêtre est éclairé par les lampes."""
    drop = (night @ LUMA + 3) / (day @ LUMA + 3)
    warmth = night[..., 0] - night[..., 1:].max(-1)
    # Les menuiseries noires (nuit < 45) ne comptent pas comme objets : le rideau passe devant.
    lit = np.maximum((drop > .62) & (warmth > -14) & ((night @ LUMA) > 45), warmth > 14).astype(np.float32)
    objects = rank(rank(lit, 7, 'min'), 9, 'max') * (1 - free)  # les reflets fins disparaissent
    dark = ((day @ LUMA) < 62).astype(np.float32)               # menuiseries : lignes sombres de jour
    bars = np.maximum(line(dark, 141, 0), line(dark, 141, 1)) * (1 - rank(rank(dark, 19, 'min'), 19, 'max'))
    if meadow:                                                  # entre les chaises, la prairie reste derrière le rideau
        grass = (day[..., 1] - day[..., 2] > 34) & (day @ LUMA > 85)
        front = front * (1 - blur(rank(rank(grass.astype(np.float32), 3, 'min'), 5, 'max'), 1))
    front = (1 - front) * (1 - blur(objects, 1))
    panes = zones * front * (1 - blur(bars, .8))
    lum = night @ LUMA                                          # suspensions et leurs reflets suivent les lampes, pas le ciel
    glow = ((warmth > 14) & (lum > 60)) | ((free > .5) & (warmth > -12) & (lum > 110))
    lamps = (warmth > 14) & (lum > 150)
    without = lambda m: panes * (1 - blur(rank(m.astype(np.float32), 5, 'max'), 1))
    return without(glow), zones * front, without(lamps)


def line(mask, length, axis):
    """Ouverture par un segment : ne garde que les traits droits plus longs que length."""
    def sweep(a, need):
        c = np.cumsum(np.concatenate([np.zeros_like(a[:1]), a]), 0)
        n = len(a)
        return np.stack([(c[min(n, i + length // 2 + 1)] - c[max(0, i - length // 2)]) >= need for i in range(n)]).astype(np.float32)
    a = mask if axis == 0 else mask.T
    kept = np.minimum(sweep(sweep(a, length * .9), 1), a)
    return kept if axis == 0 else kept.T


LUMA = np.array([.299, .587, .114], np.float32)


def prepare(name, source, out):
    view = VIEWS[name]
    k = view.get('echelle', 1)
    out.mkdir(parents=True, exist_ok=True)
    pair = []
    for moment in ('jour', 'nuit'):
        photo = Image.open(next(source.glob(f'{name}-{moment}.*'))).convert('RGB')
        photo.save(out / f'{moment}.webp', quality=86, method=6)
        pair.append(np.asarray(photo, np.float32))
    share = np.stack([gauss(view.get(key, []), k) for key in ('spots', 'corniche', 'lampe', 'feu')]) ** 2
    share[0 if view.get('spots') else 1] += 1e-5
    share /= share.sum(0)
    Image.fromarray(byte(np.moveaxis(share[:3], 0, -1))).save(out / 'lampes.webp', quality=88, method=6)
    size = photo.size
    if view.get('plein'):                                       # vue extérieure : deux photos en fondu
        glass = np.ones(size[::-1], np.float32)
        cloth = shade = glass * 0
    elif 'fenetres' in view:
        glass, cloth, shade = baies(*(polygons(view.get(key, []), size, k) for key in ('fenetres', 'devant', 'libre')), *pair, view.get('prairie', False))
        glass = np.maximum(glass, polygons(view.get('reflets', []), size, k))
    else:
        front = 1 - polygons(view.get('devant', []), size, k)
        glass, cloth = (polygons(view.get(key, []), size, k) * front for key in ('vitres', 'tissu'))
        shade = rank(glass, 7, 'max') * cloth                   # le store rejoint la menuiserie
        glass = np.maximum(glass, polygons(view.get('paysage', []), size, k))
    Image.fromarray(byte(np.stack([glass, cloth, shade], -1))).save(out / 'masque.webp', lossless=True, method=6)
    print(name, size, sum(f.stat().st_size for f in out.iterdir()) // 1024, 'Ko')


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    for key in sys.argv[2:] or [name for name in VIEWS if list(folder.glob(f'{name}-jour.*'))]:
        prepare(key, folder, Path(__file__).resolve().parents[1] / 'public' / 'day-photo' / key)
