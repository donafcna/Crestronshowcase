"""Check visible displacement and exact rigid pixels for each published candidate."""
from pathlib import Path
import cv2,numpy as np,json,sys
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'public/showcases/villa-stark/assets';P=ROOT/'docs/verification/2026-11-29-toutes-vegetations'
def run(room):
 slug=room.lower();master=room=='Master'
 photo=cv2.resize(cv2.imread(str(A/('original/hero-on.webp' if room=='Exterior' else f'original/room-{room}.webp'))),(1280,720))
 alpha=cv2.imread(str(A/f'video/{slug}-foliage-mask-{"v5" if master else "v6"}.png'),-1)[:,:,3].astype(np.float32)/255
 video=A/('video/landscape-master-loop-v6.mp4' if master else f'video/landscape-{slug}-foliage-v6.mp4')
 cap=cv2.VideoCapture(str(video));n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT));fps=cap.get(cv2.CAP_PROP_FPS);assert n==1152 and fps==24,(room,n,fps)
 frames=[]
 for i in [0,48,96,192,384,768,n-1]:
  cap.set(cv2.CAP_PROP_POS_FRAMES,i);ok,f=cap.read();assert ok
  frames.append(np.round(photo*(1-alpha[:,:,None])+f*alpha[:,:,None]).astype(np.uint8))
 cap.release();rigid=max(int(np.abs(f[alpha==0].astype(np.int16)-photo[alpha==0].astype(np.int16)).max()) for f in frames);assert rigid==0
 gray=cv2.cvtColor(frames[0],cv2.COLOR_BGR2GRAY);motion=[];two=None;seam=None
 for j,f in enumerate(frames[1:]):
  flow=cv2.calcOpticalFlowFarneback(gray,cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),None,.5,3,19,3,5,1.2,0)
  v=np.linalg.norm(flow,axis=2)[alpha>.6];motion.extend(v.tolist())
  if j==0:two=float(np.percentile(v,90))
  if j==len(frames)-2:seam=float(np.percentile(v,90))
 result={'room':room,'duration':48,'rigidMaxRGBDifference':rigid,'foliageP90Px720':float(np.percentile(motion,90)),'firstTwoSecondsP90Px720':two,'joinP90Px720':seam,'activePixels':int(np.count_nonzero(alpha>.6))}
 assert result['foliageP90Px720']>2.0,result
 assert seam<.8,result
 out=P/slug;out.mkdir(exist_ok=True);(out/'composition.json').write_text(json.dumps(result,indent=2));print(json.dumps(result),flush=True);return result
if __name__=='__main__':
 rooms=sys.argv[1:] or ['Living','Dining','Kitchen','Office','Fitness','Entry','Master','Bedroom','Exterior','Pool']
 results=[run(r) for r in rooms];(P/'composition.json').write_text(json.dumps(results,indent=2))
