/* Brume photographique : variation de transmission, sans déplacer le relief. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const panel=new URLSearchParams(location.search).get('mode')==='panel';
 const box={x:1100,y:270,w:510,h:160},CW=408,CH=128;
 let canvas,original,clear,alpha,output,context,visible=false,timer=0,elapsed=0,last=0;
 function density(seconds,u,v){
  const phase=seconds*Math.PI*2/80+(u-.5)*.6;
  const n=.5+.5*Math.cos(phase);
  return Math.max(0,Math.min(1,n*n*(3-2*n)+.035*Math.sin(seconds*Math.PI*2/107+u*5+v*2)));
 }
 function prepare(stage){
  canvas=document.createElement('canvas');canvas.width=CW;canvas.height=CH;canvas.className='stark-mist';canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',left:box.x/1672*100+'%',top:box.y/941*100+'%',width:box.w/1672*100+'%',height:box.h/941*100+'%',pointerEvents:'none',zIndex:'0'});
  stage.insertBefore(canvas,stage.querySelector('.win'));
  context=canvas.getContext('2d');
  const photo=new Image();photo.src='assets/original/hero-on.webp';
  photo.onload=()=>{
   context.drawImage(photo,box.x,box.y,box.w,box.h,0,0,CW,CH);
   original=context.getImageData(0,0,CW,CH);clear=new Float32Array(original.data.length);output=context.createImageData(CW,CH);
   const mask=document.createElement('canvas');mask.width=CW;mask.height=CH;const m=mask.getContext('2d');
   m.scale(CW/box.w,CH/box.h);m.translate(-box.x,-box.y);m.filter='blur(6px)';m.fillStyle='white';
   const points=[[1105,274],[1340,274],[1460,289],[1595,318],[1595,426],[1499,424],[1494,357],[1258,303],[1210,314],[1117,285]];
   m.beginPath();points.forEach(([x,y],i)=>i?m.lineTo(x,y):m.moveTo(x,y));m.closePath();m.fill();
   m.filter='none';m.globalCompositeOperation='destination-in';m.fill();
   alpha=m.getImageData(0,0,CW,CH).data;
   const d=original.data;
   for(let k=0;k<d.length;k+=4){
    // Exclude warm foliage and neutral trunks; only the blue atmospheric veil
    // receives the transmission change. Geometry and texture stay registered.
    const blue=Math.max(0,Math.min(1,(d[k+2]-d[k+1]-3)/9))*Math.max(0,Math.min(1,(d[k+2]-d[k]-12)/18));
    const haze=Math.max(0,Math.min(1,(d[k]/Math.max(1,d[k+2])-.45)/.22))*Math.max(0,Math.min(1,(d[k+1]-65)/25));
    const a=alpha[k+3]/255*blue*haze;
    alpha[k+3]=Math.round(255*a);
    for(let c=0;c<3;c++)clear[k+c]=Math.max(0,Math.min(255,(d[k+c]-[100,120,140][c]*.32)/.68));
   }
   canvas.dataset.ready='true';schedule();
  };
  photo.onerror=()=>{canvas.style.display='none';canvas.dataset.error='image';};
 }
 function draw(){
  if(!original)return;
  const now=performance.now();if(last)elapsed+=(now-last)/1000;last=now;
  const a=output.data,d=original.data;let total=0;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){
   const k=(y*CW+x)*4,f=density(elapsed,x/CW,y/CH);total+=f;
   for(let c=0;c<3;c++)a[k+c]=clear[k+c]+(d[k+c]-clear[k+c])*f;
   a[k+3]=alpha[k+3];
  }
  context.putImageData(output,0,0);canvas.dataset.seconds=elapsed.toFixed(2);canvas.dataset.density=(total/(CW*CH)).toFixed(3);
 }
 function schedule(){
  const active=visible&&!document.hidden&&!reduced.matches&&!!original;
  if(canvas)canvas.style.display=visible&&!reduced.matches?'block':'none';
  if(active&&!timer){last=performance.now();draw();timer=setInterval(draw,160);}
  if(!active&&timer){clearInterval(timer);timer=0;last=0;}
 }
 document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',schedule);
 window.addEventListener('pagehide',()=>{clearInterval(timer);timer=0;});
 window.STARK_MIST={render(stage,shown){if(panel)return;visible=shown;if(shown&&!canvas&&!reduced.matches)prepare(stage);schedule();},density};
})();
