/* Photographic yacht navigation. Canvas 2D only: no model, Three.js or WebGL.
 * Light layers are prepared offline. Idle views schedule no animation frames. */
(function(){
  'use strict';
  const cfg=window.FTV_CATALOG.yacht,core=window.FTV_YACHT_EXTERIOR,channel='ftv-luxury/v1',origin=location.origin;
  const canvas=document.getElementById('photo'),ctx=canvas.getContext('2d',{alpha:true}),label=document.getElementById('label'),loading=document.getElementById('loading'),ambient=document.getElementById('ambient');
  const cache=new Map(),keys=['cove','spot','accent','night','pool'],levels=new Map(['all',...cfg.rooms.map(r=>r.id)].map(id=>[id,[.65,.70,.55,.20,.50]]));
  const controller=core.createController(),frozen=document.createElement('canvas'),fctx=frozen.getContext('2d');
  const state={version:'2026-11-29-photo-only-1',mode:'photo',requested:'all',room:'all',loaded:false,error:null,frames:0,composites:0,loads:0,evictions:0,zoom:1,targetZoom:1,ambient:1,targetAmbient:1,tint:'#ffd7a2'};
  let active=null,viewport=null,manifest=null,sequence=0,raf=0,last=0,fade=1,paused=false,held=false,pendingPresentation=null,clock=0;
  let drag=null,panX=0,panY=0;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const send=(type,data={})=>parent.postMessage({channel,project:cfg.project,type,...data},origin);
  const room=()=>cfg.rooms.find(r=>r.id===state.room);
  const selection=()=>send('selection',{room:state.room,floor:room()?.floor??'all',mode:'photo',name:room()?.name||cfg.all});
  const exteriorState=()=>send('exterior-state',controller.state());
  function ready(){if(!manifest)return;send('model-ready',{rooms:cfg.rooms,floors:cfg.floors,exterior:true,presentation:true,mode:'photo'});exteriorState();}
  function schedule(){if(!raf&&!paused&&!document.hidden)raf=requestAnimationFrame(draw);}
  function invalidate(){if(active)active.dirty=true;schedule();}
  function resize(){const ratio=Math.min(devicePixelRatio,1.5);canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio);canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';fade=1;schedule();}
  function release(entry){entry.cancelled=true;entry.controller.abort();for(const b of entry.bitmaps||[])b.close();entry.bitmaps=[];entry.composite.width=entry.composite.height=1;if(cache.get(entry.id)===entry)cache.delete(entry.id);state.evictions++;}
  function trim(){for(const entry of [...cache.values()].sort((a,b)=>a.used-b.used)){if(cache.size<=3)break;if(entry!==active&&entry.id!==state.requested)release(entry);}}
  async function load(id){
    let entry=cache.get(id);if(entry)return entry.promise;
    const controller=new AbortController(),composite=document.createElement('canvas');
    entry={id,controller,composite,bitmaps:[],used:++clock,dirty:true,cancelled:false,values:[...(levels.get(id)||levels.get('all'))]};cache.set(id,entry);state.loads++;
    entry.promise=(async()=>{
      const files=manifest.views[id]?.files;if(!files)throw Error('Photographie non préparée : '+id);
      const bitmaps=await Promise.all(files.map(async file=>{const response=await fetch(new URL(file,location.href),{signal:controller.signal});if(!response.ok)throw Error('Image indisponible : '+file);const bitmap=await createImageBitmap(await response.blob());if(entry.cancelled){bitmap.close();throw new DOMException('Vue remplacée','AbortError');}entry.bitmaps.push(bitmap);return bitmap;}));
      entry.bitmaps=bitmaps;composite.width=1280;composite.height=Math.round(1280*bitmaps[0].height/bitmaps[0].width);entry.context=composite.getContext('2d',{alpha:false});return entry;
    })().catch(error=>{release(entry);throw error;});return entry.promise;
  }
  async function select(id){
    id=String(id);if(id==='exterior')id='all';if(!manifest?.views[id])return;
    const token=++sequence;state.requested=id;state.error=null;loading.hidden=false;
    for(const entry of [...cache.values()])if(!entry.context&&entry.id!==id)release(entry);
    try{
      const next=await load(id);if(token!==sequence||next.cancelled)return;
      frozen.width=canvas.width;frozen.height=canvas.height;fctx.drawImage(canvas,0,0);
      held=!!active;fade=held&&!reduced.matches?0:1;active=next;next.used=++clock;next.dirty=true;
      state.room=id;state.loaded=true;state.zoom=held?1.025:1;state.targetZoom=1;panX=panY=0;
      const info=cfg.rooms.find(r=>r.id===id);label.replaceChildren();const title=document.createElement('strong');title.textContent=info?.name||'M/Y Asteria · vue globale';label.append(title);const small=document.createElement('small');small.textContent=info?cfg.floors.find(f=>f.id===info.floor).name:'Vue photographique du yacht entier';label.append(small);
      ambient.style.backgroundImage='url('+JSON.stringify(new URL(manifest.views[id].files[0],location.href).href)+')';loading.hidden=true;selection();trim();schedule();
    }catch(error){if(token!==sequence||error.name==='AbortError')return;state.error=error.message;loading.textContent='Cette photographie ne peut pas être chargée.';send('model-error',{message:loading.textContent});}
  }
  // Each exterior circuit owns a small cached light stamp placed on the photograph.
  const stamps=new Map();
  function stamp(color){if(stamps.has(color))return stamps.get(color);const c=document.createElement('canvas');c.width=160;c.height=80;const g=c.getContext('2d');g.translate(80,40);g.scale(2,1);const gradient=g.createRadialGradient(0,0,0,0,0,38);gradient.addColorStop(0,color+'a0');gradient.addColorStop(.25,color+'45');gradient.addColorStop(1,color+'00');g.fillStyle=gradient;g.fillRect(-40,-40,80,80);stamps.set(color,c);if(stamps.size>12)stamps.delete(stamps.keys().next().value);return c;}
  function exteriorLights(g,w,h){
    const values=controller.state().levels,anchors=manifest.exterior;
    for(const circuit of core.circuits){const a=anchors[circuit.id],amount=values[circuit.id]/100;if(!a||amount<.001)continue;g.save();g.globalAlpha=amount;g.globalCompositeOperation='lighter';
      const [x,y,radius,stretch=2]=a,color=state.tint!=='#ffd7a2'&&['signature','hospitality','party'].includes(circuit.group)?state.tint:circuit.color;g.drawImage(stamp(color),w*(x-radius*stretch),h*(y-radius),w*radius*stretch*2,h*radius*2);g.restore();
    }
  }
  function tinted(entry,index){
    if(state.tint==='#ffd7a2')return entry.bitmaps[index];
    entry.tinted||={};entry.tintKeys||={};
    if(entry.tintKeys[index]!==state.tint){const image=entry.bitmaps[index],c=entry.tinted[index]||document.createElement('canvas');if(!entry.tinted[index]){c.width=image.width;c.height=image.height;entry.tinted[index]=c;}const g=c.getContext('2d');g.globalCompositeOperation='copy';g.drawImage(image,0,0);g.globalCompositeOperation='multiply';g.fillStyle=state.tint;g.fillRect(0,0,c.width,c.height);entry.tintKeys[index]=state.tint;}
    return entry.tinted[index];
  }
  function compose(entry){
    const g=entry.context,w=entry.composite.width,h=entry.composite.height;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalAlpha=state.ambient;g.drawImage(entry.bitmaps[0],0,0,w,h);
    g.globalCompositeOperation='lighter';for(let i=0;i<keys.length;i++){g.globalAlpha=entry.values[i];g.drawImage(i===0||i===2||i===4?tinted(entry,i+1):entry.bitmaps[i+1],0,0,w,h);}
    if(entry.id==='all')exteriorLights(g,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';entry.dirty=false;state.composites++;
  }
  function draw(now){
    raf=0;if(paused||document.hidden||!active)return;
    const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;const a=reduced.matches?1:1-Math.exp(-dt*11);let changed=false;
    const wanted=levels.get(active.id)||levels.get('all');
    for(let i=0;i<keys.length;i++){const delta=wanted[i]-active.values[i];if(Math.abs(delta)>.0005){active.values[i]+=delta*a;changed=true;}else active.values[i]=wanted[i];}
    const ambientDelta=state.targetAmbient-state.ambient;if(Math.abs(ambientDelta)>.0005){state.ambient+=ambientDelta*a;changed=true;}else state.ambient=state.targetAmbient;
    if(active.dirty||changed)compose(active);
    const zoomDelta=state.targetZoom-state.zoom;if(Math.abs(zoomDelta)>.0001)state.zoom+=zoomDelta*a;else state.zoom=state.targetZoom;
    fade=reduced.matches?1:Math.min(1,fade+dt/.65);const alpha=ease(fade),ratio=canvas.width/innerWidth,v=viewport||{x:0,y:0,w:innerWidth,h:innerHeight};
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);if(held&&fade<1){ctx.globalAlpha=1;ctx.drawImage(frozen,0,0,canvas.width,canvas.height);}
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.save();ctx.beginPath();ctx.rect(v.x,v.y,v.w,v.h);ctx.clip();
    const aspect=active.composite.width/active.composite.height,baseW=Math.min(v.w,v.h*aspect),baseH=baseW/aspect,w=baseW*state.zoom,h=baseH*state.zoom;
    const x=v.x+(v.w-w)/2+panX,y=v.y+(v.h-h)/2+panY;ctx.globalAlpha=alpha;ctx.drawImage(active.composite,x,y,w,h);ctx.restore();ctx.globalAlpha=1;
    state.rect={x,y,w,h};state.frames++;label.style.left=(v.x+v.w/2)+'px';label.style.bottom=Math.max(12,innerHeight-v.y-v.h+10)+'px';
    if(pendingPresentation){const id=pendingPresentation;pendingPresentation=null;requestAnimationFrame(()=>send('presentation-ready',{requestId:id,mode:'photo'}));}
    if(fade<1||Math.abs(zoomDelta)>.0001||changed||active.dirty)schedule();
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
    color(hex){if(/^#[\da-f]{6}$/i.test(hex)){state.tint=hex;invalidate();}},
    zoom(delta){if(delta>0)select('all');else select(state.room==='all'?'11':state.room);},
    dolly(factor){state.targetZoom=clamp(state.targetZoom/factor,1,1.45);schedule();},
    environmentTime(seconds){const old=controller.state();controller.tick(seconds);const next=controller.state();if(JSON.stringify(old.levels)!==JSON.stringify(next.levels)){exteriorState();if(active?.id==='all')invalidate();}},
    allLights(on){lighting(Object.fromEntries(keys.map(k=>[k,on?100:0])));},
    visibility(on){paused=!on;if(on){last=0;schedule();}},
    viewport(v){if(v&&['x','y','w','h'].every(k=>Number.isFinite(v[k]))&&v.w>0&&v.h>0){viewport={...v};resize();}},
    present(v,id){api.viewport(v);pendingPresentation=id;schedule();},
    state:()=>({...state,floor:room()?.floor??'all'}),
    metrics:()=>({...state,settled:state.room===state.requested&&fade===1&&Math.abs(state.zoom-state.targetZoom)<.001,fade,levels:[...(active?.values||[])],wanted:[...(levels.get(active?.id)||[])],image:manifest?.views[state.room]?.files[0],viewport,exterior:controller.state(),cache:[...cache.keys()],renderer:'canvas2d',models:0,webgl:false,views:manifest?Object.keys(manifest.views).length:0}),
    capture(){send('capture',{data:canvas.toDataURL('image/jpeg',.9)});}
  };
  window.__ftvModel=api;window.__ftvPhoto=api;
  window.addEventListener('message',event=>{
    if(event.source!==parent||event.origin!==origin)return;const m=event.data;if(m?.channel!==channel||m.project!==cfg.project)return;
    switch(m.type){case'hello':ready();break;case'present':api.present(m.viewport,m.requestId);break;case'viewport':api.viewport(m.viewport);break;case'select':select(m.id);break;case'overview':api.overview();break;case'level':api.level(m.id);break;case'lighting':lighting(m.values||{},m.scope||'all');break;case'scene':scene(m.key,m.scope||'all');break;case'color':api.color(m.value);break;case'exterior':exterior(m.command);break;case'environment-time':api.environmentTime(m.seconds);break;case'visibility':api.visibility(m.visible!==false);break;case'zoom':api.zoom(m.delta);break;case'all-lights':api.allLights(m.on===true);break;case'resize':resize();break;case'capture':api.capture();break;}
  });
  canvas.addEventListener('pointerdown',event=>{send('user-activity');drag={x:event.clientX,y:event.clientY,px:panX,py:panY};canvas.setPointerCapture(event.pointerId);});
  canvas.addEventListener('pointermove',event=>{if(!drag||state.targetZoom<=1)return;const v=viewport||{w:innerWidth,h:innerHeight};panX=clamp(drag.px+event.clientX-drag.x,-v.w*(state.zoom-1)/2,v.w*(state.zoom-1)/2);panY=clamp(drag.py+event.clientY-drag.y,-v.h*(state.zoom-1)/2,v.h*(state.zoom-1)/2);schedule();});
  canvas.addEventListener('pointerup',()=>{drag=null;});canvas.addEventListener('pointercancel',()=>{drag=null;});
  document.addEventListener('visibilitychange',()=>{last=0;schedule();});window.addEventListener('resize',resize);resize();
  fetch('yacht-photo/manifest.json').then(r=>{if(!r.ok)throw Error('Catalogue photographique indisponible');return r.json();}).then(async data=>{manifest=data;await select('all');ready();}).catch(error=>{state.error=error.message;loading.textContent=error.message;send('model-error',{message:error.message});});
})();
