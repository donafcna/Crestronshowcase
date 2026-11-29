"""Room foliage only: anchored clusters, irregular periodic wind, rigid photo."""
from pathlib import Path
import cv2, numpy as np, runpy, subprocess, imageio_ffmpeg, json, sys
ROOM=sys.argv[1] if len(sys.argv)>1 else "Kitchen"
SLUG=ROOM.lower()
VISIBLE=len(sys.argv)>2 and sys.argv[2]=="visible"
GAIN=4.0 if VISIBLE and ROOM=="Master" else 1.0
VERSION="v6" if VISIBLE and ROOM=="Master" else "v5"
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'public/showcases/villa-stark/assets'
PROOF=ROOT/'docs/verification'/({'Kitchen':'2026-11-29-cuisine-vegetation','Dining':'2026-11-29-salle-manger-vegetation','Master':'2026-11-29-suite-vegetation'}[ROOM])
if VISIBLE:PROOF=ROOT/"docs/verification/2026-11-29-suite-brise-visible"
PROOF.mkdir(parents=True,exist_ok=True)
W,H,FPS,N=1280,720,24,1152
cv2.setNumThreads(2)
photo=cv2.resize(cv2.imread(str(ASSETS/f'original/room-{ROOM}.webp')),(W,H))
cfg=runpy.run_path(str(ROOT/'scripts/stark-foliage-masks.py'))['MASKS'][ROOM]
def points(p):return np.round(np.array(p)*[W/1672,H/941]).astype(np.int32)
allowed=np.zeros((H,W),np.uint8);locked=np.zeros_like(allowed)
for poly in cfg['crowns']:cv2.fillPoly(allowed,[points(poly)],255)
for line,width in cfg['lines']:cv2.polylines(locked,[points(line)],False,255,round((width+14)*W/1672))
for poly in cfg['rocks']:cv2.fillPoly(locked,[points(poly)],255)
# The stone pier is not foliage, regardless of its warm/green pixel colours.
if ROOM=='Kitchen':
 locked[:,:round(1155*W/1672)]=255
 cv2.fillPoly(locked,[points([[1090,175],[1154,175],[1154,510],[1090,510]])],255)
elif ROOM=='Dining':
 # Include both forks and the small birch behind the pendant.
 for line,width in [([[851,448],[846,412],[838,375],[829,338]],18),([[852,446],[863,408],[874,371],[883,334]],16),([[965,500],[964,406],[959,346],[943,306]],22),([[988,497],[1002,408],[1008,350],[1023,311]],22)]:
  cv2.polylines(locked,[points(line)],False,255,round((width+20)*W/1672))
 cv2.fillPoly(locked,[points([[620,313],[795,306],[957,351],[958,381],[620,386]])],255)
 cv2.fillPoly(locked,[points([[600,396],[816,385],[907,456],[918,544],[650,555]])],255)
elif ROOM=='Master':
 # Forks, steps, foreground bouquet and ottoman remain the original photograph.
 for line,width in [([[1043,465],[1040,408],[1030,350],[1024,309]],20),([[1066,465],[1077,396],[1088,347],[1104,302]],20),([[942,451],[936,382],[928,310],[921,244]],16),([[949,450],[961,382],[971,315],[976,250]],15)]:
  cv2.polylines(locked,[points(line)],False,255,round((width+18)*W/1672))
 for poly in [[[1275,515],[1401,500],[1401,575],[1275,580]],[[920,510],[990,492],[1080,520],[1112,611],[1080,684],[920,688]]]:
  cv2.fillPoly(locked,[points(poly)],255)
locked=cv2.dilate(locked,np.ones((7,7),np.uint8))
distance=cv2.distanceTransform(255-locked,cv2.DIST_L2,5)
clearance=np.clip(distance/15,0,1);clearance=clearance**2*(3-2*clearance)
region=cv2.GaussianBlur(allowed.astype(np.float32)/255,(0,0),3)*clearance
region[allowed==0]=0
hsv=cv2.cvtColor(photo,cv2.COLOR_BGR2HSV)
leaf=((hsv[:,:,0]>=16)&(hsv[:,:,0]<=94)&(hsv[:,:,1]>28)&(hsv[:,:,2]>28)).astype(np.uint8)*255
leaf=cv2.dilate(leaf,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
support=cv2.GaussianBlur(leaf.astype(np.float32)/255,(0,0),7 if ROOM=='Master' else 3)*region
# An independent browser alpha mask excludes stone and glazing even after
# H.264 compression. Its zero pixels expose the original sharp photograph.
alpha=np.round(region*255).astype(np.uint8)
mask=np.zeros((H,W,4),np.uint8);mask[:,:,:3]=255;mask[:,:,3]=alpha
cv2.imwrite(str(ASSETS/f'video/{SLUG}-foliage-mask-v5.png'),mask)
review=photo.copy();review[:,:,1]=np.clip(review[:,:,1].astype(float)+support*90,0,255)
cv2.imwrite(str(PROOF/'mask-review.jpg'),review)
rng=np.random.default_rng(20261129)
def wind(knots):
 values=rng.normal(0,1,knots).astype(np.float32)
 # Catmull-Rom interpolation makes velocity continuous across the loop join.
 t=np.arange(N)/N*knots;i=np.floor(t).astype(int);u=t-i
 a,b,c,d=[values[(i+offset)%knots] for offset in [-1,0,1,2]]
 out=.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)
 out-=out.mean();return out/max(.01,np.max(np.abs(out)))
shared=wind(11);local=[wind(15),wind(17),wind(19)]
y,x=np.mgrid[:H,:W].astype(np.float32)
fields=[]
clusters=([(1190,310,75,155),(1320,300,125,200),(1510,260,220,210),(1430,520,260,85)] if ROOM=='Kitchen' else [(870,340,100,150),(1010,300,150,210),(1520,200,220,260),(1135,480,160,90),(1430,562,160,90)])
if ROOM=='Master':clusters=[(920,310,100,170),(1110,250,185,200),(1570,230,180,240),(1215,460,120,65),(1205,535,95,65),(1525,505,150,70)]
for cx,cy,rx,ry in clusters:
 fields.append(np.exp(-((x-cx*W/1672)/(rx*W/1672))**2-((y-cy*H/941)/(ry*H/941))**2))
weights=np.stack(fields);weights/=np.maximum(.001,weights.sum(axis=0))
target=ASSETS/f'video/landscape-{SLUG}-loop-{VERSION}.mp4'
p=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','medium','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
anchor=np.ones((H,W),np.float32)
if ROOM=='Master':
 # Blend flexible plant responses continuously; no rectangular boundary may
 # suppress a neighbouring bush or create a horizontal shear through it.
 plant_weights=weights[3:].copy()
 plant_weights/=np.maximum(.001,plant_weights.sum(axis=0))
 plant_flex=[]
 for tip,root in [(400,500),(480,570),(430,560)]:
  plant_flex.append(np.clip((root*H/941-y)/((root-tip)*H/941),0,1)**.7)
 flex=np.sum(plant_weights*np.stack(plant_flex),axis=0)
 blend=np.clip((y-390*H/941)/(45*H/941),0,1)
 blend=blend*blend*(3-2*blend)
 anchor=1-blend+blend*flex
rigid_max=0
for n in range(N):
 dx=np.zeros((H,W),np.float32);dy=dx.copy()
 for j,w in enumerate(weights):
  # Coherent gust with a delayed local branch response, no elastic wall warp.
  gust=(.74*shared[(n-j*7)%N]+.26*local[j%3][n]) if ROOM=="Kitchen" else (.88*shared[(n-j*4)%N]+.12*local[j%3][n])
  dx+=w*(3.6 if j<3 else 2.8)*gust
  dy+=w*.55*(local[(j+1)%3][(n-5)%N] if ROOM=="Kitchen" else .85*shared[(n-j*4-8)%N]+.15*local[(j+1)%3][n])
 dx*=support*anchor*GAIN;dy*=support*anchor*GAIN*(.65 if ROOM=="Master" else 1)
 result=cv2.remap(photo,x+dx,y+dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
 result[region==0]=photo[region==0]
 rigid_max=max(rigid_max,int(np.max(np.abs(result[locked>0].astype(np.int16)-photo[locked>0].astype(np.int16)))))
 p.stdin.write(result.tobytes())
 if n%240==0:print(ROOM,'frame',n,flush=True)
p.stdin.close()
if p.wait():raise RuntimeError('Encoding failed')
(PROOF/'generation.json').write_text(json.dumps({'frames':N,'fps':FPS,'duration':N/FPS,'seed':20261129,'method':'anchored foliage clusters with correlated cubic gusts','gain':GAIN,'maxHorizontalPx720':3.6*GAIN,'maxVerticalPx720':.55*GAIN,'rigidPixelDifferenceBeforeEncoding':rigid_max,'browserMaskExcludesRigidPixels':True,'bytes':target.stat().st_size},indent=2))
print(target,flush=True)
