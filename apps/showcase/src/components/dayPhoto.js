// Décor « journée qui passe » : une photo de jour (lampes éteintes) et une photo de nuit (lampes allumées),
// alignées, recomposées en WebGL selon l'heure du décor, les circuits et les stores du GUI.
// Une vue = un dossier dans public/day-photo/, produit par scripts/prepare-day-photos.py.
import { VERTEX, compile, coverCrop, image } from './restaurantPhoto';

// windows : position des fenêtres dans la photo (x0, y0, x1, y1, de 0 à 1), avec l'orientation de leurs stores.
export const DAY_PHOTOS = {
  'appartement-crans': {
    salon: {
      dir: '/day-photo/a10-salon', width: 1280, height: 720, focus: .62, alt: 'Salon ouvert sur les Alpes',
      windows: [{ side: 'east', rect: [.36, .228, .705, .738] }, { side: 'south', rect: [.705, .228, 1.02, .738] }],
    },
  },
};

const FILES = ['jour.webp', 'nuit.webp', 'lampes.webp', 'masque.webp'];
const SAMPLERS = ['day', 'night', 'share', 'mask'];

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D day,night,share,mask;
uniform vec4 crop,win[3];
uniform vec3 level,shade[3];
uniform float sun,evening,entering,t,motion;
uniform vec2 size;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 uv=crop.xy+v*crop.zw;
  vec3 d=texture2D(day,uv).rgb,n=texture2D(night,uv).rgb,s=texture2D(share,uv).rgb;
  vec2 m=texture2D(mask,uv).rg;
  d*=d;n*=n;
  float glow=4.*sun*(1.-sun);
  // Dehors : la nuit, le jour, et entre les deux un ciel qui rosit vers l'horizon
  vec3 warm=mix(vec3(.78,.62,.74),vec3(1.5,.78,.46),smoothstep(.05,.42,uv.y)*evening);
  vec3 outside=mix(n,d*mix(vec3(1.),warm,glow*.85),smoothstep(0.,1.,sun));
  // Dedans : lumière du jour filtrée par les stores, puis lampes
  float fire=max(0.,1.-s.r-s.g-s.b),flicker=1.+.10*motion*sin(t*7.3+sin(t*3.1)*2.)+.06*motion*sin(t*17.);
  float light=sun*entering;
  vec3 inside=d*(light*mix(vec3(1.),vec3(1.16,.86,.66),glow*.8)+(1.-light)*vec3(.030,.038,.056));
  inside+=n*dot(s,level)*mix(1.,.55,light)+n*fire*flicker*mix(1.,.35,light);
  vec3 c=mix(inside,outside,m.r);
  // Stores : extérieurs par le haut, voilages et occultants par les côtés
  vec3 sky=mix(vec3(.010,.014,.026),mix(vec3(.80,.83,.86),vec3(.95,.62,.42),glow*.8),sun);
  float lamps=dot(level,vec3(.4,.35,.25));
  for(int i=0;i<3;i++){
    vec2 q=(uv-win[i].xy)/(win[i].zw-win[i].xy);
    if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;
    float px=1.5/size.y/(win[i].w-win[i].y);
    float slat=.5+.5*sin(q.y*190.);
    float outer=smoothstep(shade[i].z+px,shade[i].z-px,q.y)*step(.001,shade[i].z)*m.r;
    c=mix(c,sky*mix(.05,.16,slat)+vec3(.05,.045,.04)*lamps*slat,outer);
    float side=min(q.x,1.-q.x),x=abs(q.x-.5);
    for(int k=0;k<2;k++){
      float closed=k==0?shade[i].x:shade[i].y;
      if(closed<.004)continue;
      float reach=.5*(.07+.93*closed),edge=reach+.004*sin(q.y*9.+x*6.);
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
export function daylight(seconds) {
  const phase = seconds % 80;
  const sun = phase < 30 ? 1 : phase < 40 ? 1 - smooth((phase - 30) / 10) : phase < 70 ? 0 : smooth((phase - 70) / 10);
  return { sun, evening: phase < 55 ? 1 : .45 };
}

const dim = percent => Math.pow(Math.max(0, Math.min(100, Number(percent) || 0)) / 100, 1.6);
const family = name => /cove|led|strip|headboard|niche|worktop|night/i.test(name) ? 1 : /lamp|bedside|pendant|wall/i.test(name) ? 2 : 0;

// État du GUI Six Senses A10 (pourcentages, 100 = store ouvert) traduit pour une vue.
export function a10Levels(config, state, roomId, view) {
  const sums = [0, 0, 0], counts = [0, 0, 0];
  for (const light of config.lights) if (light.roomId === roomId) { const f = family(light.name); sums[f] += dim(state.lights[light.index - 1]); counts[f]++; }
  const mean = sums.reduce((a, b) => a + b, 0) / Math.max(1, counts.reduce((a, b) => a + b, 0));
  const elapsed = Math.max(0, Date.now() - (state.shadeAt || Date.now()));
  const closed = (side, kind) => {
    const items = config.shades.filter(item => item.roomId === roomId && item.name.toLowerCase().includes(side) && kind.test(item.name));
    if (!items.length) return 0;
    return items.reduce((total, { index }) => total + 1 - Math.max(0, Math.min(100, (state.shades[index - 1] ?? 100) + (state.shadeMotion?.[index - 1] || 0) * elapsed / 200)) / 100, 0) / items.length;
  };
  return {
    lamps: sums.map((sum, i) => counts[i] ? sum / counts[i] : mean),
    shades: view.windows.map(({ side }) => [closed(side, /sheer/i), closed(side, /blackout/i), closed(side, /exterior/i)]),
  };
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
  const at = Object.fromEntries(['crop', 'win', 'level', 'shade', 'sun', 'evening', 'entering', 't', 'motion', 'size'].map(name => [name, place(name)]));
  const rects = [0, 1, 2].flatMap(i => view.windows[i]?.rect || [2, 2, 3, 3]);
  gl.uniform4fv(at.win, rects);
  gl.uniform2f(at.size, view.width, view.height);
  gl.uniform1f(at.motion, reducedMotion ? 0 : 1);

  const target = new Array(12).fill(0), shown = new Array(12).fill(0); // 3 familles de lampes, puis 3 stores par fenêtre
  let raf = 0, last = 0, running = false, first = true, center = .5;
  const draw = now => {
    raf = 0;
    if (!running) return;
    raf = requestAnimationFrame(draw);
    const elapsed = last ? now - last : 33;
    if (elapsed < 30) return; // 30 images/s suffisent
    last = now;
    const dt = Math.min(.1, elapsed / 1000);
    for (let i = 0; i < 12; i++) shown[i] = first || reducedMotion ? target[i] : shown[i] + (target[i] - shown[i]) * (1 - Math.exp(-dt * (i < 3 ? 3.2 : 9)));
    first = false;
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio)), h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const { sun, evening } = daylight(seconds());
    const count = view.windows.length;
    const entering = view.windows.reduce((total, _, i) => total + (1 - .38 * shown[3 + i * 3]) * (1 - .96 * shown[4 + i * 3]) * (1 - .92 * shown[5 + i * 3]), 0) / Math.max(1, count);
    gl.viewport(0, 0, w, h);
    gl.uniform4fv(at.crop, coverCrop(w, h, view, center));
    gl.uniform3fv(at.level, shown.slice(0, 3));
    gl.uniform3fv(at.shade, shown.slice(3));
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
