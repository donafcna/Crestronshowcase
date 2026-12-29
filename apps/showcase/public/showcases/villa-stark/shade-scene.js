/* Toile dans le plan de chaque vitrage ; géométrie en coordonnées de la photo. */
(() => {
  const NS='http://www.w3.org/2000/svg';
  const lerp=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
  const xy=([x,y])=>[x*16.72,y*9.41];
  const points=p=>p.map(xy).map(p=>p.join(',')).join(' ');
  // Chaque intervalle laisse les montants photographiés visibles.
  const PANES={Living:[0,.325,.65,1],Dining:[0,.049,.145,.295,.55,.90,1],Kitchen:[0,.48,1],Office:[0,.48,1],Fitness:[0,.34,.68,1],Entry:[0,1],Master:[0,.32,.66,1],Bedroom:[0,1]};
  const DINING=[[[46.9,30.3],[99.9,1.2],[99.9,84.1],[46.9,61.4]]];
  // Les rails qui sortent du cadre photo continuent hors image : ne jamais
  // les rabattre sur y=0, sinon la pente de la toile devient fausse.
  const PHOTO_PANES={
    Kitchen:[[[1098,216],[1206,196],[1206,619],[1098,594]],[[1227,191],[1674,105],[1674,671],[1227,623]]],
    Living:[[[0,64],[377,143],[377,613],[0,659]],[[396,152],[599,193],[599,587],[396,611]],[[617,197],[727,218],[727,575],[617,588]]],
    Office:[[[1294,176],[1674,-124],[1674,835],[1294,688]]],
    Fitness:[[[0,-111],[475,132],[475,713],[0,894]],[[505,149],[690,245],[690,633],[505,702]],[[711,258],[783,298],[783,601],[711,628]]]
  };
  // Le rideau existant reste replié au bord ; son prolongement se déploie sur le rail.
  const CURTAINS={
    Master:{side:'left',quad:[[844,194],[1674,37],[1674,700],[844,549]],texture:[789,224,46,139]},
    Bedroom:{side:'right',quad:[[1301,151],[1608,89],[1608,719],[1301,664]],texture:[1609,98,61,614]}
  };
  // Voilage « privacy » (salon) : premier moteur, rideau translucide à chariots sur toute la baie,
  // paquet hors champ à gauche ; matière procédurale (pas de rideau photographié dans cette pièce).
  const VOILES={
    Living:{side:'left',quad:[[0,64],[727,218],[727,575],[0,659]],material:'voile'}
  };
  // Réglage de la matière du voilage (densité crête / vallée / flanc, trame, ombre des plis).
  const VOILE_LOOK=(typeof window!=='undefined'&&window.STARK_VOILE_LOOK)||{dens:[.58,.82,.66],weave:.55,valley:[.18,.06],base:'#efe8da'};
  function curtain(id,p){
    if(p<=0)return '';
    const cfg=CURTAINS[id],q=cfg.quad.map(([x,y])=>[x/16.72,y/9.41]);
    const start=cfg.side==='left'?0:1-p,end=cfg.side==='left'?p:1;
    const count=Math.max(1,Math.ceil(p*54));let out='';
    // Bandes textiles photographiques : plis verticaux, limites projetées sur le rail.
    for(let n=0;n<count;n++){
      const a=start+(end-start)*n/count,b=start+(end-start)*(n+1)/count;
      const corners=[project(q,a,0),project(q,b,0),project(q,b,1),project(q,a,1)].map(xy);
      const xs=corners.map(v=>v[0]),ys=corners.map(v=>v[1]),left=Math.min(...xs),top=Math.min(...ys),width=Math.max(...xs)-left,height=Math.max(...ys)-top;
      const key='curtain-'+id+'-'+n,[tx,ty,tw,th]=cfg.texture;
      out+=`<defs><clipPath id="${key}"><polygon points="${corners.map(v=>v.join(',')).join(' ')}"/></clipPath></defs><g clip-path="url(#${key})"><svg x="${left}" y="${top}" width="${width+1}" height="${height}" viewBox="${tx+(n%6)*tw/6} ${ty} ${tw/6} ${th}" preserveAspectRatio="none"><image href="assets/original/room-${id}.webp" width="1672" height="941"/></svg></g>`;
    }
    const u=cfg.side==='left'?end:start,l=xy(project(q,u,0)),r=xy(project(q,u,1));
    return out+`<path d="M${l}L${r}" stroke="#3d3024" stroke-opacity=".25" stroke-width="2"/>`;
  }
  // Rideau à chariots (même modèle que la Villa Gemini) : dix plis portés par des chariots,
  // déploiement depuis le bord d'attaque, ourlet lesté en retard, repos stable. Chargé à la
  // demande ; sans lui, l'ancien panneau à largeur variable sert de secours.
  let drapeLib=null;
  import('/plan3d/curtain-reference.js?v=2026-12-25-drape-4').then(m=>{drapeLib=m;}).catch(()=>{drapeLib=false;});
  const drapes={},PLEATS=10,SUB=3;
  function pleatUnits(st,level){
    // Position des chariots (0 = paquet, 1 = course complète), cisaillée par le retard de l'ourlet.
    const head=st.rows[0],row=st.rows[level],cH=Math.min(1,Math.max(0,head+(row-head)*.3));
    const headWidth=st.carriers[PLEATS-1],widthH=drapeLib.panelWidth(cH),scale=widthH/Math.max(1e-4,headWidth);
    const u=[0];for(let k=0;k<PLEATS;k++)u.push(Math.min(1,Math.max(0,(st.carriers[k]*scale-.075)/.44)));
    return u;
  }
  function renderCurtain(el,id,p,cfgOverride){
    const cfg=cfgOverride||CURTAINS[id],q=cfg.quad.map(([x,y])=>[x/16.72,y/9.41]),voile=cfg.material==='voile',dkey=voile?id+'-voile':id;
    if(!drapeLib&&voile){
      // Secours sans le modèle à chariots : panneau translucide à largeur variable.
      const a=cfg.side==='left'?0:1-p,b=cfg.side==='left'?p:1;
      el.innerHTML=p>0?`<polygon points="${points([project(q,a,0),project(q,b,0),project(q,b,1),project(q,a,1)])}" fill="#f3eee3" fill-opacity=".48"/>`:'';
      return;
    }
    if(!drapeLib){
      if(!el.dataset.textured){
        const key='curtain-travel-'+id;
        el.innerHTML=`<defs><clipPath id="${key}"><polygon data-curtain-travel/></clipPath></defs><g clip-path="url(#${key})">${curtain(id,1)}</g><path data-curtain-edge fill="none" stroke="#3d3024" stroke-opacity=".25" stroke-width="2"/>`;
        el.dataset.textured='true';
      }
      const a=cfg.side==='left'?0:1-p,b=cfg.side==='left'?p:1;
      el.querySelector('[data-curtain-travel]').setAttribute('points',points([project(q,a,0),project(q,b,0),project(q,b,1),project(q,a,1)]));
      const u=cfg.side==='left'?b:a;
      el.querySelector('[data-curtain-edge]').setAttribute('d',p>0?'M'+xy(project(q,u,0))+'L'+xy(project(q,u,1)):'');
      return;
    }
    let d=drapes[dkey];
    if(!d||d.el!==el||el.dataset.textured!=='pleats'){
      let html='<defs>';
      for(let n=0;n<PLEATS*SUB;n++)html+=`<clipPath id="pleat-${dkey}-${n}"><polygon/></clipPath>`;
      if(voile){
        // Voile : crête claire, vallée plus dense ; trame fine ; le paysage reste lisible au travers.
        html+=`<pattern id="voile-weave-${id}" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M1 0V3" stroke="#fff" stroke-width=".6" stroke-opacity=".5"/><path d="M0 1.5H3" stroke="#fff" stroke-width=".4" stroke-opacity=".3"/></pattern>`;
        html+=`<linearGradient id="voile-light-${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffaf0" stop-opacity=".12"/><stop offset=".5" stop-color="#fffaf0" stop-opacity="0"/><stop offset="1" stop-color="#d8cfbf" stop-opacity=".16"/></linearGradient>`;
        // Densité continue le long du pli : crête claire -> vallée dense -> crête (dégradés raccordés entre sous-bandes).
        const dens=VOILE_LOOK.dens;
        for(let j=0;j<SUB;j++)html+=`<linearGradient id="voile-dens-${id}-${j}" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${VOILE_LOOK.base}" stop-opacity="${dens[j]}"/><stop offset="1" stop-color="${VOILE_LOOK.base}" stop-opacity="${dens[(j+1)%SUB]}"/></linearGradient>`;
      }
      html+='</defs>';
      for(let n=0;n<PLEATS*SUB;n++){
        if(voile){
          const j=n%SUB;
          html+=`<g data-pleat="${n}" clip-path="url(#pleat-${dkey}-${n})"><polygon data-cloth fill="url(#voile-dens-${id}-${j})"/><polygon data-weave fill="url(#voile-weave-${id})" opacity="${VOILE_LOOK.weave}"/><polygon data-glow fill="url(#voile-light-${id})"/><polygon data-valley fill="#4a4134"/></g>`;
        }else{
          const [tx,ty,tw,th]=cfg.texture;
          html+=`<g data-pleat="${n}" clip-path="url(#pleat-${dkey}-${n})"><svg x="0" y="0" width="1" height="1" viewBox="${tx+(n%6)*tw/6} ${ty} ${tw/6} ${th}" preserveAspectRatio="none"><image href="assets/original/room-${id}.webp" width="1672" height="941"/></svg><polygon data-valley fill="#1a140d"/></g>`;
        }
      }
      html+=voile?'<path data-curtain-edge fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6"/><path data-curtain-hem fill="none" stroke="#6b604f" stroke-opacity=".22" stroke-width="2"/>'
                 :'<path data-curtain-edge fill="none" stroke="#3d3024" stroke-opacity=".25" stroke-width="2"/>';
      el.innerHTML=html;el.dataset.textured='pleats';
      d=drapes[dkey]={el,drape:drapeLib.createCurtainDrape(),ts:null,p,raf:0};
      d.drape.restart(p);
    }
    const now=performance.now(),dt=d.ts===null?0:(now-d.ts)/1000;d.ts=now;d.p=p;
    const st=dt>0?d.drape.advance(p,dt,!matchMedia('(prefers-reduced-motion: reduce)').matches):d.drape.state();
    const top=pleatUnits(st,0),mid=pleatUnits(st,6),bot=pleatUnits(st,12);
    const map=u=>cfg.side==='left'?u:1-u;
    const groups=el.querySelectorAll('[data-pleat]'),clips=el.querySelectorAll('clipPath polygon');
    for(let k=0;k<PLEATS;k++){
      for(let j=0;j<SUB;j++){
        const n=k*SUB+j,f0=j/SUB,f1=(j+1)/SUB;
        const aT=map(top[k]+(top[k+1]-top[k])*f0),bT=map(top[k]+(top[k+1]-top[k])*f1);
        const aM=map(mid[k]+(mid[k+1]-mid[k])*f0),bM=map(mid[k]+(mid[k+1]-mid[k])*f1);
        const aB=map(bot[k]+(bot[k+1]-bot[k])*f0),bB=map(bot[k]+(bot[k+1]-bot[k])*f1);
        const poly=[project(q,aT,0),project(q,bT,0),project(q,bM,.5),project(q,bB,1),project(q,aB,1),project(q,aM,.5)].map(xy);
        const g=groups[n],visible=Math.abs(bT-aT)>1e-4||Math.abs(bB-aB)>1e-4;
        g.style.display=visible?'':'none';if(!visible)continue;
        clips[n].setAttribute('points',poly.map(v=>v.join(',')).join(' '));
        const pts=poly.map(v=>v.join(',')).join(' ');
        if(voile){g.querySelectorAll('[data-cloth],[data-weave],[data-glow]').forEach(e=>e.setAttribute('points',pts));}
        else{
          const xs=poly.map(v=>v[0]),ys=poly.map(v=>v[1]),left=Math.min(...xs),topY=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-topY;
          const svg=g.firstElementChild;svg.setAttribute('x',left);svg.setAttribute('y',topY);svg.setAttribute('width',w+1);svg.setAttribute('height',h+1);
        }
        // Vallée du pli : plus sombre au centre d'un pli comprimé, détendue après relâchement.
        const valley=g.querySelector('[data-valley]');valley.setAttribute('points',poly.map(v=>v.join(',')).join(' '));
        valley.setAttribute('opacity',(voile?(j===1?VOILE_LOOK.valley[0]:VOILE_LOOK.valley[1]):(j===1?.16:.05))*st.folds[k]+(voile?.01:.02));
      }
    }
    const lead=map(top[PLEATS]),leadB=map(bot[PLEATS]);
    el.querySelector('[data-curtain-edge]').setAttribute('d',top[PLEATS]>.002?'M'+xy(project(q,lead,0))+'L'+xy(project(q,leadB,1)):'');
    const hem=el.querySelector('[data-curtain-hem]');
    if(hem){const a=map(0),b=leadB;hem.setAttribute('d',top[PLEATS]>.002?'M'+xy(project(q,a,1))+'L'+xy(project(q,b,1)):'');}
    // Le tissu finit de se poser après l'arrêt du moteur : quelques images de plus, puis repos.
    cancelAnimationFrame(d.raf);
    if(st.energy>1e-4)d.raf=requestAnimationFrame(()=>{if(drapes[dkey]===d&&el.isConnected)renderCurtain(el,id,d.p,cfgOverride);});
  }
  function project(q,u,v){
    const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q,dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1;
    const g=Math.abs(den)>1e-9?(dx3*dy2-dx2*dy3)/den:0,h=Math.abs(den)>1e-9?(dx1*dy3-dx3*dy1)/den:0,d=g*u+h*v+1;
    return [((x1-x0+g*x1)*u+(x3-x0+h*x3)*v+x0)/d,((y1-y0+g*y1)*u+(y3-y0+h*y3)*v+y0)/d];
  }
  function quad(rect,clip){const nums=[...clip.matchAll(/([\d.]+)%?\s+([\d.]+)%?/g)].map(m=>[+m[1],+m[2]]);return nums.map(([x,y])=>[rect[0]+rect[2]*x/100,rect[1]+rect[3]*y/100]);}
  function panel(q,a,b){const gap=.003;return [lerp(q[0],q[1],a+gap),lerp(q[0],q[1],b-gap),lerp(q[3],q[2],b-gap),lerp(q[3],q[2],a+gap)];}
  // Store bateau et blackout : tissu texturé dans le plan du vitrage, plis gagnés
  // à la remontée (bateau), barre de lest et ombre portée. Hauteur de section d'un
  // bateau réel : ~1/5 de la course ; chaque section repliée forme une boucle.
  const ROMAN_SECTION=.2, ROMAN_LOOP=.046;
  function band(q,a,b){return points([project(q,0,a),project(q,1,a),project(q,1,b),project(q,0,b)]);}
  function cloth(q,p,type,key){
    if(p<=0)return '';
    const fabric=`url(#${key}-fabric)`;
    let out='';
    if(type==='roman'){
      const gathered=(1-p)/ROMAN_SECTION;                        // sections déjà repliées (fractionnaire)
      const loops=Math.floor(gathered), partial=gathered-loops;
      // Le bas du store est toujours à p : près de l'ouverture, le paquet se comprime dans la hauteur
      // disponible au lieu d'apparaître d'un coup sur 20 % de la baie (défaut vu Salle à manger à 1 %).
      const natural=loops*ROMAN_LOOP+partial*ROMAN_LOOP*.8, squeeze=natural>p?p/natural:1, loopH=ROMAN_LOOP*squeeze;
      const stackTop=Math.max(0,p-natural*squeeze);
      // Pan tendu : tissu, lumière traversante, creux de chaque baguette.
      out+=`<polygon points="${band(q,0,stackTop)}" fill="${fabric}"/><polygon points="${band(q,0,stackTop)}" fill="url(#${key}-light)"/>`;
      for(let f=ROMAN_SECTION;f<stackTop-.02;f+=ROMAN_SECTION){
        const l=xy(project(q,0,f)),r=xy(project(q,1,f)),m=[(l[0]+r[0])/2,(l[1]+r[1])/2+2.5];
        out+=`<path d="M${l} Q${m} ${r}" fill="none" stroke="#5a4f40" stroke-opacity=".22" stroke-width="2.2"/><path d="M${l[0]},${l[1]-1.6} Q${m[0]},${m[1]-1.6} ${r[0]},${r[1]-1.6}" fill="none" stroke="#fff6e6" stroke-opacity=".28" stroke-width="1.4"/>`;
      }
      // Paquet de plis : boucles empilées sous le pan, la plus récente en cours de formation.
      let v=stackTop;
      for(let n=loops;n>=0;n--){
        const h=n===loops?loopH*partial*.8:loopH; if(h<.0015)continue;
        out+=`<polygon points="${band(q,v,v+h)}" fill="${fabric}"/><polygon points="${band(q,v,v+h)}" fill="url(#${key}-loop)"/>`;
        v+=h;
      }
      const bl=xy(project(q,0,p)),br=xy(project(q,1,p));
      out+=`<path d="M${bl[0]},${bl[1]+3} L${br[0]},${br[1]+3}" stroke="#141109" stroke-opacity=".38" stroke-width="7"/><path d="M${bl} L${br}" stroke="#8a7c66" stroke-width="2.6"/><path d="M${bl[0]},${bl[1]-1} L${br[0]},${br[1]-1}" stroke="#f3e9d6" stroke-opacity=".55" stroke-width=".9"/>`;
      return out;
    }
    // Blackout : toile opaque lisse, légère ondulation verticale, barre de lest aluminium.
    out+=`<polygon points="${band(q,0,p)}" fill="${fabric}"/><polygon points="${band(q,0,p)}" fill="url(#${key}-ripple)"/><polygon points="${band(q,0,Math.min(p,.06))}" fill="url(#${key}-cassette)"/>`;
    const bl=xy(project(q,0,p)),br=xy(project(q,1,p));
    out+=`<path d="M${bl[0]},${bl[1]+4} L${br[0]},${br[1]+4}" stroke="#0e0c08" stroke-opacity=".34" stroke-width="7"/><path d="M${bl} L${br}" stroke="url(#${key}-bar)" stroke-width="4.2"/><path d="M${bl[0]},${bl[1]-1.4} L${br[0]},${br[1]-1.4}" stroke="#ffffff" stroke-opacity=".32" stroke-width=".8"/>`;
    return out;
  }
  function fabricDefs(key,type,px=1){
    const img=type==='roman'?'assets/textile/roman-linen.png':'assets/textile/blackout-twill.png',size=(type==='roman'?34:28)*px;
    let d=`<pattern id="${key}-fabric" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><image href="${img}" width="${size}" height="${size}" preserveAspectRatio="none"/></pattern>`;
    if(type==='roman'){
      d+=`<linearGradient id="${key}-light" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#2a2218" stop-opacity=".30"/><stop offset=".08" stop-color="#6b5a44" stop-opacity=".10"/><stop offset=".5" stop-color="#6b5a44" stop-opacity=".04"/><stop offset=".92" stop-color="#6b5a44" stop-opacity=".12"/><stop offset="1" stop-color="#2a2218" stop-opacity=".32"/></linearGradient>`;
      d+=`<linearGradient id="${key}-loop" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".36"/><stop offset=".22" stop-color="#fff6e4" stop-opacity=".16"/><stop offset=".55" stop-color="#fff6e4" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".46"/></linearGradient>`;
    }else{
      const stops=[];for(let i=0;i<=16;i++){const t=i/16,w=Math.sin(t*Math.PI*5.5)*.5+Math.sin(t*Math.PI*2.3+1)*.5;stops.push(`<stop offset="${t}" stop-color="${w>0?'#ffffff':'#000000'}" stop-opacity="${(Math.abs(w)*.11+(i===0||i===16?.2:0)).toFixed(3)}"/>`);}
      d+=`<linearGradient id="${key}-ripple" x1="0" y1="0" x2="1" y2="0">${stops.join('')}</linearGradient>`;
      d+=`<linearGradient id="${key}-cassette" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#000" stop-opacity=".34"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`;
      d+=`<linearGradient id="${key}-bar" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#d9d6cf"/><stop offset=".45" stop-color="#8f8a82"/><stop offset="1" stop-color="#3b3833"/></linearGradient>`;
    }
    return d;
  }
  function build(root,id,rect,clip,foreground){
    root.innerHTML='';root.dataset.sceneRoom=id;
    const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 1672 941');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
    const cut=(foreground||[]).map(p=>`<polygon points="${points(p)}" fill="black"/>`).join('');
    // Suspension, cordons et silhouettes de premier plan de la salle à manger.
    const diningCut=id==='Dining'?`<path d="M630 368 Q673 325 734 321 Q850 302 945 351 Q796 387 630 368Z" fill="black"/><path d="M717 91V323 M812 35V318" stroke="black" stroke-width="5"/><path d="M832 569L839 549Q842 533 860 532L906 534Q917 535 914 550L903 577Z M921 588L930 557Q934 541 951 541L998 546Q1015 549 1007 569L998 603Z M1045 612L1056 571Q1060 553 1078 555L1147 561Q1165 563 1156 588L1145 624Z M916 941V751Q919 680 998 638Q1104 608 1205 606Q1221 609 1214 634L1195 697L1183 941Z" fill="black"/><path d="M437 554L753 547L1214 609L1059 679L821 941H437Z" fill="black"/><path d="M704 575Q677 568 690 540L704 518L753 512L775 543Q776 577 739 579Z" fill="black"/>`:'';
    // Contour de la suite en pixels photo : aucun grand polygone autour du bouquet.
    // Seuls les pétales, les tiges, le vase et le mobilier occultent la toile.
    const masterCut=id==='Master'?`<path d="M0 548L836 544L916 549L944 560L968 585L994 609L1082 608Q1147 597 1189 613Q1205 617 1203 646L1198 747L1187 759L1178 941H0Z" fill="black"/><path d="M929 543Q925 536 933 533Q932 526 940 527Q938 519 946 522Q950 516 956 522L964 527Q960 518 966 516Q962 509 969 508Q968 501 976 503Q981 495 986 503Q993 498 996 505Q1004 503 1005 511Q1013 511 1010 518L1004 526Q1013 520 1019 526Q1023 518 1028 524Q1035 520 1038 527Q1046 525 1046 534Q1054 530 1057 537Q1064 535 1064 543Q1070 547 1063 553Q1069 559 1062 562Q1064 570 1056 569Q1054 577 1047 572Q1041 581 1036 573Q1028 579 1024 573L1016 580L1007 577L1001 582L993 578L983 581L979 574Q972 579 967 571Q958 577 956 569Q949 572 946 565Q938 568 938 560Q930 563 933 554Q925 553 929 543Z" fill="black"/><path d="M949 553Q979 573 993 592M1039 553Q1012 574 1001 591M974 538L997 591M1015 546L1000 591" fill="none" stroke="black" stroke-width="3"/><path d="M979 589Q969 593 969 607Q970 624 991 627Q1015 631 1028 615Q1032 597 1014 589Z M1032 587L1057 586L1062 625L1032 628Z M925 625L1049 609L1096 615L1095 634L969 650L925 637Z" fill="black"/>`:'';
    // Pièces mécaniques séparées : pas de polygone englobant l'air entre les
    // montants, qui laisserait apparaître de grands trous de jardin dans la toile.
    const fitnessCut=id==='Fitness'?`<path d="M460 410Q455 409 459 421L511 491L602 501L548 421Z M483 493Q476 492 475 503L468 526Q468 534 480 535L651 540Q669 540 672 527L731 530Q746 532 747 518Q748 506 733 505L605 499Z M471 532L512 540L410 814Q406 829 382 830L362 827Q351 825 358 805Z M576 536L607 537L539 714L505 713Z M355 785Q369 748 409 734L466 715L947 724Q978 724 972 750L960 813Q956 844 923 850L443 848Q378 847 357 827Q349 816 355 785Z" fill="black"/><path d="M723 441Q718 440 723 449L756 489L796 494L776 450Z M788 486L823 489Q841 487 848 493L859 499L854 506L821 502L793 499Z M801 501L819 502L799 596L779 600Z M875 513Q870 504 879 503L932 507Q947 509 945 515L932 521L900 520L874 605L857 601L881 523Z M744 607Q767 588 797 594L836 600Q856 582 882 592Q932 596 945 636Q957 675 929 694L758 706Q735 708 731 687L733 631Z M709 698L751 694L759 705L922 694L943 680L960 680L958 706L940 718L714 716L696 709Z" fill="black"/>`:'';
    const livingCut=id==='Living'?`<path d="M43 562Q74 543 111 550L139 560L148 557L180 583L270 594Q288 597 291 624L294 638Q314 639 316 657L316 679Q315 693 304 701L307 745L313 768L309 771L295 726L272 732L99 735L78 730L58 778L52 776L67 717Q62 704 61 686Z" fill="black"/>`:'';
    // Le bord du plan de travail va de (1041,492) à (1294,510).
    // Le masque s'arrête sur ce bord, sans réserver de bande de jardin au-dessus.
    const kitchenCut=id==='Kitchen'?`<path d="M227 532L1041 492L1294 510L1293 705L657 846L392 898L228 793Z" fill="black"/>`:'';
    svg.innerHTML=`<defs><mask id="shade-foreground"><rect width="1672" height="941" fill="white"/>${id==='Dining'?diningCut:id==='Master'?masterCut:id==='Fitness'?fitnessCut:id==='Living'?livingCut:id==='Kitchen'?kitchenCut:cut}</mask><pattern id="shade-weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4 M0 2H4" stroke="#fff" stroke-width=".4"/><path d="M1 0V4" stroke="#554c3d" stroke-width=".45"/></pattern></defs>`;
    const q=id==='Dining'?DINING[0]:quad(rect,clip),stops=PANES[id]||[0,1];
    root._shadePanels=PHOTO_PANES[id]?PHOTO_PANES[id].map(pane=>pane.map(([x,y])=>[x/16.72,y/9.41])):stops.slice(0,-1).map((a,i)=>panel(q,a,stops[i+1]));
    for(const type of (CURTAINS[id]?['roman','blackout']:['blackout','roman'])){
      const key='shade-'+type;
      svg.querySelector('defs').insertAdjacentHTML('beforeend',fabricDefs(key,type));
      const g=document.createElementNS(NS,'g');g.dataset.shade=type;g.setAttribute('mask','url(#shade-foreground)');svg.appendChild(g);
    }root.appendChild(svg);
  }
  // Rideau à plis (ou voilage) dans un quadrilatère : plis à largeur légèrement variable, crête éclairée,
  // vallée ombrée, ourlet et bord de fuite. Partagé par les cartes du GUI et la vue maison.
  function curtainCloth(q,p,side,key,voile){
    if(p<=0)return '';
    const w=Math.max(.08,p),count=Math.max(2,Math.round((voile?9:11)*w)),pw=w/count;
    const col=(a,b)=>points([project(q,a,0),project(q,b,0),project(q,b,1),project(q,a,1)]);
    // Limites de plis contiguës, légèrement irrégulières (un rideau réel n'a jamais des plis identiques).
    const bounds=[0];for(let i=1;i<count;i++)bounds.push(i*pw+Math.sin(i*2.3+(side==='left'?.4:1.1))*.22*pw);bounds.push(w);
    let out='';
    for(let i=0;i<count;i++){
      const a0=bounds[i],b0=bounds[i+1],a=side==='left'?a0:1-b0,b=side==='left'?b0:1-a0;
      out+=voile?`<polygon points="${col(a,b)}" fill="url(#${key}-voile)"/>`:`<polygon points="${col(a,b)}" fill="url(#${key}-fabric)"/><polygon points="${col(a,b)}" fill="url(#${key}-pleat)"/>`;
    }
    const u=side==='left'?w:1-w;
    const hl=xy(project(q,side==='left'?0:u,1)),hr=xy(project(q,side==='left'?u:1,1)),e0=xy(project(q,u,0)),e1=xy(project(q,u,1));
    out+=`<path d="M${hl} L${hr}" stroke="#000" stroke-opacity="${voile?.14:.38}" stroke-width="8"/>`;      // ourlet / ombre au sol
    out+=`<path d="M${e0} L${e1}" stroke="${voile?'#fff':'#000'}" stroke-opacity="${voile?.35:.3}" stroke-width="${voile?3:5}"/>`;  // bord de fuite
    return out;
  }
  function curtainDefs(key,voile){
    if(voile)return `<linearGradient id="${key}-voile" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#f6f1e6" stop-opacity=".55"/><stop offset=".35" stop-color="#f6f1e6" stop-opacity=".82"/><stop offset=".7" stop-color="#e9e1d1" stop-opacity=".6"/><stop offset="1" stop-color="#f6f1e6" stop-opacity=".9"/></linearGradient>`;
    return `<linearGradient id="${key}-pleat" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#000" stop-opacity=".42"/><stop offset=".22" stop-color="#000" stop-opacity=".08"/><stop offset=".4" stop-color="#fff5e6" stop-opacity=".16"/><stop offset=".62" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>`;
  }
  // Vignette : même tissu que la scène, dans un rectangle plein (cartes Stores du GUI, baies de la vue maison).
  const THUMB_Q=[[0,0],[100,0],[100,100],[0,100]];
  function thumb(el,type,p,side,opts={}){
    const key='thumb-'+(el.dataset.thumbKey||(el.dataset.thumbKey=Math.random().toString(36).slice(2,8))),px=opts.px||1;
    let svg=el.querySelector('svg[data-thumb]');
    if(!svg||svg.dataset.thumb!==type){
      el.innerHTML=`<svg data-thumb="${type}" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true"><defs>${type==='curtain'?fabricDefs(key,'blackout',px)+curtainDefs(key,false):type==='voile'?curtainDefs(key,true):fabricDefs(key,type,px)}</defs><g data-cloth/></svg>`;
      svg=el.querySelector('svg[data-thumb]');
    }
    const pp=Math.max(0,Math.min(1,p));
    let html=type==='curtain'||type==='voile'?curtainCloth(THUMB_Q,pp,side||'left',key,type==='voile'):cloth(THUMB_Q,pp,type,key);
    if(px!==1)html=html.replace(/stroke-width="([\d.]+)"/g,(m,n)=>`stroke-width="${(+n*px).toFixed(1)}"`);   // traits lisibles à l'échelle de la vignette
    svg.querySelector('[data-cloth]').innerHTML=html;
  }
  function render(root,id,rect,clip,foreground,states,v){
    if(root.dataset.sceneRoom!==id)build(root,id,rect,clip,foreground);
    const scale=Math.max(v.clientWidth/1672,v.clientHeight/941);
    Object.assign(root.style,{left:(v.clientWidth-1672*scale)/2+'px',top:(v.clientHeight-941*scale)/2+'px',width:1672*scale+'px',height:941*scale+'px',clipPath:'none',maskImage:'none'});
    for(const type of (CURTAINS[id]?['roman','blackout']:['blackout','roman'])){const el=root.querySelector('[data-shade='+type+']'),p=Math.max(0,Math.min(1,states[type].pos/100));el.dataset.position=states[type].pos;el.dataset.motor=type==='blackout'&&CURTAINS[id]?'curtain':type==='roman'&&VOILES[id]?'voile':type;if(el.dataset.motor==='curtain')renderCurtain(el,id,p);else if(el.dataset.motor==='voile')renderCurtain(el,id,p,VOILES[id]);else el.innerHTML=root._shadePanels.map(q=>cloth(q,p,type,'shade-'+type)).join('');}
  }
  window.STARK_SHADES={render,thumb,hasCurtain:id=>Boolean(CURTAINS[id]),curtainSide:id=>CURTAINS[id]?.side,hasVoile:id=>Boolean(VOILES[id]),voileSide:id=>VOILES[id]?.side,landscapeGeometry:root=>({panes:(root._shadePanels||[]).map(q=>q.map(xy)),foreground:root.querySelector('#shade-foreground')?.innerHTML||''})};
})();
