"""Prepare photograph assets and 2D lighting layers. No geometry or rasterized 3D."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,numpy as np

here=Path(__file__).resolve().parent
public=here.parents[1]/'public/ftv-luxury'
dest=public/'yacht-photo';dest.mkdir(exist_ok=True)
generated=json.loads((here/'generated.json').read_text(encoding='utf-8-sig'))
sources={x['id']:(Path(x['path']) if Path(x['path']).is_absolute() else here/x['path']) for x in generated}
existing={'0':'beach-club','11':'','18':'salon-avant','20':'sky-lounge','27':'terrasse-panoramique','28':'salon-observation','35':'lounge-couvert'}
keys=['cove','spot','accent','night','pool']
catalog=json.loads((public/'catalog.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))['yacht']
names={'all':'Vue globale',**{r['id']:r['name'] for r in catalog['rooms']}}
manifest={'version':'2026-11-29-photo-only-1','views':{},'exterior':{}}
for id,name in names.items():
    if id in existing:
        folder=public/'salon-photo'/existing[id]
        original=Image.open(folder/('grand-salon.webp' if id=='11' else 'photo.webp')).convert('RGB')
    else:original=Image.open(sources[id]).convert('RGB')
    original.thumbnail((1440,960),Image.Resampling.LANCZOS)
    w,h=original.size;source=np.asarray(original).astype(np.float32)/255
    y,x=np.mgrid[0:h,0:w];x=x/(w-1);y=y/(h-1)
    if id in existing:
        gain=np.asarray(Image.open(folder/'illumination.webp').convert('RGB').resize((w,h),Image.Resampling.BILINEAR)).astype(np.float32)
        gain=np.maximum(0,(gain-128)/127)
        encoded=np.asarray(Image.open(folder/'circuits.webp').convert('RGB').resize((w,h),Image.Resampling.BILINEAR)).astype(np.float32)/255
        fourth=np.maximum(0,1-encoded.sum(2,keepdims=True));weights=np.concatenate([encoded,fourth],2);weights/=np.maximum(.001,weights.sum(2,keepdims=True))
        base=source*(1-gain)
        layers=[source*gain*weights[:,:,i:i+1] for i in range(4)]+[np.zeros_like(source)]
        method='Paired photographic illumination references from validated lounge previews'
    else:
        base=source
        def gaussian(cx,cy,sx,sy):return np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2)
        fields=[.27*(gaussian(.17,.24,.40,.32)+gaussian(.84,.23,.38,.30)),
                .29*(gaussian(.30,.48,.20,.44)+gaussian(.67,.47,.23,.43)),
                .38*(gaussian(.12,.56,.20,.28)+gaussian(.87,.56,.20,.28)),
                .32*(gaussian(.35,.91,.37,.11)+gaussian(.75,.91,.29,.10)),np.zeros((h,w))]
        if id in ['1','10','26','36']:
            water=np.maximum(0,source[:,:,2]+source[:,:,1]*.5-source[:,:,0]*1.4)*np.clip((y-.3)*2,0,1)
            fields[4]=np.minimum(1,water)*.65
        if id=='all':fields=[np.zeros((h,w)) for _ in keys]
        warm=np.array([1.,.78,.53]);layers=[source*field[:,:,None]*(np.array([.16,.81,1.]) if i==4 else warm) for i,field in enumerate(fields)]
        method='Original photograph with soft 2D relighting fields; not a physical lighting simulation'
    files=[]
    path=dest/(id+'.webp');Image.fromarray(np.uint8(np.clip(base,0,1)*255)).save(path,quality=91,method=6);files.append('yacht-photo/'+path.name)
    for key,layer in zip(keys,layers):
        path=dest/(id+'-'+key+'.webp');im=Image.fromarray(np.uint8(np.clip(layer,0,1)*255));im.thumbnail((512,342),Image.Resampling.LANCZOS);im.save(path,quality=84,method=6);files.append('yacht-photo/'+path.name)
    manifest['views'][id]={'name':name,'files':files,'lighting':method}
# Positions refer to the visible port-side/stern photograph, not a 3D projection.
anchors={
'name_port':[.32,.60,.018,2.4],'name_starboard':[.54,.54,.007,1.2],'name_stern':[.87,.67,.018,1.5],
'underwater_port':[.40,.76,.065,3.5],'underwater_starboard':[.71,.70,.012,1.3],'underwater_stern':[.89,.78,.045,2.0],'underwater_bow':[.09,.64,.025,1.5],
'led_swim':[.86,.71,.020,3.4],'led_main':[.47,.52,.016,12.],'led_owner':[.49,.44,.014,10.],'led_bridge':[.49,.36,.013,9.],'led_sundeck':[.46,.29,.012,6.],'led_roof':[.46,.25,.010,4.],
'walk_main_port':[.48,.54,.015,8.],'walk_main_starboard':[.35,.45,.007,2.],'walk_owner_port':[.52,.46,.013,7.],'walk_owner_starboard':[.38,.39,.007,2.],'walk_bridge_port':[.52,.38,.013,5.],'walk_bridge_starboard':[.39,.32,.007,2.],'walk_sundeck_port':[.50,.31,.012,3.],'walk_sundeck_starboard':[.41,.27,.006,2.],
'stairs_stern_port':[.85,.65,.020,1.0],'stairs_stern_starboard':[.91,.64,.013,1.0],'stairs_upper_port':[.77,.53,.012,1.0],'stairs_upper_starboard':[.70,.45,.010,1.0],
'jacuzzi_water':[.74,.53,.020,1.6],'jacuzzi_rim':[.75,.54,.014,1.6],'pool_sundeck':[.57,.29,.018,2.0],
'mast_uplight':[.43,.17,.025,1.0],'mast_crown':[.44,.12,.017,1.0],'foredeck_spots':[.16,.43,.016,2.0],'foredeck_perimeter':[.16,.44,.012,4.],
'upper_rail':[.50,.30,.012,6.],'lounge_main':[.75,.56,.030,1.8],'lounge_owner':[.67,.47,.025,1.8],'lounge_bridge':[.58,.39,.025,1.8],'bar_sundeck':[.51,.30,.020,1.8],
'party_beams':[.60,.39,.04,1.2],'party_wash':[.60,.49,.06,3.0],'party_pinspots':[.71,.53,.025,2.0]}
manifest['exterior']=anchors
(dest/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',18)
for start in range(0,len(names),12):
    batch=list(names.items())[start:start+12];board=Image.new('RGB',(1200,((len(batch)+2)//3)*284),'#10252b');d=ImageDraw.Draw(board)
    for n,(id,name) in enumerate(batch):
        im=Image.open(dest/(id+'.webp'));im.thumbnail((394,250));xx=n%3*400;yy=n//3*284
        # Four rows on a full page.
        if yy+284>board.height:
            larger=Image.new('RGB',(1200,yy+284),'#10252b');larger.paste(board,(0,0));board=larger;d=ImageDraw.Draw(board)
        board.paste(im,(xx,yy));d.text((xx+8,yy+252),name,font=font,fill='white')
    board.save(here/('contact-'+str(start//12+1)+'.jpg'),quality=91)
print({'views':len(manifest['views']),'files':len(list(dest.glob('*.webp'))),'bytes':sum(p.stat().st_size for p in dest.glob('*.webp'))})

# The controller contract stays canonical; exclude legacy hull helpers from photo pages.
core=(public/"yacht-exterior-core.js").read_text(encoding="utf-8");core=core[:core.index("  /** Seal the real sheer")]+"  root.FTV_YACHT_EXTERIOR=Object.freeze({circuits:Object.freeze(circuits),byId:Object.freeze(byId),groups:Object.freeze(groups),timing,cycle,preset,createController});\n})(globalThis);\n";(public/"yacht-photo-lighting.js").write_text(core,encoding="utf-8")
