const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const base=process.env.AV_CHANNEL_BASE||'http://127.0.0.1:4186';
const app=path.resolve(__dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(app,'src/data/avChannel.json'),'utf8'));
const out=process.env.AV_CHANNEL_QA_OUTPUT||path.join(app,'test-results/av-channel');fs.mkdirSync(out,{recursive:true});
const checks=[],media=[];const check=(name,value)=>{assert.ok(value,name);checks.push(name);};
const normalise=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
async function audit(page){return page.evaluate(()=>{
 const root=document.querySelector('.av-channel'),width=document.documentElement.clientWidth;
 const overflow=[...root.querySelectorAll('button,input,select,h1,h2,h3,.av-watch-info')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>width+2||r.left< -2)}).map(e=>e.className||e.tagName);
 const parse=c=>{const a=c.match(/[\d.]+/g);return a?[+a[0],+a[1],+a[2],a.length>3?+a[3]:1]:null;};
 const over=(a,b)=>[a[0]*a[3]+b[0]*(1-a[3]),a[1]*a[3]+b[1]*(1-a[3]),a[2]*a[3]+b[2]*(1-a[3]),1];
 const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
 const contrast=[];for(const e of root.querySelectorAll('*')){const text=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('');if(!text)continue;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);if(!r.width||!r.height||cs.opacity==='0'||cs.visibility==='hidden'||e.closest('.av-sr-only'))continue;const chain=[];let n=e;while(n){const c=parse(getComputedStyle(n).backgroundColor);if(c&&c[3])chain.unshift(c);n=n.parentElement;}let bg=[13,17,25,1];for(const c of chain)bg=over(c,bg);const fg=parse(cs.color);if(!fg)continue;const a=lum(over(fg,bg)),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(ratio<4)contrast.push({text:text.slice(0,40),ratio});}
 return{overflow,contrast};
});}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1000},permissions:['clipboard-read','clipboard-write']});
  const page=await context.newPage();const errors=[];const mediaRequests=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/\.mp4(?:\?|$)/.test(r.url()))mediaRequests.push(r.url())});
  await page.goto(base+'/av-channel?lang=fr');await page.locator('.av-card').last().waitFor();
  check('Catalogue complet',await page.locator('.av-card').count()===data.length);check('Aucune vidéo téléchargée avant ouverture',mediaRequests.length===0);check('Aucun lecteur/signal sonore au chargement',await page.locator('video').count()===0);
  await page.locator('.av-card img').evaluateAll(imgs=>imgs.forEach(img=>img.loading='eager'));await page.waitForFunction(()=>[...document.querySelectorAll('.av-card img')].every(i=>i.complete&&i.naturalWidth>0));checks.push('Toutes les vignettes chargées');
  let a=await audit(page);check('Desktop sans débordement',!a.overflow.length);check('Contraste desktop ≥4:1',!a.contrast.length);
  await page.screenshot({path:path.join(out,'desktop-catalogue.png')});
  for(const [category,label] of [['chantier','Sur chantier'],['eclairage','Éclairage'],['interfaces','Interfaces'],['vie-connectee','Vie connectée'],['programmes','Programmes TV']]){if(!data.some(v=>v.category===category))continue;await page.locator('.av-categories button').filter({hasText:label}).click();check('Filtre '+category,await page.locator('.av-card').count()===data.filter(v=>v.category===category).length);}
  await page.locator('.av-categories button').first().click();await page.getByPlaceholder('Rechercher un film, un lieu, un sujet…').fill('LUMIERE');check('Recherche sans accents et casse',await page.locator('.av-card').count()===data.filter(v=>normalise([v.title,v.description,...v.tags].join(' ')).includes('lumiere')).length);
  await page.locator('input[type=search]').fill('aucun-resultat-xyz');check('État vide',await page.locator('.av-empty').isVisible());await page.getByRole('button',{name:'Effacer les filtres'}).click();
  await page.locator('.av-search-row select').first().selectOption('portrait');check('Filtre formats portrait',await page.locator('.av-card').count()===data.filter(v=>v.variants.some(x=>x.height>x.width)).length);
  await page.locator('.av-search-row select').first().selectOption('all');
  await page.locator('.av-search-row select').last().selectOption('az');check('Tri A–Z',await page.locator('.av-card h3').first().innerText()===[...data].sort((a,b)=>a.title.localeCompare(b.title,'fr'))[0].title);
  await page.locator('.av-search-row select').last().selectOption('selection');
  await page.locator('.av-featured-copy button').click();await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
  check('Lien direct film',new URL(page.url()).pathname==='/av-channel/du-plan-a-la-lumiere');check('Lecture volontaire uniquement',await page.locator('video').evaluate(v=>v.paused));
  check('Sous-titres VTT disponibles',await page.locator('video track').count()===1);
  await page.locator('video').evaluate(async v=>{v.muted=true;await v.play()});await page.waitForFunction(()=>document.querySelector('video').currentTime>.25);await page.locator('video').evaluate(v=>v.pause());checks.push('Lecture réelle H.264/AAC');
  await page.screenshot({path:path.join(out,'desktop-lecture.png')});
  await page.getByRole('button',{name:'Copier le lien'}).click();check('Partage avec format',await page.evaluate(()=>navigator.clipboard.readText()).then(text=>text.includes('/av-channel/du-plan-a-la-lumiere?format=horizontal')));
  await page.getByRole('button',{name:'9:16 · ST FR',exact:true}).click();await page.waitForFunction(()=>document.querySelector('video')?.videoHeight>document.querySelector('video')?.videoWidth);
  check('Changement vers le format vertical',new URL(page.url()).searchParams.get('format')==='vertical');check('Un seul lecteur après changement',await page.locator('video').count()===1);check('Pas de doublon de sous-titres incrustés',await page.locator('video track').count()===0);
  await page.screenshot({path:path.join(out,'desktop-vertical.png')});
  for(const lang of ['en','de','fr']){await page.locator('.av-language select').selectOption(lang);const current=await audit(page);check('Langue '+lang+' sans débordement',!current.overflow.length);check('Langue '+lang+' contraste ≥4:1',!current.contrast.length);}
  await page.goto(base+'/av-channel/inconnu');await page.getByText('Ce film n’est pas disponible.').waitFor();check('Film inconnu expliqué',await page.getByText('Ce film n’est pas disponible.').isVisible());
  await page.goto(base+'/interfaces/residentiel/villa-gemini-frequencetv/phone?lang=fr');await page.locator('.sidebar-nav a[href="/av-channel"]').first().waitFor();await page.locator('.sidebar-nav a[href="/av-channel"]').first().click();await page.locator('.av-card').first().waitFor();checks.push('Accès depuis le site et retour aux interfaces');
  await page.goto(base+'/av-channel');
  const mediaPage=await context.newPage();await mediaPage.goto(base+'/av-channel');
  for(const film of data)for(const variant of film.variants){const result=await mediaPage.evaluate(async ({url})=>new Promise(resolve=>{const v=document.createElement('video');v.muted=true;v.preload='auto';document.body.append(v);const timer=setTimeout(()=>{v.remove();resolve({ok:false,error:'timeout'})},12000);v.onerror=()=>{clearTimeout(timer);v.remove();resolve({ok:false,error:'decode'})};v.onloadeddata=async()=>{clearTimeout(timer);const info={ok:true,duration:v.duration,width:v.videoWidth,height:v.videoHeight};try{await v.play();await new Promise(r=>setTimeout(r,65));v.pause();}catch(e){info.ok=false;info.error=e.message}v.remove();resolve(info)};v.src=url}),{url:variant.url});check('Média '+film.id+'/'+variant.id,result.ok&&Math.abs(result.duration-variant.duration)<.3&&result.width===variant.width&&result.height===variant.height);media.push({film:film.id,format:variant.id,...result});}
  await mediaPage.close();
  const range=await context.request.get(base+data[0].variants[0].url,{headers:{Range:'bytes=0-1023'}});check('Lecture partielle HTTP Range',range.status()===206);
  const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1'});const phone=await mobile.newPage();phone.on('pageerror',e=>errors.push(e.message));
  await phone.goto(base+'/av-channel?lang=fr');await phone.locator('.av-card').last().waitFor();check('Canal accessible sur iPhone sans redirection démo',await phone.locator('.demo-launcher').count()===0);a=await audit(phone);check('Mobile sans débordement',!a.overflow.length);check('Mobile contraste ≥4:1',!a.contrast.length);await phone.screenshot({path:path.join(out,'mobile-catalogue.png')});
  await phone.goto(base+'/av-channel/du-plan-a-la-lumiere?format=vertical&lang=fr');await phone.waitForFunction(()=>document.querySelector('video')?.videoHeight>0);await phone.screenshot({path:path.join(out,'mobile-lecture.png')});a=await audit(phone);check('Lecteur portrait mobile sans débordement',!a.overflow.length);
  await phone.goto(base+'/?lang=fr');await phone.locator('.demo-channel-link').waitFor();await phone.locator('.demo-channel-link').click();await phone.locator('.av-card').first().waitFor();checks.push('Entrée depuis le catalogue tactile');
  check('Aucune erreur JavaScript',errors.length===0);
  fs.writeFileSync(path.join(out,'resultats.json'),JSON.stringify({base,checks,media,errors,themes:'Page éditoriale autonome, un thème. Les trois thèmes des GUI et leurs modes ne sont pas modifiés.',count:checks.length},null,2));
  console.log(JSON.stringify({checks:checks.length,films:data.length,formats:media.length,errors}));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
