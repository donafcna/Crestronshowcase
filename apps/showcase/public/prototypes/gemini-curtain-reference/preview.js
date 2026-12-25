import * as T from '../../plan3d/vendor/three.module.min.js';
import { createVillaPhoto } from '../../plan3d/villa-photo.js';

const canvas=document.querySelector('#scene');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.autoClear=false;
const photo=createVillaPhoto(renderer);
const room={renderLevels:[.8,.8,.8,.8,.8],shades:{volet:{pos:0},store:{pos:0},rideau:{pos:.5}}};
let target=.5,last=performance.now(),time=0,day=1,stopped=true,reference=2;
const closure=document.querySelector('#closure'),position=document.querySelector('#position'),loading=document.querySelector('#loading');
function setTarget(value){target=value;stopped=false;}
document.querySelector('#open').onclick=()=>setTarget(0);
document.querySelector('#close').onclick=()=>setTarget(1);
document.querySelector('#half').onclick=()=>setTarget(.5);
document.querySelector('#stop').onclick=()=>{stopped=true;target=room.shades.rideau.pos;};
closure.oninput=()=>{stopped=true;target=room.shades.rideau.pos=Number(closure.value)/100;};
const TAGS={0:'MOUVEMENT PRÉCÉDENT',1:'TISSU SOUPLE',2:'TISSU LESTÉ'};
function compare(value){
  reference=Number(value);photo.setCurtainMotion(reference);
  document.querySelectorAll('.comparison button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.motion)===reference)));
  document.querySelector('#scene-tag').textContent=TAGS[reference];
}
document.querySelectorAll('.comparison button').forEach(b=>{b.onclick=()=>compare(b.dataset.motion);});
compare(2);
function ambience(value){day=value;document.querySelector('#day').setAttribute('aria-pressed',String(value===1));document.querySelector('#night').setAttribute('aria-pressed',String(value===0));}
document.querySelector('#day').onclick=()=>ambience(1);
document.querySelector('#night').onclick=()=>ambience(0);
function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);}
const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
function animate(now){
  const interval=now-last,dt=Math.min(.05,interval/1000);last=now;time+=dt;
  const motor=room.shades.rideau;
  if(!stopped){const step=interval/4000;motor.pos+=Math.sign(target-motor.pos)*Math.min(step,Math.abs(target-motor.pos));if(motor.pos===target)stopped=true;}
  closure.value=Math.round(motor.pos*100);position.value=`${Math.round(motor.pos*100)} % fermé`;
  const r=canvas.getBoundingClientRect();renderer.clear();
  photo.render({1:room},1,null,r.width,r.height,dt,time,day);
  const state=photo.metrics();
  loading.hidden=state.room===1&&state.transition===1&&state.curtainReference.ready;
  canvas.dataset.ready=String(loading.hidden);
  canvas.dataset.position=String(motor.pos);
  canvas.dataset.reference=String(reference);
  canvas.dataset.motion=String(state.curtainReference.motion);
  canvas.dataset.energy=String(state.curtainReference.energy);
  canvas.dataset.hemLag=String(state.curtainReference.hemLag);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
window.addEventListener('pagehide',()=>{observer.disconnect();photo.dispose();renderer.dispose();},{once:true});
