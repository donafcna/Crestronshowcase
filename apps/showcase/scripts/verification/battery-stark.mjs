import { chromium } from 'playwright';
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const SUPPORTS=process.env.ONLY?{wallpanel:{w:1920,h:1200}}:{phone:{w:1500,h:900},tablet:{w:1700,h:1000},wallpanel:{w:1920,h:1200}};
const THEMES=['aurum','glacier','carbone'];
const PAGES=['home','light:Master','shades','shades:plan','lights','climate','clim:Living','tv','music','security','intercom','light:Pool'];
const rows=[];let total=0,bad=0;
const AUDIT=`(()=>{const out={overflow:[],small:[],contrast:[],hscroll:false};
 const parse=c=>{const m=c.match(/[\\d.]+/g);if(!m)return null;return [+m[0],+m[1],+m[2],m.length>3?+m[3]:1];};
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
 const over=(fg,bg)=>{const a=fg[3];return [fg[0]*a+bg[0]*(1-a),fg[1]*a+bg[1]*(1-a),fg[2]*a+bg[2]*(1-a),1]};
 const bgOf=el=>{let bg=[0,0,0,0];const chain=[];for(let e=el;e;e=e.parentElement)chain.push(e);const base=document.documentElement.dataset.theme==='glacier'?[240,244,248,1]:[14,18,26,1];let acc=null;for(const e of chain){const c=parse(getComputedStyle(e).backgroundColor);if(c&&c[3]>0){acc=acc?over(acc,c):c;if(c[3]>=.99)break;}}return acc?(acc[3]<.99?over(acc,base):acc):base;};
 const root=document.querySelector('#page')||document.body;
 const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>1&&r.height>1&&cs.visibility!=='hidden'&&!cs.clipPath.includes('inset(50%)');};
 const doc=document.documentElement;out.hscroll=root.scrollWidth>root.clientWidth+2;
 for(const e of root.querySelectorAll('button,.btn,.nav-btn,select,input[type=range]')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(r.width<40||r.height<40)out.small.push((e.textContent||e.getAttribute('aria-label')||e.tagName).trim().slice(0,24)+' '+Math.round(r.width)+'x'+Math.round(r.height));}
 for(const e of root.querySelectorAll('*')){if(!vis(e))continue;const hasText=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!hasText)continue;const cs=getComputedStyle(e);if(cs.overflow!=='visible'&&e.scrollWidth>e.clientWidth+2&&cs.whiteSpace==='nowrap')out.overflow.push(e.textContent.trim().slice(0,24)+' '+e.className+' sw'+e.scrollWidth+' cw'+e.clientWidth+' w'+Math.round(e.getBoundingClientRect().width));const fg=parse(cs.color);if(!fg)continue;const bg=bgOf(e);const c=over(fg,bg);const l1=lum(c),l2=lum(bg);const ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);if(ratio<4&&parseFloat(cs.fontSize)>=9)out.contrast.push(e.textContent.trim().slice(0,22)+' '+ratio.toFixed(1));}
 return out;})()`;
for(const [support,vp] of Object.entries(SUPPORTS)){
 const p=await b.newPage({viewport:{width:vp.w,height:vp.h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/unsplash|googleapis|cdnjs|mixkit|ERR_|403|Failed to load resource/.test(m.text()))errs.push(m.text());});
 await p.goto(`http://127.0.0.1:5178/interfaces/residentiel/villa-stark/${support}`,{waitUntil:'load'});await p.waitForTimeout(4500);
 const panel0=p.frames().find(f=>f.url().includes('mode=panel'))||p.frames().find(f=>f.url().includes('villa-stark/index.html'));
 if(!panel0){rows.push([support,'-','-','iframe introuvable']);bad++;total++;await p.close();continue;}
 await p.evaluate(()=>{const f=document.querySelector('iframe.villa-stark-background,iframe[src*="villa-stark"]');window.__bus=new BroadcastChannel('villa-stark:'+new URL(f.src).searchParams.get('channel'));});
 for(const theme of THEMES){
  await p.evaluate(t=>window.__bus.postMessage({type:'command',action:'theme',value:t}),theme);await p.waitForTimeout(500);
  for(const page of PAGES){
   const m=page.match(/^(light|clim):(\\w+)$/);
   if(m)await p.evaluate(id=>window.__bus.postMessage({type:'command',action:'room',value:id}),m[2]);
   const panel=p.frames().find(f=>f.url().includes('mode=panel'))||p.frames().find(f=>f.url().includes('villa-stark/index.html'));
   try{
   await panel.evaluate(pg=>{const k=pg;window.__STARK_DEBUG&&(0);const go=[...document.querySelectorAll('#navbar .nav-btn')];const map={home:/ACCUEIL/,lights:/LUMI/,shades:/STORES/,climate:/CLIMAT/,tv:/^TV/,music:/MUSIQUE/,security:/SÉCURITÉ/,intercom:/INTERPHONE/};const key=k.startsWith('light')?'lights':k.startsWith('clim')?'climate':k.startsWith('shades')?'shades':k;const btn=go.find(b=>map[key]&&map[key].test(b.textContent.trim()));btn&&btn.click();if(k==='shades:plan'||k==='lights'||k==='climate'){setTimeout(()=>document.querySelector('.room-nav-plan')?.click(),50);}},page);
   await p.waitForTimeout(700);
   const r=await panel.evaluate(AUDIT);
   const issues=[...r.overflow.map(x=>'tronqué:'+x),...r.small.map(x=>'cible:'+x),...r.contrast.map(x=>'contraste:'+x),...(r.hscroll?['scroll-h']:[]),...errs.splice(0).map(x=>'console:'+x.slice(0,60))];
   total++;if(issues.length)bad++;rows.push([support,theme,page,issues.length?issues.slice(0,4).join(' | '):'OK']);
   if(issues.length&&process.env.SHOT){await p.screenshot({path:`fail-${support}-${theme}-${page.replace(':','-')}.png`});console.error(await panel.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+2&&b.getBoundingClientRect().width>1).map(b=>[b.className,b.textContent.trim().slice(0,12),b.scrollWidth,b.clientWidth,Math.round(b.getBoundingClientRect().width)])));}
   }catch(e){await p.waitForTimeout(1500);try{const panel2=p.frames().find(f=>f.url().includes('mode=panel'));const r=await panel2.evaluate(AUDIT);const issues=[...r.overflow.map(x=>'tronqué:'+x),...r.small.map(x=>'cible:'+x),...r.contrast.map(x=>'contraste:'+x),...(r.hscroll?['scroll-h']:[])];total++;if(issues.length)bad++;rows.push([support,theme,page,(issues.length?issues.slice(0,4).join(' | '):'OK')+' (reprise)']);}catch(e2){total++;bad++;rows.push([support,theme,page,'erreur: '+e2.message.slice(0,60)]);}}
  }
 }
 await p.close();
}
await b.close();
console.log(`| Support | Thème | Page | Résultat |\n|---|---|---|---|\n`+rows.map(r=>'| '+r.join(' | ')+' |').join('\n'));
console.log(`\nTOTAL ${total} cas, ${bad} en défaut`);
