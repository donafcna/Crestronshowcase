/* Photographic yacht navigation. Canvas 2D only: no model, Three.js or WebGL.
 * Light layers and protected water masks are prepared offline. */
(function(){
  'use strict';
  const cfg=window.FTV_CATALOG.yacht,core=window.FTV_YACHT_EXTERIOR,scenes=window.FTV_YACHT_PHOTO_SCENES,motion=window.FTV_YACHT_PHOTO_MOTION,channel='ftv-luxury/v1',origin=location.origin;
  const canvas=document.getElementById('photo'),ctx=canvas.getContext('2d',{alpha:true}),label=document.getElementById('label'),loading=document.getElementById('loading'),ambient=document.getElementById('ambient');
  const cache=new Map(),keys=['cove','spot','accent','night','pool'],levels=new Map(['all',...cfg.rooms.map(r=>r.id)].map(id=>[id,[.65,.70,.55,.20,.50]]));
  const controller=core.createController(),frozen=document.createElement('canvas'),fctx=frozen.getContext('2d');
  const state={version:'2026-11-29-photo-fullframe-2',mode:'photo',requested:'all',room:'all',loaded:false,error:null,frames:0,composites:0,loads:0,evictions:0,zoom:1,targetZoom:1,ambient:1,targetAmbient:1,tint:'#ffd7a2',displayTint:'#ffd7a2',motion:!new URLSearchParams(location.search).has('still')};
  const media=new Map(['all',...cfg.rooms.map(r=>r.id)].map(id=>[id,{source:cfg.sources[0],volume:35,playing:false,muted:false,shade:0,tv:{source:'IPTV',channel:1,power:false,playing:false,muted:false,volume:35,focus:0,app:'Apple TV'}}]));
  const mediaLabel=document.getElementById('media');let broadcast=null,broadcastPromise=null,tvRevision=0,lastTV=-Infinity;
  const drawTimes=[];let motionTime=0;
  let active=null,viewport=null,manifest=null,sequence=0,raf=0,last=0,fade=1,paused=false,held=false,pendingPresentation=null,clock=0;
  let drag=null,panX=0,panY=0,cameraX=0,cameraY=0,targetCameraX=0,targetCameraY=0;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const send=(type,data={})=>parent.postMessage({channel,project:cfg.project,type,...data},origin);
  // Follow the calibrated TV or glazing in each photograph, while keeping
  // the room centre in view. Photographs without a landmark use a centred move.
  const cameraPose=id=>{
    const exterior=id==='all', scene=scenes[id]||{};
    if(exterior)return {enterZoom:1.31,settleZoom:1.27,enterX:.045,enterY:0,settleX:.05,settleY:0};
    const points=scene.tv || scene.windows?.[0];
    const valid=Array.isArray(points) ? points.filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])) : [];
    const focal=valid.length ? valid.reduce((sum,p)=>[sum[0]+p[0]/valid.length,sum[1]+p[1]/valid.length],[0,0]) : [50,50];
    // Move towards a blend of the landmark and the centre, not an arbitrary direction.
    const sx=clamp((50-focal[0])*.00065,-.022,.022),sy=clamp((50-focal[1])*.00045,-.014,.014);
    return {enterZoom:exterior?1.03:1.12,settleZoom:exterior?1:1.055,enterX:sx*.25,enterY:sy*.25,settleX:sx,settleY:sy};
  };
  const room=()=>cfg.rooms.find(r=>r.id===state.room);
  const selection=()=>send('selection',{room:state.room,floor:room()?.floor??'all',mode:'photo',name:room()?.name||cfg.all});
  const exteriorState=()=>send('exterior-state',controller.state());
  function ready(){if(!manifest)return;send('model-ready',{rooms:cfg.rooms,floors:cfg.floors,exterior:true,presentation:true,mode:'photo'});exteriorState();}
  function schedule(){if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(draw);}
  function invalidate(){if(active)active.dirty=true;schedule();}
  function resize(){const ratio=Math.min(devicePixelRatio,1.5);canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';fade=1;schedule();}
  function release(entry){entry.cancelled=true;entry.controller.abort();for(const b of entry.bitmaps||[])b.close();entry.mask?.close();entry.water?.dispose();if(entry.tvFrame)entry.tvFrame.width=entry.tvFrame.height=1;entry.bitmaps=[];entry.composite.width=entry.composite.height=1;if(cache.get(entry.id)===entry)cache.delete(entry.id);state.evictions++;}
  function trim(){for(const entry of [...cache.values()].sort((a,b)=>a.used-b.used)){if(cache.size<=3)break;if(entry!==active&&entry.id!==state.requested)release(entry);}}
  async function load(id){
    let entry=cache.get(id);if(entry)return entry.promise;
    const controller=new AbortController(),composite=document.createElement('canvas');
    entry={id,controller,composite,bitmaps:[],used:++clock,dirty:true,cancelled:false,values:[...(levels.get(id)||levels.get('all'))]};cache.set(id,entry);state.loads++;
    entry.promise=(async()=>{
      const files=manifest.views[id]?.files;if(!files)throw Error('Photographie non préparée : '+id);
      const bitmaps=await Promise.all(files.map(async file=>{const response=await fetch(new URL(file,location.href),{signal:controller.signal});if(!response.ok)throw Error('Image indisponible : '+file);const bitmap=await createImageBitmap(await response.blob());if(entry.cancelled){bitmap.close();throw new DOMException('Vue remplacée','AbortError');}entry.bitmaps.push(bitmap);return bitmap;}));
      entry.bitmaps=bitmaps;composite.width=id==='all'?Math.min(1920,bitmaps[0].width):1280;composite.height=Math.round(composite.width*bitmaps[0].height/bitmaps[0].width);entry.context=composite.getContext('2d',{alpha:false});entry.shade=media.get(id).shade/100;
      if(scenes[id]?.water){const response=await fetch(`yacht-photo/masks/${id==='all'?'all-tall':id}.png`,{signal:controller.signal});if(!response.ok)throw Error('Masque de mer indisponible');const mask=await createImageBitmap(await response.blob());if(entry.cancelled){mask.close();throw new DOMException('Vue remplacée','AbortError');}entry.mask=mask;entry.water=motion.water(scenes[id],composite.width,composite.height,mask);}
      return entry;
    })().catch(error=>{release(entry);throw error;});return entry.promise;
  }
  async function select(id){
    id=String(id);if(id==='exterior')id='all';if(!manifest?.views[id])return;
    if(active?.id===id&&state.requested===id&&state.loaded){const pose=cameraPose(id);state.targetZoom=pose.settleZoom;targetCameraX=pose.settleX;targetCameraY=pose.settleY;panX=panY=0;schedule();return;}
    const token=++sequence;state.requested=id;state.error=null;loading.hidden=false;
    for(const entry of [...cache.values()])if(!entry.context&&entry.id!==id)release(entry);
    try{
      const next=await load(id);if(token!==sequence||next.cancelled)return;
      frozen.width=canvas.width;frozen.height=canvas.height;fctx.drawImage(canvas,0,0);
      held=!!active;fade=held&&!reduced.matches?0:1;active=next;next.used=++clock;next.dirty=true;
      const pose=cameraPose(id);state.room=id;state.loaded=true;state.zoom=held?pose.enterZoom:pose.settleZoom;state.targetZoom=pose.settleZoom;cameraX=held?pose.enterX:pose.settleX;cameraY=held?pose.enterY:pose.settleY;targetCameraX=pose.settleX;targetCameraY=pose.settleY;panX=panY=0;broadcast?.setActive(false);updateMedia();
      const info=cfg.rooms.find(r=>r.id===id);label.replaceChildren();const title=document.createElement('strong');title.textContent=info?.name||'M/Y Asteria · vue globale';label.append(title);const small=document.createElement('small');small.textContent=info?cfg.floors.find(f=>f.id===info.floor).name:'Vue photographique du yacht entier';label.append(small);
      ambient.style.backgroundImage='url('+JSON.stringify(new URL(manifest.views[id].files[0],location.href).href)+')';loading.hidden=true;selection();trim();schedule();
    }catch(error){if(token!==sequence||error.name==='AbortError')return;state.error=error.message;loading.textContent='Cette photographie ne peut pas être chargée.';send('model-error',{message:loading.textContent});}
  }
  // Discrete luminaires mapped to the deck edges in the overview photograph.
  function exteriorLights(g,w,h){
    const values=controller.state().levels;
    // Coordinates are traced against the visible soffits and the waterline of
    // the four-deck photograph; no evenly spaced lights are placed in the sky.
    const fixtures=[
      ['led_sundeck',[[729,482],[765,482],[807,483],[854,484],[903,485],[948,486]]],
      ['led_bridge',[[622,519],[660,519],[703,520],[748,520],[790,521],[837,522],[884,523],[931,524],[980,525],[1027,526]]],
      ['led_owner',[[581,558],[620,558],[663,558],[709,559],[754,559],[801,559],[848,559],[895,559],[942,560],[989,560],[1036,560],[1080,561]]],
      ['led_main',[[602,587],[644,587],[690,588],[737,588],[783,588],[829,588],[875,588],[920,588],[965,588],[1011,588]]],
      ['led_swim',[[431,625],[455,624],[483,623],[510,623],[538,622]]]
    ];
    const light=(px,py,color,level,underwater=false)=>{if(level<=0)return;const x=w*px/1672,y=h*py/941,r=w*(underwater?2.2:1.3)/1672;g.globalAlpha=Math.min(1,level/100);g.fillStyle=underwater?'#17abc7':'#e0aa68';g.fillRect(x-r*1.2,y-r*.55,r*2.4,r*1.1);g.fillStyle=color;g.beginPath();g.arc(x,y,r*.55,0,Math.PI*2);g.fill();};
    g.save();g.globalCompositeOperation='lighter';
    for(const [id,points] of fixtures){const color=state.displayTint==='#ffd7a2'?'#fff0ce':state.displayTint;for(const [x,y] of points)light(x,y,color,values[id]||0);}
    const underwater=[['underwater_stern',470],['underwater_stern',525],['underwater_starboard',580],['underwater_starboard',635],['underwater_starboard',690],['underwater_port',745],['underwater_port',800],['underwater_port',855],['underwater_port',910],['underwater_starboard',965],['underwater_starboard',1020],['underwater_bow',1075],['underwater_bow',1130],['underwater_bow',1185]];
    for(const [id,x] of underwater)light(x,641,'#91f5ff',values[id]||0,true);
    g.restore();
  }
  function tinted(entry,index){
    if(state.displayTint==='#ffd7a2')return entry.bitmaps[index];
    entry.tinted||={};entry.tintKeys||={};
    if(entry.tintKeys[index]!==state.displayTint){const image=entry.bitmaps[index],c=entry.tinted[index]||document.createElement('canvas');if(!entry.tinted[index]){c.width=image.width;c.height=image.height;entry.tinted[index]=c;}const g=c.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(image,0,0);g.globalCompositeOperation='multiply';g.fillStyle=state.displayTint;g.fillRect(0,0,c.width,c.height);entry.tintKeys[index]=state.displayTint;}
    return entry.tinted[index];
  }
  function compose(entry){
    const g=entry.context,w=entry.composite.width,h=entry.composite.height;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalAlpha=state.ambient*(1-entry.shade*.22);g.drawImage(entry.bitmaps[0],0,0,w,h);
    g.globalCompositeOperation='lighter';for(let i=0;i<keys.length;i++){g.globalAlpha=entry.values[i];g.drawImage(i===0||i===2||i===4?tinted(entry,i+1):entry.bitmaps[i+1],0,0,w,h);}
    if(entry.id==='all')exteriorLights(g,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';motion.shades(g,scenes[entry.id],entry.shade,w,h);entry.dirty=false;state.composites++;
  }
  function updateMedia(){const m=media.get(state.room),playing=m?.tv.power?m.tv.playing&&!m.tv.muted&&m.tv.volume>0:m?.playing&&!m.muted&&m.volume>0;mediaLabel.hidden=!m?.playing&&!m?.tv.power;mediaLabel.textContent=m?.tv.power?`${m.tv.source} · ${m.tv.playing?'Lecture':'Pause'} · ${m.tv.muted?'Muet':m.tv.volume+' %'}`:m?.playing?`${m.source} · ${m.muted?'Muet':m.volume+' %'}`:'';mediaLabel.classList.toggle('playing',!!playing);mediaLabel.style.setProperty('--level',String((m?.tv.power?m.tv.volume:m?.volume||0)/100));}
  function ensureBroadcast(){if(broadcastPromise)return;broadcastPromise=import('../showcases/villa-stark/tv-broadcast.js?v=2026-11-29-football-20s').then(module=>{broadcast=module.createTVBroadcast();tvRevision++;schedule();}).catch(()=>{state.mediaError='Programme TV indisponible';schedule();});}
  function paintTV(now){
    const m=media.get(active.id).tv;if(!scenes[active.id]?.tv||!m.power){broadcast?.setActive(false);return false;}
    ensureBroadcast();const fresh=!active.tvFrame||active.tvRevision!==(m.generation||0)||active.engineRevision!==tvRevision;
    if(!m.playing||reduced.matches)broadcast?.setActive(false);
    if(!fresh&&(!m.playing||reduced.matches)||!fresh&&now-lastTV<1000/24-1)return m.playing&&!reduced.matches;
    if(!active.tvFrame){active.tvFrame=document.createElement('canvas');active.tvFrame.width=640;active.tvFrame.height=360;}
    const tvFrame=active.tvFrame;
    if(broadcast){
      const source=m.source==='Apple TV'?'apple':m.channel===2?'apple':'swisscom',app=m.source==='Apple TV'?m.app:m.channel===2?'Football':'Journal';
      const frame=broadcast.render(source,now/1000,m.channel,{...m,app}),g=tvFrame.getContext('2d');
      g.fillStyle='#08131e';g.fillRect(0,0,640,360);
      try{g.drawImage(frame,0,0,640,360);}catch{g.fillStyle='#edf3f7';g.font='24px system-ui';g.fillText(m.source,24,60);}
      // No sound can leave the visual simulation, including source changes.
      for(const video of document.querySelectorAll('video')){video.muted=true;video.defaultMuted=true;video.volume=0;}
      broadcast.setActive(m.playing&&!reduced.matches&&!paused,['journal-tv','football-loop'].includes(broadcast.programme)?[broadcast.programme]:[]);
      if(!m.playing||reduced.matches){const ready=frame.readyState>=2||frame.complete||frame instanceof HTMLCanvasElement;if(!ready){setTimeout(()=>{if(active?.id===state.room){tvRevision++;schedule();}},120);}}
    }else{const g=tvFrame.getContext('2d');g.fillStyle='#08131e';g.fillRect(0,0,640,360);}
    active.tvRevision=m.generation||0;active.engineRevision=tvRevision;lastTV=now;return m.playing&&!reduced.matches&&broadcast?.programme!=='apple-tv-home';
  }
  function draw(now){
    raf=0;if(paused||document.hidden||!active)return;const started=performance.now();
    const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;const a=reduced.matches?1:1-Math.exp(-dt*11);let changed=false;
    const wanted=levels.get(active.id)||levels.get('all');
    for(let i=0;i<keys.length;i++){const delta=wanted[i]-active.values[i];if(Math.abs(delta)>.0005){active.values[i]+=delta*a;changed=true;}else active.values[i]=wanted[i];}
    const ambientDelta=state.targetAmbient-state.ambient;if(Math.abs(ambientDelta)>.0005){state.ambient+=ambientDelta*a;changed=true;}else state.ambient=state.targetAmbient;
    const shadeDelta=media.get(active.id).shade/100-active.shade;if(Math.abs(shadeDelta)>.0005){active.shade+=shadeDelta*(reduced.matches?1:1-Math.exp(-dt*2.4));changed=true;}else active.shade=media.get(active.id).shade/100;
    if(state.tint!==state.displayTint){const from=state.displayTint.match(/\w\w/g).map(v=>parseInt(v,16)),to=state.tint.match(/\w\w/g).map(v=>parseInt(v,16));state.displayTint='#'+from.map((v,i)=>{const delta=to[i]-v;return(Math.abs(delta)<2?to[i]:v+Math.sign(delta)*Math.max(1,Math.round(Math.abs(delta)*a))).toString(16).padStart(2,'0');}).join('');changed=true;}
    if(active.dirty||changed)compose(active);
    const waterMoving=!!active.water&&state.motion&&!reduced.matches;motionTime+=dt;if(waterMoving)active.water.render(active.composite,motionTime,state.composites);
    const tvMoving=paintTV(now);
    const zoomDelta=state.targetZoom-state.zoom;if(Math.abs(zoomDelta)>.0001){state.zoom+=zoomDelta*(reduced.matches?1:1-Math.exp(-dt*2.6));changed=true;}else state.zoom=state.targetZoom;
    const cameraEase=reduced.matches?1:1-Math.exp(-dt*2.25);
    const cameraDelta=Math.abs(targetCameraX-cameraX)+Math.abs(targetCameraY-cameraY);
    if(cameraDelta>.00005){cameraX+=(targetCameraX-cameraX)*cameraEase;cameraY+=(targetCameraY-cameraY)*cameraEase;changed=true;}else{cameraX=targetCameraX;cameraY=targetCameraY;}
    fade=reduced.matches?1:Math.min(1,fade+dt/.65);const alpha=ease(fade),ratio=canvas.width/innerWidth,v=viewport||{x:0,y:0,w:innerWidth,h:innerHeight};
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);if(held&&fade<1){ctx.globalAlpha=1;ctx.drawImage(frozen,0,0,canvas.width,canvas.height);}
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.save();ctx.beginPath();ctx.rect(v.x,v.y,v.w,v.h);ctx.clip();
    const aspect=active.composite.width/active.composite.height, overview=active.id==='all';
    const baseW=Math.max(v.w,v.h*aspect),baseH=baseW/aspect,w=baseW*state.zoom,h=baseH*state.zoom;
    const x=clamp(v.x+(v.w-w)/2+cameraX*v.w+panX,v.x+v.w-w,v.x),y=clamp(v.y+(v.h-h)/2+cameraY*v.h+panY,v.y+v.h-h,v.y);ctx.globalAlpha=alpha;
    ctx.drawImage(active.composite,x,y,w,h);
    if(waterMoving)ctx.drawImage(active.water.surface,x,y+active.water.top/active.water.fullHeight*h,w,active.water.surface.height/active.water.fullHeight*h);
    if(scenes[active.id]?.tv&&media.get(active.id).tv.power&&active.tvFrame){ctx.save();ctx.translate(x,y);ctx.scale(w/active.composite.width,h/active.composite.height);motion.project(ctx,active.tvFrame,scenes[active.id].tv,active.composite.width,active.composite.height);ctx.restore();}
    ctx.restore();ctx.globalAlpha=1;
    state.rect={x,y,w,h};state.frames++;label.style.left=(v.x+v.w/2)+'px';label.style.bottom=Math.max(12,innerHeight-v.y-v.h+10)+'px';
    if(pendingPresentation){const id=pendingPresentation;pendingPresentation=null;requestAnimationFrame(()=>send('presentation-ready',{requestId:id,mode:'photo'}));}
    drawTimes.push(performance.now()-started);if(drawTimes.length>240)drawTimes.shift();
    if(fade<1||Math.abs(zoomDelta)>.0001||cameraDelta>.00005||changed||active.dirty||waterMoving||tvMoving)schedule();
  }
  function lighting(values,scope='all'){
    const targets=scope==='all'?[...levels.values()]:[levels.get(String(scope))].filter(Boolean);
    for(const target of targets)keys.forEach((key,i)=>{if(Number.isFinite(values[key]))target[i]=clamp(values[key]/100,0,1);});invalidate();
  }
  function scene(key,scope='all'){
    const preset=cfg.presets.find(p=>p.id===key);if(!preset)return;lighting(preset.values,scope);state.targetAmbient=({cruise:1,sunset:.78,dinner:.52,night:.27})[key];invalidate();
  }
  function exterior(command){
    if(command?.action==='automatic')controller.setAutomatic(command.value);
    if(command?.action==='level')controller.setLevel(command.id,command.value);
    if(command?.action==='preset')controller.setPreset(command.key);
    exteriorState();invalidate();
  }
  const api={
    project:cfg.project,catalog:cfg.rooms,floors:cfg.floors,select,overview:()=>select('all'),
    level(id){const preferred={'0':'0','1':'11','2':'20','3':'28','4':'35'};select(id==='all'?'all':preferred[id]||'all');},
    lighting,scene,exterior,
    audio(value,scope='all'){const targets=scope==='all'?[...media.values()]:[media.get(String(scope))].filter(Boolean);for(const m of targets)for(const k of ['source','playing','muted','volume'])if(value[k]!==undefined)m[k]=k==='volume'?clamp(Number(value[k])||0,0,100):k==='source'?String(value[k]):value[k]===true;updateMedia();schedule();},
    blinds(position,scope='all'){const n=typeof position==='number'?position:({open:0,half:50,closed:100})[position];if(!Number.isFinite(n))return;for(const [id,m] of media)if((scope==='all'||id===String(scope))&&(scenes[id]?.windows||scenes[id]?.portholes))m.shade=clamp(n,0,100);invalidate();},
    video(value,scope=state.room){for(const [id,m]of media)if((scope==='all'||id===String(scope))&&scenes[id]?.tv){const changed=['source','channel','focus','app'].some(k=>value[k]!==undefined&&value[k]!==m.tv[k])||value.power===true&&!m.tv.power;for(const k of ['source','channel','power','playing','muted','volume','focus','app'])if(value[k]!==undefined)m.tv[k]=value[k];if(changed)m.tv.generation=(m.tv.generation||0)+1;}updateMedia();schedule();},
    motion(on){state.motion=on===true;schedule();},
    pick(x,y){const r=state.rect;if(!r||x<r.x||y<r.y||x>r.x+r.w||y>r.y+r.h)return;const p=[(x-r.x)/r.w*100,(y-r.y)/r.h*100],s=scenes[state.room];const inside=quad=>{let found=false;for(let i=0,j=quad.length-1;i<quad.length;j=i++){const a=quad[i],b=quad[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])found=!found;}return found;};if(s?.tv&&inside(s.tv))send('control-focus',{tab:'video',room:state.room});else if(!s?.shadeProtect?.some(inside)&&(s?.windows?.some(inside)||s?.portholes?.some(([x,y,rx,ry])=>((p[0]-x)/rx)**2+((p[1]-y)/ry)**2<=1)))send('control-focus',{tab:'light',panel:2,room:state.room});},
    color(hex){if(/^#[\da-f]{6}$/i.test(hex)){state.tint=hex;invalidate();}},
    zoom(delta){if(delta>0)select('all');else select(state.room==='all'?'11':state.room);},
    dolly(factor){state.targetZoom=clamp(state.targetZoom/factor,1,1.45);schedule();},
    environmentTime(seconds){const old=controller.state();controller.tick(seconds);const next=controller.state();if(JSON.stringify(old.levels)!==JSON.stringify(next.levels)){exteriorState();if(active?.id==='all')invalidate();}},
    allLights(on){lighting(Object.fromEntries(keys.map(k=>[k,on?100:0])));for(const circuit of core.circuits)controller.setLevel(circuit.id,on?100:0);exteriorState();invalidate();},
    visibility(on){paused=!on;if(!on)broadcast?.setActive(false);if(on){last=0;schedule();}},
    viewport(v){if(v&&['x','y','w','h'].every(k=>Number.isFinite(v[k]))&&v.w>0&&v.h>0){viewport={...v};resize();}},
    present(v,id){api.viewport(v);pendingPresentation=id;schedule();},
    state:()=>({...state,floor:room()?.floor??'all'}),
    metrics:()=>({...state,settled:state.room===state.requested&&fade===1&&Math.abs(state.zoom-state.targetZoom)<.001&&Math.abs(targetCameraX-cameraX)+Math.abs(targetCameraY-cameraY)<.00005,fade,levels:[...(active?.values||[])],wanted:[...(levels.get(active?.id)||[])],image:manifest?.views[state.room]?.files[0],viewport,exterior:controller.state(),cache:[...cache.keys()],renderer:'canvas2d',models:0,webgl:false,views:manifest?Object.keys(manifest.views).length:0,waterFrames:active?.water?.frames||0,paused,hidden:document.hidden,reduced:reduced.matches,waterReady:!!active?.water,media:structuredClone(media.get(state.room)),shade:active?.shade||0,drawMs:drawTimes.length?{mean:drawTimes.reduce((a,b)=>a+b,0)/drawTimes.length,p95:[...drawTimes].sort((a,b)=>a-b)[Math.floor(drawTimes.length*.95)]}:null}),
    capture(){send('capture',{data:canvas.toDataURL('image/jpeg',.9)});}
  };
  window.__ftvModel=api;window.__ftvPhoto=api;
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.origin!==origin)return;const m=event.data;if(m?.channel!==channel||m.project!==cfg.project)return;
    switch(m.type){case'hello':ready();break;case'pick':api.pick(m.x,m.y);break;case'audio':api.audio(m.value||{},m.scope);break;case'blinds':api.blinds(m.position,m.scope);break;case'video':api.video(m.value||{},m.scope);break;case'present':api.present(m.viewport,m.requestId);break;case'viewport':api.viewport(m.viewport);break;case'select':select(m.id);break;case'overview':api.overview();break;case'level':api.level(m.id);break;case'lighting':lighting(m.values||{},m.scope||'all');break;case'scene':scene(m.key,m.scope||'all');break;case'color':api.color(m.value);break;case'exterior':exterior(m.command);break;case'environment-time':api.environmentTime(m.seconds);break;case'visibility':api.visibility(m.visible!==false);break;case'zoom':api.zoom(m.delta);break;case'all-lights':api.allLights(m.on===true);break;case'resize':resize();break;case'capture':api.capture();break;}
  });
  canvas.addEventListener('pointerdown',event=>{send('user-activity');drag={x:event.clientX,y:event.clientY,px:panX,py:panY};canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',event=>{if(!drag||state.targetZoom<=1)return;const v=viewport||{w:innerWidth,h:innerHeight};panX=clamp(drag.px+event.clientX-drag.x,-v.w*(state.zoom-1)/2,v.w*(state.zoom-1)/2);panY=clamp(drag.py+event.clientY-drag.y,-v.h*(state.zoom-1)/2,v.h*(state.zoom-1)/2);schedule();});
  canvas.addEventListener('pointerup',event=>{if(drag&&Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<4)api.pick(event.clientX,event.clientY);drag=null;});canvas.addEventListener('pointercancel',()=>{drag=null;});
  // Embedded tablet/desktop views have no parent background clock. They keep
  // the same exterior cycle without painting an idle interior on every tick.
  let ownTimer=0,ownSeconds=0,ownLast=performance.now();
  function startClock(){if(ownTimer||new URLSearchParams(location.search).has('background'))return;ownLast=performance.now();ownTimer=setInterval(()=>{const now=performance.now();if(!paused&&!document.hidden){ownSeconds+=(now-ownLast)/1000;api.environmentTime(ownSeconds);}ownLast=now;},350);}
  startClock();window.addEventListener('pageshow',startClock);
  reduced.addEventListener('change',()=>{last=0;schedule();});document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)broadcast?.setActive(false);schedule();});window.addEventListener('pagehide',()=>{broadcast?.dispose();clearInterval(ownTimer);ownTimer=0;});window.addEventListener('resize',resize);resize();
  fetch('yacht-photo/manifest.json').then(r=>{if(!r.ok)throw Error('Catalogue photographique indisponible');return r.json();}).then(async data=>{manifest=data;await select('all');ready();}).catch(error=>{state.error=error.message;loading.textContent=error.message;send('model-error',{message:error.message});});
})();
