"""Check the exact composition used by the foliage-only browser layer."""
from pathlib import Path
import cv2,numpy as np,json,sys
ROOM=sys.argv[1] if len(sys.argv)>1 else "Kitchen"
SLUG=ROOM.lower()
VISIBLE=len(sys.argv)>2 and sys.argv[2]=="visible"
VERSION="v6" if VISIBLE and ROOM=="Master" else "v5"
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'public/showcases/villa-stark/assets'
photo=cv2.resize(cv2.imread(str(A/f'original/room-{ROOM}.webp')),(1280,720))
alpha=cv2.imread(str(A/f'video/{SLUG}-foliage-mask-v5.png'),cv2.IMREAD_UNCHANGED)[:,:,3].astype(np.float32)/255
cap=cv2.VideoCapture(str(A/f'video/landscape-{SLUG}-loop-{VERSION}.mp4'))
n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT));fps=cap.get(cv2.CAP_PROP_FPS)
assert n==1152 and fps==24,(n,fps)
frames=[]
for index in [0,48,96,192,384,576,768,960,n-1]:
 cap.set(cv2.CAP_PROP_POS_FRAMES,index);ok,frame=cap.read();assert ok,index
 frames.append(np.round(photo*(1-alpha[:,:,None])+frame*alpha[:,:,None]).astype(np.uint8))
cap.set(cv2.CAP_PROP_POS_FRAMES,1);ok,adjacent=cap.read();assert ok
adjacent=np.round(photo*(1-alpha[:,:,None])+adjacent*alpha[:,:,None]).astype(np.uint8)
cap.release()
rigid=max(int(np.max(np.abs(f[alpha==0].astype(np.int16)-photo[alpha==0].astype(np.int16)))) for f in frames)
leaf=[]
for f in frames[1:]:
 flow=cv2.calcOpticalFlowFarneback(cv2.cvtColor(frames[0],cv2.COLOR_BGR2GRAY),cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),None,.5,3,19,3,5,1.2,0)
 leaf.extend(np.linalg.norm(flow[alpha>.7],axis=1).tolist())
join=float(np.mean(np.abs(frames[-1].astype(float)-frames[0].astype(float))[alpha>.7]))
normal=float(np.mean(np.abs(adjacent.astype(float)-frames[0].astype(float))[alpha>.7]))
seamflow=cv2.calcOpticalFlowFarneback(cv2.cvtColor(frames[0],cv2.COLOR_BGR2GRAY),cv2.cvtColor(frames[-1],cv2.COLOR_BGR2GRAY),None,.5,3,19,3,5,1.2,0)
seam=float(np.percentile(np.linalg.norm(seamflow[alpha>.7],axis=1),90))
result={'joinFlowP90Px':seam,'firstAdjacentDifferenceRGB255':normal,'durationSeconds':n/fps,'frames':n,'rigidPixelDifferenceAfterComposition':rigid,'foliageFlowP90Px':float(np.percentile(leaf,90)),'joinMeanDifferenceRGB255':join}
assert rigid==0
assert result['foliageFlowP90Px']>(3.5 if VISIBLE else .25)
assert seam<(.65 if VISIBLE else .25)
(ROOT/'docs/verification'/('2026-11-29-suite-brise-visible' if VISIBLE else {'Kitchen':'2026-11-29-cuisine-vegetation','Dining':'2026-11-29-salle-manger-vegetation','Master':'2026-11-29-suite-vegetation'}[ROOM])/'composition-check.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
