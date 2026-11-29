"""Branch-group rotations: colour selects compositing, never displacement strength."""
from pathlib import Path
import cv2,numpy as np,runpy,subprocess,imageio_ffmpeg,json,sys,concurrent.futures
M=runpy.run_path(str(Path(__file__).with_name('prepare-stark-visible-foliage.py')))
ROOT,A,W,H,FPS,N,CONFIG=M['ROOT'],M['A'],M['W'],M['H'],M['FPS'],M['N'],M['CONFIG']
pts,polygon,SHARED=M['pts'],M['polygon'],M['SHARED']
P=ROOT/'docs/verification/2026-11-29-branches-coherentes';P.mkdir(parents=True,exist_ok=True)
cv2.setNumThreads(1)
def pivot_on_trunk(q,lines,fallback,radius):
 candidates=[]
 for line,width in lines:
  line=np.array(line,float)*[W/1672,H/941]
  # Straight vertical glazing bars are not plant attachment points.
  if np.ptp(line[:,0])<.1:continue
  for a,b in zip(line[:-1],line[1:]):
   d=b-a;t=np.clip(np.dot(q-a,d)/max(.001,np.dot(d,d)),0,1);v=a+t*d;candidates.append((np.linalg.norm(v-q),v))
 if candidates:
  dist,v=min(candidates,key=lambda z:z[0])
  if dist<radius:return v
 return fallback
def strain(dx,dy,where):
 yy,xx=np.gradient(dx);vy,vx=np.gradient(dy)
 c11=(1+xx)**2+vx**2;c22=yy**2+(1+vy)**2;c12=(1+xx)*yy+vx*(1+vy)
 e=np.sqrt((c11-1)**2+(c22-1)**2+2*c12*c12)*.5
 return float(np.percentile(e[where],90))
def run(room):
 slug=room.lower();cfg=CONFIG[room];out=P/slug;out.mkdir(exist_ok=True)
 photo=cv2.resize(cv2.imread(str(A/('original/hero-on.webp' if room=='Exterior' else f'original/room-{room}.webp'))),(W,H))
 allowed=np.maximum.reduce([polygon(p) for p in cfg['crowns']]);locked=np.zeros((H,W),np.uint8)
 for line,width in cfg['lines']:cv2.polylines(locked,[pts(line)],False,255,max(1,round((width+22)*W/1672)))
 for poly in cfg['rocks']:cv2.fillPoly(locked,[pts(poly)],255)
 if room=='Kitchen':locked[:,:round(1155*W/1672)]=255
 if room=='Dining':
  for line in [[[851,448],[846,412],[838,375],[829,338]],[[852,446],[863,408],[874,371],[883,334]]]:cv2.polylines(locked,[pts(line)],False,255,32)
  for poly in [[[620,313],[795,306],[957,351],[958,381],[620,386]],[[600,396],[816,385],[907,456],[918,544],[650,555]]]:cv2.fillPoly(locked,[pts(poly)],255)
 if room=='Master':
  for line in [[[1043,465],[1040,408],[1030,350],[1024,309]],[[1066,465],[1077,396],[1088,347],[1104,302]],[[942,451],[936,382],[928,310],[921,244]],[[949,450],[961,382],[971,315],[976,250]]]:cv2.polylines(locked,[pts(line)],False,255,30)
  for poly in [[[1275,515],[1401,500],[1401,575],[1275,580]],[[920,510],[990,492],[1080,520],[1112,611],[1080,684],[920,688]]]:cv2.fillPoly(locked,[pts(poly)],255)
 locked=cv2.dilate(locked,np.ones((7,7),np.uint8))
 distance=cv2.distanceTransform(255-locked,cv2.DIST_L2,5);clear=np.clip(distance/18,0,1);clear=clear*clear*(3-2*clear)
 region=cv2.GaussianBlur(allowed.astype(np.float32)/255,(0,0),3)*clear;region[allowed==0]=0
 hsv=cv2.cvtColor(photo,cv2.COLOR_BGR2HSV);leaf=((hsv[:,:,0]>=16)&(hsv[:,:,0]<=100)&(hsv[:,:,1]>25)&(hsv[:,:,2]>24)).astype(np.uint8)*255
 leaf=cv2.dilate(leaf,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))
 leaf=cv2.GaussianBlur(leaf.astype(np.float32)/255,(0,0),4)
 rgba=np.full((H,W,4),255,np.uint8);rgba[:,:,3]=np.round(region*255).astype(np.uint8)
 maskname=f'{slug}-foliage-mask-v7.png';cv2.imwrite(str(A/'video'/maskname),rgba)
 ys,xs=np.where(region>.001);x0,x1=int(xs.min()),int(xs.max())+1;y0,y1=int(ys.min()),int(ys.max())+1
 yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);shape=xx.shape
 weights=[];groups=[];flexes=[]
 for group_index,poly in enumerate(cfg['crowns']):
  poly=np.array(poly,float)*[W/1672,H/941];lo,hi=poly.min(axis=0),poly.max(axis=0);center=(lo+hi)/2;radius=np.maximum((hi-lo)/2,12)
  low=hi[1]>400*H/941 and hi[1]-lo[1]<220*H/941
  if room=='Master' and group_index==6:low=False
  foot=np.array([center[0],hi[1]])
  pivot=foot if low else pivot_on_trunk(np.array([center[0],lo[1]+.8*(hi[1]-lo[1])]),cfg['lines'],foot,float(np.linalg.norm(radius)))
  reach=max(20,float(np.max(np.linalg.norm(poly-pivot,axis=1))))
  angle=min(.1 if low else .065,(15 if room=='Exterior' else 13)/reach)
  groups.append({'pivot':pivot.tolist(),'angle':angle,'plant':bool(low)})
  weights.append(np.exp(-((xx-center[0])/radius[0])**2-((yy-center[1])/radius[1])**2))
  flexes.append(np.clip((hi[1]-yy)/max(12,hi[1]-lo[1]),0,1)**.55 if low else np.ones(shape,np.float32))
 weights=np.stack(weights);weights/=np.maximum(.001,weights.sum(axis=0));flexes=np.stack(flexes)
 oldsupport=cv2.GaussianBlur(leaf,(0,0),6)*region
 oldbasis=weights*flexes*oldsupport[y0:y1,x0:x1]
 olddx=oldbasis.sum(axis=0)*(17 if room=='Exterior' else 14.4);olddy=oldbasis.sum(axis=0)*1.1
 def field(t,gain=1):
  dx=np.zeros(shape,np.float32);dy=dx.copy()
  for w,g in zip(weights,groups):
   # All branches of a crown use one rigid transform. No pixel-wise waves,
   # no colour-dependent stretching and no independently wobbling leaf patches.
   theta=g['angle']*t*gain;co=np.cos(theta)-1;si=np.sin(theta);px,py=g['pivot'];rx=xx-px;ry=yy-py
   dx+=w*(co*rx+si*ry);dy+=w*(-si*rx+co*ry)
  return dx,dy
 selection=(region[y0:y1,x0:x1]>.8)&(leaf[y0:y1,x0:x1]>.6)
 oldleaf=leaf[y0:y1,x0:x1];roi=region[y0:y1,x0:x1];base=photo[y0:y1,x0:x1]
 def render(n,gain):
  dx,dy=field(float(SHARED[n]),gain);warped=cv2.remap(photo,xx+dx,yy+dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101)
  shifted=cv2.remap(leaf,xx+dx,yy+dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
  # Opaque around both leaf silhouettes, soft only in their featureless margin:
  # no stationary copy of the leaf below a half-transparent moving copy.
  coverage=np.clip((np.maximum(oldleaf,shifted)-.08)/.12,0,1)
  blend=coverage*roi
  merged=np.round(base*(1-blend[:,:,None])+warped*blend[:,:,None]).astype(np.uint8)
  merged[roi==0]=base[roi==0];frame=photo.copy();frame[y0:y1,x0:x1]=merged;return frame
 sample_indices=[0,48,192,384,768,1151]
 def preview(gain):
  frames={n:render(n,gain) for n in sample_indices};gray=cv2.cvtColor(frames[0],cv2.COLOR_BGR2GRAY);travel=[]
  for n in sample_indices[1:]:
   frame=frames[n];composed=np.round(photo*(1-region[:,:,None])+frame*region[:,:,None]).astype(np.uint8)
   first=np.round(photo*(1-region[:,:,None])+frames[0]*region[:,:,None]).astype(np.uint8)
   flow=cv2.calcOpticalFlowFarneback(cv2.cvtColor(first,cv2.COLOR_BGR2GRAY),cv2.cvtColor(composed,cv2.COLOR_BGR2GRAY),None,.5,3,19,3,5,1.2,0)
   travel.extend(np.linalg.norm(flow,axis=2)[region>.7].tolist())
  return float(np.percentile(travel,90)),frames
 initial,_=preview(1)
 baseline=json.loads((ROOT/'docs/verification/2026-11-29-toutes-vegetations'/slug/'composition.json').read_text())['foliageP90Px720']
 gain=float(np.clip(baseline/max(.5,initial),.8,2.25))
 peakdx,peakdy=field(1,gain);after=strain(peakdx,peakdy,selection)
 if after>.12:
  gain*=.12/after;peakdx,peakdy=field(1,gain);after=strain(peakdx,peakdy,selection)
 visible,cached=preview(gain)
 before=strain(olddx,olddy,selection) if room!='Master' else None
 audit={'room':room,'baselineControlStrainP90':before,'branchControlStrainP90':after,'calibratedRotationGain':gain,'previewMotionP90Px720':visible,'previousMotionP90Px720':baseline,'method':'blended rigid branch rotations; colour used only for compositing','groups':groups}
 (out/'branch-audit.json').write_text(json.dumps(audit,indent=2))
 target=A/f'video/landscape-{slug}-foliage-v7.mp4'
 enc=subprocess.Popen([imageio_ffmpeg.get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','bgr24','-video_size',f'{W}x{H}','-framerate',str(FPS),'-i','pipe:0','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
 for n in range(N):
  frame=cached[n] if n in cached else render(n,gain);enc.stdin.write(frame.tobytes())
  if n%384==0:print(room,n,'strain',round(after,4),flush=True)
 enc.stdin.close()
 if enc.wait():raise RuntimeError(room+' encoding failed')
 info={'room':room,'frames':N,'fps':FPS,'duration':48,'file':target.name,'mask':maskname,'bytes':target.stat().st_size,'roi':[x0,y0,x1,y1]}
 (out/'generation.json').write_text(json.dumps(info,indent=2));print(room,'DONE',flush=True);return info
if __name__=='__main__':
 rooms=sys.argv[1:] or ['Living','Dining','Kitchen','Office','Fitness','Entry','Master','Bedroom','Exterior','Pool']
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(run,rooms))
 (P/'generation.json').write_text(json.dumps(results,indent=2))
