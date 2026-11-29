(() => {
  'use strict';
  const profiles={
    Living:['-.70%','.35%','.72%','-.25%','1.028','1.064','30s'],
    Dining:['-.45%','-.18%','.62%','.28%','1.031','1.062','28s'],
    Kitchen:['.48%','.30%','-.50%','-.22%','1.030','1.058','27s'],
    Office:['-.62%','.24%','.46%','-.31%','1.032','1.061','29s'],
    Cinema:['.32%','-.24%','-.38%','.21%','1.029','1.054','31s'],
    Fitness:['-.44%','.26%','.51%','-.22%','1.032','1.060','27s'],
    Entry:['.42%','.20%','-.42%','-.25%','1.029','1.056','30s'],
    Master:['-.56%','-.22%','.58%','.24%','1.031','1.063','32s'],
    Bedroom:['.48%','.22%','-.46%','-.20%','1.030','1.059','29s'],
    Pool:['-.38%','.18%','.46%','-.24%','1.028','1.055','30s']
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function setRoom(view,id){
    const camera=view.querySelector('.rv-camera');if(!camera)return;
    const p=profiles[id]||profiles.Living;
    ['--camera-x0','--camera-y0','--camera-x1','--camera-y1','--camera-s0','--camera-s1','--camera-duration'].forEach((key,i)=>camera.style.setProperty(key,p[i]));
    camera.classList.remove('is-moving');
    if(!reduced.matches){void camera.offsetWidth;camera.classList.add('is-moving');}
    view.dataset.cameraRoom=id;view.dataset.cameraMotion=reduced.matches?'reduced':'dolly';
  }
  function transition(view){
    view.querySelectorAll('.rv-camera-outgoing').forEach(el=>el.remove());
    if(reduced.matches)return;
    const source=view.querySelector('.rv-camera');if(!source)return;
    const clone=source.cloneNode(true);
    clone.querySelectorAll('canvas').forEach((canvas,i)=>{const original=source.querySelectorAll('canvas')[i];try{canvas.getContext('2d').drawImage(original,0,0);}catch{}});
    clone.classList.remove('is-moving');clone.classList.add('rv-camera-outgoing');clone.style.transform=getComputedStyle(source).transform;
    view.insertBefore(clone,source.nextSibling);
    requestAnimationFrame(()=>clone.classList.add('is-leaving'));
    setTimeout(()=>clone.remove(),1400);
  }
  function exterior(){const stage=document.querySelector('#houseStage');if(stage)stage.dataset.cameraMotion=reduced.matches?'false':'true';}
  reduced.addEventListener('change',()=>{exterior();const view=document.querySelector('#roomView');if(view?.dataset.cameraRoom)setRoom(view,view.dataset.cameraRoom);});
  window.JEWEL_CAMERA={setRoom,transition,profiles};
  exterior();
})();
