// Décor photo dynamique : deux photos alignées (lampes éteintes / allumées) et deux cartes de lumière,
// recomposées en WebGL selon les quatre circuits du GUI. Une zone = un dossier dans public/restaurant-photo/.
export const PHOTO_ZONES = {
  dining: { dir: '/restaurant-photo/salle-vitree', width: 1344, height: 756, focus: .74, alt: 'Salle vitrée ouverte sur le jardin' },
};

const FILES = ['eteinte.webp', 'allumee.webp', 'lumieres-interieur.webp', 'jardin.webp'];
const CIRCUITS = ['tables', 'bar', 'pergola', 'plants'];

const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
// i1 : r = spots plafond, g = lumière rasante des murs, b = part « corniche » de l'écart entre les deux photos.
// i2 : r = éclairage du jardin, g = feuillage mobile, b = vitrage.
const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D off,on,i1,i2;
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
  vec3 dark=texture2D(off,q).rgb,lit=texture2D(on,q).rgb,m=texture2D(i1,uv).rgb;
  dark*=dark;lit*=lit;
  vec3 lamps=max(lit-dark,0.);
  float glass=g.b;
  vec3 ambient=dark*mix(vec3(.13,.15,.19),vec3(.62,.72,.92),glass);
  vec3 c=ambient;
  c+=lamps*(1.-m.b)*level.x*1.05;
  c+=dark*(1.-glass)*level.x*vec3(.42,.36,.27)*smoothstep(.5,.95,uv.x);
  c+=lamps*m.b*level.y*1.1+dark*m.g*level.y*vec3(7.,4.6,2.4);
  c+=dark*m.r*level.z*vec3(1.2,1.08,.94);
  c+=dark*g.r*level.w*vec3(2.5,1.75,.95);
  float drops=(rain(uv*size/size.y,95.,1.5,1.)*.5+rain(uv*size/size.y,150.,1.1,5.)*.3)*motion;
  c+=glass*drops*(vec3(.05,.06,.075)+g.r*level.w*vec3(.10,.07,.04));
  c=sqrt(c);
  c+=(hash(uv*size+.5)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`;

const image = src => new Promise((resolve, reject) => {
  const element = new Image();
  element.onload = () => resolve(element);
  element.onerror = () => reject(new Error(`Image indisponible : ${src}`));
  element.src = src;
});

function compile(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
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
  const images = await Promise.all(FILES.map(name => image(`${zone.dir}/${name}`)));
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
    for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.uniform1i(uniform(['off', 'on', 'i1', 'i2'][index]), index);
    return texture;
  });
  const place = Object.fromEntries(['crop', 'level', 't', 'motion', 'size'].map(name => [name, uniform(name)]));
  gl.uniform2f(place.size, zone.width, zone.height);
  gl.uniform1f(place.motion, reducedMotion ? 0 : 1);

  const target = [0, 0, 0, 0], shown = [0, 0, 0, 0];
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
    for (let i = 0; i < 4; i++) {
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
    gl.uniform4fv(place.level, shown);
    gl.uniform1f(place.t, time);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!reducedMotion || !settled) raf = requestAnimationFrame(draw);
  };
  const wake = () => { if (running && !raf) { last = 0; raf = requestAnimationFrame(draw); } };
  const resize = new ResizeObserver(wake);
  resize.observe(canvas);
  return {
    // Courbe de gradation : 50 % à l'écran paraît à moitié allumé
    setLevels(levels = {}) { CIRCUITS.forEach((key, i) => { target[i] = Math.pow(Math.max(0, Math.min(100, Number(levels[key]) || 0)) / 100, 1.6); }); wake(); },
    setCenter(value) { if (Math.abs(value - center) > .002) { center = value; wake(); } },
    setRunning(value) { running = value; if (value) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    get levels() { return [...shown]; },
    destroy() {
      running = false; cancelAnimationFrame(raf); resize.disconnect();
      textures.forEach(texture => gl.deleteTexture(texture)); gl.deleteBuffer(buffer); gl.deleteProgram(program);
    },
  };
}
