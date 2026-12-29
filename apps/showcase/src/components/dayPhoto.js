// Décor « journée qui passe » : une photo de jour (lampes éteintes) et une photo de nuit (lampes allumées),
// alignées, recomposées en WebGL selon l'heure du décor, les circuits et les stores du GUI.
// Une vue = un dossier dans public/day-photo/, produit par scripts/prepare-day-photos.py.
import { VERTEX, compile, coverCrop, image } from './restaurantPhoto';

// windows : baies commandées par les stores (x0, y0, x1, y1, de 0 à 1), avec l'orientation de leurs stores.
// ambient : clair de lune, plus fort dehors ; fire : la 4e famille est une flamme.
const view = (dir, alt, options = {}) => ({ dir: `/day-photo/${dir}`, width: 1344, height: 756, focus: .62, alt, windows: [], ...options });
const bay = (side, x0, y0, x1, y1) => ({ side, rect: [x0 / 640, y0 / 360, x1 / 640, y1 / 360] });

export const DAY_PHOTOS = {
  'appartement-crans': {
    overview: view('a10-overview', 'Résidence alpine sous la neige', { focus: .58 }),
    salon: view('a10-salon', 'Salon ouvert sur les Alpes', { width: 1280, height: 720, fire: true, windows: [bay('east', 230.4, 82, 451, 265.7), bay('south', 451, 82, 653, 265.7)] }),
    dining: view('a10-dining', 'Salle à manger face aux Alpes', { windows: [bay('', 173, 114, 535, 254), bay('', 535, 79, 645, 293)] }),
    kitchen: view('a10-kitchen', 'Cuisine ouverte sur les Alpes', { windows: [bay('', 212, 103, 517, 262), bay('', 517, 57, 645, 304)] }),
    entrance: view('a10-entrance', 'Hall d’entrée en chêne'),
    'guest-wc': view('a10-guest-wc', 'Toilettes invités en pierre'),
    laundry: view('a10-laundry', 'Buanderie en chêne'),
    'master-bedroom': view('a10-master-bedroom', 'Chambre principale face aux Alpes', { windows: [bay('', 189, 103, 450, 246)] }),
    'master-bath': view('a10-master-bath', 'Salle de bains principale face aux Alpes', { windows: [bay('', 211, 96, 429, 271)] }),
    'tv-room': view('a10-tv-room', 'Salon TV face aux sapins', { windows: [bay('', 154, 99, 485, 265)] }),
    'tv-bath': view('a10-tv-bath', 'Salle de bains en travertin', { windows: [bay('', 302, 91, 406, 289)] }),
    landing: view('a10-landing', 'Palier et escalier en chêne', { windows: [bay('', 244, 96, 465, 254)] }),
    'twin-bedroom': view('a10-twin-bedroom', 'Chambre à deux lits', { windows: [bay('east', 191, 80, 387, 246)] }),
    'twin-bath': view('a10-twin-bath', 'Salle de douche en pierre claire'),
    'vip-bedroom': view('a10-vip-bedroom', 'Chambre VIP sous charpente', { windows: [bay('south 1', 192, 116, 320, 243), bay('south 2', 320, 116, 447, 243)] }),
    'vip-bath': view('a10-vip-bath', 'Salle de bains VIP en marbre'),
    terraces: view('a10-terraces', 'Terrasse et panorama alpin', { fire: true, ambient: 2.6 }),
  },
  'hotel-brassus': {
    overview: view('hdh-overview', 'Hôtel en terrasses dans la vallée', { focus: .6 }),
    bar: view('hdh-bar', 'Bar de l’hôtel face à la forêt', { windows: [bay('', 155, 118, 484, 244)] }),
    entrance: view('hdh-entrance', 'Lobby de l’hôtel'),
    restaurant: view('hdh-restaurant', 'Restaurant panoramique', { windows: [bay('', 146, 113, 566, 238)] }),
    salon: view('hdh-salon', 'Petit salon et bibliothèque'),
    pdr: view('hdh-pdr', 'Salle à manger privée'),
    wellness: view('hdh-wellness', 'Espace wellness et bassin'),
    seminar: view('hdh-seminar', 'Salle de séminaire', { windows: [bay('', 149, 99, 489, 257)] }),
  },
};

const FILES = ['jour.webp', 'nuit.webp', 'lampes.webp', 'masque.webp'];
const SAMPLERS = ['day', 'night', 'share', 'mask'];

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D day,night,share,mask;
uniform vec4 crop,win[3];
uniform vec4 level;
uniform vec3 shade[3];
uniform float ambient,flame,sun,evening,entering,t,motion;
uniform vec2 size;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 uv=crop.xy+v*crop.zw;
  vec3 d=texture2D(day,uv).rgb,n=texture2D(night,uv).rgb,s=texture2D(share,uv).rgb;
  vec3 m=texture2D(mask,uv).rgb;
  d*=d;n*=n;
  float glow=4.*sun*(1.-sun);
  // Dehors : la nuit, le jour, et entre les deux un ciel qui rosit vers l'horizon
  vec3 warm=mix(vec3(.78,.62,.74),vec3(1.5,.78,.46),smoothstep(.05,.42,uv.y)*evening);
  vec3 outside=mix(n,d*mix(vec3(1.),warm,glow*.85),smoothstep(0.,1.,sun));
  // Dedans : lumière du jour filtrée par les stores, puis lampes
  float other=max(0.,1.-s.r-s.g-s.b),flicker=1.+flame*motion*(.10*sin(t*7.3+sin(t*3.1)*2.)+.06*sin(t*17.));
  float light=sun*entering;
  vec3 inside=d*(light*mix(vec3(1.),vec3(1.16,.86,.66),glow*.8)+(1.-light)*ambient*vec3(.030,.038,.056));
  inside+=n*(dot(s,level.rgb)*mix(1.,.55,light)+other*level.a*flicker*mix(1.,mix(.55,.35,flame),light));
  vec3 c=mix(inside,outside,m.r);
  // Stores : extérieurs par le haut, voilages et occultants par les côtés
  vec3 sky=mix(vec3(.010,.014,.026),mix(vec3(.80,.83,.86),vec3(.95,.62,.42),glow*.8),sun);
  float lamps=dot(level.rgb,vec3(.4,.35,.25));
  for(int i=0;i<3;i++){
    vec2 q=(uv-win[i].xy)/(win[i].zw-win[i].xy);
    if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;
    float px=1.5/size.y/(win[i].w-win[i].y);
    float slat=.5+.5*sin(q.y*190.);
    float outer=smoothstep(shade[i].z+px,shade[i].z-px,q.y)*step(.001,shade[i].z)*m.b;
    c=mix(c,sky*mix(.05,.16,slat)+vec3(.05,.045,.04)*lamps*slat,outer);
    float side=min(q.x,1.-q.x),x=abs(q.x-.5);
    for(int k=0;k<2;k++){
      float closed=k==0?shade[i].x:shade[i].y;
      if(closed<.004)continue;
      float reach=.5*(.07+.96*closed),edge=reach+.004*sin(q.y*9.+x*6.);
      float folds=sin(side/reach*(k==0?46.:34.))*.5+sin(side/reach*(k==0?101.:73.)+1.3)*.25;
      float cover=smoothstep(edge+.004,edge-.004,side)*m.g;
      vec3 through=sky*(1.-outer*.9)*(.62+.20*folds)*vec3(1.,.97,.91);
      vec3 lit=vec3(.30,.235,.165)*lamps*(.75+.3*folds);
      if(k==0)c=mix(c,through+lit,cover*(.74+.12*folds));
      else c=mix(c,vec3(.22,.18,.15)*(light*.5+.02)*(.8+.4*folds)+lit*.55,cover);
    }
  }
  c=sqrt(c);
  c+=(hash(uv*size+.5)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;

const smooth = x => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
// Même cycle que les maquettes : 30 s de jour, 10 s de crépuscule, 30 s de nuit, 10 s d'aube.
export const DAY_SECONDS = 0, NIGHT_SECONDS = 40;
export function daylight(seconds) {
  const phase = seconds % 80;
  const sun = phase < 30 ? 1 : phase < 40 ? 1 - smooth((phase - 30) / 10) : phase < 70 ? 0 : smooth((phase - 70) / 10);
  return { sun, evening: phase < 55 ? 1 : .45 };
}

const dim = percent => Math.pow(Math.max(0, Math.min(100, Number(percent) || 0)) / 100, 1.2);
const family = name => /cove|led|strip|headboard|niche|worktop|night|step|artwork/i.test(name) ? 1 : /lamp|bedside|pendant|wall/i.test(name) ? 2 : 0;

// État du GUI Six Senses A10 (pourcentages, 100 = store ouvert) traduit pour une vue.
export function a10Levels(config, state, roomId, view) {
  const sums = [0, 0, 0], counts = [0, 0, 0];
  for (const light of config.lights) if (light.roomId === roomId) { const f = family(light.name); sums[f] += dim(state.lights[light.index - 1]); counts[f]++; }
  const mean = sums.reduce((a, b) => a + b, 0) / Math.max(1, counts.reduce((a, b) => a + b, 0));
  const elapsed = Math.max(0, Date.now() - (state.shadeAt || Date.now()));
  const closed = (side, kind) => {
    const items = config.shades.filter(item => item.roomId === roomId && item.name.toLowerCase().includes(side) && kind.test(item.name));
    if (!items.length) return 0;
    return Math.max(...items.map(({ index }) => 1 - Math.max(0, Math.min(100, (state.shades[index - 1] ?? 100) + (state.shadeMotion?.[index - 1] || 0) * elapsed / 200)) / 100));
  };
  return {
    lamps: [...sums.map((sum, i) => counts[i] ? sum / counts[i] : mean), 1], // la 4e famille est le feu
    shades: view.windows.map(({ side }) => [closed(side, /sheer/i), closed(side, /blackout/i), closed(side, /exterior|roller/i)]),
  };
}

// État du GUI Hôtel des Horlogers : circuits Corniche, Suspensions, Spots, Appliques ; rideaux en % de fermeture.
export function hotelLevels({ lights, level = 0, blinds = 0 }, view) {
  const [cove, pendants, spots, walls] = (lights || [level, level, level, level]).map(dim);
  return { lamps: [spots, cove, pendants, walls], shades: view.windows.map(() => [0, blinds / 100, 0]) };
}

export async function createDayPhoto(canvas, view, { reducedMotion = false, seconds }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL indisponible');
  const images = await Promise.all(FILES.map(name => image(`${view.dir}/${name}`)));
  const program = compile(gl, VERTEX, FRAGMENT);
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const place = name => gl.getUniformLocation(program, name);
  const textures = images.map((source, index) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.uniform1i(place(SAMPLERS[index]), index);
    return texture;
  });
  const at = Object.fromEntries(['crop', 'win', 'ambient', 'flame', 'level', 'shade', 'sun', 'evening', 'entering', 't', 'motion', 'size'].map(name => [name, place(name)]));
  const rects = [0, 1, 2].flatMap(i => view.windows[i]?.rect || [2, 2, 3, 3]);
  gl.uniform4fv(at.win, rects);
  gl.uniform1f(at.ambient, view.ambient || 1.5);
  gl.uniform1f(at.flame, view.fire ? 1 : 0);
  gl.uniform2f(at.size, view.width, view.height);
  gl.uniform1f(at.motion, reducedMotion ? 0 : 1);

  const target = new Array(13).fill(0), shown = new Array(13).fill(0); // 4 familles de lampes, puis 3 stores par fenêtre
  let raf = 0, last = 0, running = false, first = true, center = .5;
  const draw = now => {
    raf = 0;
    if (!running) return;
    raf = requestAnimationFrame(draw);
    const elapsed = last ? now - last : 33;
    if (elapsed < 30) return; // 30 images/s suffisent
    last = now;
    const dt = Math.min(.1, elapsed / 1000);
    for (let i = 0; i < 13; i++) shown[i] = first || reducedMotion ? target[i] : shown[i] + (target[i] - shown[i]) * (1 - Math.exp(-dt * (i < 4 ? 3.2 : 9)));
    first = false;
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio)), h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const { sun, evening } = daylight(seconds());
    const count = view.windows.length;
    const entering = view.windows.reduce((total, _, i) => total + (1 - .38 * shown[4 + i * 3]) * (1 - .96 * shown[5 + i * 3]) * (1 - .92 * shown[6 + i * 3]), 0) / Math.max(1, count);
    gl.viewport(0, 0, w, h);
    gl.uniform4fv(at.crop, coverCrop(w, h, view, center));
    gl.uniform4fv(at.level, shown.slice(0, 4));
    gl.uniform3fv(at.shade, shown.slice(4));
    gl.uniform1f(at.sun, sun);
    gl.uniform1f(at.evening, evening);
    gl.uniform1f(at.entering, count ? entering : 1);
    gl.uniform1f(at.t, now / 1000 % 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  return {
    setLevels({ lamps, shades }) { [...lamps, ...shades.flat()].forEach((value, i) => { target[i] = value; }); },
    setCenter(value) { center = value; },
    setRunning(value) {
      if (value === running) return;
      running = value;
      if (value) { last = 0; raf = requestAnimationFrame(draw); } else cancelAnimationFrame(raf);
    },
    destroy() {
      running = false; cancelAnimationFrame(raf);
      textures.forEach(texture => gl.deleteTexture(texture)); gl.deleteBuffer(buffer); gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext(); // les navigateurs limitent le nombre de contextes
    },
  };
}
