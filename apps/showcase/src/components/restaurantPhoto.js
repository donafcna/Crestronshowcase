// Décor photo dynamique : deux photos alignées (lampes éteintes / allumées) et trois cartes de lumière,
// recomposées en WebGL selon les quatre circuits du GUI. Une vue = un dossier dans public/restaurant-photo/,
// produit par scripts/prepare-kyoto-photos.py (et prepare-kyoto-photo.py pour la « Salle vitrée »).
const view = (dir, focus, alt, options) => ({ dir: `/restaurant-photo/${dir}`, width: 1344, height: 756, focus, alt, rain: 1, ...options });

// Vue globale : pavillons visibles dans les travées de la façade puis sur le toit (valeurs 1 à 15 de pieces.png).
export const ROOMS = ['lounge', 'gallery', 'belvedere', 'terrace', 'private', 'signature', 'teppanyaki', 'kitchen', 'cellar', 'accueil', 'dining', 'bar', 'garden', 'rooftop', 'pergola'];

export const PHOTO_ZONES = {
  overview: view('vue-globale', .6, 'Kyoto Gardens vu du ciel au crépuscule', { rooms: ROOMS }),
  exterior: view('exterieur', .56, 'Allée du jardin et façade du restaurant'),
  accueil: view('accueil', .7, 'Accueil et comptoir en pierre'),
  dining: view('salle-vitree', .74, 'Salle vitrée ouverte sur le jardin'),
  bar: view('bar', .68, 'Bar minéral devant le jardin de bambous'),
  kitchen: view('cuisine', .7, 'Cuisine ouverte et comptoir en hinoki'),
  cellar: view('cave', .72, 'Cave à vins et table de dégustation'),
  private: view('salon-prive', .66, 'Salon privé sur tatamis'),
  signature: view('signature', .66, 'Salle signature et ses lanternes'),
  teppanyaki: view('teppanyaki', .68, 'Comptoir teppanyaki'),
  lounge: view('lounge', .68, 'Lounge ouvert sur le jardin'),
  gallery: view('galerie', .6, 'Galerie de tables le long du jardin'),
  belvedere: view('belvedere', .67, 'Belvédère au-dessus de la vallée'),
  terrace: view('terrasse', .6, 'Terrasse couverte au bord du jardin'),
  rooftop: view('rooftop', .64, 'Rooftop et guirlandes de lanternes', { rain: 0 }),
  pergola: view('pergola', .64, 'Table sous la pergola'),
  garden: view('jardin-suspendu', .64, 'Jardin suspendu'),
};

const FILES = ['eteinte.webp', 'allumee.webp', 'repartition.webp', 'jardin.webp', 'touches.webp'];
const SAMPLERS = ['off', 'on', 'i1', 'i2', 'i3', 'ids'];
const CIRCUITS = ['tables', 'bar', 'pergola', 'plants'];

export const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
// i1 : part de l'écart allumé/éteint qui revient aux circuits bar, pergola et plants (le reste va à tables).
// i2 : r = éclairage du jardin, g = feuillage mobile, b = ouverture (.4 papier, .6 plein air, 1 vitrage ou ciel).
// i3 : lumière ajoutée par les spots (r), les appliques (g, ou masque des vitrages en vue globale) et les suspensions (b).
// ids : pavillon visible dans chaque fenêtre de la vue globale.
const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D off,on,i1,i2,i3,ids;
uniform float rooms[16],hasRooms,wet;
uniform vec4 crop,level;
uniform float t,motion;
uniform vec2 size;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rain(vec2 p,float scale,float speed,float seed){
  p.x+=p.y*.05;p*=vec2(scale,scale*.11);
  float column=floor(p.x);p.y-=t*speed*(.75+.5*hash(vec2(column,seed)));
  vec2 cell=vec2(column,floor(p.y)),f=fract(p);
  float drop=step(.62,hash(cell+seed));
  float x=abs(f.x-.2-.6*hash(cell+seed+7.));
  return drop*smoothstep(.09,.0,x)*smoothstep(0.,.3,f.y)*smoothstep(1.,.55,f.y);
}
void main(){
  vec2 uv=crop.xy+v*crop.zw;
  vec3 g=texture2D(i2,uv).rgb;
  vec2 wind=vec2(sin(t*.9+uv.x*19.+uv.y*7.)+.5*sin(t*1.7+uv.y*31.),.5*sin(t*1.1+uv.x*27.))*g.g*motion*.0016;
  vec2 q=uv+wind;
  vec3 dark=texture2D(off,q).rgb,lit=texture2D(on,q).rgb,share=texture2D(i1,uv).rgb,add=texture2D(i3,uv).rgb;
  dark*=dark;lit*=lit;
  vec3 lamps=max(lit-dark,0.);
  float glass=g.b;
  vec4 part=vec4(max(0.,1.-share.r-share.g-share.b),share);
  float gain=dot(part,level*vec4(1.05,1.1,1.05,1.05)),room=0.,roof=0.;
  if(hasRooms>.5){
    float id=floor(texture2D(ids,uv).r*255./16.+.5);
    for(int i=1;i<16;i++)if(abs(id-float(i))<.5)room=rooms[i];
    gain=mix(gain,room,add.g);
    roof=step(12.5,id)*add.g;add.g=0.;
  }
  vec3 c=dark*mix(vec3(.13,.15,.19),vec3(.62,.72,.92),glass);
  c+=lamps*gain;
  c+=dark*(1.-glass)*(add.b*level.x*vec3(.84,.72,.54)+add.g*level.y*vec3(7.,4.6,2.4)+add.r*level.z*vec3(1.2,1.08,.94));
  c+=dark*g.r*level.w*vec3(2.5,1.75,.95);
  c+=dark*roof*room*vec3(3.4,2.2,1.1);
  float drops=(rain(uv*size/size.y,95.,1.5,1.)*.5+rain(uv*size/size.y,150.,1.1,5.)*.3)*motion*wet;
  c+=glass*smoothstep(.42,.58,glass)*drops*(vec3(.05,.06,.075)+g.r*level.w*vec3(.10,.07,.04));
  c=sqrt(c);
  c+=(hash(uv*size+.5)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;

export const image = src => new Promise((resolve, reject) => {
  const element = new Image();
  element.onload = () => resolve(element);
  element.onerror = () => reject(new Error(`Image indisponible : ${src}`));
  element.src = src;
});

export function compile(gl, vertex = VERTEX, fragment = FRAGMENT) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  return program;
}

// Courbe de gradation : 50 % à l'écran paraît à moitié allumé
const dim = percent => Math.pow(Math.max(0, Math.min(100, Number(percent) || 0)) / 100, 1.6);

// Cadrage « cover » : le point fort de la photo (focus) se place au milieu de l'espace libre entre le
// téléphone et la colonne de droite (center, de 0 à 1), sans jamais découvrir un bord.
export function coverCrop(boxW, boxH, { width: imageW, height: imageH, focus = .5 }, center = .5) {
  const scale = Math.max(boxW / imageW, boxH / imageH);
  const w = boxW / (imageW * scale), h = boxH / (imageH * scale);
  return [Math.max(0, Math.min(1 - w, focus - center * w)), (1 - h) * .5, w, h];
}

export async function createRestaurantPhoto(canvas, zone, { reducedMotion = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL indisponible');
  const files = zone.rooms ? [...FILES, 'pieces.png'] : FILES;
  const images = await Promise.all(files.map(name => image(`${zone.dir}/${name}`)));
  const program = compile(gl);
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = name => gl.getUniformLocation(program, name);
  const textures = images.map((source, index) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + index);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
    const filter = files[index] === 'pieces.png' ? gl.NEAREST : gl.LINEAR;
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.uniform1i(uniform(SAMPLERS[index]), index);
    return texture;
  });
  const place = Object.fromEntries(['crop', 'level', 't', 'motion', 'size', 'rooms', 'hasRooms', 'wet'].map(name => [name, uniform(name)]));
  gl.uniform2f(place.size, zone.width, zone.height);
  gl.uniform1f(place.motion, reducedMotion ? 0 : 1);
  gl.uniform1f(place.wet, zone.rain);
  gl.uniform1f(place.hasRooms, zone.rooms ? 1 : 0);
  if (!zone.rooms) gl.uniform1i(uniform('ids'), 0);

  // Quatre circuits, puis les pavillons de la vue globale (indice 0 inutilisé)
  const target = new Array(20).fill(0), shown = new Array(20).fill(0);
  let raf = 0, last = 0, time = 0, running = false, first = true, center = .5;
  const draw = now => {
    raf = 0;
    if (!running) return;
    const elapsed = last ? now - last : 33;
    if (elapsed < 30) { raf = requestAnimationFrame(draw); return; } // 30 images/s suffisent
    last = now;
    const dt = Math.min(.1, elapsed / 1000);
    time += dt;
    let settled = true;
    for (let i = 0; i < target.length; i++) {
      // Montée et descente progressives, comme un gradateur DALI
      shown[i] = first || reducedMotion ? target[i] : shown[i] + (target[i] - shown[i]) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(shown[i] - target[i]) > .002) settled = false; else shown[i] = target[i];
    }
    first = false;
    const ratio = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio)), h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform4fv(place.crop, coverCrop(w, h, zone, center));
    gl.uniform4fv(place.level, shown.slice(0, 4));
    if (zone.rooms) gl.uniform1fv(place.rooms, shown.slice(4));
    gl.uniform1f(place.t, time);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!reducedMotion || !settled) raf = requestAnimationFrame(draw);
  };
  const wake = () => { if (running && !raf) { last = 0; raf = requestAnimationFrame(draw); } };
  const resize = new ResizeObserver(wake);
  resize.observe(canvas);
  return {
    setLevels(levels = {}, zoneLevels = {}) {
      CIRCUITS.forEach((key, i) => { target[i] = dim(levels[key]); });
      zone.rooms?.forEach((id, i) => {
        const { tables, bar, pergola, plants } = zoneLevels[id] || {};
        target[5 + i] = Math.sqrt(dim(.5 * (tables || 0) + .2 * (bar || 0) + .2 * (pergola || 0) + .1 * (plants || 0))); // une salle tamisée reste bien visible de loin
      });
      wake();
    },
    setCenter(value) { if (Math.abs(value - center) > .002) { center = value; wake(); } },
    setRunning(value) { running = value; if (value) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    get levels() { return shown.slice(0, 4); },
    destroy() {
      running = false; cancelAnimationFrame(raf); resize.disconnect();
      textures.forEach(texture => gl.deleteTexture(texture)); gl.deleteBuffer(buffer); gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext(); // les navigateurs limitent le nombre de contextes
    },
  };
}
