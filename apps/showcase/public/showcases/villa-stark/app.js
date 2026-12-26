/* ============================================================
   Frequence TV — simulation web
   Dalle Crestron (1280×800) à gauche du "=" : l'état de la maison ;
   la villa SVG réagit à chaque appui, comme le ferait le processeur.
   ============================================================ */
(() => {
"use strict";
const integrationMode = new URLSearchParams(location.search).get("mode") || "standalone";
const backgroundOnly = integrationMode === "background";
const syncId = new URLSearchParams(location.search).get("channel");
const stateKey = syncId ? "villa-stark-state:" + syncId : null;
const syncBus = syncId ? new BroadcastChannel("villa-stark:" + syncId) : null;
function publishState() {
  if (backgroundOnly || !syncBus) return;
  const snapshot = { state: S, room: roomView, lastRoom: lastRoomView };
  try { sessionStorage.setItem(stateKey, JSON.stringify(snapshot)); } catch { /* Live sync remains available when storage is disabled. */ }
  syncBus.postMessage({ type: "state", snapshot });
}


/* ---------------- définition de la villa ---------------- */
const ROOMS = [
  // étage
  { id: "Living",  name: "SALON",  floor: 1, i: 0, shade: true,  tv: "swisscom", plan: [32, 30, 254, 238] },
  { id: "Dining",  name: "SALLE À MANGER",       floor: 1, i: 1, shade: true,  plan: [340, 30, 180, 238] },
  { id: "Kitchen", name: "CUISINE",      floor: 1, i: 2, shade: true,  plan: [525, 30, 193, 238] },
  { id: "Office",  name: "BUREAU",       floor: 1, i: 3, shade: true,  plan: [722, 30, 178, 238] },
  // rez
  { id: "Cinema",  name: "CINÉMA",       floor: 0, i: 0, shade: true, tv: "apple",  plan: [32, 272, 216, 256] },
  { id: "Fitness", name: "FITNESS",      floor: 0, i: 1, shade: true, plan: [252, 272, 148, 256] },
  { id: "Entry",   name: "ENTRÉE",        floor: 0, i: 2, shade: true, plan: [404, 272, 136, 256] },
  { id: "Master",  name: "SUITE PARENTALE", floor: 0, i: 3, shade: true,  plan: [544, 272, 216, 256] },
  { id: "Bedroom", name: "CHAMBRE AMIS",   floor: 0, i: 4, shade: true,  plan: [764, 272, 136, 256] },
  // extérieur
  { id: "Pool",    name: "PISCINE",         pool: true, plan: [930, 30, 160, 498] },
];
const SHADE_ROOMS = ["Living", "Dining", "Kitchen", "Office", "Fitness", "Entry", "Master", "Bedroom"]; // pièces dont la baie est visible sur la photo
// Fonctions disponibles par pièce : la barre du bas ne montre que celles-ci (sécurité et interphone sont des fonctions maison, toujours là).
function roomFeatures(id){
  const r=roomById[id]; if(!r) return null;
  return { home:true, lights:true, shades:!!(r.shade&&INT[id]&&INT[id].win), climate:!r.pool, tv:!!r.tv, music:true, security:true, intercom:true };
}
const featureAvailable=(k,id)=>{const f=id?roomFeatures(id):null;return !f||f[k]!==false;};
const SOURCES = ["Spotify", "Radio", "TV", "AirPlay"];
const ZONES = ["PORTE D’ENTRÉE", "PORTE DU GARAGE", "BAIES TERRASSE", "DÉTECTION SALON", "DÉTECTION BUREAU", "PÉRIMÈTRE PISCINE"];
// Niveaux d'accueil par pièce (scènes « Tout allumer » et « Je rentre ») : une maison allumée n'est pas uniforme.
const WELCOME = { Living: 85, Dining: 90, Kitchen: 90, Office: 70, Entry: 70, Fitness: 80, Master: 60, Bedroom: 55, Cinema: 35, Pool: 70 };
const NAV = [["home", "ACCUEIL"], ["lights", "LUMIÈRES"], ["shades", "STORES"], ["climate", "CLIMAT"], ["tv", "TV"], ["music", "MUSIQUE"], ["security", "SÉCURITÉ"], ["intercom", "INTERPHONE"]];
const COLORS = { "3000": "#FFC878", "6000": "#DCEBFF", red: "#FF4A3C", green: "#3CE07A", blue: "#3C7CFF", white: "#F2EEE6" };
const rgbwColor=l=>/^#[0-9a-f]{6}$/i.test(l.rgbw)?l.rgbw:COLORS[l.rgbw];
const roomById = Object.fromEntries(ROOMS.map(r => [r.id, r]));
// icônes fines chauffage / climatisation (trait 1.5, remplace les emojis)
const ICO_HEAT = `<svg class="ico heat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c.9 3.6 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.3 1-4.2 2.4-5.6.2 1.7 1.1 2.7 2.3 3C10.7 8.4 11.1 5.4 12 2.5z"/><path d="M12 21a2.6 2.6 0 0 0 2.6-2.6c0-1.6-1.4-2.4-2.6-4.2-1.2 1.8-2.6 2.6-2.6 4.2A2.6 2.6 0 0 0 12 21z"/></svg>`;
const ICO_COOL = `<svg class="ico cool" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M4.2 7l15.6 10M4.2 17L19.8 7"/><path d="M12 2l-2.2 2.2M12 2l2.2 2.2M12 22l-2.2-2.2M12 22l2.2-2.2M4.2 7l3 .8M4.2 7l.8-3M19.8 17l-3-.8M19.8 17l-.8 3M4.2 17l3-.8M4.2 17l.8 3M19.8 7l-3 .8M19.8 7l-.8-3"/></svg>`;
const hvacIco = c => c.heat ? ICO_HEAT : c.ac ? ICO_COOL : "";

/* ---------------- état ---------------- */
const S = {
  page: "home", scene: null, theme: (() => { try { return localStorage.getItem("villa-stark-theme-v2") || "glacier"; } catch { return "glacier"; } })(),
  lights: {}, climate: {}, music: {}, shades: {},
  house: { gate: false, garage: false, pool: false },
  security: { mode: "disarmed", alarm: false, zones: ZONES.map(n => ({ name: n, open: false })) },
  intercom: { state: "idle", muted: false, msg: null },
  tv: { dev: null, swisscom: { power: false, ch: "", vol: 18, mute: false }, apple: { power: false, vol: 18, mute: false, app: "" } },
};
function defaults() {
  ROOMS.forEach(r => {
    S.lights[r.id] = { strip: "off", spots: "off", rgbw: "off", lv: { strip: 80, spots: 80, rgbw: 80 } };
    S.climate[r.id] = { heat: false, heatSP: 21.0, ac: false, acSpeed: 1, acSP: 24.0, temp: 20 + Math.round(Math.random() * 30) / 10 };
    S.music[r.id] = { src: null, vol: 40, mute: false };
  });
  ROOMS.filter(r => r.shade).forEach(r => (S.shades[r.id] = { pos: 0, blackout: { pos: 0 } }));
  S.tv.routes={Living:'swisscom',Cinema:'apple'};S.tv.dev=null;
  Object.assign(S.tv.swisscom,{power:true,ch:'1',paused:false});
  Object.assign(S.tv.apple,{power:true,app:'Football',focus:0,paused:false});
}
defaults();

/* ---------------- utilitaires ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const fmt = t => t.toFixed(1) + "°";
const anyLight = id => { const l = S.lights[id]; return l.strip !== "off" || l.spots !== "off" || (id === "Pool" && l.rgbw !== "off"); };
const anyLightHouse = () => ROOMS.some(r => anyLight(r.id));
const musicPlaying = () => ROOMS.some(r => S.music[r.id].src && !S.music[r.id].mute);
/* ---------------- variation progressive des éclairages (rampe type gradateur, 0→100 % en LIGHT_FADE_MS) ---------------- */
const LIGHT_FADE_MS = 2500, LIGHT_SLIDER_MS = 400;
const FX = Object.fromEntries(ROOMS.map(r => [r.id, { strip: { level: 0, k: "3000" }, spots: { level: 0, k: "3000" }, rgbw: { level: 0, k: "white" } }]));
let fxTimer = 0, fxLast = 0;
// Sonde de vérification (Playwright) : lecture seule de l'état.
window.__STARK_DEBUG={get S(){return S},get FX(){return FX},get fxTimer(){return fxTimer},get roomView(){return roomView}};
function stepLightFx(now) {
  let moving = false;
  for (const r of ROOMS) { const l = S.lights[r.id];
    for (const key of ["strip", "spots", "rgbw"]) {
      const f = FX[r.id][key], onK = l[key] !== "off" && (key !== "rgbw" || r.id === "Pool");
      if (onK) f.k = l[key];
      const target = onK ? l.lv[key] : 0, d = target - f.level;
      if (Math.abs(d) < 0.01) { f.level = target; continue; }
      const ms = f.fast && now - f.fast < 800 ? LIGHT_SLIDER_MS : LIGHT_FADE_MS;
      f.level += Math.sign(d) * Math.min(Math.abs(d), 100 * (now - fxLast) / ms); moving = true;
    } }
  fxLast = now; return moving;
}
function kickLightFx() {
  if (fxTimer) return; fxLast = performance.now();
  fxTimer = setInterval(() => { const moving = stepLightFx(performance.now()); renderHouse(); if (roomView) renderRoomView(); if (!moving) { clearInterval(fxTimer); fxTimer = 0; } }, 50);
}
// État visuel (niveaux en cours de variation), même forme que S.lights[id].
function visualLights(id) { const f = FX[id], o = { lv: {} }; for (const key of ["strip", "spots", "rgbw"]) { o[key] = f[key].level > 0.5 ? f[key].k : "off"; o.lv[key] = Math.round(f[key].level); } return o; }
function roomLightColor(id) {
  const l = visualLights(id);
  if (id === "Pool" && l.rgbw !== "off") return { color: rgbwColor(l), level: l.lv.rgbw };
  const parts = [];
  if (l.strip !== "off") parts.push({ color: COLORS[l.strip], level: l.lv.strip });
  if (l.spots !== "off") parts.push({ color: COLORS[l.spots], level: l.lv.spots });
  if (!parts.length) return { color: "#000", level: 0 };
  parts.sort((a, b) => b.level - a.level);
  return parts[0];
}

/* ---------------- la villa (photos + calques) ----------------
   Base : photo de la villa toutes lumières éteintes. Pour chaque pièce, un calque
   découpé dans la photo « lumières allumées » (clip-path sur la baie vitrée),
   dont l'opacité suit le niveau du variateur et dont la teinte suit la couleur
   choisie. Stores, portail, garage, piscine, sécurité : calques par-dessus.
   Calques recadrés sur la photographie originale 1672×941. */
const WIN = { // registered to the new 1672×941 original photograph
  Living: [304, 316, 326, 155], Dining: [698, 330, 205, 142], Kitchen: [964, 348, 239, 123], Office: [1262, 373, 166, 98],
  Cinema: [356, 516, 173, 129], Fitness: [588, 516, 189, 128], Entry: [840, 505, 174, 139], Master: [1102, 518, 253, 126], Bedroom: [1420, 517, 165, 127],
};
const PORTAIL = [237, 535, 65, 111], GARAGE = [37, 554, 164, 91];
const GARAGE_FG = "polygon(0 100%,0 100%,0 100%)";
const POOL_PTS = [[1318, 666], [1672, 671], [1672, 739], [1533, 735]];
const POOL_CLIP = "polygon(" + POOL_PTS.map(([x, y]) => `${x / 1672 * 100}% ${y / 941 * 100}%`).join(", ") + ")";
// intérieurs : zones de la baie vitrée et de l'écran TV, en % de la photo
const INT = {
 Living: { win:[0,6.3,44.4,63.6],winClip:"polygon(0 0,100% 24%,100% 86%,0 100%)", tv:[70.3,21.2,17.7,21.7],tvClip:"polygon(0 17%,100% 0,100% 95%,0 98.5%)",tvQuad:[[0,.17],[1,0],[1,.95],[0,.985]] },
 Dining: { win:[46,1,54,85],winClip:"polygon(0 35%,100% 0,100% 100%,0 68%)" }, Kitchen: { win:[65.5,9,34.5,65],winClip:"polygon(0 22%,100% 0,100% 100%,0 82%)" }, Office: { win:[77,0,23,91],winClip:"polygon(0 21%,100% 0,100% 100%,0 82%)" },
 Cinema: { tv:[56.58,20.62,29.25,31.14], tvClip:"polygon(0 18%,100% 0,100% 100%,0 90%)",tvQuad:[[0,.18],[1,0],[1,1],[0,.9]] }, Fitness: { win:[0,0,48,98],winClip:"polygon(0 0,100% 32%,100% 69%,0 100%)" }, Entry: { win:[86.6,0,13.4,88.3],winClip:"polygon(0 0,100% 0,100% 100%,0 91%)" },
 Master: { win:[50.5,5.3,49.5,68.5],winClip:"polygon(0 24%,100% 0,100% 100%,0 89%)" }, Bedroom: { win:[78.6,11,17.2,48.4],winClip:"polygon(0 11%,100% 0,100% 100%,0 94%)" }, Pool: {},
};
// Silhouettes de premier plan : le store passe derrière les meubles, pas devant eux.
const SHADE_FOREGROUND={
 Living:[[[0,59],[3,57],[7,59],[10,63],[13,64],[17,70],[19,84],[13,92],[4,87],[0,80]]],
 Dining:[[[0,56],[56,56],[65,59],[75,62],[73,100],[0,100]]],
 Kitchen:[[[0,52],[65,51],[78,54],[78,71],[70,80],[0,100]]],
 Fitness:[[[6,64],[23,57],[28,44],[36,45],[44,54],[44,58],[30,57],[28,71],[47,83],[44,89],[8,89],[6,85]],[[43,45],[46,45],[50,52],[52,62],[48,74],[42,75],[40,70]]],
 Master:[] // Détourage détaillé en pixels photo dans shade-scene.js.
};
// Photographie originale, sans décalage entre la scène et ses calques.
const SCENE = { W: 1672, H: 941, ox: 0, oy: 0 };
const sx = x => (x + SCENE.ox) / SCENE.W * 100, sy = y => (y + SCENE.oy) / SCENE.H * 100;
const pct = ([x, y, w, h]) => ({ left: sx(x) + "%", top: sy(y) + "%", width: w / SCENE.W * 100 + "%", height: h / SCENE.H * 100 + "%" });
// trois circuits indépendants : ruban LED (corniche, en haut), spots (éclairage général), COULEURS (lumière d'ambiance, en bas)
const TEMP = { "3000": "#FFC878", "6000": "#D6E6FF" };
function circuits(id) {
  const l = visualLights(id);
  return {
    strip: l.strip !== "off" ? { color: TEMP[l.strip], level: l.lv.strip, cool: l.strip === "6000" } : null,
    spots: l.spots !== "off" ? { color: TEMP[l.spots], level: l.lv.spots, cool: l.spots === "6000" } : null,
    rgbw:  id === "Pool" && l.rgbw !== "off" ? { color: rgbwColor(l), level: l.lv.rgbw, white: l.rgbw === "white" } : null,
  };
}
const COOL_FILTER = "sepia(0.55) hue-rotate(178deg) saturate(0.85) brightness(1.12)";

const H = { rooms: {} };
function createPoolLighting(view) {
  const plane = document.createElementNS("http://www.w3.org/2000/svg","svg");
  plane.classList.add("pool-lighting"); plane.setAttribute("viewBox","0 0 1672 941"); plane.setAttribute("preserveAspectRatio",view === "interior" ? "xMidYMid slice" : "none"); plane.setAttribute("aria-hidden","true");
  const underwater = view === "interior" ? [[390,720,1],[715,677,.85],[1040,645,.65],[1146,617,.55]] : [[1412,689,.25],[1500,695,.25],[1600,699,.25]];
  const deck = view === "interior" ? [[300,703,.65],[620,641,.6],[955,584,.45],[1240,685,.65],[1080,785,.8],[900,890,1]] : [[1380,655,.22],[1490,660,.22],[1605,666,.22],[1560,745,.22]];
  const gradient = "pool-light-" + view;
  plane.innerHTML = `<defs>${["water","deck"].map(kind=>`<radialGradient id="${gradient}-${kind}"><stop stop-color="var(--pool-${kind}-color)" stop-opacity=".65"/><stop offset=".4" stop-color="var(--pool-${kind}-color)" stop-opacity=".28"/><stop offset="1" stop-color="var(--pool-${kind}-color)" stop-opacity="0"/></radialGradient>`).join("")}</defs>` + [...underwater.map(p=>[...p,true]),...deck.map(p=>[...p,false])].map(([x,y,s,water])=>`<g transform="translate(${x} ${y}) scale(${s})" class="pool-spot ${water ? "underwater" : "deck"}"><g class="pool-illumination"><ellipse cy="${water ? 14 : 0}" rx="${water ? 110 : 65}" ry="${water ? 48 : 25}" fill="url(#${gradient}-${water ? "water" : "deck"})"/>${water ? `<ellipse cy="50" rx="65" ry="85" fill="url(#${gradient}-${water ? "water" : "deck"})" opacity=".4"/>` : ""}</g><ellipse rx="7" ry="3.5" fill="#293038" stroke="#8b9698" stroke-width="1"/><ellipse class="pool-spot-core" rx="4" ry="2"/></g>`).join("");
  return plane;
}
function updatePoolLighting(plane) {
  if (!plane) return;
  const c=circuits('Pool');for(const [kind,key] of [['underwater','spots'],['deck','strip']]){const circuit=c.rgbw||c[key],active=!!circuit&&circuit.level>0&&!S.house.pool,color=active?circuit.color:'#18252b';plane.style.setProperty('--pool-'+(kind==='underwater'?'water':'deck')+'-color',color);plane.querySelectorAll('.pool-spot.'+kind).forEach(g=>{g.querySelector('.pool-illumination').style.opacity=active?circuit.level/100:0;g.querySelector('.pool-spot-core').style.fill=color;});}

}
function div(cls, style = "") { const d = document.createElement("div"); d.className = cls; d.style.cssText = style; return d; }
// calque image plein cadre, positionné pour que la zone [x,y,w,h] de la photo tombe sur l'élément parent (qui la découpe)
function fullLayer(cls, img, [x, y, w, h]) {
  return div(cls, `position:absolute;left:${-x / w * 100}%;top:${-y / h * 100}%;width:${SCENE.W / w * 100}%;height:${SCENE.H / h * 100}%;background:url(${img}) 0 0/100% 100% no-repeat`);
}
function buildHouse() {
  const stage = $("#houseStage");
  ROOMS.filter(r => !r.pool).forEach(r => {
    const p = pct(WIN[r.id]);
    const win = div("win", `left:${p.left};top:${p.top};width:${p.width};height:${p.height}`);
    win.dataset.room = r.id;
    const lit = fullLayer("win-lit", "assets/original/hero-on.webp", WIN[r.id]); const strip = div("win-strip"); const rgbw = div("win-rgbw"); const glow = div("win-glow");
    const shade = div("win-shade"); const tv = div("win-tv"); const hvac = div("win-hvac"); const spill = div("win-spill");
    if (r.id === "Cinema") Object.assign(tv.style, {left:"12%",top:"18%",width:"29%",height:"32%"});
    const chip = div("win-chip"); chip.innerHTML = `<b>${r.name}</b><span></span>`;
    const clip = div("win-clip"); clip.appendChild(lit);
    win.append(spill, glow, clip, strip, rgbw, hvac, tv, shade, chip);
    win.addEventListener("click", () => enterRoom(r.id));
    stage.appendChild(win);
    H.rooms[r.id] = { win, lit, strip, rgbw, glow, spill, shade, tv, hvac, chip: chip.querySelector("span") };
  });
  // piscine
  const pool = div("pool", `clip-path:${POOL_CLIP}`); pool.dataset.room = "Pool";
  const pdark = div("pool-dark"), ptint = div("pool-tint"), pcover = div("pool-cover");
  pcover.appendChild(div("pool-cover-img", "position:absolute;inset:0;background:url(assets/original/mechanical-open.webp) 0 0/100% 100% no-repeat"));
  pool.append(pdark, ptint, pcover); pool.addEventListener("click", () => enterRoom("Pool")); stage.appendChild(pool);
  H.rooms.Pool = { dark: pdark, tint: ptint, cover: pcover };
  stage.appendChild(createPoolLighting("exterior"));
  // portail (coulissant) et garage (sectionnel)
  const g = pct(PORTAIL); const gateSlot = div("gate-slot", `left:${g.left};top:${g.top};width:${g.width};height:${g.height}`);
  const gateBg = fullLayer("gate-bg", "assets/original/mechanical-open.webp", PORTAIL);
  const gateL = div("gate-leaf gate-l"); gateL.appendChild(fullLayer("", "assets/original/hero-off.webp", PORTAIL));
  const gateR = div("gate-leaf gate-r"); gateR.appendChild(fullLayer("", "assets/original/hero-off.webp", PORTAIL));
  gateSlot.append(gateBg, gateL, gateR); stage.appendChild(gateSlot);
  const ga = pct(GARAGE); const garSlot = div("garage-slot", `left:${ga.left};top:${ga.top};width:${ga.width};height:${ga.height}`);
  const garIn = fullLayer("garage-inside", "assets/original/mechanical-open.webp", GARAGE), garDoor = div("garage-door"); garDoor.appendChild(fullLayer("", "assets/original/hero-off.webp", GARAGE));
  garDoor.appendChild(div("garage-door-edge"));
  const garFg = div("garage-fg", `clip-path:${GARAGE_FG}`); garFg.appendChild(fullLayer("", "assets/original/hero-off.webp", GARAGE));
  garSlot.append(garIn, garDoor, div("garage-lintel"), garFg); stage.appendChild(garSlot);
  H.gateL = gateL; H.gateR = gateR; H.garage = garDoor; H.garageIn = garIn;
  // sécurité, interphone
  H.beacon = $("#beacon"); H.visitor = $("#visitor");
  // bandeau des pièces
  const strip = $("#roomStrip"); H.thumbs = {};
  ROOMS.forEach(r => {
    const t = div("thumb", `background-image:url(assets/original/room-${r.id}.webp)`); t.innerHTML = `<i></i><span>${r.name}</span>`;
    t.onclick = () => (roomView === r.id ? leaveRoom() : enterRoom(r.id)); strip.appendChild(t); H.thumbs[r.id] = t;
  });
}

function renderHouse() {
  window.STARK_LANDSCAPE.exterior($("#houseStage"),!roomView);
  window.STARK_MIST.render($("#houseStage"),!roomView);
  renderExteriorTV();
  window.STARK_EXTERIOR_FIRE.render(H.rooms.Living.win,!roomView && integrationMode!=='panel' && !['alloff','departure','night'].includes(S.scene) && Math.max(S.shades.Living.pos,shadeState('Living','blackout').pos)<100,H.rooms.Living.shade);
  if (!S.house.gateMotion) S.house.gatePosition = S.house.gate ? 1 : 0;
  ROOMS.filter(r => !r.pool).forEach(r => {
    const h = H.rooms[r.id], c3 = circuits(r.id);
    // spots : la photo « allumée » révélée, en version froide si 6000 K
    h.lit.style.opacity = c3.spots ? 0.12 + 0.88 * Math.pow(c3.spots.level / 100, 0.72) : 0;
    h.lit.style.filter = c3.spots && c3.spots.cool ? COOL_FILTER : "none";
    // ruban LED en corniche : bande lumineuse en haut de la baie
    h.strip.style.setProperty("--c", c3.strip ? c3.strip.color : "transparent");
    h.strip.style.opacity = c3.strip ? 0.18 + 0.62 * Math.pow(c3.strip.level / 100, 0.8) : 0;
    // COULEURS : lavage coloré depuis le bas
    h.rgbw.style.setProperty("--c", c3.rgbw ? c3.rgbw.color : "transparent");
    h.rgbw.style.opacity = c3.rgbw ? (c3.rgbw.white ? 0.35 : 0.6) + 0.4 * c3.rgbw.level / 100 : 0;
    // halo sur la façade : couleur du circuit dominant
    const dom = [c3.rgbw && !c3.rgbw.white ? { ...c3.rgbw, w: 1.2 } : null, c3.spots, c3.strip, c3.rgbw].filter(Boolean).sort((a, b) => b.level * (b.w || 1) - a.level * (a.w || 1))[0];
    const level = dom ? dom.level : 0, on = !!dom && level > 0;
    // Lumière qui déborde : floraison douce autour de la baie (flou, pas de contour) et nappe sur la terrasse.
    const spread = on ? Math.pow(level / 100, 0.8) : 0;
    h.glow.style.background = on ? dom.color : "transparent"; h.glow.style.opacity = 0.16 * spread;
    h.spill.style.setProperty("--c", on ? dom.color : "transparent"); h.spill.style.opacity = 0.55 * spread;
    const c = S.climate[r.id];
    h.chip.innerHTML = fmt(c.temp) + hvacIco(c);
    h.hvac.style.display = "none";
    // Baies de la vue maison : mêmes tissus que la scène (vignettes SVG), plus de dégradés CSS.
    if (r.shade) {
      const TH = window.STARK_SHADES.thumb, pr = S.shades[r.id].pos / 100, pb = shadeState(r.id, "blackout").pos / 100;
      h.shade.style.transform = "none"; h.shade.style.transition = "none"; h.shade.classList.add("has-thumb");
      if (window.STARK_SHADES.hasVoile?.(r.id)) {
        TH(h.shade, "blackout", pb); h.shade.dataset.type = "blackout";
        if (!h.voile) { h.voile = div("win-shade win-curtain win-voile has-thumb"); h.shade.parentElement.insertBefore(h.voile, h.shade); }
        TH(h.voile, "voile", pr, window.STARK_SHADES.voileSide(r.id));
      } else if (window.STARK_SHADES.hasCurtain(r.id)) {
        TH(h.shade, "roman", pr); h.shade.dataset.type = "roman";
        if (!h.curtain) { h.curtain = div("win-shade win-curtain has-thumb"); h.shade.parentElement.appendChild(h.curtain); }
        TH(h.curtain, "curtain", pb, window.STARK_SHADES.curtainSide(r.id));
      } else {
        const type = pb > pr ? "blackout" : "roman"; TH(h.shade, type, Math.max(pr, pb)); h.shade.dataset.type = type;
      }
    } else h.shade.style.transform = "scaleY(0)";
    if (r.tv) h.tv.style.display = "none";
  });
  // piscine
  const pl = anyLight("Pool"), { color, level } = roomLightColor("Pool"), P = H.rooms.Pool, pc = circuits("Pool");
  P.dark.style.opacity = pl ? 0.55 - 0.55 * level / 100 : 0.72;
  P.tint.style.opacity = 0;
  updatePoolLighting($("#houseStage .pool-lighting"));
  P.cover.style.clipPath = S.house.pool ? "inset(0 0 0 0)" : "inset(0 100% 0 0)";
  // portail, garage
  H.gateL.style.transform = S.house.gate ? "translateX(-100%)" : "none"; H.gateR.style.transform = S.house.gate ? "translateX(100%)" : "none";
  H.garage.style.transform = S.house.garage ? "translateY(-97%)" : "none"; H.garageIn.classList.toggle("open", S.house.garage);
  // sécurité
  const sec = S.security, armed = sec.mode !== "disarmed";
  $("#houseStage").dataset.sec = sec.alarm ? "alarm" : armed ? "armed" : "off";
  $("#houseStage").classList.toggle("alarm", sec.alarm);
  // interphone
  const ic = S.intercom;
  H.visitor.classList.toggle("here", ic.state !== "idle" || !!ic.visitor);
  H.visitor.classList.toggle("ringing", ic.state === "ringing");
  ROOMS.forEach(r => { const t = H.thumbs[r.id]; t.classList.toggle("lit", anyLight(r.id)); t.classList.toggle("active", roomView === r.id); });
  renderRoomView();
  publishState();
}

/* ---------------- vue intérieure d'une pièce ---------------- */
let roomView = null;
let lastRoomView = null;
function enterRoom(id, navigate = true) {
  if (backgroundOnly && !applyingSnapshot) { syncBus?.postMessage({ type: "command", action: "room", value: id }); return; }
  if (id === "Living" && roomView !== id && !applyingSnapshot) {
    S.tv.routes ||= {}; S.tv.routes.Living = "swisscom";
    S.tv.swisscom.power = true; S.tv.swisscom.paused = false;
    S.tv.swisscom.ch ||= "1";
  }
  roomView = id;
  lastRoomView = id;
  const r = roomById[id], v = $("#roomView");
  v.querySelector(".rv-photo").style.backgroundImage = `url(assets/original/room-${id}.webp)`;
  v.querySelector(".rv-title").textContent = r.name;
  const i = INT[id];
  const sh = v.querySelector(".rv-shade"), tv = v.querySelector(".rv-tv");
  if (i.win && r.shade) { Object.assign(sh.style, { left: i.win[0] + "%", top: i.win[1] + "%", width: i.win[2] + "%", height: i.win[3] + "%", display: "block" }); } else sh.style.display = "none";
  if (i.tv) { Object.assign(tv.style, { display: "flex", clipPath:i.tvClip || "none" }); } else tv.style.display = "none";
  // origine du zoom : la fenêtre cliquée
  const w = id === "Pool" ? [1400, 615, 10, 10] : WIN[id];
  v.style.transformOrigin = `${sx(w[0] + w[2] / 2)}% ${sy(w[1] + w[3] / 2)}%`;
  if (!$("#houseStage").classList.contains("zoomed")) $("#houseStage").style.transformOrigin = v.style.transformOrigin;
  $("#houseStage").classList.add("zoomed"); v.classList.add("open");
  if (!navigate && !featureAvailable(navKey(), id)) navigate = true;
  if (navigate) go("light:" + id); else render();
}
function leaveRoom(keepPage = false) { if (backgroundOnly && !applyingSnapshot) { syncBus?.postMessage({ type: "command", action: "exterior" }); return; } roomView = null; $("#roomView").classList.remove("open"); $("#houseStage").classList.remove("zoomed"); if (keepPage) render(); else go("lights"); }
function renderRoomView() {
  if (!roomView) return;
  const id = roomView, r = roomById[id], v = $("#roomView"), l = S.lights[id], c3 = circuits(id), on = anyLight(id);
  // L’environnement photographique reste stable ; seuls les luminaires de chaque circuit varient.
  v.querySelector('.rv-photo').style.filter='none';v.querySelector('.rv-night').style.opacity=0;v.querySelector('.rv-strip').style.opacity=0;
  const lx = visualLights(id);
  window.STARK_LIGHTING.render(v,id,lx,INT[id].tv);
  window.STARK_RELIGHT.render(v,id,lx);
  window.STARK_FIXTURES.render(v,id,lx);
  window.STARK_LEDS.render(v,id,lx);
  window.STARK_FIREPLACE.render(v,id);
  const rg = v.querySelector(".rv-rgbw"); rg.style.opacity = 0;
  if (id === "Pool" && !v.querySelector(".pool-lighting")) v.appendChild(createPoolLighting("interior"));
  const poolLights = v.querySelector(".pool-lighting"); if (poolLights) { poolLights.style.display = id === "Pool" ? "block" : "none"; updatePoolLighting(poolLights); }
  if(r.shade&&INT[id].win){
    window.STARK_SHADES.render(v.querySelector('.rv-shade'),id,INT[id].win,INT[id].winClip,SHADE_FOREGROUND[id],{roman:shadeState(id,'roman'),blackout:shadeState(id,'blackout')},v);
  }
  window.STARK_LANDSCAPE.interior(v,id,v.querySelector('.rv-shade'),r.shade?{roman:shadeState(id,'roman'),blackout:shadeState(id,'blackout')}:null);
  if (r.tv) {
    const e = v.querySelector(".rv-tv"), rect = INT[id].tv, cover = Math.max(v.clientWidth/1672,v.clientHeight/941);
    Object.assign(e.style,{left:((v.clientWidth-1672*cover)/2+rect[0]/100*1672*cover)+"px",top:((v.clientHeight-941*cover)/2+rect[1]/100*941*cover)+"px",width:rect[2]/100*1672*cover+"px",height:rect[3]/100*941*cover+"px"});
    paintTVScreen(e, tvSourceForRoom(r));
  }
  const c = S.climate[id], m = S.music[id];
  v.querySelector(".rv-climate").style.display = id === "Pool" ? "none" : "flex";
  v.querySelector(".rv-climate").innerHTML = `<b>${fmt(c.temp)}</b>${hvacIco(c)}${c.heat ? "chauffage " + fmt(c.heatSP) : c.ac ? "clim " + fmt(c.acSP) + " · vitesse " + c.acSpeed : "climat en veille"}`;
  const mu = v.querySelector(".rv-music"); mu.style.opacity = m.src ? 1 : 0; mu.innerHTML = `<div class="eq-badge" style="opacity:${m.mute ? 0.3 : 1}"><i></i><i></i><i></i><i></i></div>${(m.src || "").toUpperCase()} · ${m.mute ? "MUET" : m.vol + " %"}`;
  const li = v.querySelector(".rv-lights");
  li.textContent = !on ? "éclairage éteint" : [l.strip !== "off" ? window.STARK_LIGHTING.label(id,"strip")+" · "+l.strip+"K "+l.lv.strip+" %" : "", l.spots !== "off" ? window.STARK_LIGHTING.label(id,"spots")+" · "+l.spots+"K "+l.lv.spots+" %" : "", l.rgbw !== "off" ? (l.rgbw.startsWith("#")?"COULEUR PERSONNALISÉE": "COULEURS " + l.rgbw.toUpperCase()) + " " + l.lv.rgbw + " %" : ""].filter(Boolean).join(" · ");
}

/* ---------------- navigation de la dalle ---------------- */
function go(p) {
  S.page = p;
  if(p==='shades'){S.shadeRoom=featureAvailable('shades',roomView)&&roomView?roomView:(featureAvailable('shades',S.shadeRoom)&&S.shadeRoom)||((lastRoomView&&featureAvailable('shades',lastRoomView))?lastRoomView:'Living');if(roomView!==S.shadeRoom)enterRoom(S.shadeRoom,false);else render();return;}
  const id = p.startsWith("light:") ? p.slice(6) : p.startsWith("clim:") ? p.slice(5) : null;
  if (id && roomById[id] && roomView !== id) enterRoom(id, false); else render();
}
function pageTitle() {
  const p = S.page;
  if (p.startsWith("light:")) return roomById[p.slice(6)].name;
  if (p.startsWith("clim:")) return roomById[p.slice(5)].name;
  if (p === "shades" && S.shadeRoom && roomById[S.shadeRoom]) return roomById[S.shadeRoom].name;
  return { home: "", lights: "ÉCLAIRAGE", shades: "STORES", "shades:plan": "STORES", climate: "CLIMAT", tv: "TV", "tv:swisscom": "SWISSCOM TV", "tv:apple": "APPLE TV", music: "MUSIQUE", security: "SÉCURITÉ", intercom: "INTERPHONE" }[p] || "";
}
function navKey() { const p = S.page; return p.startsWith("light") ? "lights" : p.startsWith("clim") ? "climate" : p.startsWith("tv") ? "tv" : p.startsWith("shades") ? "shades" : p; }

const THEMES = [["aurum", "Sombre — or sur nuit"], ["glacier", "Clair élégant — verre clair"], ["carbone", "Verre dépoli — graphite et cuivre"]];
function renderThemeBar() {
  const bar = $("#themeBar"); bar.querySelectorAll("button").forEach(b => b.remove());
  THEMES.forEach(([k, lbl]) => { const b = document.createElement("button"); b.className = (S.theme === k ? "sel" : ""); b.innerHTML = `<i class="d-${k}"></i>${lbl.split(" — ")[0]}`; b.title = lbl; b.onclick = () => { S.theme = k; try { localStorage.setItem("villa-stark-theme-v2", k); } catch {} render(); }; bar.appendChild(b); });
}
function render() {
  kickLightFx();
  const tsw = $("#tsw"); tsw.classList.toggle("home", S.page === "home"); tsw.dataset.theme = S.theme;
  $("#hdrTitle").textContent = pageTitle();
  renderThemeBar();
  const nb = $("#navbar"); nb.innerHTML = "";
  NAV.filter(([k]) => featureAvailable(k, roomView)).forEach(([k, lbl]) => {
    const b = document.createElement("button"); b.className = "nav-btn" + (navKey() === k ? " sel" : "");
    b.innerHTML = `<img src="assets/Icon_${k}.png" alt="">${lbl}`; b.onclick = () => goNav(k); nb.appendChild(b);
  });
  const pg = $("#page"); pg.className = "page"; pg.innerHTML = "";
  const p = S.page;
  if (p === "home") renderHome(pg);
  else if (p === "lights") renderPlan(pg, "light");
  else if (p.startsWith("light:")) renderRoomLights(pg, p.slice(6));
  else if (p === "shades") renderShades(pg);
  else if (p === "shades:plan") renderPlan(pg, "shade");
  else if (p === "climate") renderPlan(pg, "clim");
  else if (p.startsWith("clim:")) renderRoomClimate(pg, p.slice(5));
  else if (p === "tv") renderTV(pg);
  else if (p === "tv:swisscom") renderSwisscom(pg);
  else if (p === "tv:apple") renderApple(pg);
  else if (p === "music") renderMusic(pg);
  else if (p === "security") renderSecurity(pg);
  else if (p === "intercom") renderIntercom(pg);
  renderHouse();
  document.querySelectorAll(".nav-btn,.scene-btn,.theme-bar button,.btn").forEach(b => { b.setAttribute("aria-pressed", String(b.classList.contains("sel"))); });
  document.querySelectorAll(".status-tile").forEach(tile => { tile.tabIndex = 0; tile.setAttribute("role", "button"); tile.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tile.click(); } }; });
}
function btn(label, cls = "", on = null, sel = false) {
  const b = document.createElement("button"); b.className = "btn " + cls + (sel ? " sel" : ""); b.innerHTML = label;
  if (on) b.onclick = e => { on(e); render(); };
  return b;
}
function card(x, y, w, h, title) {
  const c = document.createElement("div"); c.className = "card"; c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;${h ? "height:" + h + "px;" : ""}`;
  if (title) { const t = document.createElement("div"); t.className = "card-title"; t.textContent = title; c.appendChild(t); }
  return c;
}

/* ---------------- Home ---------------- */
function renderHome(pg) {
  pg.innerHTML = `<div class="home-bg"></div><img class="home-logo" src="/assets/logo-frequence-tv-5LGUrtbd.png" alt="Frequence TV">
    <div class="home-clock"><div class="time" id="homeTime"></div><div class="date" id="homeDate"></div></div>
    <div class="home-welcome">BIENVENUE CHEZ VOUS</div><div class="status-row" id="statusRow"></div>
    <div class="home-section" style="left:40px"><div class="label">VOTRE QUOTIDIEN</div><div class="scene-row" id="sceneRow"></div></div>
    <div class="home-section" style="left:820px"><div class="label">ACCÈS</div><div class="scene-row access-row" id="accessRow"></div></div>
    <div class="home-section home-row2" style="left:40px"><div class="label">ÉCLAIRAGE</div><div class="scene-row" id="lightRow"></div></div>
    <div class="home-section home-row2" style="left:376px"><div class="label">STORES</div><div class="scene-row" id="shadeRow"></div></div>`;
  const ic = S.intercom, living = S.climate.Living;
  const tiles = [
    ["lights", "ÉCLAIRAGE", anyLightHouse() ? "MARCHE" : "TOUT ÉTEINDRE", anyLightHouse(), "lights"],
    ["climate", "CLIMAT SALON", fmt(living.temp) + hvacIco(living), living.heat || living.ac, "clim:Living"],
    ["music", "MUSIQUE", musicPlaying() ? "EN LECTURE" : "ARRÊT", musicPlaying(), "music"],
    ["intercom", "INTERPHONE", ic.state === "ringing" ? "APPEL ENTRANT" : ic.state === "call" ? "EN LIGNE" : "AUCUN APPEL", ic.state !== "idle", "intercom"],
  ];
  const sr = $("#statusRow");
  tiles.forEach(([ico, l, v, on, dest]) => {
    const t = document.createElement("div"); t.className = "status-tile" + (on ? " on" : "") + (ico === "intercom" && ic.state === "ringing" ? " ring" : "");
    t.innerHTML = `<img src="assets/Icon_${ico}.png" alt=""><div><div class="label">${l}</div><div class="value">${v}</div></div>`;
    t.onclick = () => go(dest); sr.appendChild(t);
  });
  const scenes = [["arrival", "JE RENTRE"], ["departure", "JE PARS"], ["evening", "JE REÇOIS"], ["cinema", "MON FILM"], ["night", "BONNE NUIT"], ["alloff", "TOUT ÉTEINDRE"]];
  scenes.forEach(([k, l]) => {
    const b = document.createElement("button"); b.className = "scene-btn" + (S.scene === k ? " sel" : "");
    b.innerHTML = `<img src="assets/Icon_${k === "cinema" ? "tv" : k}.png" alt="">${l}`; b.onclick = () => { runScene(k); render(); $("#sceneRow")?.children[scenes.findIndex(s => s[0] === k)]?.classList.add("flash"); };
    $("#sceneRow").appendChild(b);
  });
  [["gate", "PORTAIL", "gate"], ["garage", "GARAGE", "garage"], ["pool", "COUVERTURE", "pool"]].forEach(([k, l, ico]) => {
    const on = S.house[k];
    const b = document.createElement("button"); b.className = "scene-btn" + (on ? " sel" : "");
    b.innerHTML = `<img src="assets/Icon_${ico}.png" alt="">${l}<span class="st">${k === "pool" ? (on ? "FERMÉE" : "OUVERTE") : (on ? "OUVERT" : "FERMÉ")}</span>`;
    b.onclick = () => { S.house[k] = !S.house[k]; render(); }; $("#accessRow").appendChild(b);
  });
  const allOn = ROOMS.every(r => anyLight(r.id)), noneOn = !anyLightHouse();
  [["lights", "TOUT ALLUMER", () => ROOMS.forEach(r => setLight(r.id, "3000", "3000", WELCOME[r.id] || 80)), allOn], ["alloff", "TOUT ÉTEINDRE", () => allOff(), noneOn]].forEach(([ico, l, fn, sel]) => {
    const b = document.createElement("button"); b.className = "scene-btn" + (sel ? " sel" : ""); b.innerHTML = `<img src="assets/Icon_${ico}.png" alt="">${l}`; b.onclick = () => { fn(); S.scene = null; render(); }; $("#lightRow").appendChild(b);
  });
  const allUp = SHADE_ROOMS.every(id => !S.shades[id].pos&&!shadeState(id,"blackout").pos), allDown = SHADE_ROOMS.every(id => S.shades[id].pos === 100&&shadeState(id,"blackout").pos===100);
  [["shades", "TOUT OUVRIR", 0, allUp], ["shades", "TOUT FERMER", 100, allDown]].forEach(([ico, l, pos, sel]) => {
    const b = document.createElement("button"); b.className = "scene-btn" + (sel ? " sel" : ""); b.innerHTML = `<img src="assets/Icon_${ico}.png" alt="">${l}`; b.onclick = () => { stopAllShadeMotion(); SHADE_ROOMS.forEach(id => setRoomShades(id,pos)); render(); }; $("#shadeRow").appendChild(b);
  });
  tickClock();
}

/* ---------------- plan (éclairage / climat) ---------------- */
const ROOM_ICONS = {
  Living: '<path d="M4 11V8a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M4 16v3m16-3v3M3 10a2 2 0 0 1 2 2v2h14v-2a2 2 0 1 1 4 0v5H1v-5a2 2 0 0 1 2-2Z"/>',
  Dining: '<rect x="7" y="5" width="10" height="14" rx="2"/><path d="M3 6v12m18-12v12M10 2h4m-4 20h4"/>',
  Kitchen: '<path d="M4 9h16v12H4zM4 4h16v5M7 6h.01M11 6h.01M17 6h.01"/><rect x="7" y="12" width="10" height="6" rx="1"/>',
  Office: '<rect x="4" y="3" width="16" height="12" rx="2"/><path d="M8 21h8m-4-6v6M2 17h20"/>',
  Cinema: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="m10 7 5 3-5 3ZM8 21h8m-4-4v4"/>',
  Fitness: '<path d="m6 6 12 12M4 3 3 4l5 5 1-1ZM16 15l-1 1 5 5 1-1ZM8 2l3 3M2 8l3 3m14 2 3 3m-9 3 3 3"/>',
  Entry: '<path d="M4 21h16M6 21V3h12v18M10 3v18m4-9h.01"/>',
  Master: '<path d="M3 18v3m18-3v3M3 11V5h18v6M2 18v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5Z"/><path d="M6 8h4m4 0h4"/>',
  Bedroom: '<path d="M4 18v3m16-3v3M4 11V5h16v6M3 18v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5Z"/><path d="M8 8h8"/>',
  Pool: '<path d="M7 14V4a2 2 0 0 1 4 0m3 10V4a2 2 0 0 1 4 0M7 7h7m-7 4h7M2 17q2-2 4 0t4 0 4 0 4 0 4 0M2 21q2-2 4 0t4 0 4 0 4 0 4 0"/>'
};
function renderPlan(pg, mode) {
  const plan = document.createElement("div"); plan.className = "plan"; pg.appendChild(plan);
  ROOMS.forEach(r => {
    const [x, y, w, h] = r.plan, b = document.createElement("button"); b.className = "plan-btn";
    b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    if (mode === "shade" && !featureAvailable("shades", r.id)) return;
    if (mode === "light") { b.title = r.name; b.setAttribute("aria-label", r.name); b.onclick = () => go("light:" + r.id); }
    else if (mode === "shade") { b.title = r.name; b.setAttribute("aria-label", r.name); b.onclick = () => { S.shadeRoom = r.id; go("shades"); }; }
    else { const c = S.climate[r.id]; if (c.heat) b.classList.add("sel"); else if (c.ac) b.classList.add("cool");
      b.title = r.name; b.setAttribute("aria-label", r.name); b.innerHTML = `<span class="sub">${fmt(c.temp)}</span>`; b.onclick = () => go("clim:" + r.id); }
    const icon = document.createElement("span"); icon.className = "plan-room-icon"; icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ROOM_ICONS[r.id]}</svg>`; b.appendChild(icon);
    const label = document.createElement("span"); label.className = "plan-room-name"; label.textContent = r.name; b.appendChild(label);
    plan.appendChild(b);
  });
}

/* ---------------- en-tête « Pièce » commun (Lumières, Stores, Climat) ---------------- */
const NAV_ICONS={prev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>'};
function roomNav(feature, id, goRoom, planPage) {
  const list = ROOMS.filter(r => featureAvailable(feature, r.id)).map(r => r.id), i = Math.max(0, list.indexOf(id));
  const nav = div("room-nav"); nav.setAttribute("role", "group"); nav.setAttribute("aria-label", "Choix de la pièce");
  const arrow = (dir, lbl) => { const b = document.createElement("button"); b.className = "room-nav-btn"; b.innerHTML = NAV_ICONS[dir]; b.setAttribute("aria-label", lbl); b.onclick = () => goRoom(list[(i + (dir === "next" ? 1 : list.length - 1)) % list.length]); return b; };
  const label = document.createElement("label"); label.className = "room-nav-select"; label.innerHTML = "<span>PIÈCE</span>";
  const select = document.createElement("select"); select.setAttribute("aria-label", "Pièce"); list.forEach(rid => { const o = document.createElement("option"); o.value = rid; o.textContent = roomById[rid].name; o.selected = rid === id; select.appendChild(o); });
  select.onchange = () => goRoom(select.value); label.appendChild(select);
  const plan = document.createElement("button"); plan.className = "room-nav-plan"; plan.innerHTML = NAV_ICONS.plan + "<b>PLAN</b>"; plan.setAttribute("aria-label", "Plan des pièces"); plan.onclick = () => go(planPage);
  nav.append(arrow("prev", "Pièce précédente"), label, arrow("next", "Pièce suivante"), plan);
  return nav;
}
// Appui sur la barre du bas : Lumières / Climat ouvrent la pièce affichée (le plan se rejoint par le bouton Plan de l'en-tête).
function goNav(k) {
  const target = roomView || lastRoomView;
  if (k === "lights" && target && featureAvailable("lights", target)) return go("light:" + target);
  if (k === "climate" && target && featureAvailable("climate", target)) return go("clim:" + target);
  go(k);
}
/* ---------------- éclairage d'une pièce ---------------- */
function hsvColor(h,s){const c=s,x=c*(1-Math.abs(h/60%2-1)),m=1-c,rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');}
function renderPoolWheel(l){
  const rg=card(0,0,0,null,'COULEUR DES SPOTS');rg.classList.add('pool-color-card');
  const layout=div('color-wheel-layout'),wheel=div('color-wheel');wheel.tabIndex=0;wheel.setAttribute('role','slider');wheel.setAttribute('aria-label','Couleur des spots de la piscine');wheel.setAttribute('aria-valuemin','0');wheel.setAttribute('aria-valuemax','359');
  const marker=div('color-wheel-marker');wheel.appendChild(marker);
  let hue=({red:4,green:145,blue:220}[l.rgbw]??l.rgbwHue??220),sat=l.rgbw==='white'?0:(l.rgbw.startsWith('#')||l.rgbw==='off'?l.rgbwSaturation??.85:.85);
  const controls=div('color-wheel-controls'),status=div('color-wheel-status');status.setAttribute('aria-live','off');
  const white=btn('BLANC','',()=>{l.rgbw='white';l.rgbwSaturation=0;},l.rgbw==='white'),off=btn('ARRÊT','',()=>{l.rgbw='off';},l.rgbw==='off');controls.append(status,white,off);
  function update(){const angle=hue*Math.PI/180;wheel.style.setProperty('--wheel-x',(50+48*sat*Math.cos(angle))+'%');wheel.style.setProperty('--wheel-y',(50+48*sat*Math.sin(angle))+'%');wheel.setAttribute('aria-valuenow',Math.round(hue));wheel.setAttribute('aria-valuetext',`Teinte ${Math.round(hue)} degrés, saturation ${Math.round(sat*100)} pour cent`);status.textContent=l.rgbw==='off'?'ÉTEINT':l.rgbw==='white'?'BLANC':'COULEUR';status.style.setProperty('--selected-color',l.rgbw==='off'?'transparent':rgbwColor(l));}
  function apply(h,s){hue=(h+360)%360;sat=Math.max(0,Math.min(1,s));if(sat<.01)sat=0;l.rgbwHue=hue;l.rgbwSaturation=sat;l.rgbw=hsvColor(hue,sat);if(!l.lv.rgbw)l.lv.rgbw=80;white.classList.remove('sel');off.classList.remove('sel');white.setAttribute('aria-pressed','false');off.setAttribute('aria-pressed','false');const intensity=rg.parentElement?.querySelector('input[data-light-circuit=rgbw]');if(intensity){intensity.value=l.lv.rgbw;intensity.style.setProperty('--p',l.lv.rgbw+'%');intensity.parentElement.querySelector('.pct').textContent=l.lv.rgbw+' %';}update();renderHouse();}
  function point(e){const r=wheel.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.48),y=(e.clientY-r.top-r.height/2)/(r.height*.48);apply(Math.atan2(y,x)*180/Math.PI,Math.hypot(x,y));}
  wheel.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();wheel.focus();wheel.setPointerCapture(e.pointerId);point(e);};
  wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId))point(e);};
  wheel.onpointerup=e=>{if(wheel.hasPointerCapture(e.pointerId)){point(e);wheel.releasePointerCapture(e.pointerId);}};
  wheel.onpointercancel=e=>{if(wheel.hasPointerCapture(e.pointerId))wheel.releasePointerCapture(e.pointerId);};
  wheel.onkeydown=e=>{const key=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(key))return;e.preventDefault();if(key==='PageUp'||key==='PageDown')apply(hue,sat+(key==='PageUp'?.1:-.1));else apply(key==='Home'?0:key==='End'?359:hue+(['ArrowRight','ArrowUp'].includes(key)?5:-5),sat<.01?1:sat);};
  update();layout.append(wheel,controls);rg.appendChild(layout);return rg;
}
function renderRoomLights(pg, id) {
  const l = S.lights[id];
  if(id==='Pool')pg.classList.add('pool-light-controls');
  pg.appendChild(roomNav("lights", id, rid => go("light:" + rid), "lights"));
  pg.classList.add("rl"); const g = card(40, 70, 600, null, "ENSEMBLE");
  const row = document.createElement("div"); row.className = "row";
  row.append(btn("TOUT ALLUMER", "lg", () => { l.strip = l.spots = "3000"; }, l.strip !== "off" && l.spots !== "off"), btn("TOUT ÉTEINDRE", "lg", () => { l.strip = l.spots = l.rgbw = "off"; }, !anyLight(id)));
  g.appendChild(row); pg.appendChild(g);
  const mk = (title, y, key) => {
    const c = card(40, y, 600, null, title); const r = document.createElement("div"); r.className = "row";
    [["ARRÊT", "off"], ["CHAUD", "3000"], ["FROID", "6000"]].forEach(([lab, v]) => r.appendChild(btn(lab, "", () => { l[key] = v; }, l[key] === v)));
    c.appendChild(r); pg.appendChild(c);
  };
  mk(window.STARK_LIGHTING.label(id,"strip").toUpperCase(), 192, "strip"); mk(window.STARK_LIGHTING.label(id,"spots").toUpperCase(), 310, "spots");
  if (id === "Pool") pg.appendChild(renderPoolWheel(l));
  const lv = card(680, 70, 560, 462, "INTENSITÉ");
  [[window.STARK_LIGHTING.label(id,"strip"), "strip"], [window.STARK_LIGHTING.label(id,"spots"), "spots"], ...(id === "Pool" ? [["RGBW / DMX", "rgbw"]] : [])].forEach(([lab, key]) => {
    const s = document.createElement("div"); s.className = "slider";
    s.innerHTML = `<span class="label">${lab}</span><input type="range" min="0" max="100" value="${l.lv[key]}" style="--p:${l.lv[key]}%"><span class="pct">${l.lv[key]} %</span>`;
    const inp = s.querySelector("input"), pct = s.querySelector(".pct"); inp.dataset.lightCircuit=key; inp.setAttribute("aria-label", lab + " — " + roomById[id].name);
    inp.oninput = () => { FX[id][key].fast = performance.now(); l.lv[key] = +inp.value; inp.style.setProperty("--p", inp.value + "%"); pct.textContent = inp.value + " %"; if (+inp.value > 0 && l[key] === "off") l[key] = key === "rgbw" ? "white" : "3000"; renderHouse(); };
    inp.onchange = () => render();
    lv.appendChild(s);
  });
  const note = document.createElement("p"); note.className = "label"; note.style.cssText = "margin-top:26px;line-height:1.7;letter-spacing:1.5px";
  note.innerHTML = id === "Pool" ? "Spots de plage et immergés · RGBW / DMX<br>Intensité 0–100 %" : "Lutron HomeWorks QSX · DALI<br>Circuits gradables 0–100 %";
  lv.appendChild(note); pg.appendChild(lv);
}

/* ---------------- stores ---------------- */
let shadeTimers = {};
function shadeState(id,type='roman'){if(type==='roman')return S.shades[id];return S.shades[id].blackout||=( {pos:0} );}
// Scènes : les stores partent en mouvement réel (vitesse moteur) au lieu de sauter à la position.
function setRoomShades(id,pos){for(const type of ['roman','blackout']){const state=shadeState(id,type);if(Math.abs(state.pos-pos)<.5){delete state.target;continue;}moveShade(id,pos>state.pos?'down':'up',type);}}
function stopAllShadeMotion(){Object.values(shadeTimers).forEach(clearInterval);shadeTimers={};for(const id of SHADE_ROOMS)for(const type of ['roman','blackout'])delete shadeState(id,type).target;}
function moveShade(id,dir,type='roman'){
 const state=shadeState(id,type),key=id+':'+type;clearInterval(shadeTimers[key]);
 if(dir==='stop'){delete state.target;renderHouse();refreshShadeVis();return;}
 const target=dir==='down'?100:0,from=state.pos,started=performance.now(),duration=Math.max(350,6500*Math.abs(target-from)/100);state.target=target;
 shadeTimers[key]=setInterval(()=>{const progress=Math.min(1,(performance.now()-started)/duration),travel=progress*progress*(3-2*progress);state.pos=Math.round((from+(target-from)*travel)*10)/10;if(progress===1){clearInterval(shadeTimers[key]);delete state.target;}renderHouse();refreshShadeVis();},16);
}
function refreshShadeVis(){document.querySelectorAll('.shade-card[data-type]').forEach(c=>{const state=shadeState(c.dataset.id,c.dataset.type),pos=Math.round(state.pos);c.dataset.position=state.pos;const blind=c.querySelector('.blind');blind.classList.add('has-thumb');blind.style.clipPath='none';blind.style.width='100%';const kind=c.classList.contains('is-curtain')?(c.classList.contains('is-voile')?'voile':'curtain'):c.dataset.type;window.STARK_SHADES.thumb(blind,kind,state.pos/100,c.dataset.side,{px:3});c.querySelector('.pos').textContent=state.target!=null?(state.target>pos?'FERMETURE':'OUVERTURE')+' · '+pos+' %':pos===0?'OUVERT':pos===100?'FERMÉ':pos+' %';});}
function renderShades(pg){
 const id=S.shadeRoom||roomView||'Living',wrap=document.createElement('section');wrap.className='room-shades';wrap.setAttribute('aria-label','Stores de la pièce sélectionnée');
 wrap.appendChild(roomNav("shades", id, rid => { S.shadeRoom = rid; enterRoom(rid, false); }, "shades:plan"));
 const grid=document.createElement('div');grid.className='shade-grid';wrap.appendChild(grid);pg.appendChild(wrap);
 if(!INT[id].win){grid.innerHTML='<p class="shade-empty">Aucun store sur la photo de cette pièce. Sélectionnez une pièce avec une baie vitrée.</p>';return;}
 [['roman',window.STARK_SHADES.hasVoile?.(id)?'VOILAGE':'STORE BATEAU'],['blackout',window.STARK_SHADES.hasCurtain(id)?'RIDEAU':'BLACKOUT']].forEach(([type,name])=>{
  const isCurtain=(type==='blackout'&&window.STARK_SHADES.hasCurtain(id))||(type==='roman'&&!!window.STARK_SHADES.hasVoile?.(id));
  const side=type==='roman'?window.STARK_SHADES.voileSide?.(id):window.STARK_SHADES.curtainSide(id);
  const c=document.createElement('div');c.className='card shade-card';c.dataset.id=id;c.dataset.type=type;if(isCurtain){c.classList.add('is-curtain');c.dataset.side=side;if(type==='roman')c.classList.add('is-voile');}c.setAttribute('aria-label',name+' · '+roomById[id].name);
  c.innerHTML=`<div class="card-title">${name}</div><div class="col"></div><div class="shade-vis"><div class="blind ${type}"></div></div><div class="pos"></div>`;
  for(const [lab,dir,shape] of [['OUVRIR','up','<path d="m12 4 9 15H3Z"/>'],['ARRÊTER','stop','<rect x="5" y="5" width="14" height="14"/>'],['FERMER','down','<path d="m12 20 9-15H3Z"/>']]){const button=document.createElement('button');button.className='btn';button.setAttribute('aria-label',lab+' · '+name+' · '+roomById[id].name);const icon=isCurtain&&dir!=='stop'?((dir==='up')===(side==='left')?'<path d="m15 4-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3"/>':'<path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="3"/>'):shape;button.innerHTML=`<svg class="shade-command-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg><span>${lab}</span>`;button.onclick=()=>moveShade(id,dir,type);c.querySelector('.col').appendChild(button);}
  grid.appendChild(c);
 });refreshShadeVis();
}

/* ---------------- climat d'une pièce ---------------- */
function renderRoomClimate(pg, id) {
  const c = S.climate[id];
  pg.appendChild(roomNav("climate", id, rid => go("clim:" + rid), "climate"));
  const gw = document.createElement("div"); gw.className = "gauge-wrap";
  const angle = -125 + (Math.min(30, Math.max(14, c.temp)) - 14) / 16 * 250;
  gw.innerHTML = `<div class="gauge"><div class="needle" style="transform:rotate(${angle + 180}deg)"></div><div class="cur"><div class="label">TEMPÉRATURE</div><div class="value">${fmt(c.temp)}</div></div><span class="min">14°</span><span class="mid">22°</span><span class="max">30°</span></div>`;
  pg.appendChild(gw);
  const h = card(470, 40, 380, 262, "CHAUFFAGE"); const hr = document.createElement("div"); hr.className = "row";
  hr.append(btn("MARCHE", "", () => { c.heat = true; c.ac = false; }, c.heat), btn("ARRÊT", "", () => { c.heat = false; }, !c.heat)); h.appendChild(hr);
  const hs = document.createElement("div"); hs.className = "sp-row";
  hs.innerHTML = `<div><div class="label">CONSIGNE</div><div class="value">${fmt(c.heatSP)}</div></div>`;
  const hc = document.createElement("div"); hc.className = "ctrl"; hc.append(btn("−", "sq", () => { c.heatSP = Math.max(14, c.heatSP - 0.5); }), btn("+", "sq", () => { c.heatSP = Math.min(30, c.heatSP + 0.5); })); hs.appendChild(hc); h.appendChild(hs); pg.appendChild(h);
  const a = card(870, 40, 380, 262, "CLIMATISATION"); const ar = document.createElement("div"); ar.className = "row";
  ar.append(btn("MARCHE", "", () => { c.ac = true; c.heat = false; }, c.ac), btn("ARRÊT", "", () => { c.ac = false; }, !c.ac)); a.appendChild(ar);
  const as = document.createElement("div"); as.className = "sp-row";
  as.innerHTML = `<div><div class="label">CONSIGNE</div><div class="value">${fmt(c.acSP)}</div></div>`;
  const ac = document.createElement("div"); ac.className = "ctrl"; ac.append(btn("−", "sq", () => { c.acSP = Math.max(16, c.acSP - 0.5); }), btn("+", "sq", () => { c.acSP = Math.min(30, c.acSP + 0.5); })); as.appendChild(ac); a.appendChild(as); pg.appendChild(a);
  const f = card(470, 330, 780, null, "VENTILATION"); const fr = document.createElement("div"); fr.className = "row";
  [1, 2, 3].forEach(n => fr.appendChild(btn("VITESSE " + n, "", () => { c.acSpeed = n; c.ac = true; c.heat = false; }, c.ac && c.acSpeed === n))); f.appendChild(fr); pg.appendChild(f);
}

/* ---------------- TV ---------------- */
function tvSourceForRoom(room) { return S.tv.routes?.[room.id] || room.tv; }
function selectTVSource(source) {
  const id = roomById[roomView]?.tv ? roomView : source === "apple" ? "Cinema" : "Living";
  S.tv.routes ||= {}; S.tv.routes[id] = source; S.tv.dev = source;
  S.tv[source].power = true; S.tv[source].paused = false;
  if (source === "swisscom") S.tv.swisscom.ch ||= "1"; else { S.tv.apple.app = "Football"; S.tv.apple.focus = 0; }
  S.page = "tv:" + source; enterRoom(id, false);
}
let drawTVProgramme = null, tvBroadcast = null, tvEngineRequested = false, tvAnimation = 0, lastTVFrame = 0;
function loadTVEngine() {
  if (tvEngineRequested) return;
  tvEngineRequested = true;
  import("./tv-broadcast.js?v=2026-11-29-football-20s").then(module=>{tvBroadcast=module.createTVBroadcast();}).catch(()=>{
    import("/plan3d/tv-programmes.js").then(module=>{drawTVProgramme=module.drawProgramme;}).catch(()=>{});
  });
}
// Projection du programme sur les quatre coins de la dalle photographiée.
function tvPerspective(quad,w,h){const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=quad.map(([x,y])=>[x*w,y*h]),dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1,g=Math.abs(den)>1e-9?(dx3*dy2-dx2*dy3)/den:0,k=Math.abs(den)>1e-9?(dx1*dy3-dx3*dy1)/den:0,a=x1-x0+g*x1,b=x3-x0+k*x3,d=y1-y0+g*y1,e=y3-y0+k*y3;return [a/w,d/w,0,g/w,b/h,e/h,0,k/h,0,0,1,0,x0,y0,0,1];}
const exteriorTVs=new Map();
const exteriorTVQuads={
 Cinema:[[378,545],[426,552],[426,583],[378,589]],
 Living:[[520,351],[585,351],[585,400],[520,400]]
};
function renderExteriorTV(){
 if(integrationMode==='panel')return;
 for(const [id,corners] of Object.entries(exteriorTVQuads)){
  const host=H.rooms[id].win;
  let video=exteriorTVs.get(id);
  if(!video){
   video=document.createElement('canvas');video.width=640;video.height=360;video.className='exterior-tv-programme';video.dataset.room=id;
   video.setAttribute('aria-hidden','true');
   Object.assign(video.style,{position:'absolute',left:'0',top:'0',width:'100%',height:'100%',objectFit:'fill',pointerEvents:'none',transformOrigin:'0 0',background:'#030405'});
   host.insertBefore(video,H.rooms[id].shade);exteriorTVs.set(id,video);
  }
  const [wx,wy,ww,wh]=WIN[id],quad=corners.map(([x,y])=>[(x-wx)/ww,(y-wy)/wh]);
  video.style.transform='matrix3d('+tvPerspective(quad,host.clientWidth,host.clientHeight).join(',')+')';
  const source=tvSourceForRoom(roomById[id]);video.dataset.source=source;
  const off=!S.tv[source].power;
  const active=!roomView&&!document.hidden&&!off&&Math.max(S.shades[id].pos,shadeState(id,'blackout').pos)<100;
  video.style.visibility=off?'hidden':'visible';video.dataset.active=String(active);
  if(active)drawTVScreen(video,performance.now()/1000);
 }
}
document.addEventListener('visibilitychange',()=>{if(exteriorTVs.size)renderExteriorTV();});
function fitTVPerspective(element){const canvas=element.querySelector('canvas'),outer=INT[roomView]?.tvQuad;if(!canvas||!outer)return;const m=tvPerspective(outer,1,1),quad=[[.012,.012],[.988,.012],[.988,.988],[.012,.988]].map(([u,v])=>{const d=m[3]*u+m[7]*v+1;return[(m[0]*u+m[4]*v+m[12])/d,(m[1]*u+m[5]*v+m[13])/d];});canvas.style.transformOrigin='0 0';canvas.style.transform='matrix3d('+tvPerspective(quad,element.clientWidth,element.clientHeight).join(',')+')';}
function paintTVScreen(element, source) {
  const tv = S.tv[source]; element.classList.toggle("on", tv.power); element.dataset.source = source;
  element.style.background = "transparent";
  if (!tv.power) { element.replaceChildren(); return; }
  if (!element.querySelector("canvas")) {
    const canvas = document.createElement("canvas"); canvas.width = element.classList.contains("rv-tv") ? 640 : 160; canvas.height = canvas.width * 9/16; canvas.setAttribute("aria-hidden","true"); element.replaceChildren(canvas);
  }
  if(element.classList.contains("rv-tv"))fitTVPerspective(element);
  drawTVScreen(element, performance.now()/1000);
}
function drawTVScreen(element, seconds) {
  const canvas = element?.matches('canvas')?element:element?.querySelector("canvas"), source = element?.dataset.source, tv = S.tv[source];
  if (!canvas || !tv?.power || integrationMode === "panel") return;
  if(tv.paused)return;
  loadTVEngine();
  const programmeSource = source === "apple" ? 1 : 2, channel = source === "swisscom" ? Number(tv.ch || 1) : 0;
  const ctx = canvas.getContext("2d");
  if (tvBroadcast) {
    const frame=tvBroadcast.render(source,seconds,channel,{...tv,room:roomView||element.dataset.room});
    try{ctx.drawImage(frame,0,0,canvas.width,canvas.height);}catch{/* Poster may still be loading. */}
    element.dataset.renderer = tvBroadcast.renderer; element.dataset.programme = tvBroadcast.programme;
  } else if (drawTVProgramme) {
    ctx.save(); ctx.scale(canvas.width/1024,canvas.height/576); drawTVProgramme(ctx,programmeSource,seconds,channel); ctx.restore();
    element.dataset.renderer = "canvas-fallback";
  }
}
function animateTVScreens(now) {
  const screens=roomView?(roomById[roomView]?.tv?[$("#roomView .rv-tv")]:[]):[...exteriorTVs.values()].filter(e=>e.dataset.active==='true');
  const programmes=screens.filter(e=>e&&S.tv[e.dataset.source]?.power&&!S.tv[e.dataset.source]?.paused).map(e=>e.dataset.source==='apple'?(S.tv.apple.app==='Football'?'football-loop':null):'journal-tv').filter(Boolean);
  tvBroadcast?.setActive(!document.hidden,programmes);
  if (!document.hidden && now-lastTVFrame >= 1000/24 && integrationMode !== "panel") {
    lastTVFrame = now;
    screens.forEach(e=>drawTVScreen(e,now/1000));
  }
  tvAnimation = requestAnimationFrame(animateTVScreens);
}
tvAnimation=requestAnimationFrame(animateTVScreens);
window.addEventListener("pagehide",()=>{cancelAnimationFrame(tvAnimation);tvBroadcast?.dispose();});
window.addEventListener("resize",()=>{if(roomView) renderRoomView();});
const APPLE_TV_APPS=["Apple TV+","Netflix","Disney+","YouTube","Musique","Photos","App Store","Réglages","Ordinateurs","Recherche"];
function renderTV(pg) {
  const route=S.tv.routes?.[roomView]||S.tv.dev;
  const d = document.createElement("div"); d.className = "tv-choice";
  d.append(btn(`<img src="assets/Icon_tv.png" alt="">SWISSCOM TV`, "", () => selectTVSource("swisscom"), route==="swisscom"), btn(`<img src="assets/Icon_tv.png" alt="">APPLE TV`, "", () => selectTVSource("apple"), route==="apple"));
  pg.appendChild(d);
}
function renderSwisscom(pg) {
  const t = S.tv.swisscom;
  pg.appendChild(btn("◀&nbsp; TV", "back-btn", () => (S.page = "tv")));
  const np = card(40, 76, 380, 420, "CHAINES"); const grid = document.createElement("div"); grid.className = "numpad";
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "◀", "0", "ⓘ"].forEach(k => grid.appendChild(btn(k, "", () => { if (/\d/.test(k)) { const now = Date.now(); t.ch = (now - (t.entryAt || 0) > 1200 || t.ch.length >= 2 ? "" : t.ch) + k; t.entryAt = now; t.power = true; } else if (k === "◀") t.ch = ""; })));
  np.appendChild(grid); const st = document.createElement("div"); st.className = "tv-status"; st.innerHTML = `CHAINE <b>${t.ch || "—"}</b>`; np.appendChild(st); pg.appendChild(np);
  const nv = card(450, 76, 380, 420, "NAVIGATION"); const dp = document.createElement("div"); dp.className = "dpad";
  [["▲", "u"], ["▼", "d"], ["◀", "l"], ["▶", "r"], ["OK", "c"]].forEach(([k, cl]) => dp.appendChild(btn(k, cl, () => {}))); nv.appendChild(dp);
  const r2 = document.createElement("div"); r2.className = "row"; r2.style.marginTop = "30px"; r2.append(btn("MENU", "", () => {}), btn("▶ ❚❚", "", () => { t.paused = !t.paused; }, !!t.paused)); nv.appendChild(r2); pg.appendChild(nv);
  const vc = card(860, 76, 380, 420, "CHAINE / VOLUME"); const cols = document.createElement("div"); cols.className = "row";
  const c1 = document.createElement("div"); c1.style.cssText = "flex:1;display:flex;flex-direction:column;gap:10px;align-items:center";
  c1.append(btn("CH ▲", "", () => { t.ch = String(Math.min(99, (+t.ch || 0) + 1)); t.power = true; }), Object.assign(document.createElement("div"), { className: "label", textContent: "CHAINE" }), btn("CH ▼", "", () => { t.ch = String(Math.max(1, (+t.ch || 1) - 1)); t.power = true; }));
  const c2 = document.createElement("div"); c2.style.cssText = "flex:1;display:flex;flex-direction:column;gap:10px;align-items:center";
  c2.append(btn("VOL +", "", () => { t.vol = Math.min(100, t.vol + 5); }), Object.assign(document.createElement("div"), { className: "label", textContent: "VOLUME  " + t.vol }), btn("VOL −", "", () => { t.vol = Math.max(0, t.vol - 5); }));
  [...c1.querySelectorAll(".btn"), ...c2.querySelectorAll(".btn")].forEach(b => (b.style.cssText = "width:150px;height:60px;flex:none"));
  cols.append(c1, c2); vc.appendChild(cols);
  const r3 = document.createElement("div"); r3.className = "row"; r3.style.marginTop = "24px";
  r3.append(btn("🔇 MUET", "", () => { t.mute = !t.mute; }, t.mute), btn("⏻ " + (t.power ? "MARCHE" : "ARRÊT"), t.power ? "green" : "red", () => { t.power = !t.power; }, t.power)); vc.appendChild(r3); pg.appendChild(vc);
}
function renderApple(pg) {
  const t = S.tv.apple;
  pg.appendChild(btn("◀&nbsp; TV", "back-btn", () => (S.page = "tv")));
  const nv = card(250, 60, 380, 520, "APPLE TV"); const dp = document.createElement("div"); dp.className = "dpad";
  [["▲", "u"], ["▼", "d"], ["◀", "l"], ["▶", "r"], ["OK", "c"]].forEach(([k, cl]) => dp.appendChild(btn(k, cl, () => { t.power=true;t.app="Apple TV";t.focus=Math.max(0,Math.min(9,(t.focus||0)+({u:-5,d:5,l:-1,r:1}[cl]||0)));if(cl==="c")t.app=APPLE_TV_APPS[t.focus]; }))); nv.appendChild(dp);
  const r2 = document.createElement("div"); r2.className = "row"; r2.style.marginTop = "30px"; r2.append(btn("MENU", "", () => { t.app = "Apple TV"; t.focus=0; }), btn("▶ ❚❚", "", () => { t.paused = !t.paused; }, !!t.paused), btn("TV", "", () => { t.app = "Football"; t.focus=0; t.power = true; })); nv.appendChild(r2);
  const st = document.createElement("div"); st.className = "tv-status"; st.innerHTML = `APP <b>${t.app || "—"}</b>`; nv.appendChild(st); pg.appendChild(nv);
  const vc = card(660, 60, 370, 520, "VOLUME"); const col = document.createElement("div"); col.style.cssText = "display:flex;flex-direction:column;gap:12px";
  col.append(btn("VOL +", "", () => { t.vol = Math.min(100, t.vol + 5); }), Object.assign(document.createElement("div"), { className: "value", textContent: t.vol + " %", style: "text-align:center;font-size:36px" }), btn("VOL −", "", () => { t.vol = Math.max(0, t.vol - 5); }), btn("🔇 MUET", "", () => { t.mute = !t.mute; }, t.mute), btn("⏻ " + (t.power ? "MARCHE" : "ARRÊT"), t.power ? "green" : "red", () => { t.power = !t.power; if (!t.power) t.app = ""; else if(!t.app)t.app="Football"; }, t.power));
  vc.appendChild(col); pg.appendChild(vc);
}

/* ---------------- musique ---------------- */
function renderMusic(pg) {
  const id = roomById[S.musicRoom] ? S.musicRoom : roomView || "Living";
  S.musicRoom = id;
  const m = S.music[id], player = document.createElement("section"); player.className = "music-player card";
  const roomLabel = document.createElement("label"); roomLabel.className = "music-room-label"; roomLabel.textContent = "PIÈCE"; roomLabel.htmlFor = "musicRoom";
  const rooms = document.createElement("select"); rooms.id = "musicRoom"; rooms.setAttribute("aria-label", "Pièce musique");
  ROOMS.forEach(r => rooms.appendChild(new Option(r.name, r.id, false, r.id === id)));
  rooms.onchange = () => { S.musicRoom = rooms.value; enterRoom(rooms.value, false); };
  const status = document.createElement("div"); status.className = "music-playback"; status.setAttribute("aria-live", "polite");
  const describe = () => !m.src ? "Musique arrêtée" : `${m.src.toUpperCase()} · ${m.mute ? "son coupé" : m.vol + " %"}`;
  status.textContent = describe();
  const sources = document.createElement("div"); sources.className = "music-sources"; sources.setAttribute("aria-label", "Sources musicales");
  SOURCES.forEach(s => sources.appendChild(btn(s.toUpperCase(), "", () => { m.src = s; m.mute = false; }, m.src === s)));
  const volume = document.createElement("div"); volume.className = "music-volume";
  const volumeLabel = document.createElement("label"); volumeLabel.htmlFor = "musicVolume"; volumeLabel.textContent = "VOLUME";
  const level = document.createElement("output"); level.htmlFor = "musicVolume"; level.textContent = m.vol + " %";
  const slider = document.createElement("input"); slider.type = "range"; slider.id = "musicVolume"; slider.min = "0"; slider.max = "100"; slider.step = "1"; slider.value = m.vol; slider.setAttribute("aria-label", "Volume musique — " + roomById[id].name); slider.style.setProperty("--p", m.vol + "%");
  slider.oninput = () => { m.vol = +slider.value; slider.style.setProperty("--p", m.vol + "%"); level.textContent = m.vol + " %"; status.textContent = describe(); renderHouse(); };
  volume.append(volumeLabel, level, slider);
  const actions = document.createElement("div"); actions.className = "music-actions";
  actions.append(btn("ARRÊTER", "", () => { m.src = null; }, !m.src), btn(m.mute ? "RÉTABLIR LE SON" : "COUPER LE SON", "", () => { m.mute = !m.mute; }, m.mute));
  player.append(roomLabel, rooms, status, sources, volume, actions); pg.appendChild(player);
}

/* ---------------- sécurité ---------------- */
function renderSecurity(pg) {
  const s = S.security;
  const st = document.createElement("div"); st.className = "card sec-status" + (s.alarm ? " alarm" : s.mode !== "disarmed" ? " armed" : "");
  st.innerHTML = `<div class="label">ÉTAT</div><div class="value">${s.alarm ? "ALARME" : s.mode === "away" ? "ARMÉ — ABSENCE" : s.mode === "night" ? "ARMÉ — NUIT" : "DÉSARMÉ"}</div>`;
  pg.appendChild(st);
  const bt = document.createElement("div"); bt.className = "sec-btns";
  bt.append(btn("ARMER ABSENCE", "", () => arm("away"), s.mode === "away"), btn("ARMER NUIT", "", () => arm("night"), s.mode === "night"), btn("DÉSARMER", "green", () => arm("disarmed"), s.mode === "disarmed"));
  pg.appendChild(bt);
  const z = document.createElement("div"); z.className = "zones";
  z.innerHTML = `<div class="card-title">ZONES</div>`;
  s.zones.forEach(zn => { const d = document.createElement("div"); d.className = "zone" + (zn.open ? " open" : ""); d.innerHTML = `<span>${zn.name}</span><span class="zs">${zn.open ? "OUVERT" : "FERMÉ"}<span class="dot"></span></span>`; z.appendChild(d); });
  pg.appendChild(z);
}
function arm(mode) {
  S.security.mode = mode;
  if (mode === "disarmed") { S.security.alarm = false; S.security.zones.forEach(z => (z.open = false)); }
}

/* ---------------- interphone ---------------- */
function cameraHTML() {
  const ic = S.intercom;
  const pos = S.house.gatePosition ?? (S.house.gate ? 1 : 0);
  return `<div class="cam-photo" style="background-image:url(assets/original/camera-gate.webp)"></div>
    <svg class="camera-gate-animation" viewBox="0 0 1672 941" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><clipPath id="cameraGateClip"><rect x="721" y="360" width="255" height="263"/></clipPath></defs>
      <g clip-path="url(#cameraGateClip)">
        <image class="camera-gate-passage" href="assets/original/camera-gate-open-v2.webp" width="1672" height="941" opacity="${pos > 0 ? 1 : 0}"/>
        <foreignObject x="721" y="360" width="255" height="263" overflow="visible">
          <div xmlns="http://www.w3.org/1999/xhtml" class="camera-gate-leaf" style="transform:${gateLeafTransform(pos)}">
            <img src="assets/original/camera-gate.webp" alt="" draggable="false"/>
          </div>
        </foreignObject>
      </g>
    </svg><span class="camera-gate-status">${gateStatus()}</span>${ic.state === "ringing" ? '<div class="cam-ring">🔔 APPEL ENTRANT</div>' : ""}`;
}
function gateLeafTransform(pos) { return `perspective(650px) rotateY(${-88 * pos}deg)`; }
function gateStatus() { return S.house.gateMotion === "opening" ? "PORTAIL EN OUVERTURE" : S.house.gateMotion === "closing" ? "PORTAIL EN FERMETURE" : S.house.gate ? "PORTAIL OUVERT" : "PORTAIL FERMÉ"; }
let gateMotionTimer, gateCloseTimer;
function animateGate(open) {
  clearInterval(gateMotionTimer);
  const from = S.house.gatePosition ?? (S.house.gate ? 1 : 0), target = open ? 1 : 0, start = performance.now();
  S.house.gate = open; S.house.gateMotion = open ? "opening" : "closing";
  gateMotionTimer = setInterval(() => {
    const t = Math.min(1, (performance.now() - start) / 3200);
    S.house.gatePosition = from + (target - from) * (t*t*(3-2*t));
    if (t === 1) { clearInterval(gateMotionTimer); S.house.gateMotion = null; }
    const pos = S.house.gatePosition;
    document.querySelectorAll('.camera-gate-leaf').forEach(e => e.style.transform = gateLeafTransform(pos));
    document.querySelectorAll('.camera-gate-passage').forEach(e => e.setAttribute('opacity', pos > 0 ? 1 : 0));
    document.querySelectorAll('.camera-gate-status').forEach(e => e.textContent = gateStatus());
    renderHouse();
  }, 40);
}
function openIntercomGate() {
  clearTimeout(gateCloseTimer); animateGate(true); flashMsg("PORTAIL EN OUVERTURE");
  gateCloseTimer = setTimeout(() => animateGate(false), 9000);
}
function renderIntercom(pg) {
  const ic = S.intercom;
  const vid = document.createElement("div"); vid.className = "ic-video"; vid.innerHTML = cameraHTML() + `<div class="osd"><span class="rec"></span>PORTAIL · ${new Date().toLocaleTimeString("fr-CH", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</div>`; pg.appendChild(vid);
  const side = document.createElement("div"); side.className = "ic-side";
  const st = document.createElement("div"); st.className = "ic-status" + (ic.state === "ringing" ? " ring" : ic.state === "call" ? " call" : "");
  st.textContent = ic.msg || (ic.state === "ringing" ? "APPEL ENTRANT - PORTE D’ENTRÉE" : ic.state === "call" ? (ic.muted ? "MICRO COUPÉ" : "EN LIGNE - PORTE D’ENTRÉE") : "AUCUN APPEL"); side.appendChild(st);
  const r1 = document.createElement("div"); r1.className = "row";
  r1.append(btn('<svg class="btn-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg> RÉPONDRE', "green", () => { if (ic.state === "ringing") ic.state = "call"; else { ic.state = "call"; ic.visitor = true; } }, ic.state === "call"), btn("RACCROCHER", "red", () => hangup())); side.appendChild(r1);
  side.append(btn("🎤 COUPER LE MICRO", "", () => { ic.muted = !ic.muted; }, ic.muted), btn("OUVRIR LA PORTE", "", openIntercomGate), btn("OUVRIR LE PORTAIL", "", openIntercomGate));
  pg.appendChild(side);
}
function flashMsg(m) { S.intercom.msg = m; setTimeout(() => { S.intercom.msg = null; render(); }, 3000); }
function hangup() { const ic = S.intercom; ic.state = "idle"; ic.muted = false; ic.visitor = false; clearTimeout(ringTimer); }
let ringTimer;
function visitorRings() {
  const ic = S.intercom; if (ic.state !== "idle") return;
  ic.state = "ringing"; ic.visitor = true; render();
  clearTimeout(ringTimer); ringTimer = setTimeout(() => { if (S.intercom.state === "ringing") { hangup(); render(); } }, 30000);
}

/* ---------------- scénarios ---------------- */
function setLight(id, strip, spots, lvl, rgbw = "off") { const l = S.lights[id]; l.strip = strip; l.spots = spots; l.rgbw = id === "Pool" ? rgbw : "off"; if (lvl != null) l.lv.strip = l.lv.spots = lvl; }
function allOff() { ROOMS.forEach(r => setLight(r.id, "off", "off", null)); }
const sceneHelp = {
 arrival: "Bienvenue : lumières d’accueil, stores ouverts et accès temporaires.",
 departure: "Départ : lumières et médias arrêtés, stores fermés, alarme armée.",
 evening: "Réception : lumière chaude à 40 %, musique et piscine bleue.",
 cinema: "Cinéma : stores fermés, éclairage tamisé et Apple TV allumée.",
 night: "Nuit : balisage doux, stores fermés et protection nocturne.",
 alloff: "Tous les éclairages sont éteints."
};
function announce(text) { const el = $("#feedback"); el.textContent = text; clearTimeout(announce.timer); el.classList.add("visible"); announce.timer = setTimeout(() => el.classList.remove("visible"), 5500); }
function runScene(k) {
  stopAllShadeMotion();
  document.querySelectorAll(".win-shade,.rv-shade,.shade-vis .blind").forEach(el => el.style.transition = "");
  announce(sceneHelp[k] || "Ambiance appliquée");
  if (k === "cinema") { allOff(); setLight("Cinema", "3000", "off", 12); SHADE_ROOMS.forEach(id => setRoomShades(id,100)); S.tv.routes ||= {}; S.tv.routes.Cinema = "apple"; S.tv.apple.power = true; S.tv.apple.app = "Apple TV"; ROOMS.forEach(r => (S.music[r.id].src = null)); }

  S.scene = k;
  if (k === "arrival") { allOff(); ["Entry", "Living", "Kitchen", "Dining"].forEach(id => setLight(id, "3000", "3000", WELCOME[id])); setLight("Pool", "off", "off", null, "white");
    SHADE_ROOMS.forEach(id => setRoomShades(id,0)); S.house.gate = true; S.house.garage = true; arm("disarmed"); setTimeout(() => { S.house.gate = false; S.house.garage = false; render(); }, 12000); }
  if (k === "departure") { allOff(); SHADE_ROOMS.forEach(id => setRoomShades(id,100)); S.house.gate = false; S.house.garage = false; ROOMS.forEach(r => (S.music[r.id].src = null)); S.tv.swisscom.power = S.tv.apple.power = false; arm("away"); }
  if (k === "evening") { allOff(); ["Living", "Dining", "Kitchen", "Master"].forEach(id => setLight(id, "3000", "3000", 40)); setLight("Pool", "off", "off", null, "blue"); S.lights.Pool.lv.rgbw = 60;
    ["Master", "Bedroom"].forEach(id => setRoomShades(id,100)); S.music.Living.src = "Spotify"; S.music.Living.vol = 30; S.music.Living.mute = false; S.music.Dining.src = "Spotify"; S.music.Dining.vol = 25; S.music.Dining.mute = false; }
  if (k === "night") { allOff(); setLight("Entry", "3000", "off", 12); setLight("Master", "3000", "off", 8); SHADE_ROOMS.forEach(id => setRoomShades(id,100)); ROOMS.forEach(r => (S.music[r.id].src = null)); S.tv.swisscom.power = S.tv.apple.power = false; arm("night"); }
  if (k === "alloff") { allOff(); S.tv.swisscom.power = S.tv.apple.power = false; ROOMS.forEach(r=>S.music[r.id].src=null); }
}

/* ---------------- événements extérieurs ---------------- */
function intrusion() {
  const z = S.security.zones.find(z => z.name === "BAIES TERRASSE"); z.open = true;
  if (S.security.mode !== "disarmed") { S.security.alarm = true; ROOMS.filter(r => !r.pool).forEach(r => setLight(r.id, "6000", "6000", 100)); }
  else setTimeout(() => { z.open = false; render(); }, 6000);
  render();
}
function resetAll() { clearInterval(gateMotionTimer); clearTimeout(gateCloseTimer); lastRoomView = null; Object.values(shadeTimers).forEach(clearInterval); clearTimeout(announce.timer); $("#feedback").classList.remove("visible"); $("#feedback").textContent = ""; defaults(); S.house = { gate: false, garage: false, pool: false }; S.security = { mode: "disarmed", alarm: false, zones: ZONES.map(n => ({ name: n, open: false })) }; hangup(); S.tv.dev = null; S.scene = null; S.page = "home"; render(); }

/* ---------------- horloge & simulation thermique ---------------- */
function tickClock() {
  const d = new Date(), hm = d.toLocaleTimeString("fr-CH", { hour: "2-digit", minute: "2-digit" });
  $("#hdrClock").textContent = hm;
  const t = $("#homeTime"); if (t) { t.textContent = hm; $("#homeDate").textContent = d.toLocaleDateString("fr-CH", { day: "numeric", month: "long", year: "numeric" }); }
}
if (!backgroundOnly) setInterval(tickClock, 1000);
if (!backgroundOnly) setInterval(() => {
  let changed = false;
  ROOMS.forEach(r => { const c = S.climate[r.id]; const target = c.heat ? c.heatSP : c.ac ? c.acSP : 20; const step = c.ac ? 0.1 * c.acSpeed : 0.1;
    if (Math.abs(c.temp - target) > 0.05) { c.temp = Math.round((c.temp + Math.sign(target - c.temp) * Math.min(step, Math.abs(target - c.temp))) * 10) / 10; changed = true; } });
  if (changed) { renderHouse(); if (S.page === "home" || S.page.startsWith("clim")) { const g = $(".gauge .cur .value"); if (g) g.textContent = fmt(S.climate[S.page.slice(5)].temp); else if (S.page === "home") { const value = document.querySelectorAll(".status-tile .value")[1]; if (value) value.innerHTML = fmt(S.climate.Living.temp) + hvacIco(S.climate.Living); } } }
}, 3000);

/* ---------------- mise à l'échelle de la dalle ---------------- */
function scale() { const sc = $(".tsw-screen"); $("#tsw").style.transform = `scale(${sc.clientWidth / 1280}, ${sc.clientHeight / 800})`; }
window.addEventListener("resize", scale);
// Only the photograph consumes the wheel; GUI scrolling stays native.
let wheelLockUntil = 0, wheelTravel = 0;
document.addEventListener("wheel", e => {
  if (integrationMode === "panel" || e.target.closest(".panel-wrap,.site-header") || e.ctrlKey) return;
  e.preventDefault();
  if (e.isTrusted && backgroundOnly) parent.postMessage({ type:"villa-stark-user-activity", channel:syncId }, location.origin);
  if (performance.now() < wheelLockUntil) return;
  if (Math.sign(wheelTravel) !== Math.sign(e.deltaY)) wheelTravel = 0;
  wheelTravel += e.deltaY;
  if (Math.abs(wheelTravel) < 35) return;
  const action = wheelTravel > 0 ? "zoom-out" : "zoom-in";
  wheelTravel = 0; wheelLockUntil = performance.now() + 600;
  if (backgroundOnly) syncBus?.postMessage({ type:"command", action });
  else if (action === "zoom-out") leaveRoom(true);
  else if (lastRoomView) enterRoom(lastRoomView, false);
}, { passive:false });
// Exterior and interior photographs share one full-viewport scene.
// No second camera fits a reduced photograph between the GUI and the tools.

/* ---------------- shared state between GUI and animated backdrop ---------------- */
let applyingSnapshot = false, pendingSnapshot = null, snapshotFrame = 0;
function applySnapshot(snapshot) {
  if (!snapshot?.state?.lights?.Living || !snapshot.state.shades?.Living) return;
  applyingSnapshot = true;
  Object.assign(S, snapshot.state);
  lastRoomView = snapshot.lastRoom || snapshot.room || lastRoomView;
  if (snapshot.room && roomById[snapshot.room] && snapshot.room !== roomView) enterRoom(snapshot.room, false);
  else if (!snapshot.room && roomView) leaveRoom(true);
  if (backgroundOnly) {
    document.querySelectorAll(".win").forEach(win => { win.querySelector(".win-shade").style.transition = S.shades[win.dataset.room]?.target != null ? "none" : ""; });
    renderHouse(); if (roomView) renderRoomView(); kickLightFx();
  } else render();
  applyingSnapshot = false;
}
if (syncBus) {
  syncBus.onmessage = ({ data }) => {
    if (backgroundOnly) {
      if (data?.type === "state") {
        pendingSnapshot=data.snapshot;
        if(!snapshotFrame)snapshotFrame=setTimeout(()=>{snapshotFrame=0;const latest=pendingSnapshot;pendingSnapshot=null;applySnapshot(latest);},16);
      }
      return;
    }
    if (data?.type === "request-state") { publishState(); return; }
    if (data?.type !== "command") return;
    if (data.action === "visitor") visitorRings();
    else if (data.action === "intrusion") intrusion();
    else if (data.action === "reset") { if (roomView) leaveRoom(); resetAll(); }
    else if (data.action === "exterior") leaveRoom();
    else if (data.action === "zoom-out") leaveRoom(true);
    else if (data.action === "zoom-in" && lastRoomView) enterRoom(lastRoomView, false);
    else if (data.action === "room" && roomById[data.value]) { if(S.page==="shades"&&featureAvailable("shades",data.value)){S.shadeRoom=data.value;enterRoom(data.value,false);}else enterRoom(data.value); }
    else if (data.action === "shade" && roomView && S.shades[roomView]) { const type=data.value==="blackout"?"blackout":"roman";moveShade(roomView,shadeState(roomView,type).pos?"up":"down",type); }
    else if (data.action === "theme" && THEMES.some(([key]) => key === data.value)) { S.theme = data.value; try { localStorage.setItem("villa-stark-theme-v2", data.value); } catch {} render(); }
  };
}
window.addEventListener("pagehide", () => { syncBus?.close(); clearInterval(gateMotionTimer); clearTimeout(gateCloseTimer); Object.values(shadeTimers).forEach(clearInterval); });

/* ---------------- démarrage ---------------- */
buildHouse();
$("#zoomControls").onclick = () => { const on = document.body.classList.toggle("panel-focus"); $("#zoomControls").textContent = on ? "Voir la villa et les commandes" : "Agrandir les commandes"; $("#zoomControls").setAttribute("aria-pressed", String(on)); requestAnimationFrame(scale); };
document.querySelectorAll(".win,.thumb").forEach((el, i) => { el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", "Entrer dans " + ROOMS[i % ROOMS.length].name); el.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.click(); } }; });

$("#evVisitor").onclick = visitorRings;
$("#evReset").onclick = () => { if (roomView) leaveRoom(); resetAll(); };
$("#rvBack").onclick = () => leaveRoom();
$("#roomView").addEventListener('click',e=>{const cover=e.target.closest('[data-shade]');if(!cover||!roomById[roomView]?.shade)return;const type=cover.dataset.shade;if(backgroundOnly)syncBus?.postMessage({type:'command',action:'shade',value:type});else moveShade(roomView,shadeState(roomView,type).pos?'up':'down',type);});
// état de départ : une ambiance de soirée pour que la villa ne soit pas éteinte
ROOMS.forEach(r => setLight(r.id, "off", "3000", 100)); S.climate.Living.heat = true; S.climate.Living.temp = 21.5;
if (stateKey) { try { const saved = JSON.parse(sessionStorage.getItem(stateKey)); if (saved) applySnapshot(saved); } catch {} }
if(!backgroundOnly)for(const id of SHADE_ROOMS)for(const type of ["roman","blackout"]){const shade=shadeState(id,type);if(shade.target!=null&&shade.target!==shade.pos)moveShade(id,shade.target>shade.pos?"down":"up",type);}
render(); scale();
if (backgroundOnly) syncBus?.postMessage({ type: "request-state" });
})();
