/* Riviera glazing, in photo percentages. Corners run TL, TR, BR, BL.
   Geometry follows the photograph, independently of the host viewport. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const PANES={
    Living:[[[0,20.8],[11.1,24.2],[11.1,53.1],[0,56.2]],[[15.7,25.1],[33.4,30.6],[33.4,50.1],[15.7,53.4]],[[36.4,31.5],[43,33.7],[43,48.2],[36.4,50]],[[47.5,35],[50.4,35.9],[50.4,46.6],[47.5,47.5]]],
    Dining:[],
    Kitchen:[[[66,25.6],[100,9.2],[100,58.7],[66,48.7]]],
    Office:[],
    Cinema:[[[19.8,24.5],[48.8,24.5],[48.8,46.7],[19.8,46.7]]],
    Fitness:[[[0,3.4],[24.6,14.2],[24.6,58.8],[0,65.1]],[[31.9,17.6],[48.9,25.3],[48.9,53.1],[31.9,56.5]],[[55.9,28.6],[58.7,30.1],[58.7,50],[55.9,51.1]],[[61.8,31.2],[64.7,32.6],[64.7,46.5],[61.8,47.7]],[[67.5,34.1],[68.3,34.4],[68.3,45.5],[67.5,45.8]],[[70.5,35.9],[71.6,36.2],[71.6,44.5],[70.5,44.8]]],
    Entry:[[[9.1,31.5],[91.3,31.5],[91.3,65.5],[9.1,65.5]]],
    Master:[[[57.4,23.4],[100,15.4],[100,52.4],[57.4,48.8]]],
    Bedroom:[[[60.7,22.6],[100,12.2],[100,58.7],[60.7,51.1]]],
    Pool:[[[0,26.7],[4.8,30],[4.8,77.7],[0,80.3]],[[5.6,30.6],[10.3,33.5],[10.3,75.8],[5.6,77.5]]]
  };
  // Registered on the inner rubber seals, in source-photo pixels. Rounded
  // glass clips also contain the hem, keeping fabric off the woodwork.
  const DINING_GLASS=[
    {quad:[[1066.7,254.4],[1140,237.7],[1140,440.4],[1066.7,430.5]],outline:'M1069 253.9L1140 237.7V440.4L1068.7 430.8Q1066.4 430.5 1066.4 427.8V257.5Q1066.4 254.6 1069 253.9Z'},
    {quad:[[1199.3,227],[1333,190.4],[1333,476.3],[1199.3,451.3]],outline:'M1209 224.3L1333 190.4V476.3L1207 452.75Q1199.3 451.3 1199.3 442V242Q1199.3 228 1209 224.3Z'},
    {quad:[[1422.8,172],[1672,104.8],[1672,548.4],[1422.8,494.4]],outline:'M1438 167.9L1672 104.8V548.4L1436 497.2Q1422.8 494.4 1422.8 479V193Q1422.8 172 1438 167.9Z'}
  ];
  PANES.Dining=DINING_GLASS.map(({quad})=>quad.map(([x,y])=>[x/16.72,y/9.41]));
  PANES.Office=[[[460.5,176.5],[1558,176.5],[1558,482],[460.5,482]].map(([x,y])=>[x/16.72,y/9.41])];
  const GLASS_OUTLINES={Dining:DINING_GLASS.map(p=>p.outline),Office:['M482 176.5H1537.5C1548.822 176.5 1558 185.678 1558 197V461.5C1558 472.822 1548.822 482 1537.5 482H482C470.126 482 460.5 472.374 460.5 460.5V198C460.5 186.126 470.126 176.5 482 176.5Z']};
  // Silhouettes in front of the glazing, not broad rectangles around objects.
  const FOREGROUND={

    Pool:'M0 80V44L1 43L1.6 47L3 43L3.7 48L5 45L5.3 51L7 49L6.7 55L8 53L7.8 60L9 58L8 65L9 68L8 73L8 80Z'
  };
  const CURTAINS=new Set(['Living','Dining','Master','Bedroom']);
  const nodes=(name,attrs={})=>{const e=document.createElementNS(NS,name);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);return e;};
  const project=(q,u,v)=>{
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1,g=Math.abs(den)>1e-9?(dx3*dy2-dx2*dy3)/den:0,h=Math.abs(den)>1e-9?(dx1*dy3-dx3*dy1)/den:0,d=g*u+h*v+1;
    return [((x1-x0+g*x1)*u+(x3-x0+h*x3)*v+x0)/d,((y1-y0+g*y1)*u+(y3-y0+h*y3)*v+y0)/d];
  };
  const points=p=>p.map(([x,y])=>`${x*16.72},${y*9.41}`).join(' ');
  function textileYarns(){
    let seed=7391;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    let yarns='';
    for(let y=1;y<80;y+=1.65+random()*.65){const bend=(random()-.5)*.8;yarns+=`<path d="M0 ${y}Q20 ${y+bend} 40 ${y}T80 ${y}" stroke="${random()>.45?'#fff9ea':'#8e7c63'}" stroke-opacity="${.06+random()*.1}" stroke-width="${.35+random()*.3}"/>`;}
    for(let x=1;x<80;x+=1.8+random()*.75){const bend=(random()-.5)*.65;yarns+=`<path d="M${x} 0Q${x+bend} 20 ${x} 40T${x} 80" stroke="#9d8a70" stroke-opacity="${.045+random()*.065}" stroke-width="${.3+random()*.3}"/>`;}
    for(let i=0;i<35;i++){const x=random()*80,y=random()*80;yarns+=`<path d="M${x} ${y}l${.5+random()*2.2} ${random()*.3}" stroke="${i%2?'#fff7e5':'#a5947c'}" stroke-opacity=".17" stroke-width=".6"/>`;}
    return `<g fill="none">${yarns}</g>`;
  }
  function build(root,id){
    root.replaceChildren();root.dataset.sceneRoom=id;root.dataset.maskReady="true";root._shadeLayers={};
    const svg=nodes('svg',{viewBox:'0 0 1672 941',preserveAspectRatio:'none','aria-hidden':'true'}),prefix='jewel-shade-'+id;
    svg.innerHTML=`<defs><mask id="${prefix}-foreground" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><rect width="1672" height="941" fill="white"/><path d="${FOREGROUND[id]||''}" transform="scale(16.72 9.41)" fill="black"/></mask><filter id="${prefix}-grain" filterUnits="userSpaceOnUse" x="0" y="0" width="80" height="80"><feTurbulence type="fractalNoise" baseFrequency=".88 .57" numOctaves="3" seed="17" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><pattern id="${prefix}-weave" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" filter="url(#${prefix}-grain)" opacity=".16"/>${textileYarns()}</pattern><linearGradient id="${prefix}-fabric-light" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="#fff5de" stop-opacity=".12"/><stop offset=".38" stop-color="#fff9ec" stop-opacity="0"/><stop offset="1" stop-color="#66523a" stop-opacity=".10"/></linearGradient><linearGradient id="${prefix}-roman"><stop stop-color="#c9b99f"/><stop offset=".18" stop-color="#e5d7c0"/><stop offset=".46" stop-color="#f5ecdc"/><stop offset=".7" stop-color="#ebdfc9"/><stop offset="1" stop-color="#cfbea4"/></linearGradient><linearGradient id="${prefix}-blackout"><stop stop-color="#c3b69f"/><stop offset=".35" stop-color="#e4d9c5"/><stop offset=".65" stop-color="#ede3d2"/><stop offset="1" stop-color="#ccbea7"/></linearGradient><linearGradient id="${prefix}-fold"><stop stop-color="#b6a994"/><stop offset=".18" stop-color="#d3c6af"/><stop offset=".42" stop-color="#f0e6d4"/><stop offset=".66" stop-color="#e4d7c2"/><stop offset=".86" stop-color="#c6b9a1"/><stop offset="1" stop-color="#b6a994"/></linearGradient><linearGradient id="${prefix}-pleat" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#726049" stop-opacity="0"/><stop offset=".36" stop-color="#726049" stop-opacity=".08"/><stop offset=".58" stop-color="#726049" stop-opacity=".14"/><stop offset=".75" stop-color="#fff8e9" stop-opacity=".18"/><stop offset="1" stop-color="#fff8e9" stop-opacity="0"/></linearGradient></defs>`;
    for(const type of ['roman','blackout']){
      const g=nodes('g',{'data-shade':type,mask:`url(#${prefix}-foreground)`});svg.append(g);root._shadeLayers[type]=[];
      PANES[id].forEach((q,i)=>{
        const clip=nodes('clipPath',{id:`${prefix}-${type}-${i}`}),edge=nodes('polygon');clip.append(edge);svg.querySelector('defs').append(clip);
        const pane=nodes('g',{'clip-path':`url(#${prefix}-${type}-${i})`}),pleats=[];
        pane.append(nodes('polygon',{points:points(q),fill:`url(#${prefix}-${type})`}));
        pane.append(nodes('polygon',{points:points(q),fill:`url(#${prefix}-weave)`}));
        if(type==='blackout'&&CURTAINS.has(id)){
          const span=Math.hypot((q[1][0]-q[0][0])*16.72,(q[1][1]-q[0][1])*9.41),folds=Math.max(3,Math.min(56,Math.round(span/23)));
          for(let f=0;f<folds;f++){const fold=nodes('polygon',{'data-curtain-fold':f,opacity:String(.84+.14*(.5+.5*Math.sin(f*2.17+i*.9))),fill:`url(#${prefix}-fold)`});pleats.push(fold);pane.append(fold);}
          pane.append(nodes('polygon',{points:points(q),fill:`url(#${prefix}-weave)`}));
        }else if(type==='roman')for(let f=.18;f<.94;f+=.18){
          pane.append(nodes('polygon',{points:points([project(q,0,f-.018),project(q,1,f-.018),project(q,1,f+.028),project(q,0,f+.028)]),fill:`url(#${prefix}-pleat)`}));
          const a=project(q,0,f),b=project(q,1,f);pane.append(nodes('path',{d:`M${a[0]*16.72},${a[1]*9.41}L${b[0]*16.72},${b[1]*9.41}`,stroke:'#ad9b80','stroke-opacity':'.10','stroke-width':'.7'}));
        }
        pane.append(nodes('polygon',{points:points(q),fill:`url(#${prefix}-fabric-light)`}));
        const hem=nodes('path',{fill:'none',stroke:type==='roman'?'#b3a187':'#b4a58f','stroke-width':'3'});if(GLASS_OUTLINES[id]){const outer=nodes('clipPath',{id:`${prefix}-${type}-${i}-glass`,clipPathUnits:'userSpaceOnUse'});outer.append(nodes('path',{d:GLASS_OUTLINES[id][i]}));svg.querySelector('defs').append(outer);const glass=nodes('g',{'clip-path':`url(#${prefix}-${type}-${i}-glass)`});glass.append(pane,hem);g.append(glass);}else g.append(pane,hem);root._shadeLayers[type].push({q,edge,hem,pleats});
      });
    }
    root.append(svg);
    // Foreground objects are cut from their photo within registered local
    // regions: no polygon around the air between leaves, flowers and metalwork.
    const regions={Cinema:[[320,390,650,455]],Office:[[668,432,806,490],[842,365,1027,490]],Kitchen:[[1098,330,1110,373],[1230,380,1328,535]],Fitness:[[275,360,715,550],[970,420,1200,500]],Entry:[[148,523,597,619],[1080,523,1527,619],[775,543,918,619]],Master:[[1440,444,1672,501]]}[id];
    if(regions){
      root.dataset.maskReady="false";const image=new Image();image.onload=()=>{
        if(root.dataset.sceneRoom!==id)return;
        const c=document.createElement('canvas');c.width=1672;c.height=941;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0);const photo=x.getImageData(0,0,1672,941).data,mask=x.createImageData(1672,941);mask.data.fill(255);
        const supportData={Office:'M668 432H806V490H668Z M844 419Q847 384 871 372Q893 359 914 373Q939 390 944 420Z M938 389H968V423H938Z M943 388H966L1028 460V490H1002V465L950 409Z',Kitchen:'M1098 330H1110V373H1098Z M1234 441C1239 364 1319 364 1319 438L1319 497L1328 497L1328 531L1303 531L1303 439C1303 387 1253 383 1247 441Z',Fitness:'M280 461H426V505H280Z M291 503H404V550H291Z M608 371L687 369L660 447L570 451Z M499 449Q503 444 513 447L535 448L551 410Q554 403 560 408L563 414L551 448L568 446Q579 428 590 431L600 436L600 445L590 450L570 458L535 463L509 461Q500 460 499 449Z M646 447L671 445L691 409Q695 403 701 408Q706 412 703 419L688 452Q683 460 674 461L648 466Z M499 421H715V550H499Z M970 420H1200V500H970Z'}[id],support=supportData?new Path2D(supportData):null;
        for(const[x0,y0,x1,y1]of regions)for(let y=y0;y<y1;y++)for(let a=x0;a<x1;a++){const k=(y*1672+a)*4,r=photo[k],g=photo[k+1],b=photo[k+2];if((!support||x.isPointInPath(support,a+.5,y+.5))&&b-r<(id==='Cinema'?65:32)&&g-r<90)mask.data[k]=mask.data[k+1]=mask.data[k+2]=0;}
        x.putImageData(mask,0,0);svg.querySelector('mask').append(nodes('image',{href:c.toDataURL(),width:1672,height:941}));root.dataset.maskReady='true';
      };image.src=window.JEWEL_SCENES[id].image;
    }
  }
  function render(root,id,states){
    if(!PANES[id]){root.hidden=true;return;}root.hidden=false;
    if(root.dataset.sceneRoom!==id)build(root,id);
    for(const type of ['roman','blackout']){
      const p=Math.max(0,Math.min(1,(states[type]?.pos||0)/100)),g=root.querySelector(`[data-shade="${type}"]`),curtain=type==='blackout'&&CURTAINS.has(id);
      g.dataset.position=String(states[type]?.pos||0);g.dataset.motor=curtain?'curtain':type;g.style.visibility=p===0&&!curtain?'hidden':'visible';
      for(const layer of root._shadeLayers[type]){
        const {q,edge,hem,pleats}=layer;
        // The same material folds travel together: no clipping of a stationary pattern.
        // A compact 8% stack remains at the right jamb when fully open.
        const width=curtain?.08+.92*p:p;
        if(curtain&&layer.position!==p){
          const count=pleats.length,seam=n=>n/count+.12/count*Math.sin(n*1.7)*Math.sin(Math.PI*n/count);
          for(let f=0;f<count;f++){
            const left=1-width+width*seam(f),right=1-width+width*seam(f+1);
            pleats[f].setAttribute('points',points([project(q,left,0),project(q,right,0),project(q,right,1),project(q,left,1)]));
          }
          layer.position=p;
        }
        const a=curtain?project(q,1-width,0):project(q,0,p),b=curtain?project(q,1-width,1):project(q,1,p);
        edge.setAttribute('points',points(curtain?[a,q[1],q[2],b]:[q[0],q[1],b,a]));
        hem.setAttribute('d',p===0&&!curtain?'':`M${a[0]*16.72},${a[1]*9.41}L${b[0]*16.72},${b[1]*9.41}`);
      }
    }
  }
  window.STARK_SHADES={render,panes:PANES,glassOutlines:GLASS_OUTLINES,hasCurtain:id=>CURTAINS.has(id),curtainSide:()=> 'right',label:(id,type)=>type==='blackout'?(CURTAINS.has(id)?'RIDEAU':id==='Entry'?'SCREEN OCCULTANT':'BLACKOUT'):id==='Entry'?'SCREEN SOLAIRE':'STORE BATEAU'};
})();
