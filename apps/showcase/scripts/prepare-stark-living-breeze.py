"""Use the existing take's irregular leaf motion on the sharp photo, not sine warps."""
from pathlib import Path
import cv2,numpy as np,runpy,subprocess,imageio_ffmpeg,json
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'public/showcases/villa-stark/assets/video'
PROOF=ROOT/'docs/verification/2026-11-29-brume-salon'
W,H,FPS=1280,720,24
cv2.setNumThreads(2)
photo=cv2.resize(cv2.imread(str(ROOT/'public/showcases/villa-stark/assets/original/room-Living.webp')),(W,H))
cfg=runpy.run_path(str(ROOT/'scripts/stark-foliage-masks.py'))['MASKS']['Living']
def points(p):return np.round(np.array(p)*[W/1672,H/941]).astype(np.int32)
allowed=np.zeros((H,W),np.uint8);locked=np.zeros_like(allowed)
for p in cfg['crowns']:cv2.fillPoly(allowed,[points(p)],255)
for line,width in cfg['lines']:cv2.polylines(locked,[points(line)],False,255,round((width+24)*W/1672))
for p in cfg['rocks']:cv2.fillPoly(locked,[points(p)],255)
locked=cv2.dilate(locked,np.ones((9,9),np.uint8))
distance=cv2.distanceTransform(255-locked,cv2.DIST_L2,5);clearance=np.clip(distance/14,0,1);clearance=clearance**2*(3-2*clearance)
hsv=cv2.cvtColor(photo,cv2.COLOR_BGR2HSV);leaves=((hsv[:,:,0]>=16)&(hsv[:,:,0]<=94)&(hsv[:,:,1]>30)&(hsv[:,:,2]>28)).astype(np.uint8)*255
leaves=cv2.dilate(leaves,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
support=cv2.GaussianBlur(leaves.astype(np.float32)/255,(0,0),4)*cv2.GaussianBlur(allowed.astype(np.float32)/255,(0,0),4)*clearance
cap=cv2.VideoCapture(str(OUT/'landscape-living-loop-v1.mp4'));motion=[];reference=None
while True:
 ok,frame=cap.read()
 if not ok:break
 gray=cv2.cvtColor(cv2.resize(frame,(320,180)),cv2.COLOR_BGR2GRAY)
 if reference is None:reference=gray
 flow=cv2.calcOpticalFlowFarneback(reference,gray,None,.5,3,19,3,5,1.2,0)
 flow-=np.median(flow[:,155:270].reshape(-1,2),axis=0)
 flow=cv2.GaussianBlur(flow,(0,0),2.0)
 motion.append(flow)
cap.release();motion=np.stack(motion)
# Circular smoothing removes codec shimmer while preserving the take's gusts.
weights=np.exp(-np.arange(-6,7)**2/(2*3.0**2));weights/=weights.sum()
motion=np.asarray(sum(w*np.roll(motion,int(i),axis=0) for i,w in zip(range(-6,7),weights)),dtype=np.float32)
low_support=cv2.resize(support,(320,180))>.45
amplitude=float(np.percentile(np.linalg.norm(motion[:,low_support],axis=-1),90))*4
gain=min(5,max(.5,3.2/max(.1,amplitude)))
target=OUT/'landscape-living-loop-v5.mp4'
p=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','medium','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
y,x=np.mgrid[:H,:W].astype(np.float32)
for i,f in enumerate(motion):
 f=cv2.resize(f,(W,H))*4*gain
 magnitude=np.linalg.norm(f,axis=2);f*=np.minimum(1,4.2/np.maximum(.001,magnitude))[:,:,None]
 dx=f[:,:,0]*support;dy=f[:,:,1]*support
 result=cv2.remap(photo,x+dx,y+dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101);result[locked>0]=photo[locked>0]
 p.stdin.write(result.tobytes())
 if i%96==0:print('Living frame',i,flush=True)
p.stdin.close()
if p.wait():raise RuntimeError('Encoding failed')
PROOF.mkdir(exist_ok=True,parents=True)
(PROOF/'living-motion-source.json').write_text(json.dumps({'source':'existing landscape-living-loop-v1.mp4','method':'smoothed observed optical flow on sharp original photo','gain':gain,'sourceP90At720':amplitude,'maxDisplacementPx720':4.2,'frames':len(motion),'bytes':target.stat().st_size},indent=2))
print(target,flush=True)
