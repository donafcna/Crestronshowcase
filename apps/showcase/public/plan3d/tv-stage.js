import * as T from './vendor/three.module.min.js';

// Source-specific films. Never show a procedural programme while a clip loads.
export function createTVStage() {
  const files=['adventure-runway.mp4','f1-runway.mp4','football-pressing.mp4','tennis-two-angles.mp4'];
  const names=['film','race','football','tennis'];
  const blank=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1,T.RGBAFormat);
  blank.needsUpdate=true;
  const clips=new Map();let activeClip=null,currentKind=null;
  const ready=()=>activeClip && activeClip.video.readyState>=2 && !activeClip.failed;
  function prepareClip(kind){
    if(clips.has(kind))return clips.get(kind);
    const video=document.createElement('video');
    video.muted=true;video.loop=true;video.playsInline=true;video.preload='auto';
    video.src=new URL('./media/'+files[kind],import.meta.url).href;
    const texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;
    const clip={video,texture,failed:false,starting:false};
    video.addEventListener('error',()=>{clip.failed=true;});clips.set(kind,clip);return clip;
  }
  return {
    get texture(){return ready()?activeClip.texture:blank;},
    pause(){clips.forEach(c=>c.video.pause());},
    render(source,time,channel=0,paused=false){
      const kind=source-1;
      activeClip=files[kind]?prepareClip(kind):null;currentKind=names[kind]||null;
      clips.forEach(c=>{if(c!==activeClip||paused)c.video.pause();});
      if(activeClip&&!paused&&activeClip.video.paused&&!activeClip.failed&&!activeClip.starting){
        const clip=activeClip;clip.starting=true;
        clip.video.play().catch(()=>{}).finally(()=>{clip.starting=false;});
      }
      return currentKind;
    },
    metrics(){return {playback:activeClip?{time:activeClip.video.currentTime,duration:activeClip.video.duration,paused:activeClip.video.paused,ready:activeClip.video.readyState,failed:activeClip.failed,error:activeClip.video.error?.message,url:activeClip.video.currentSrc}:null,mode:ready()?'video':activeClip?.failed?'error':'loading',version:'runway-films-2',width:activeClip?.video.videoWidth||1,height:activeClip?.video.videoHeight||1,programmes:clips.size,draws:0,currentKind,venues:{}};},
    dispose(){clips.forEach(c=>{c.video.pause();c.video.removeAttribute('src');c.video.load();c.texture.dispose();});blank.dispose();}
  };
}
