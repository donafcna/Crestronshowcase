# Usage : python3 scripts/villa-curtain-samples.py
# Pour chaque paquet de rideau photographié (PHOTO_ROOMS[id].curtains left/right), cherche la bande de
# colonnes la plus propre (sans meuble du masque <piece>-curtain-mask.png) et imprime le `sample`
# [x0, x1, yHaut, yBas] à reporter dans villa-photo-layouts.js (matière prélevée hors lampes et meubles).
import re, os, numpy as np
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','plan3d')
src=open(os.path.join(ROOT,'villa-photo-layouts.js'),encoding='utf-8').read()
rooms=re.findall(r"(\d+): \{ key:'(\w+)'.*?curtains:\{rail:([\d.]+), floor:([\d.]+), left:\[([\d.,]+)\], right:(\[[\d.,]+\]|null)",src)
W,H=1672,941
for id,key,rail,floor,left,right in rooms:
    mp=os.path.join(ROOT,'villa-photo',f'{key}-curtain-mask.png')
    if not os.path.exists(mp): continue
    m=np.asarray(Image.open(mp).convert('L'))>127
    l=[float(v) for v in left.split(',')]
    stacks=[('sample',l[0],l[1])]
    if right!='null':
        r=[float(v) for v in right.strip('[]').split(',')]; stacks.append(('sampleRight',r[1],r[0]))
    y0=int(float(rail)*H); y1=int(float(floor)*H)
    out=[]
    for name,a,b in stacks:
        x0,x1=int(min(a,b)*W),int(max(a,b)*W); band=max(8,int((x1-x0)*.3))
        best=None
        for bx in range(x0,x1-band+1,2):
            col=m[y0:y1,bx:bx+band].any(axis=1)
            hit=np.argmax(col) if col.any() else (y1-y0)
            if best is None or hit>best[0]: best=(hit,bx)
        hit,bx=best
        full=hit>=(y1-y0)
        if not full or m[y0:y1,x0:x1].any():
            out.append(f"{name}:[{bx/W:.4f},{(bx+band)/W:.4f},{float(rail):.4f},{min(y1,y0+hit)/H:.4f}]  # propre sur {hit/(y1-y0)*100:.0f} % de la hauteur")
    print(id,key,'; '.join(out) if out else 'aucun masque dans les paquets')
