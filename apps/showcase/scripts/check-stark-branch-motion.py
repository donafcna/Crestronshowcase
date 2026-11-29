"""Decoded-frame movement and non-rigid residuals within branch groups."""
from pathlib import Path
import cv2,numpy as np,json,runpy,sys
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'public/showcases/villa-stark/assets';P=ROOT/'docs/verification/2026-11-29-branches-coherentes'
CFG=runpy.run_path(str(ROOT/'scripts/prepare-stark-visible-foliage.py'))['CONFIG']
def read_frames(video,photo,alpha):
 cap=cv2.VideoCapture(str(video));n=int(cap.get(cv2.CAP_PROP_FRAME_COUNT));assert n==1152,(video,n)
 frames=[]
 for i in [0,48,192,384,768,1151]:
  cap.set(cv2.CAP_PROP_POS_FRAMES,i);ok,f=cap.read();assert ok
  frames.append(np.round(photo*(1-alpha[:,:,None])+f*alpha[:,:,None]).astype(np.uint8))
 cap.release();return frames
def branch_residual(frames,mask,cfg):
 gray=cv2.cvtColor(frames[0],cv2.COLOR_BGR2GRAY);points=cv2.goodFeaturesToTrack(gray,2500,.015,4,mask=mask)
 if points is None:return []
 results=[]
 for k in [1,2]:
  nxt,status,err=cv2.calcOpticalFlowPyrLK(gray,cv2.cvtColor(frames[k],cv2.COLOR_BGR2GRAY),points,None,winSize=(21,21),maxLevel=3)
  good=(status.ravel()==1)&(err.ravel()<25);a=points.reshape(-1,2)[good];b=nxt.reshape(-1,2)[good]
  for j,poly in enumerate(cfg['crowns']):
   poly=np.array(poly,np.float32)*[1280/1672,720/941];selected=np.array([cv2.pointPolygonTest(poly.astype(np.float32),tuple(map(float,v)),False)>=0 for v in a]);x,y=a[selected],b[selected]
   if len(x)<12:continue
   mat,inliers=cv2.estimateAffinePartial2D(x,y,method=cv2.LMEDS)
   if mat is None:continue
   predicted=x@mat[:,:2].T+mat[:,2];res=np.linalg.norm(predicted-y,axis=1);travel=np.linalg.norm(y-x,axis=1)
   results.append({'group':j,'frame':48 if k==1 else 192,'points':len(x),'residualP90Px':float(np.percentile(res,90)),'travelP90Px':float(np.percentile(travel,90))})
 return results
def run(room):
 slug=room.lower();photo=cv2.resize(cv2.imread(str(A/('original/hero-on.webp' if room=='Exterior' else f'original/room-{room}.webp'))),(1280,720))
 alpha=cv2.imread(str(A/f'video/{slug}-foliage-mask-v7.png'),-1)[:,:,3].astype(np.float32)/255
 frames=read_frames(A/f'video/landscape-{slug}-foliage-v7.mp4',photo,alpha);rigid=max(int(np.abs(f[alpha==0].astype(np.int16)-photo[alpha==0].astype(np.int16)).max()) for f in frames)
 motion=[];gray=cv2.cvtColor(frames[0],cv2.COLOR_BGR2GRAY);seam=0
 for i,f in enumerate(frames[1:]):
  flow=cv2.calcOpticalFlowFarneback(gray,cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),None,.5,3,19,3,5,1.2,0);values=np.linalg.norm(flow,axis=2)[alpha>.7];motion.extend(values.tolist())
  if i==len(frames)-2:seam=float(np.percentile(values,90))
 audit=json.loads((P/slug/'branch-audit.json').read_text());selected=(alpha>.8).astype(np.uint8)*255
 after=branch_residual(frames,selected,CFG[room]);oldmask=A/f'video/{slug}-foliage-mask-{"v5" if room=="Master" else "v6"}.png'
 oldalpha=cv2.imread(str(oldmask),-1)[:,:,3].astype(np.float32)/255
 oldvideo=A/('video/landscape-master-loop-v6.mp4' if room=='Master' else f'video/landscape-{slug}-foliage-v6.mp4')
 before=branch_residual(read_frames(oldvideo,photo,oldalpha),selected,CFG[room])
 result={'room':room,'rigidMaxRGB':rigid,'motionP90Px720':float(np.percentile(motion,90)),'loopJoinP90Px':seam,'controlStrainP90':audit['branchControlStrainP90'],'branchTracksBefore':before,'branchTracksAfter':after}
 (P/slug/'verification.json').write_text(json.dumps(result,indent=2));print(room,'motion',round(result['motionP90Px720'],2),'strain',round(result['controlStrainP90'],3),'median branch residual',round(float(np.median([v['residualP90Px'] for v in before])),3),'->',round(float(np.median([v['residualP90Px'] for v in after])),3),flush=True)
 assert rigid==0;assert result['motionP90Px720']>=3;assert seam<.8;assert result['controlStrainP90']<=.121
 return result
if __name__=='__main__':
 results=[run(r) for r in sys.argv[1:]];(P/'verification.json').write_text(json.dumps(results,indent=2))
