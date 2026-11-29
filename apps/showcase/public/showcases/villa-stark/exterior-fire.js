/* Même feu filmé que le salon, limité au foyer dans la photographie extérieure. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let canvas,video,enabled=false,raf=0,last=0;
 function tick(ms){
  raf=0;
  if(!enabled||document.hidden||reduced.matches){video?.pause();return;}
  raf=requestAnimationFrame(tick);
  if(ms-last<1000/24||video.readyState<2)return;
  last=ms;
  const c=canvas.getContext('2d');
  c.clearRect(0,0,160,50);
  c.fillStyle='#0b0907';c.fillRect(0,0,160,50);
  c.globalCompositeOperation='screen';c.drawImage(video,0,5,160,45);
  c.globalCompositeOperation='destination-in';
  const edge=c.createLinearGradient(0,0,160,0);
  edge.addColorStop(0,'transparent');edge.addColorStop(.08,'white');edge.addColorStop(.92,'white');edge.addColorStop(1,'transparent');
  c.fillStyle=edge;c.fillRect(0,0,160,50);
  const vertical=c.createLinearGradient(0,0,0,50);
  vertical.addColorStop(0,'transparent');vertical.addColorStop(.15,'white');vertical.addColorStop(.9,'white');vertical.addColorStop(1,'transparent');
  c.fillStyle=vertical;c.fillRect(0,0,160,50);c.globalCompositeOperation='source-over';
 }
 function sync(){
  if(canvas)canvas.style.display=enabled&&!reduced.matches?'block':'none';
  if(!enabled||document.hidden||reduced.matches){video?.pause();return;}
  video.play().catch(()=>{});
  if(!raf)raf=requestAnimationFrame(tick);
 }
 document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);
 window.STARK_EXTERIOR_FIRE={render(host,active,before){
  enabled=active;
  if(!canvas&&active){
   canvas=document.createElement('canvas');canvas.width=160;canvas.height=50;canvas.className='exterior-fireplace';canvas.setAttribute('aria-hidden','true');
   // Foyer x=522,y=424,w=64,h=20 ; baie salon x=304,y=316,w=326,h=155.
   Object.assign(canvas.style,{position:'absolute',left:`${218/326*100}%`,top:`${108/155*100}%`,width:`${64/326*100}%`,height:`${20/155*100}%`,pointerEvents:'none'});
   host.insertBefore(canvas,before);
   video=document.createElement('video');video.src='assets/video/fireplace-slow-loop.mp4';video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload='metadata';
  }
  if(canvas)sync();
 }};
})();
