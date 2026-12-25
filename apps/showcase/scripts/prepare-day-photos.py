"""Décors « journée qui passe » : deux photos alignées par vue (jour lampes éteintes, nuit lampes allumées)
et deux cartes, recomposées en WebGL par src/components/dayPhoto.js.

Usage : python3 scripts/prepare-day-photos.py <dossier des originaux> [vue ...]
Le dossier contient <vue>-jour.(png|jpg) et <vue>-nuit.(png|jpg), même cadrage au pixel près (images générées).

Coordonnées en repère 1280 x 720. Une source lumineuse = (x, y, rayon x, rayon y[, force]).
  spots, corniche, lampe, feu  répartissent la lumière de la photo de nuit entre les circuits
  vitres   polygones donnant sur l'extérieur
  tissu    polygones où un rideau peut passer (vitres et menuiseries)
  devant   polygones placés devant la fenêtre (canapé, lampe), retirés des deux cartes
Sorties : jour, nuit, lampes (r spots, g corniche, b lampe ; le reste est le feu), masque (r vitres, g tissu).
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
}


def gauss(sources):
    total = np.zeros((h, w), np.float32)
    for x, y, rx, ry, *force in sources:
        total += (force[0] if force else 1) * np.exp(-((X - x) / rx) ** 2 / 2 - ((Y - y) / ry) ** 2 / 2)
    return total


def polygons(shapes, size):
    mask = Image.new('L', (size[0] * 2, size[1] * 2))
    for points in shapes:
        ImageDraw.Draw(mask).polygon([(x * size[0] / 640, y * size[1] / 360) for x, y in points], fill=255)
    return np.asarray(mask.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(.7)), np.float32) / 255


def byte(a):
    return (np.clip(a, 0, 1) * 255 + .5).astype('uint8')


def prepare(name, source, out):
    view = VIEWS[name]
    out.mkdir(parents=True, exist_ok=True)
    for moment in ('jour', 'nuit'):
        photo = Image.open(next(source.glob(f'{name}-{moment}.*'))).convert('RGB')
        photo.save(out / f'{moment}.webp', quality=86, method=6)
    share = np.stack([gauss(view.get(key, [])) for key in ('spots', 'corniche', 'lampe', 'feu')]) ** 2
    share[0] += 1e-5
    share /= share.sum(0)
    Image.fromarray(byte(np.moveaxis(share[:3], 0, -1))).save(out / 'lampes.webp', quality=88, method=6)
    front = 1 - polygons(view.get('devant', []), photo.size)
    glass, cloth = (polygons(view.get(key, []), photo.size) * front for key in ('vitres', 'tissu'))
    Image.fromarray(byte(np.stack([glass, cloth, glass * 0], -1))).save(out / 'masque.webp', lossless=True, method=6)
    print(name, photo.size, sum(f.stat().st_size for f in out.iterdir()) // 1024, 'Ko')


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    for key in sys.argv[2:] or VIEWS:
        prepare(key, folder, Path(__file__).resolve().parents[1] / 'public' / 'day-photo' / key)
