import * as T from './vendor/three.module.min.js';
import { PHOTO_ROOMS } from './villa-photo-layouts.js?v=2026-11-29-textile-1';
import { navigationFrame, navigationDuration, navigationOpacity } from './villa-photo-navigation.js?v=2026-11-29-fullscreen-2';
import { CURTAIN_REFERENCE_ROOM, CURTAIN_REFERENCE_RECT, curtainReferenceShader, createCurtainDrape } from './curtain-reference.js?v=2026-12-25-drape-3';

// One shared renderer, two visible photograph layers during a dissolve, at most
// four decoded pairs retained. No second animation loop or duplicated GUI state.
// curtainMotion : 0 / false = rigid panel, 1 / true = soft v2 deformation, 2 = weighted traverse-track pleats (v3).
export function createVillaPhoto(renderer, { curtainReference = true, curtainMotion = 2 } = {}) {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(0, 1, 0, 1, -1, 1);
  const geometry = new T.PlaneGeometry(1, 1);
  const cache = new Map(), pending = new Map(), failures = new Set();
  const clickTargets=new Map();let lastOverviewFrame=null;
  const uploads=[];let preparedTextures=0,lastUploadMs=0,maxUploadMs=0;
  // Decode before upload; spread uploads across existing render frames, then
  // reveal the room only when all its textures are ready on the GPU.
  async function prepare(texture){
    if(texture.image?.decode)await texture.image.decode();
    if(disposed)throw new Error('Photo renderer disposed');
    await new Promise((resolve,reject)=>uploads.push({texture,resolve,reject}));
    return texture;
  }
  function uploadOne(){
    const job=uploads.shift();if(!job)return;
    const start=performance.now();
    try{renderer.initTexture(job.texture);preparedTextures++;job.resolve();}
    catch(error){job.reject(error);}
    lastUploadMs=performance.now()-start;maxUploadMs=Math.max(maxUploadMs,lastUploadMs);
  }
  // One small, shared data texture. Geometry and photographs remain unchanged.
  const emptyWind = new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);
  emptyWind.needsUpdate=true;
  let windMap=emptyWind,windReady=false;
  let clothMap=emptyWind,clothReady=false,clothRequested=false;
  const drape=createCurtainDrape();
  let drapeState=drape.state(),lastDrapeTime=null;
  function ensureCurtain() {
    if(!curtainReference||clothRequested)return;
    clothRequested=true;
    new T.TextureLoader().load(new URL('./villa-photo/linen-curtain-reference.png',import.meta.url).href,async texture=>{
      if(disposed){texture.dispose();return;}
      texture.colorSpace=T.SRGBColorSpace;
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
      try {
        await prepare(texture);
        if(disposed){texture.dispose();return;}
        clothMap=texture;clothReady=true;
        layers.forEach(l=>{l.uniforms.curtainMap.value=texture;});
      } catch { texture.dispose(); }
    },undefined,()=>console.warn('[Villa photo] matière rideau indisponible, rendu précédent conservé'));
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let windEnabled=!reducedMotion.matches;
  const updateMotion=()=>{windEnabled=!reducedMotion.matches;};
  reducedMotion.addEventListener('change',updateMotion);
  let disposed = false, current = null, previous = null, wanted = 0, mix = 1, serial = 0, lastState = null, lastRect = null;
  const vertexShader = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const fragmentShader = `
    uniform sampler2D dayMap, offMap, foliageMap;
    uniform float windStrength, detailStrength;
    uniform float opacity, lightLevel, time, naturalLight, overview, audioLevel, hvac, heating, steam, heat;
    uniform vec3 motors;
    uniform vec4 windowRect, steamRect, landscapeSource;
    uniform vec2 heatPoint;
    uniform vec2 foreground[12]; uniform int foregroundCount;
    uniform vec2 water[5]; uniform int waterCount;
    varying vec2 vUv;
    ${curtainReferenceShader}
    float inside(vec2 p,vec4 r){return step(r.x,p.x)*step(r.y,p.y)*step(p.x,r.x+r.z)*step(p.y,r.y+r.w);}
    float waterMask(vec2 p){
      if(waterCount<3)return 0.;float hit=0.;
      for(int i=0;i<5;i++){if(i>=waterCount)break;int j=i+1;if(j>=waterCount)j=0;
        vec2 a=water[i],b=water[j];
        if((a.y>p.y)!=(b.y>p.y) && p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=1.-hit;
      }return hit;
    }
    float foregroundMask(vec2 p){
      if(foregroundCount<3)return 0.;float hit=0.;
      for(int i=0;i<12;i++){if(i>=foregroundCount)break;int j=i+1;if(j>=foregroundCount)j=0;
        vec2 a=foreground[i],b=foreground[j];
        if((a.y>p.y)!=(b.y>p.y) && p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=1.-hit;
      }return hit;
    }
    void main(){
      vec2 p=vec2(vUv.x,1.-vUv.y),uv=vUv;
      // Fill the window opening from the existing landscape, without an extra texture.
      if(landscapeSource.z>0. && inside(p,windowRect)>.5){
        vec2 q=(p-windowRect.xy)/windowRect.zw;
        vec2 samplePoint=landscapeSource.xy+q*landscapeSource.zw;
        uv=vec2(samplePoint.x,1.-samplePoint.y);
      }
      vec2 landscapeUv=uv;
      if(windStrength>0.){
        vec2 vegetation=texture2D(foliageMap,landscapeUv).rg;
        // Broad, slow gusts keep neighbouring branches moving together.
        // Existing masks anchor trunks and exclude architecture and mountains.
        float gust=.72*sin(time*.43)+.20*sin(time*.71+.8)+.08*sin(time*1.13+1.7);
        float canopy=sin(time*.57+p.x*5.+p.y*2.);
        float tips=sin(time*1.6+p.x*18.+p.y*6.);
        vec2 shift=vec2(1.65*gust+.35*canopy+.08*tips,
                        .16*sin(time*.43+.5))*vegetation.r;
        shift+=vec2(.16*gust,.025*tips)*vegetation.g;
        vec2 candidate=landscapeUv+shift/vec2(1672.,941.);
        // Also guard the sampled position: never pull masonry across a mask edge.
        vec2 destination=texture2D(foliageMap,candidate).rg;
        float guard=smoothstep(0.,.04,max(destination.r,destination.g));
        uv=mix(landscapeUv,candidate,guard*windStrength);
      }
      float wet=waterMask(p);
      uv.x+=wet*.0007*sin(p.y*170.+time*1.3);uv.y+=wet*.0005*sin(p.x*140.+time*.9);
      vec3 onColor=texture2D(dayMap,uv).rgb,offColor=texture2D(offMap,uv).rgb;
      vec3 color=mix(offColor,onColor,overview>.5?naturalLight:lightLevel);
      if(detailStrength>0.){
        vec2 d=vec2(1./1672.,1./941.);
        vec3 neighbours=vec3(0.);
        for(int i=0;i<4;i++){
          vec2 o=i==0?vec2(d.x,0.):i==1?vec2(-d.x,0.):i==2?vec2(0.,d.y):vec2(0.,-d.y);
          neighbours+=mix(texture2D(offMap,uv+o).rgb,texture2D(dayMap,uv+o).rgb,naturalLight);
        }
        // Mild, bounded sharpening only during magnification, no invented detail.
        color+=clamp(color-neighbours*.25,vec3(-.04),vec3(.04))*detailStrength;
      }
      if(overview<.5){
        float closed=1.-(1.-motors.x)*(1.-motors.y*.75)*(1.-motors.z*.7);
        color*=1.-closed*(.28+(1.-lightLevel)*.42);
        color*=.42+.58*naturalLight+.32*lightLevel*(1.-naturalLight);
        if(windowRect.z>0. && inside(p,windowRect)>.5 && foregroundMask(p)<.5){
          vec2 q=(p-windowRect.xy)/windowRect.zw;
          // Shutter slats, woven blind, pleated curtain; movements use room motor feedback.
          if(q.y<motors.x){float slat=.29+.035*sin(q.y*235.);color=vec3(slat)*(.45+.55*max(lightLevel,naturalLight));}
          if(q.y<motors.y){
            // Matte woven roller fabric: low-contrast fibres, soft tension and weighted hem.
            float thread=.003*sin(p.x*7100.+.7*sin(p.y*271.))+.002*sin(p.y*6200.+sin(p.x*193.));
            float grain=.008*sin(p.x*293.+p.y*157.)*sin(p.y*347.-p.x*119.);
            float tension=.012*sin(q.x*9.+.3)*sin(q.y*5.);
            float edgeShade=.035*(exp(-q.x*55.)+exp(-(1.-q.x)*55.));
            float bottom=motors.y-q.y;
            float hem=.045*exp(-bottom*230.)-.018*exp(-pow((bottom-.009)*260.,2.));
            float fabric=.84+thread+grain+tension-edgeShade-hem;
            color=vec3(.66,.625,.55)*fabric*(.5+.5*max(lightLevel,naturalLight));
          }
          if(curtainReference<.5 && (q.x<motors.z*.5||q.x>1.-motors.z*.5)){
            // Linen panels: irregular broad folds, soft valleys and subtle woven fibres.
            float sideX=min(q.x,1.-q.x), panelWidth=max(.001,motors.z*.5);
            float u=sideX/panelWidth;
            float phase=u*43.+.65*sin(u*13.+.6)+.22*sin(u*29.)+q.y*q.y*.32*sin(u*17.);
            float fold=.5+.5*cos(phase);
            float shade=.68+.24*smoothstep(.08,.95,fold)-.07*pow(1.-fold,3.);
            float fibres=.007*sin(p.x*8500.+sin(p.y*173.))+.005*sin(p.y*6900.+sin(p.x*131.));
            float mottling=.013*sin(p.x*247.+p.y*137.)*sin(p.y*329.-p.x*97.);
            float edge=1.-.12*smoothstep(.94,1.,u);
            color=vec3(.64,.59,.50)*(shade+fibres+mottling)*edge*(.5+.5*max(lightLevel,naturalLight));
          }
        }
        if(curtainReference>.5 && curtainReady>.5 && foregroundMask(p)<.5)color=referenceCurtain(color,p);
        if(steam>0. && inside(p,steamRect)>.5){float mist=.5+.5*sin(p.y*22.+time*.4+sin(p.x*35.+time*.25));color=mix(color,vec3(.72),steam*(.05+.09*mist));}
        color+=vec3(.18,.035,.005)*heat*exp(-distance(p,heatPoint)*55.);
        // Subtle room air movement, never random simulated feedback.
        float flow=exp(-pow((p.x-.91)*35.,2.))*exp(-pow((p.y-.75)*8.,2.));
        color+=mix(vec3(.015,.035,.06),vec3(.055,.025,.008),heating)*hvac*flow*(.6+.4*sin(time*3.+p.y*80.));
      }
      color+=wet*vec3(.01,.018,.02)*(.5+.5*sin(p.x*210.+p.y*150.+time));
      gl_FragColor=vec4(color,opacity);
      #include <colorspace_fragment>
    }`;
  function layer() {
    const uniforms = {dayMap:{value:null},offMap:{value:null},opacity:{value:1},lightLevel:{value:1},time:{value:0},naturalLight:{value:1},overview:{value:0},audioLevel:{value:0},hvac:{value:0},heating:{value:0},steam:{value:0},heat:{value:0},motors:{value:new T.Vector3()},foreground:{value:Array.from({length:12},()=>new T.Vector2())},foregroundCount:{value:0},windowRect:{value:new T.Vector4()},landscapeSource:{value:new T.Vector4()},steamRect:{value:new T.Vector4()},heatPoint:{value:new T.Vector2()},water:{value:Array.from({length:5},()=>new T.Vector2())},waterCount:{value:0}};
    const material = new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,side:T.DoubleSide,depthTest:false,depthWrite:false,toneMapped:false});
    const mesh = new T.Mesh(geometry,material); mesh.frustumCulled=false; scene.add(mesh);
    const backgroundMaterial=new T.MeshBasicMaterial({color:0x101719,side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
    const background=new T.Mesh(geometry,backgroundMaterial);background.frustumCulled=false;scene.add(background);
    const tvMaterial=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
    const tv=new T.Mesh(geometry,tvMaterial);tv.frustumCulled=false;scene.add(tv);
    return {mesh,tv,material,tvMaterial,uniforms,background,backgroundMaterial};
  }
  const layers=[layer(),layer()];
  for(const l of layers){
    l.uniforms.foliageMap={value:emptyWind};
    l.uniforms.windStrength={value:0};
    l.uniforms.detailStrength={value:0};
    l.uniforms.curtainMap={value:emptyWind};
    l.uniforms.curtainReference={value:0};
    l.uniforms.curtainReady={value:0};
    l.uniforms.curtainRect={value:new T.Vector4(...CURTAIN_REFERENCE_RECT)};
    l.uniforms.curtainMotion={value:0};
    l.uniforms.curtainRows={value:drapeState.rows};
    l.uniforms.curtainSpeeds={value:drapeState.speeds};
    l.uniforms.curtainCarriers={value:drapeState.carriers};
    l.uniforms.curtainFolds={value:drapeState.folds};
    l.uniforms.curtainSway={value:new T.Vector2()};
  }
  new T.TextureLoader().load(new URL('./villa-photo/overview-foliage-mask.png',import.meta.url).href,texture=>{
    if(disposed){texture.dispose();return;}
    texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
    texture.colorSpace=T.NoColorSpace;windMap=texture;windReady=true;
    layers.forEach(l=>{l.uniforms.foliageMap.value=texture;});
  },undefined,()=>{console.warn('[Villa photo] masque végétation indisponible, décor fixe conservé');});
  function url(id,suffix) {
    if(id===1)return new URL(`./salon-photo/salon-${suffix==='off'?'off':'on'}.png`,import.meta.url).href;
    return new URL(`./villa-photo/${PHOTO_ROOMS[id].key}${suffix==='off'?'-off':''}.jpg`,import.meta.url).href;
  }
  function load(id) {
    if(id===CURTAIN_REFERENCE_ROOM)ensureCurtain();
    if(cache.has(id))return Promise.resolve(cache.get(id));
    if(pending.has(id))return pending.get(id);
    if(failures.has(id))return Promise.resolve(null);
    const loader=new T.TextureLoader();
    const hasWindowWind=id!==0&&id!==8&&id!==16;
    const maskPromise=hasWindowWind?loader.loadAsync(new URL(`./villa-photo/${PHOTO_ROOMS[id].key}-foliage-mask.png`,import.meta.url).href).then(texture=>{
      texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;texture.colorSpace=T.NoColorSpace;return texture;
    }).catch(()=>{console.warn('[Villa photo] feuillage fixe, masque indisponible',id);return null;}):Promise.resolve(null);
    const promise=Promise.all([Promise.allSettled(['on','off'].map(async suffix=>{
      const texture=await loader.loadAsync(url(id,suffix));texture.colorSpace=T.SRGBColorSpace;
      texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;return texture;
    })),maskPromise]).then(async ([results,foliage])=>{
      const textures=results.filter(r=>r.status==='fulfilled').map(r=>r.value);
      if(disposed||textures.length!==2){textures.forEach(t=>t.dispose());foliage?.dispose();if(!disposed){failures.add(id);console.warn('[Villa photo] décor indisponible',id);}return null;}
      try{await Promise.all([...textures,...(foliage?[foliage]:[])].map(prepare));}
      catch(error){textures.forEach(t=>t.dispose());foliage?.dispose();if(!disposed)failures.add(id);return null;}
      if(disposed){textures.forEach(t=>t.dispose());foliage?.dispose();return null;}
      const entry={id,on:textures[0],off:textures[1],foliage,used:++serial};cache.set(id,entry);trim();return entry;
    }).finally(()=>pending.delete(id));pending.set(id,promise);return promise;
  }
  function trim() {
    const protectedIds=new Set([current?.id,previous?.id,wanted]);
    for(const entry of [...cache.values()].sort((a,b)=>a.used-b.used)){
      if(cache.size<=4)break;if(protectedIds.has(entry.id))continue;
      entry.on.dispose();entry.off.dispose();entry.foliage?.dispose();cache.delete(entry.id);
    }
  }
  function request(id) {
    wanted=PHOTO_ROOMS[id]?id:0;
    load(wanted).then(async entry=>{
      if(!entry||disposed||entry.id!==wanted||current===entry)return;
      // Travel through the exterior when changing rooms; interiors stay fixed.
      if(windEnabled&&current?.id&&entry.id){
        const destination=entry,exterior=await load(0);
        if(!exterior||disposed||destination.id!==wanted||current===destination||current?.id===0)return;
        entry=exterior;
      }
      previous=current;current=entry;entry.used=++serial;mix=previous?0:1;trim();
    });
  }
  function place(mesh,x,y,w,h){mesh.position.set(x+w/2,y+h/2,0);mesh.scale.set(w,-h,1);}
  const clamp=v=>Math.max(0,Math.min(1,Number(v)||0));
  function paint(layer,entry,alpha,order,rooms,rect,time,day,width,height){
    layer.mesh.visible=!!entry;layer.background.visible=!!entry;layer.tv.visible=false;if(!entry)return;
    place(layer.background,0,0,width,height);layer.backgroundMaterial.opacity=alpha;layer.background.renderOrder=order;
    const def=PHOTO_ROOMS[entry.id],R=rooms[entry.id],u=layer.uniforms;
    const baseFrame=rect;
    const frame=navigationFrame(baseFrame,entry.id,previous?.id,current?.id,mix,windEnabled,clickTargets.get(current?.id===0?previous?.id:current?.id));
    const {x,y,w,h,zoom}=frame;
    if(entry.id===0)lastOverviewFrame={...frame,target:clickTargets.get(current?.id===0?previous?.id:current?.id)||null};
    u.detailStrength.value=entry.id===0?Math.min(.4,Math.max(0,zoom-1)*.3):0;
    place(layer.mesh,x,y,w,h);layer.mesh.renderOrder=order+1;
    u.dayMap.value=entry.on;u.offMap.value=entry.off;u.opacity.value=alpha;u.time.value=time;
    u.naturalLight.value=day;u.overview.value=entry.id===0?1:0;
    u.curtainReference.value=curtainReference&&clothReady&&entry.id===CURTAIN_REFERENCE_ROOM?1:0;
    u.curtainReady.value=clothReady?1:0;
    u.curtainMotion.value=curtainMotion&&windEnabled?Number(curtainMotion):0;
    u.curtainSway.value.fromArray(drapeState.sway);
    u.foliageMap.value=entry.id===0?windMap:(entry.foliage||emptyWind);
    u.windStrength.value=windEnabled&&(entry.id===0?windReady:!!entry.foliage)?1:0;
    const level=R?R.renderLevels.reduce((a,v)=>a+v,0)/Math.max(1,R.renderLevels.length):1;
    u.lightLevel.value=level;
    u.motors.value.set(clamp(R?.shades?.volet?.pos),clamp(R?.shades?.store?.pos),clamp(R?.shades?.rideau?.pos));
    u.windowRect.value.fromArray(def.window||[0,0,0,0]);
    u.foregroundCount.value=def.foreground?.length||0;def.foreground?.forEach((p,i)=>u.foreground.value[i].fromArray(p));
    u.landscapeSource.value.fromArray(def.landscapeSource||[0,0,0,0]);
    u.waterCount.value=def.water?.length||0;def.water?.forEach((p,i)=>u.water.value[i].fromArray(p));
    u.steamRect.value.fromArray(def.steam||[0,0,0,0]);u.heatPoint.value.fromArray(def.heat||[0,0]);
    u.steam.value=R?.wellness?.hammamOn?clamp((R.wellness.humidity||50)/100):0;
    u.heat.value=R?.wellness?.saunaOn?1:0;
    const audio=R?.audio;
    u.audioLevel.value=audio&&(audio.source>0||audio.music)&&!audio.mute&&!(audio.paused&&!audio.music)?clamp(audio.music?audio.mediaVolume:audio.volume):0;
    u.hvac.value=R?.hvac?.enabled?1:0;u.heating.value=R?.hvac?.thermo.st.chauffe?1:0;
    if(def.tv&&R?.tv?.source>0){
      const [tx,ty,tw,th]=def.tv,screenW=Math.min(tw*w,th*h*16/9),screenH=screenW*9/16;
      place(layer.tv,x+tx*w+(tw*w-screenW)/2,y+ty*h+(th*h-screenH)/2,screenW,screenH);
      layer.tv.visible=true;layer.tv.renderOrder=order+2;layer.tvMaterial.opacity=alpha;
      if(layer.tvMaterial.map!==R.tv.on.map){layer.tvMaterial.map=R.tv.on.map;layer.tvMaterial.needsUpdate=true;}
    }
    if(entry===current)lastState={camera:{moving:frame.moving,zoom,x,y,w,h},room:entry.id,name:def.name,level,motors:u.motors.value.toArray(),source:R?.tv?.source||0,paused:!!R?.tv?.screen.st.paused,hvac:u.hvac.value,steam:u.steam.value,heat:u.heat.value};
  }
  request(0);
  return {
    setCurtainReference(enabled){curtainReference=!!enabled;if(curtainReference)ensureCurtain();},
    setCurtainMotion(mode){curtainMotion=mode===true?1:mode===false?0:Math.max(0,Math.min(2,Number(mode)||0));},
    setClickTarget(id,point){clickTargets.set(id,[...point]);},
    render(rooms,id,rect,width,height,dt,time,day){
      const now=performance.now();
      const elapsed=lastDrapeTime===null?0:(now-lastDrapeTime)/1000;
      lastDrapeTime=now;
      drapeState=drape.advance(clamp(rooms[CURTAIN_REFERENCE_ROOM]?.shades?.rideau?.pos),elapsed,!!curtainMotion&&windEnabled&&id===CURTAIN_REFERENCE_ROOM);
      if(id!==wanted||(mix===1&&current&&current.id!==wanted))request(id);
      if(!current){request(wanted);uploadOne();return;}
      mix=Math.min(1,mix+dt/(windEnabled?navigationDuration(previous?.id,current?.id):.25));if(mix===1&&previous){previous=null;trim();}
      camera.left=0;camera.right=width;camera.top=0;camera.bottom=height;camera.updateProjectionMatrix();
      // Cover the entire backdrop, including behind the GUI, without stretching.
      const w=Math.max(width,height*1672/941),h=w*941/1672;
      lastRect={x:(width-w)/2,y:(height-h)/2,w,h};
      paint(layers[0],previous,1,0,rooms,lastRect,time,day,width,height);
      // Keep the overview visible during the first part of the approach.
      const fade=navigationOpacity(previous?.id,current?.id,mix,windEnabled,clickTargets.get(current?.id===0?previous?.id:current?.id));
      paint(layers[1],current,fade,3,rooms,lastRect,time,day,width,height);
      renderer.render(scene,camera);
      uploadOne();
    },
    metrics(){const foliageReady=current?.id===0?windReady:!!current?.foliage;return {curtainReference:{enabled:curtainReference,ready:clothReady,active:curtainReference&&clothReady&&current?.id===CURTAIN_REFERENCE_ROOM,motion:curtainMotion&&windEnabled?Number(curtainMotion):0,energy:drapeState.energy,hemLag:drapeState.rows[12]-drapeState.rows[0],carriers:[...drapeState.carriers],folds:[...drapeState.folds]},overviewFrame:lastOverviewFrame,preparation:{queued:uploads.length,preparedTextures,lastUploadMs,maxUploadMs},ready:!!current,room:current?.id,wanted,transition:mix,cacheSize:cache.size,pending:pending.size,failed:[...failures],foliage:{ready:foliageReady,enabled:windEnabled,active:foliageReady&&windEnabled},state:lastState,rect:lastRect};},
    dispose(){disposed=true;uploads.splice(0).forEach(job=>job.reject(new Error('Photo renderer disposed')));reducedMotion.removeEventListener('change',updateMotion);if(windMap!==emptyWind)windMap.dispose();if(clothMap!==emptyWind)clothMap.dispose();emptyWind.dispose();cache.forEach(e=>{e.on.dispose();e.off.dispose();e.foliage?.dispose();});cache.clear();layers.forEach(l=>{l.material.dispose();l.tvMaterial.dispose();l.backgroundMaterial.dispose();});geometry.dispose();},
  };
}
