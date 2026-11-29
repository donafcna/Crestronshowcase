/* Asteria photographic feedback. Existing boutique GUI is untouched. */
(() => {
 'use strict';
 if(new URLSearchParams(location.search).get('project')!=='yacht-monaco')return;
 const gui=window.ftvGui,scenes=window.FTV_YACHT_PHOTO_SCENES,$=s=>document.querySelector(s),tvRooms=gui.config.rooms.filter(r=>scenes[r.id]?.tv);
 const tvDefaults=()=>({source:'IPTV',channel:1,power:false,playing:false,muted:false,volume:35,focus:0,app:'Apple TV'});
 function zone(id=gui.state.zone){const all=gui.state.zones.all;all.tv||=tvDefaults();const z=gui.state.zones[id]||(gui.state.zones[id]={...all,lights:{...all.lights},tv:{...all.tv}});if(id!=='all'&&z.tv===all.tv)z.tv={...z.tv};z.tv||=tvDefaults();z.shade??=0;return z;}
 const hasShades=id=>!!(scenes[id]?.windows||scenes[id]?.portholes);
 function pushAudio(scope=gui.state.zone){const z=zone(scope);gui.command('audio',{scope,value:{source:z.source,volume:z.volume,muted:z.muted,playing:z.playing}});}
 function pushTV(scope=gui.state.zone){gui.command('video',{scope,value:{...zone(scope).tv}});}
 function setShade(value){const scope=gui.state.zone;value=Math.max(0,Math.min(100,Number(value)||0));for(const id of ['all',...gui.config.rooms.map(r=>r.id)])if((scope==='all'||id===scope)&&(id==='all'||hasShades(id)))zone(id).shade=value;gui.command('blinds',{scope,position:value});gui.control('shades',value,scope);}
 function setTV(field,value){const scope=gui.state.zone;for(const id of scope==='all'?['all',...tvRooms.map(r=>r.id)]:[scope])zone(id).tv[field]=value;pushTV(scope);gui.control('video.'+field,value,scope);}
 window.FTV_YACHT_PHOTO_GUI={
  render({html,state,z,scope,slider,esc}){
   zone();
   if(state.tab==='light'){
    const eligible=state.zone==='all'||hasShades(state.zone);
    html+=`<section class="panel-section"><h3>Stores · ${esc(scope)}</h3>${eligible?`<p>${state.zone==='all'?'Vitrages équipés des espaces intérieurs.':'Occultation des vitrages de cet espace.'}</p><div class="scene-grid">${[[0,'Ouvrir'],[50,'Mi-hauteur'],[100,'Fermer']].map(([v,n])=>`<button data-yacht-shade="${v}" aria-pressed="${z.shade===v}">${n}</button>`).join('')}</div>${slider('shade','Fermeture des stores',z.shade)}`:'<p>Cet espace ne comporte pas d’occultation commandable dans cet aperçu.</p>'}<div class="control-divider"></div><div class="scene-grid"><button data-all-lights="on">Tout allumer</button><button data-all-lights="off">Tout éteindre</button></div></section>`;
   }
   if(state.tab==='video'){
    const t=z.tv;
    html=`<div class="section-header"><h2>Télévision</h2></div><section class="panel-section yacht-tv"><h3>${esc(scope)}</h3>`;
    if(!scenes[state.zone]?.tv){return html+`<p>Choisissez un espace équipé d’un écran.</p><div class="source-list">${tvRooms.map(r=>`<button data-yacht-tv-room="${r.id}">${esc(r.name)}</button>`).join('')}</div><div class="control-divider"></div><button data-yacht-tv-off="all">Éteindre toutes les TV</button></section>`;}
    html+=`<div class="source-list yacht-tv-sources">${['IPTV','Apple TV'].map(s=>`<button data-yacht-tv-source="${s}" aria-pressed="${t.source===s&&t.power}" class="source ${t.source===s&&t.power?'active':''}">${s}</button>`).join('')}</div><div class="play-row"><button data-yacht-tv-action="power" aria-pressed="${t.power}">${t.power?'Éteindre la TV':'Allumer la TV'}</button><button data-yacht-tv-action="playing" aria-pressed="${t.playing}" ${!t.power?'disabled':''}>${t.playing?'Pause':'Lecture'}</button></div>`;
    if(t.source==='IPTV')html+=`<div class="source-list yacht-tv-programmes">${[[1,'Journal'],[2,'Sport']].map(([v,n])=>`<button data-yacht-tv-channel="${v}" aria-pressed="${t.channel===v}">${n}</button>`).join('')}</div>`;
    else html+=`<div class="yacht-remote" aria-label="Télécommande Apple TV">${[['up','↑'],['left','←'],['ok','OK'],['right','→'],['down','↓']].map(([v,n])=>`<button data-yacht-tv-nav="${v}" aria-label="${({up:'Haut',left:'Gauche',ok:'Valider',right:'Droite',down:'Bas'})[v]}">${n}</button>`).join('')}</div><div class="play-row"><button data-yacht-tv-app="Apple TV">Accueil</button><button data-yacht-tv-app="Football">Football</button></div>`;
    return html+slider('tv-volume','Volume TV',t.volume)+`<button data-yacht-tv-action="muted" aria-pressed="${t.muted}">${t.muted?'Rétablir le son TV':'Muet TV'}</button><p class="slider-hint">Programme sur l’écran photographié · démonstration silencieuse.</p></section>`;
   }return html;
  },
  effectColor(state){const palettes={blue_wave:['#61c3df','#81d7d0','#72a3df'],champagne:['#ffe6ba','#ffd1a1','#f4dbb3'],rainbow:['#81cfc5','#91b0df','#c0a4d4','#ddc69e']},p=palettes[state.effect];if(!p)return state.color;const phase=performance.now()/1000*(.018+state.speed*.001),i=Math.floor(phase)%p.length,f=phase%1;const a=p[i].match(/\w\w/g).map(v=>parseInt(v,16)),b=p[(i+1)%p.length].match(/\w\w/g).map(v=>parseInt(v,16));return '#'+a.map((v,j)=>Math.round(v+(b[j]-v)*f).toString(16).padStart(2,'0')).join('');}
 };
 for(const nav of [$('#desktop-nav'),$('#mobile-nav')]){
  const b=document.createElement('button');b.type='button';b.dataset.tab='video';b.setAttribute('aria-pressed','false');b.innerHTML='<b aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></svg></b><span>TV</span>';nav.append(b);
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.yachtShade!==undefined){setShade(b.dataset.yachtShade);gui.refresh();}
  if(b.dataset.yachtTvRoom){gui.selectRoom(b.dataset.yachtTvRoom);gui.chooseTab('video');}
  if(b.dataset.yachtTvSource){setTV('source',b.dataset.yachtTvSource);setTV('power',true);setTV('playing',true);gui.refresh();}
  if(b.dataset.yachtTvAction){const k=b.dataset.yachtTvAction,t=zone().tv;setTV(k,!t[k]);if(k==='power'&&!t.power)setTV('playing',false);gui.refresh();}
  if(b.dataset.yachtTvChannel){setTV('channel',Number(b.dataset.yachtTvChannel));setTV('power',true);setTV('playing',true);gui.refresh();}
  if(b.dataset.yachtTvApp){setTV('app',b.dataset.yachtTvApp);setTV('power',true);setTV('playing',true);gui.refresh();}
  if(b.dataset.yachtTvNav){const t=zone().tv,k=b.dataset.yachtTvNav;if(k==='ok')setTV('app',['Apple TV+','Netflix','Disney+','YouTube','Musique','Photos','App Store','Réglages','Ordinateurs','Recherche'][t.focus]);else setTV('focus',Math.max(0,Math.min(9,t.focus+({left:-1,right:1,up:-5,down:5})[k])));setTV('power',true);setTV('playing',true);gui.refresh();}
  if(b.dataset.yachtTvOff){for(const id of ['all',...tvRooms.map(r=>r.id)]){zone(id).tv.power=false;zone(id).tv.playing=false;}gui.command('video',{scope:'all',value:{power:false,playing:false}});gui.control('video.power',false,'all');gui.refresh();}
 });
 document.addEventListener('input',e=>{if(e.target.dataset.control==='shade')setShade(e.target.value);if(e.target.dataset.control==='tv-volume')setTV('volume',Number(e.target.value));});
 function restore(){for(const id of ['all',...Object.keys(gui.state.zones).filter(id=>id!=='all')]){const z=zone(id);pushAudio(id);if(hasShades(id)||id==='all')gui.command('blinds',{scope:id,position:z.shade});if(scenes[id]?.tv)pushTV(id);}}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent&&e.source!==$('#model').contentWindow)return;const m=e.data;if(m?.channel!=='ftv-luxury/v1'||m.project!=='yacht-monaco')return;if(m.type==='model-ready')restore();if(m.type==='control-focus'&&['light','video'].includes(m.tab)){gui.selectRoom(m.room);gui.chooseTab(m.tab);if(m.tab==='light')gui.showPanel(2);}});
 gui.refresh();restore();
})();
