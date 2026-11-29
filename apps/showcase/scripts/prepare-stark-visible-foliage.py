"""Visible coherent wind for all remaining views; independent rigid alpha mattes."""
from pathlib import Path
import cv2,numpy as np,runpy,subprocess,imageio_ffmpeg,json,sys,concurrent.futures
ROOT=Path(__file__).resolve().parents[1];A=ROOT/'public/showcases/villa-stark/assets'
PROOF=ROOT/'docs/verification/2026-11-29-toutes-vegetations';PROOF.mkdir(parents=True,exist_ok=True)
W,H,FPS,N=1280,720,24,1152
cv2.setNumThreads(1)
CONFIG=runpy.run_path(str(ROOT/'scripts/stark-foliage-masks.py'))['MASKS']
EX=runpy.run_path(str(ROOT/'scripts/stark-exterior-masks.py'))
EX_CROWNS=[[[0,0],[570,0],[510,105],[300,180],[165,300],[0,335]],[[575,185],[644,179],[710,274],[600,250]],[[834,230],[921,219],[952,280],[829,278]],[[1601,65],[1672,43],[1672,484],[1551,426],[1541,268]],[[82,676],[173,647],[265,666],[244,723],[100,738]],[[502,676],[541,628],[586,619],[620,654],[685,657],[716,695],[644,716],[568,704]],[[455,810],[490,757],[534,739],[555,703],[596,718],[650,734],[612,791],[561,823]],[[0,806],[80,775],[184,804],[254,841],[245,941],[0,941]],[[804,766],[843,711],[940,719],[985,665],[1081,632],[1196,646],[1279,735],[1190,821],[1038,836],[940,788],[849,804]],[[1205,821],[1343,819],[1435,779],[1554,780],[1672,824],[1672,885],[1320,899],[1211,877]]]
CONFIG['Exterior']={'crowns':EX_CROWNS,'lines':EX['TRUNKS'],'rocks':EX['STONE']}
CONFIG['Pool']={
 'crowns':[[[0,0],[500,0],[455,130],[330,220],[190,320],[0,450]],[[1210,0],[1672,0],[1672,230],[1555,155],[1400,115]],[[1590,130],[1672,130],[1672,575],[1620,510]],[[375,235],[470,225],[470,420],[375,425]],[[0,455],[220,440],[350,475],[420,526],[500,510],[620,572],[532,626],[340,670],[0,725]],[[90,550],[225,539],[330,600],[330,672],[90,709]]],
 'lines':[([[20,620],[30,482],[52,320],[83,155],[112,0]],30),([[30,605],[76,465],[120,335],[159,208],[205,70]],28),([[159,208],[240,142],[330,90]],15),([[1660,580],[1635,425],[1595,278],[1552,145],[1507,0]],42),([[1630,430],[1652,300],[1672,230]],20),([[443,430],[438,361],[426,290],[420,240]],10)],
 'rocks':[[[0,625],[100,623],[140,652],[110,682],[0,686]],[[292,630],[345,598],[398,614],[405,650],[330,673]],[[100,536],[169,530],[189,555],[110,565]],[[385,566],[441,567],[474,603],[458,628],[385,614]],[[510,552],[950,562],[955,612],[530,625]],[[0,733],[1350,580],[1350,613],[0,766]],[[458,178],[558,160],[726,235],[1250,115],[1410,115],[1672,220],[1672,580],[460,560]]]
}
def pts(p):return np.round(np.array(p)*[W/1672,H/941]).astype(np.int32)
def polygon(p):
 m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[pts(p)],255);return m
def wind(knots,seed):
 r=np.random.default_rng(seed).normal(0,1,knots);t=np.arange(N)/N*knots;i=np.floor(t).astype(int);u=t-i
 a,b,c,d=[r[(i+k)%knots] for k in [-1,0,1,2]]
 v=.5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)
 v-=v.mean();return (v/max(.01,np.max(np.abs(v)))).astype(np.float32)
SHARED=wind(11,20261129);DETAIL=wind(19,3011)
def run(room):
 cfg=CONFIG[room];slug=room.lower();out=PROOF/slug;out.mkdir(exist_ok=True)
 photo=cv2.resize(cv2.imread(str(A/('original/hero-on.webp' if room=='Exterior' else f'original/room-{room}.webp'))),(W,H))
 allowed=np.maximum.reduce([polygon(p) for p in cfg['crowns']]);locked=np.zeros((H,W),np.uint8)
 for line,width in cfg['lines']:cv2.polylines(locked,[pts(line)],False,255,max(1,round((width+22)*W/1672)))
 for p in cfg['rocks']:cv2.fillPoly(locked,[pts(p)],255)
 if room=='Kitchen':locked[:,:round(1155*W/1672)]=255
 if room=='Dining':
  for line in [[[851,448],[846,412],[838,375],[829,338]],[[852,446],[863,408],[874,371],[883,334]]]:cv2.polylines(locked,[pts(line)],False,255,32)
  for p in [[[620,313],[795,306],[957,351],[958,381],[620,386]],[[600,396],[816,385],[907,456],[918,544],[650,555]]]:cv2.fillPoly(locked,[pts(p)],255)
 locked=cv2.dilate(locked,np.ones((7,7),np.uint8))
 dist=cv2.distanceTransform(255-locked,cv2.DIST_L2,5);clear=np.clip(dist/18,0,1);clear=clear*clear*(3-2*clear)
 region=cv2.GaussianBlur(allowed.astype(np.float32)/255,(0,0),3)*clear;region[allowed==0]=0
 hsv=cv2.cvtColor(photo,cv2.COLOR_BGR2HSV);leaf=((hsv[:,:,0]>=16)&(hsv[:,:,0]<=100)&(hsv[:,:,1]>25)&(hsv[:,:,2]>24)).astype(np.uint8)*255
 leaf=cv2.dilate(leaf,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))
 support=cv2.GaussianBlur(leaf.astype(np.float32)/255,(0,0),7)*region
 # Non-foliage pixels have no moving layer, even after video compression.
 alpha=np.round(region*255).astype(np.uint8);rgba=np.full((H,W,4),255,np.uint8);rgba[:,:,3]=alpha
 maskname=f'{slug}-foliage-mask-v6.png';cv2.imwrite(str(A/'video'/maskname),rgba)
 review=photo.copy();review[:,:,1]=np.clip(review[:,:,1].astype(float)+support*80,0,255);cv2.imwrite(str(out/'mask-review.jpg'),review)
 if room=='Exterior':
  atmosphere=np.maximum(polygon([[585,0],[1550,0],[1540,160],[1440,205],[1070,207],[990,227],[954,187],[723,204],[708,163],[585,142]]),polygon([[1324,680],[1672,685],[1672,726],[1540,723]]))
  atmosphere[cv2.dilate(allowed,np.ones((23,23),np.uint8))>0]=0;atmosphere[locked>0]=0
  rgba[:,:,3]=atmosphere;cv2.imwrite(str(A/'video/exterior-atmosphere-mask-v6.png'),rgba)
 ys,xs=np.where(alpha>0);x0,x1=max(0,int(xs.min())-2),min(W,int(xs.max())+3);y0,y1=max(0,int(ys.min())-2),min(H,int(ys.max())+3)
 yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);shape=xx.shape
 weights=[];flexes=[]
 for p in cfg['crowns']:
  p=np.array(p,float)*[W/1672,H/941];lo=p.min(axis=0);hi=p.max(axis=0);center=(lo+hi)/2;radius=np.maximum((hi-lo)/2,12)
  weights.append(np.exp(-((xx-center[0])/radius[0])**2-((yy-center[1])/radius[1])**2))
  low=(hi[1]>400*H/941 and hi[1]-lo[1]<220*H/941)
  flexes.append(np.clip((hi[1]-yy)/max(12,hi[1]-lo[1]),0,1)**.55 if low else np.ones(shape,np.float32))
 weights=np.stack(weights);weights/=np.maximum(.001,weights.sum(axis=0));flexes=np.stack(flexes)
 amplitude=14.4 if room!='Exterior' else 17.0
 basis=weights*flexes*support[y0:y1,x0:x1]
 target=A/f'video/landscape-{slug}-foliage-v6.mp4'
 enc=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
 for n in range(N):
  dx=np.zeros(shape,np.float32);dy=dx.copy()
  for j,basis_j in enumerate(basis):
   gust=.9*SHARED[(n-j*3)%N]+.1*DETAIL[(n-j*5)%N]
   dx+=basis_j*amplitude*gust;dy+=basis_j*1.1*SHARED[(n-j*3-8)%N]
  warped=cv2.remap(photo,xx+dx,yy+dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
  roi=region[y0:y1,x0:x1];warped[roi==0]=photo[y0:y1,x0:x1][roi==0]
  frame=photo.copy();frame[y0:y1,x0:x1]=warped;enc.stdin.write(frame.tobytes())
  if n%384==0:print(room,n,flush=True)
 enc.stdin.close()
 if enc.wait():raise RuntimeError(room+' encode failed')
 info={'room':room,'frames':N,'fps':FPS,'duration':48,'amplitudePx720':amplitude,'rigidMaskPixels':int(np.count_nonzero(locked)),'file':target.name,'mask':maskname,'bytes':target.stat().st_size,'roi':[x0,y0,x1,y1]}
 (out/'generation.json').write_text(json.dumps(info,indent=2));print(room,'DONE',flush=True);return info
if __name__=='__main__':
 rooms=sys.argv[1:] or ['Living','Dining','Kitchen','Office','Fitness','Entry','Bedroom','Exterior','Pool']
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(run,rooms))
 (PROOF/'generation.json').write_text(json.dumps(results,indent=2))
