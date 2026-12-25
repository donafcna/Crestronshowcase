// Photographic-grade motorised shades for the villa photo backdrop: a roller
// shutter in lacquered aluminium slats and a translucent screen roller blind.
// Both are drawn in the window rectangle only, over the real landscape, from
// the unchanged motor feedback. No room photo, TV or GUI is touched.
//
// Textures are small procedural tiles built once at start-up (brushed grain,
// fine weave, slow blotches); the geometry (slat profile, apron spread while
// moving, hem bar, cloth sag and ripple) lives in the shader below.

export function createShadeNoise(T, size = 256) {
  // Deterministic PRNG so every visitor sees the same grain.
  let seed = 0x2f6e2b1;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const n = size * size;
  const white = new Float32Array(n);
  for (let i = 0; i < n; i++) white[i] = rnd();
  const blur = (src, rx, ry) => {
    const out = new Float32Array(n);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let s = 0, c = 0;
      for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
        s += src[((y + dy + size) % size) * size + ((x + dx + size) % size)]; c++;
      }
      out[y * size + x] = s / c;
    }
    return out;
  };
  const normalize = a => { let lo = 1, hi = 0; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return a.map(v => (v - lo) / Math.max(1e-6, hi - lo)); };
  const grain = normalize(blur(white, 1, 1));           // R : fine matte grain
  const brushed = normalize(blur(white, 9, 0));         // G : horizontal brushing of the lacquer
  const blotch = normalize(blur(blur(white, 6, 6), 6, 6)); // B : slow unevenness of woven cloth
  const weave = new Float32Array(n);                     // A : warp and weft of a screen fabric
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const wx = .5 + .5 * Math.sin(x * Math.PI / 2), wy = .5 + .5 * Math.sin(y * Math.PI / 2);
    weave[y * size + x] = .5 + .5 * ((x >> 1) + (y >> 1) & 1 ? wx - wy : wy - wx);
  }
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { data[i * 4] = grain[i] * 255; data[i * 4 + 1] = brushed[i] * 255; data[i * 4 + 2] = blotch[i] * 255; data[i * 4 + 3] = weave[i] * 255; }
  const texture = new T.DataTexture(data, size, size, T.RGBAFormat);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.minFilter = T.LinearFilter; texture.magFilter = T.LinearFilter;
  texture.colorSpace = T.NoColorSpace; texture.needsUpdate = true;
  return texture;
}

// Smoothed motor dynamics of the active room : signed speeds (window units per
// second) and the slat spread of the shutter apron, which opens while it moves
// and settles once the apron hangs still.
export function createShadeDynamics() {
  const speeds = [0, 0, 0], previous = [null, null, null];
  let spread = 0, room = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  return {
    advance(id, positions, dt) {
      if (id !== room || !(dt > 0) || dt > 2) { room = id; previous.fill(null); speeds.fill(0); spread = 0; }
      for (let i = 0; i < 3; i++) {
        const pos = clamp(Number(positions[i]) || 0, 0, 1);
        const raw = previous[i] === null ? 0 : clamp((pos - previous[i]) / Math.max(dt, 1e-3), -1.5, 1.5);
        previous[i] = pos;
        speeds[i] += (raw - speeds[i]) * Math.min(1, dt / .12);
        if (Math.abs(speeds[i]) < .002) speeds[i] = 0;
      }
      const target = Math.abs(speeds[0]) > .01 ? 1 : 0;
      spread += (target - spread) * Math.min(1, dt / (target ? .35 : .4));
      if (spread < .02) spread = 0;
      return { speeds, spread };
    },
    state() { return { speeds, spread }; },
  };
}

export const shadeMaterialsShader = /* glsl */ `
  uniform sampler2D shadeNoise;
  uniform vec3 motorSpeeds;
  uniform float shutterSpread, windowAspect;

  float shadeLum(vec3 c){return dot(c,vec3(.299,.587,.114));}
  float shadeHash(float v){return fract(sin(v*127.1)*43758.5453);}

  // Lacquered aluminium roller shutter. q : window coordinates, closure 0..1 from the top.
  vec3 rollerShutter(vec3 behind, vec2 q, vec2 p, float closure, float light, float natural) {
    if(closure<=0.)return behind;
    closure=mix(closure,1.02,smoothstep(.9,1.,closure)); // fully down : the rail enters the sill guide, past the measured glazing (continuous, no jump at arrival)
    float pitch=.031;                                   // slat pitch, window height units
    float open=1.+.22*shutterSpread;                    // apron stretched while the motor runs
    float railH=.045;                                   // bottom rail with its rubber seal
    float lighting=.5+.3*natural+.3*light;
    vec3 lacquer=vec3(.052,.058,.064);                  // anthracite RAL 7016 (linear), satin finish
    // Drop shadow of the apron on the glazing and the landscape below it.
    float below=q.y-closure;
    if(below>0.)return behind*(1.-.32*exp(-below*70.));
    float fromBottom=closure-q.y;
    vec3 noise=texture2D(shadeNoise,vec2(p.x*34.,q.y*34./max(windowAspect,.2))).rgb;
    float brushed=(noise.g-.5)*.07+(noise.r-.5)*.025;
    vec3 color;
    if(fromBottom<railH){
      // Final rail : taller profile, satin highlight, black seal at the very bottom.
      float v=fromBottom/railH;
      float seal=1.-smoothstep(.1,.16,v);
      float shade=.6+.9*exp(-pow((v-.55)*3.2,2.))-.35*smoothstep(.9,1.,v);
      color=mix(lacquer*(shade+brushed*.6),vec3(.006,.006,.007),seal);
    } else {
      float s=(fromBottom-railH)/(pitch*open);
      float t=fract(s),slat=floor(s);
      float body=1./open;                                // slat share of the stretched pitch
      if(t>body){
        // Light slit between two spread slats : the landscape shows through, slightly veiled.
        float slit=(t-body)/(1.-body);
        float rim=smoothstep(0.,.25,slit)*smoothstep(1.,.75,slit);
        return mix(behind*.55,behind*(.9+.35*natural),rim);
      }
      float v=t/body;
      // Convex profile : dark joint at the hook, bright lip, soft roll-off to the lower lip.
      float joint=1.-smoothstep(0.,.1,v);
      float lip=exp(-pow((v-.24)*5.,2.));
      float lower=smoothstep(.5,1.,v);
      float shade=.7+1.1*lip-.4*lower-.55*joint;
      shade*=1.+(shadeHash(slat+.37)-.5)*.1;              // per-slat batch variation
      color=lacquer*(shade+brushed*.8);
      // Specular grazing of the convex lip under the daylight and the room lights.
      color+=vec3(.03,.032,.035)*pow(lip,2.)*(natural*.8+light*.5);
    }
    // Side guides and the lintel shadow where the apron leaves its box.
    float guide=1.-.45*(1.-smoothstep(0.,.014,min(q.x,1.-q.x)));
    float lintel=1.-.35*(1.-smoothstep(0.,.05,q.y));
    return color*lighting*guide*lintel;
  }

  // Translucent screen roller blind : openness lets the landscape glow through the weave.
  vec3 screenBlind(vec3 behind, vec2 q, vec2 p, float closure, float light, float natural, float time) {
    if(closure<=0.)return behind;
    closure=mix(closure,1.012,smoothstep(.9,1.,closure)); // the weight bar settles on the sill (still visible) without a jump
    float speed=motorSpeeds.y;
    // The cloth sags a little between the guides and ripples while it unrolls ; both die out as the bar reaches the sill.
    float settle=1.-smoothstep(.86,.98,closure);
    float sag=.007*sin(q.x*3.14159)*(.35+.65*min(1.,abs(speed)*6.)*settle);
    float ripple=.004*min(1.,speed*speed*25.)*settle*sin(q.x*9.4+time*7.)*sin(time*1.7);
    float edge=closure+sag+ripple;
    float barH=.034;
    float below=q.y-edge;
    if(below>0.)return behind*(1.-.22*exp(-below*55.));
    float lighting=.5+.3*natural+.26*light;
    vec3 noise=texture2D(shadeNoise,vec2(p.x*22.,q.y*22./max(windowAspect,.2))).rgb;
    float weave=texture2D(shadeNoise,vec2(p.x*260.,q.y*260./max(windowAspect,.2))).a;
    float fromEdge=edge-q.y;
    if(fromEdge<barH){
      // Weight bar : brushed aluminium, slight bevel, shadow line under the cloth.
      float v=fromEdge/barH;
      float shade=.45+.6*exp(-pow((v-.5)*3.,2.))-.3*smoothstep(.88,1.,v)-.3*(1.-smoothstep(0.,.1,v));
      return vec3(.3,.3,.31)*(shade+(noise.g-.5)*.08)*lighting;
    }
    vec3 cloth=vec3(.62,.57,.48);
    // Openness factor of the screen : the view and its brightness bleed through.
    float through=.26;
    float lum=shadeLum(behind);
    vec3 fabric=cloth*(.78+.22*lum)*(1.+(noise.b-.5)*.09+(noise.r-.5)*.05+(weave-.5)*.045);
    vec3 color=mix(fabric*lighting,behind,through);
    // Roll shadow under the cassette and a soft light fall across the width.
    color*=1.-.24*(1.-smoothstep(0.,.045,q.y));
    color*=1.+.05*(q.x-.5);
    // Inner side hems.
    color*=1.-.1*(1.-smoothstep(0.,.012,min(q.x,1.-q.x)));
    return color;
  }
`;
