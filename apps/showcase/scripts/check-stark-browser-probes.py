"""Independent photo-coordinate rigid probes, after browser zoom completion."""
from pathlib import Path
import cv2,numpy as np,json,sys
P=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parents[1]/'docs/verification/2026-11-29-toutes-vegetations'
prefix=sys.argv[1] if len(sys.argv)>1 else 'local'
checks=json.loads((P/f'{prefix}-browser.json').read_text())
probes={'Living':[(696,350),(609,350),(500,565)],'Dining':[(966,430),(1048,450),(1150,540)],'Kitchen':[(1120,400),(1218,400),(1593,400)],'Office':[(1287,500),(1500,760),(1610,483)],'Fitness':[(491,450),(605,400),(150,640)],'Entry':[(1435,400),(1486,530),(1600,730)],'Master':[(1040,400),(880,465),(1330,535)],'Bedroom':[(1312,400),(1343,400),(1470,585)],'Exterior':[(1200,400),(560,740),(800,680)],'Pool':[(1100,350),(420,590),(600,580)]}
results=[]
for c in checks:
 room=c['room'];a=cv2.imread(str(P/room.lower()/f'{prefix}-a.png'));b=cv2.imread(str(P/room.lower()/f'{prefix}-b.png'));v=c['before']['rect'];f=c['frame'];values=[]
 for x,y in probes[room]:
  x=round(f['x']+v['x']+x*v['width']/1672);y=round(f['y']+v['y']+y*v['height']/941)
  diff=np.abs(a[max(0,y-4):y+5,max(0,x-2):x+3].astype(float)-b[max(0,y-4):y+5,max(0,x-2):x+3].astype(float));values.append(float(diff.max()))
 results.append({'room':room,'rigidProbesMaxRGB':values,'videoAdvanced':c['after']['time']>c['before']['time'],'ready':c['after']['ready']})
(P/f'{prefix}-rigid-probes.json').write_text(json.dumps(results,indent=2));print(json.dumps(results,indent=2))
assert len(results)==10, 'Each foliage view must have a browser capture pair'
assert all(max(r['rigidProbesMaxRGB'])==0 for r in results), 'Rigid reference moved or zoom was not finished'
assert all(r['videoAdvanced'] and r['ready']>=2 for r in results), 'Visible foliage must actually play'
