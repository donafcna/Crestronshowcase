# Usage : python3 scripts/villa-curtain-masks.py [dossier de sortie] [pieces,separees,par,virgule]
# Segmentation SAM (rembg) des meubles devant le plan des rideaux ; un sous-processus par objet (memoire).
# Génère <piece>-curtain-mask.png : blanc = premier plan à conserver devant le plan des rideaux.
import sys, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import remove, new_session
import os
SRC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','plan3d','villa-photo')
OUT=sys.argv[1] if len(sys.argv)>1 else SRC
ROOMS={
 'chambre1': {'zone':[270,95,805,800], 'objects':[
    {'name':'lampe','rect':[80,440,210,650],'pts':[[140,490],[140,600]]},
    {'name':'fleurs','rect':[140,555,245,650],'pts':[[190,580],[195,625]]},
    {'name':'table','rect':[85,640,250,815],'pts':[[165,720],[165,790]]},
    {'name':'fauteuil','rect':[195,505,500,745],'pts':[[330,560],[300,640],[430,700],[250,600]]},
    {'name':'lit','rect':[120,670,1672,941],'pts':[[800,760],[400,820],[1300,780],[900,900]]}]},
 'suite': {'zone':[300,75,850,582], 'objects':[
    {'name':'plante','rect':[250,380,430,590],'pts':[[355,545],[340,470],[300,430],[380,420],[270,400],[410,415],[330,520]]},
    {'name':'livres','rect':[388,538,540,590],'pts':[[440,565],[510,570]]}]},
 'chambre2': {'zone':[345,150,840,705], 'objects':[
    {'name':'lampe','rect':[270,410,385,750],'pts':[[325,430],[296,600],[296,700]]},
    {'name':'fauteuil','rect':[315,535,565,725],'pts':[[460,600],[380,680],[520,640],[430,560]]},
    {'name':'table','rect':[570,600,720,710],'pts':[[645,660],[600,690]]},
    {'name':'vase','rect':[555,455,745,630],'pts':[[655,600],[650,500],[620,540],[700,520]]},
    {'name':'lit','rect':[100,690,1672,941],'pts':[[800,780],[400,840],[1300,800]]}]},
 'bureau': {'zone':[305,100,865,745], 'objects':[
    {'name':'fauteuil','rect':[700,478,945,880],'pts':[[840,540],[840,600],[840,720],[840,790]]},
    {'name':'bureau','rect':[230,595,1450,941],'pts':[[500,640],[1000,650],[400,800],[1250,850],[700,630]]}]},
 'chambre3': {'zone':[310,160,815,690], 'objects':[
    {'name':'applique','rect':[130,320,230,435],'pts':[[180,360],[175,415]]},
    {'name':'plante','rect':[935,395,1075,565],'pts':[[1000,470],[990,530]],'vase_from':505},
    {'name':'commode','rect':[920,535,1672,800],'pts':[[1200,650],[1000,700],[1500,620]]},
    {'name':'lit','rect':[0,440,1050,941],'pts':[[500,650],[300,600],[700,750],[250,520],[150,480],[600,580]]},
    {'name':'plaid','rect':[560,560,900,941],'pts':[[700,700],[750,850]]}]},
 'invites': {'zone':[300,185,800,700], 'objects':[
    {'name':'lampadaire','rect':[50,325,240,805],'pts':[[145,380],[140,600],[140,760]]},
    {'name':'canape','rect':[85,545,505,805],'pts':[[300,650],[200,700],[420,620],[150,760]]},
    {'name':'table','rect':[545,640,795,765],'pts':[[670,720],[600,700]]},
    {'name':'plante','rect':[585,535,755,675],'pts':[[665,640],[640,580],[700,560]],'vase_from':603},
    {'name':'lit','rect':[0,750,1300,941],'pts':[[600,850],[300,880],[900,900]]}]},
 'poolhouse': {'zone':[110,200,840,665], 'objects':[
    {'name':'lampe','rect':[35,365,135,540],'pts':[[85,450],[85,400]]},
    {'name':'canape','rect':[0,540,395,810],'pts':[[150,650],[250,600],[80,720],[330,700],[200,585],[260,600],[230,575],[120,600]]},
    {'name':'plante','rect':[755,505,985,725],'pts':[[870,660],[880,560],[820,600]]},
    {'name':'bougies','rect':[915,615,1055,725],'pts':[[950,680],[1015,660]]},
    {'name':'bol','rect':[695,690,840,730],'pts':[[760,710]]}]},
 'repas': {'zone':[340,190,815,568], 'objects':[
    {'name':'suspension','rect':[680,20,1010,320],'pts':[[845,285],[760,295],[930,290],[845,150]]},
    {'name':'plante','rect':[695,385,985,595],'pts':[[860,560],[850,450],[800,480],[930,470]]},
    {'name':'bougie1','rect':[733,528,795,595],'pts':[[760,560]]},
    {'name':'bougie2','rect':[935,528,1000,595],'pts':[[965,560]]},
    {'name':'chaise1','rect':[295,555,465,720],'pts':[[380,600],[340,650]]},
    {'name':'chaise2','rect':[580,528,725,600],'pts':[[650,550]]},
    {'name':'chaise3','rect':[990,528,1130,600],'pts':[[1060,550]]}]},
}
import subprocess, os
if len(sys.argv)>3 and sys.argv[3]=='--object':
    key=sys.argv[2]; idx=int(sys.argv[4]); o=ROOMS[key]['objects'][idx]
    session=new_session('sam'); im=Image.open(f'{SRC}/{key}.jpg').convert('RGB')
    prompt=[{'type':'rectangle','data':o['rect'],'label':2}]+[{'type':'point','data':p,'label':1} for p in o['pts']]
    m=np.array(remove(im,session=session,sam_prompt=prompt,only_mask=True))>127
    x1,y1,x2,y2=o['rect']; box=np.zeros_like(m); box[y1:y2,x1:x2]=True; m&=box
    np.save(f'{OUT}/_{key}-{idx}.npy',m); print(key,o['name'],round(m.mean()*100,2),'%'); sys.exit(0)
only=sys.argv[2].split(',') if len(sys.argv)>2 else list(ROOMS)
for key in only:
    cfg=ROOMS[key]; im=Image.open(f'{SRC}/{key}.jpg').convert('RGB')
    total=np.zeros((941,1672),bool)
    for i,o in enumerate(cfg['objects']):
        f=f'{OUT}/_{key}-{i}.npy'
        if not os.path.exists(f): subprocess.run([sys.executable,__file__,OUT,key,'--object',str(i)],check=True)
        m=np.load(f)
        # Fill seams and small holes inside an object (cushion piping, dark folds) ; keep its outline.
        from scipy import ndimage
        if o['name']=='plante':
            # Plante : pas de remplissage (le jardin ou le mur entre les branches n'est pas la plante).
            # Feuillage = pixels verdâtres dans le blob SAM dilaté ; le vase = blob SAM sous le haut du vase.
            rgb=np.array(im).astype(int); R,G,B=rgb[...,0],rgb[...,1],rgb[...,2]
            green=(G>=R-4)&(G>=B+5)&(np.maximum(R,np.maximum(G,B))<215)&(np.maximum(R,np.maximum(G,B))>48)
            area=ndimage.binary_dilation(m,iterations=2)
            x1,y1,x2,y2=o['rect']; vase_from=o.get('vase_from',y1+int(.6*(y2-y1)))
            vase=m.copy(); vase[:vase_from]=False
            vase=ndimage.binary_fill_holes(ndimage.binary_closing(vase,structure=np.ones((7,7))))
            m=(green&area)|vase
            m=ndimage.binary_closing(m,structure=np.ones((3,3)))
        else:
            m=ndimage.binary_closing(m,structure=np.ones((7,7)))
            m=ndimage.binary_fill_holes(m)
            m=ndimage.binary_opening(m,structure=np.ones((3,3)))
        total|=m
    mask=Image.fromarray((total*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    mask.save(f'{OUT}/{key}-curtain-mask.png',optimize=True)
    vis=np.array(im).astype(float); mm=np.array(mask)>127; vis[~mm]*=.45
    d=Image.fromarray(vis.astype(np.uint8)); dr=ImageDraw.Draw(d); z=cfg['zone']; dr.rectangle(z,outline=(0,255,0),width=2)
    d.save(f'{OUT}/{key}-check.jpg',quality=80)
