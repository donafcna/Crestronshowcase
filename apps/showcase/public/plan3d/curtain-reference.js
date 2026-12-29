// Salon only. A photographed cloth panel is gathered at the jambs rather than
// painted as flat stripes. The rail follows the existing motor position. A small
// damped vertical chain gives only the fabric visual inertia, never motor feedback.
//
// Third pass (tissu lesté) : the panel is no longer one stretched board. Ten
// carriers per panel ride the rail like a real traverse track : the leading
// carrier is the motor position, each pleat between two carriers can only be
// compressed (stacked) or fully extended, and movement propagates from the
// leading edge towards the jamb — pull cord when closing, push by contact when
// opening. Pleats that have just been released keep a deeper valley for a short
// moment ; the hem trails the heading by a small, damped amount and the slack
// cloth between carriers sags a little more than the pleats themselves.
export const CURTAIN_REFERENCE_ROOM = 1;
export const CURTAIN_REFERENCE_RECT = [.147, .222, .365, .472];
export const CURTAIN_ROWS = 13;
export const CURTAIN_FOLDS = 10;                      // pleats per panel
export const CURTAIN_CARRIERS = CURTAIN_FOLDS;         // c_1..c_10 measured from the jamb ; c_10 = leading edge
export const PANEL_STACKED = .075;                     // panel width (window units) when fully open
export const PANEL_EXTENDED = .515;                    // panel width when fully closed
const GAP_MIN = PANEL_STACKED / CURTAIN_FOLDS, GAP_MAX = PANEL_EXTENDED / CURTAIN_FOLDS;

export function panelWidth(closure) {
  const c = Math.max(0, Math.min(1, closure));
  // Only ease the two ends of the travel ; the centre retains a steady speed.
  const eased = c * c * (3 - 2 * c);
  return PANEL_STACKED + (PANEL_EXTENDED - PANEL_STACKED) * (c + (eased - c) * .35);
}

export function createCurtainDrape() {
  const rows=new Float32Array(CURTAIN_ROWS),speeds=new Float32Array(CURTAIN_ROWS);
  const sway=new Float32Array(2),swaySpeeds=new Float32Array(2);
  const carriers=new Float32Array(CURTAIN_CARRIERS),folds=new Float32Array(CURTAIN_FOLDS),foldTargets=new Float32Array(CURTAIN_FOLDS);
  let rail=null,railSpeed=0;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function settleCarriers(width) {
    // Kinematic traverse track : leading carrier imposed, pleats bounded, propagation from the leading edge.
    carriers[CURTAIN_CARRIERS-1]=width;
    for(let k=CURTAIN_CARRIERS-2;k>=0;k--)carriers[k]=clamp(carriers[k],carriers[k+1]-GAP_MAX,carriers[k+1]-GAP_MIN);
    let previous=0;
    for(let k=0;k<CURTAIN_CARRIERS-1;k++){carriers[k]=clamp(carriers[k],previous+GAP_MIN,previous+GAP_MAX);previous=carriers[k];}
    previous=0;
    for(let k=0;k<CURTAIN_FOLDS;k++){foldTargets[k]=clamp(1-(carriers[k]-previous-GAP_MIN)/(GAP_MAX-GAP_MIN),0,1);previous=carriers[k];}
  }
  function restCarriers(width) {
    // Fully relaxed track for a stationary curtain : pleats evenly shared.
    for(let k=0;k<CURTAIN_CARRIERS;k++)carriers[k]=width*(k+1)/CURTAIN_CARRIERS;
    settleCarriers(width);
    folds.set(foldTargets);
  }
  function reset(position) {
    const first=rail===null;
    rail=position;railSpeed=0;rows.fill(position);speeds.fill(0);sway.fill(0);swaySpeeds.fill(0);
    // A curtain stopped mid-way keeps its stacked and extended pleats ; only the very first frame shares them evenly.
    if(first)restCarriers(panelWidth(position));else{settleCarriers(panelWidth(position));folds.set(foldTargets);}
  }
  return {
    // New room or new panel : forget the previous pleat distribution entirely.
    restart(position) { rail=null; reset(clamp(Number(position)||0,0,1)); return this.state(); },
    advance(position,elapsed,enabled=true) {
      position=clamp(Number(position)||0,0,1);
      if(rail===null||!enabled||elapsed>2||!Number.isFinite(elapsed)||elapsed<=0) {
        reset(position);return this.state();
      }
      const duration=Math.max(elapsed,.0001),start=rail;
      const speed=clamp((position-start)/duration,-.7,.7);
      // Bounded acceleration excites the cloth at start, stop and reversal only.
      const acceleration=clamp((speed-railSpeed)/duration,-4,4);
      const steps=Math.max(1,Math.ceil(duration*120)),h=duration/steps;
      for(let step=0;step<steps;step++) {
        const head=start+(position-start)*(step+1)/steps;
        rows[0]=head;speeds[0]=speed;
        for(let i=1;i<CURTAIN_ROWS;i++) {
          const height=i/(CURTAIN_ROWS-1),k=240/(1+.35*height);
          const target=.35*head+.65*rows[i-1];
          const force=k*(target-rows[i])-1.45*Math.sqrt(k)*speeds[i];
          speeds[i]+=force*h;rows[i]=clamp(rows[i]+speeds[i]*h,-.018,1.018);
        }
        for(let mode=0;mode<2;mode++) {
          const omega=mode===0?10:15,damping=mode===0?.52:.64;
          const force=-omega*omega*sway[mode]-2*damping*omega*swaySpeeds[mode]-acceleration*(mode===0?.8:.45);
          swaySpeeds[mode]+=force*h;sway[mode]=clamp(sway[mode]+swaySpeeds[mode]*h,-.035,.035);
        }
        settleCarriers(panelWidth(head));
        // A released pleat keeps its deeper valley for a moment (tau ~ 0.22 s), a stacked one tightens at once.
        for(let f=0;f<CURTAIN_FOLDS;f++){const t=foldTargets[f];const tau=t>folds[f]?.05:.22;folds[f]+=(t-folds[f])*Math.min(1,h/tau);}
      }
      rail=position;railSpeed=speed;
      // Finish at rest, not in an infinite decorative breeze.
      if(Math.abs(speed)<.00001 && this.state().energy<.000015)reset(position);
      return this.state();
    },
    state() {
      let energy=0;
      for(let i=1;i<CURTAIN_ROWS;i++)energy+=Math.abs(rows[i]-rows[0])+Math.abs(speeds[i])*.1;
      energy+=Math.abs(sway[0])+Math.abs(sway[1])+Math.abs(swaySpeeds[0])*.1+Math.abs(swaySpeeds[1])*.1;
      for(let f=0;f<CURTAIN_FOLDS;f++)energy+=Math.abs(folds[f]-foldTargets[f])*.02;
      return {rows,speeds,sway,carriers,folds,energy};
    },
  };
}

export const curtainReferenceShader = /* glsl */ `
  uniform sampler2D curtainMap;
  uniform float curtainReference, curtainReady, curtainMotion;
  uniform vec4 curtainRect;
  uniform float curtainRows[13], curtainSpeeds[13];
  uniform float curtainCarriers[10], curtainFolds[10];
  uniform vec2 curtainSway;
  // Photographed curtains : the stacks already in the room photo become the motorised panels.
  uniform float curtainStyle, curtainMaskReady;
  uniform vec2 curtainSpan;                 // rail y, floor y (photo coordinates)
  uniform vec4 curtainLeft, curtainRight;   // outer stack edge, inner stack edge, meeting point, texture repeats ; .z==.y = absent
  uniform vec4 curtainSample;
  uniform vec4 curtainSampleRight;              // optional clean strip of the stack to sample (x0, x1, y0, y1) when a lamp or a seat crosses it
  uniform sampler2D curtainMaskMap;

  // Pleat geometry : screen distance from the jamb -> material coordinate, pleat index and local position.
  void pleatAt(float sideX, float scale, out float materialU, out float local, out float depth) {
    float previous=0.; materialU=1.; local=1.; depth=0.;
    for(int k=0;k<10;k++) {
      float c=curtainCarriers[k]*scale;
      if(sideX<c) {
        local=(sideX-previous)/max(c-previous,1e-5);
        materialU=(float(k)+local)/10.;
        depth=curtainFolds[k];
        return;
      }
      previous=c;
    }
  }

  // One photographed panel. panel = (outer, inner, end, repeat) ; the cloth is drawn from the inner stack edge towards end.
  vec3 photoPanel(vec3 behind, vec2 p, vec4 panel, float v, vec4 smp) {
    float dir=sign(panel.z-panel.y);
    float extent=abs(panel.z-panel.y);
    if(extent<1e-4)return behind;
    float s=(p.x-panel.y)*dir/extent;                 // 0 at the stack, 1 at the meeting point
    bool rigid=curtainMotion<.5;                      // a room fading out keeps its own motor, without the shared chain
    float head=rigid?motors.z:curtainRows[0];
    float row=v*12.; int index=int(min(row,11.));
    float drape=rigid?motors.z:mix(curtainRows[index],curtainRows[index+1],fract(row));
    float cH=clamp(mix(head,drape,.3),0.,1.);
    float eased=cH*cH*(3.-2.*cH);
    float widthH=.075+.44*(cH+(eased-cH)*.35);
    float headWidth=rigid?widthH:curtainCarriers[9];
    float scale=widthH/max(headWidth,1e-4);
    float bend=curtainSway.x*pow(v,1.6)+curtainSway.y*sin(v*3.14159)*.7;
    scale*=1.+bend*.35/max(headWidth,1e-4);
    float leading=(headWidth*scale-.075)/.44;         // 0..1 along the travel
    leading+=.012*sin(v*3.14159)*sin(cH*3.14159);
    if(leading<=.002)return behind;
    float beyond=s-leading;
    if(beyond>0.)return behind*(1.-.14*exp(-beyond*extent*90.)*smoothstep(0.,.03,v));
    if(s<0.)return behind;
    // Pleat lookup in model units, sheared by the hem lag.
    float materialU,local,depth;
    if(rigid){materialU=s/max(leading,1e-4);local=fract(materialU*10.);depth=0.;}
    else pleatAt((s*.44+.075)/scale,1.,materialU,local,depth);
    float trail=head-drape;
    float sag=trail*2.5*sin(local*3.14159)*v*v;
    materialU=clamp(materialU+sag/10.,0.,1.);
    // Material : the photographed stack itself, swept across its own width, so lighting and folds are the room's.
    float sweep=materialU*panel.w;
    float across=1.-abs(fract(sweep*.5)*2.-1.);
    float stackW=abs(panel.y-panel.x);
    float column=min(panel.x,panel.y)+stackW*(.18+.64*across);
    float hem=(curtainSway.x*.06+trail*.06)*pow(v,5.)*sin(materialU*3.14159);
    float yy=clamp(p.y+hem*(curtainSpan.y-curtainSpan.x),curtainSpan.x,curtainSpan.y);
    if(smp.y>smp.x){column=mix(smp.x,smp.y,across);yy=clamp(yy,smp.z,smp.w);}
    vec2 cuv=vec2(column,1.-yy);
    vec3 photo=mix(texture2D(offMap,cuv).rgb,texture2D(dayMap,cuv).rgb,lightLevel);
    // Fine linen grain on top of the photographed shading, never flat.
    vec3 detail=vec3(1.);
    if(curtainReady>.5){
      vec2 luv=vec2(mix(.066,.934,1.-abs(fract(materialU*panel.w*.5+.25)*2.-1.)),1.-mix(.016,.984,v));
      vec3 cloth=texture2D(curtainMap,luv).rgb;
      detail=mix(vec3(1.),cloth/vec3(.72,.68,.62),.45);
    }
    vec3 textile=photo*detail;
    float valley=.5-.5*cos(local*6.28318);
    textile*=1.-.14*depth*valley*smoothstep(0.,.08,v);
    textile*=1.+.35*curtainSway.y*sin(materialU*16.+v*2.);
    textile*=1.-.1*exp(-v*70.);                       // heading shadow under the rail
    float edgeAA=1.-smoothstep(leading-.004,leading,s);
    return mix(behind,textile,edgeAA);
  }

  vec3 photoCurtains(vec3 behind, vec2 p) {
    float v=(p.y-curtainSpan.x)/max(curtainSpan.y-curtainSpan.x,1e-4);
    if(v<0.||v>1.)return behind;
    if(curtainMaskReady>.5 && texture2D(curtainMaskMap,vec2(p.x,1.-p.y)).r>.5)return behind;
    behind=photoPanel(behind,p,curtainLeft,v,curtainSample);
    behind=photoPanel(behind,p,curtainRight,v,curtainSampleRight);
    return behind;
  }

  vec3 referenceCurtain(vec3 behind, vec2 p) {
    if(curtainStyle>.5)return photoCurtains(behind,p);
    vec2 q=(p-curtainRect.xy)/curtainRect.zw;
    float row=clamp(q.y,0.,1.)*12.;
    int index=int(min(row,11.));
    float drape=mix(curtainRows[index],curtainRows[index+1],fract(row));
    if(q.y>=1.)drape=curtainRows[12];
    float velocity=mix(curtainSpeeds[index],curtainSpeeds[index+1],fract(row));
    float height=clamp(q.y,0.,1.);
    float side=step(.5,q.x);
    float sideX=mix(q.x,1.-q.x,side);
    float vertical=step(0.,q.y)*step(q.y,1.);
    float head=curtainRows[0];
    if(curtainMotion>1.5) {
      // ---- Tissu lesté : traverse track with ten carriers, hem trailing, slack sagging between pleats.
      float headWidth=curtainCarriers[9];
      // Hem trails the heading : whole pleat train shears, the stack at the jamb barely moves.
      // The hem trails by about a third of the v2 chain : a weighted linen, not a flag.
      float cH=clamp(mix(head,drape,.3),0.,1.);
      float eased=cH*cH*(3.-2.*cH);
      float widthH=.075+.44*(cH+(eased-cH)*.35);
      float scale=widthH/max(headWidth,1e-4);
      float bend=curtainSway.x*pow(height,1.6)*mix(1.,.88,side)+curtainSway.y*sin(height*3.14159)*mix(.7,-.85,side);
      scale*=1.+bend/max(headWidth,1e-4)*.35;
      float width=headWidth*scale;
      float edgeCurve=.006*sin(height*3.14159)*sin(cH*3.14159);
      width+=edgeCurve;
      float shadow=exp(-max(0.,sideX-width)*105.)*step(width,sideX)*step(0.,sideX)*vertical;
      behind*=1.-.16*shadow;
      if(q.y>=0. && q.y<=1. && sideX>=0. && sideX<=width) {
        float materialU,local,depth;
        pleatAt(sideX*headWidth/width,1.,materialU,local,depth);
        // Slack cloth between two carriers sags a little behind the pleats themselves.
        float trail=head-drape;
        float sag=trail*2.5*sin(local*3.14159)*height*height;
        materialU=clamp(materialU+sag/10.,0.,1.);
        float hem=(curtainSway.x*.06+trail*.06)*pow(height,5.)*sin(materialU*3.14159);
        vec2 uv=vec2(mix(.066,.934,materialU),1.-mix(.016,.984,clamp(q.y+hem,0.,1.)));
        vec4 cloth=texture2D(curtainMap,uv);
        float panelU=sideX/width;
        float edgeAA=1.-smoothstep(.992,1.,panelU);
        float lighting=.30+.48*naturalLight+.28*lightLevel;
        vec3 warmBounce=mix(vec3(.94,.97,1.02),vec3(1.055,1.015,.95),lightLevel);
        vec3 textile=cloth.rgb*lighting*warmBounce;
        // Valleys deepen in compressed pleats and relax after release ; folds keep their photographed grain.
        float valley=.5-.5*cos(local*6.28318);
        textile*=1.-.12*depth*valley*smoothstep(0.,.1,height);
        textile*=1.+.35*curtainSway.y*sin(materialU*16.+height*2.);
        textile=mix(textile,behind,.035*naturalLight);
        textile*=1.-.12*exp(-q.y*90.);
        behind=mix(behind,textile,cloth.a*edgeAA);
      }
      return behind;
    }
    // ---- Previous passes : rigid panel (curtainMotion 0) and soft v2 deformation (curtainMotion 1).
    float travel=clamp(mix(motors.z,drape,curtainMotion),0.,1.);
    float eased=travel*travel*(3.-2.*travel);
    float closure=mix(travel,eased,.35);
    float width=mix(.075,.515,closure);
    float edgeCurve=.009*sin(clamp(q.y,0.,1.)*3.14159)*sin(closure*3.14159);
    float bend=curtainSway.x*pow(height,1.6)*mix(1.,.88,side);
    bend+=curtainSway.y*sin(height*3.14159)*mix(.7,-.85,side);
    width+=edgeCurve+curtainMotion*bend;
    float panelU=sideX/width;
    float shadow=exp(-max(0.,sideX-width)*105.)*step(width,sideX)*vertical;
    behind*=1.-.16*shadow;
    if(q.y>=0. && q.y<=1. && panelU>=0. && panelU<=1.) {
      float pinned=sin(panelU*3.14159)*smoothstep(0.,.16,height);
      float strain=.07*velocity*sin(panelU*12.+height*2.7+side*.8);
      strain+=curtainSway.x*1.5*sin(panelU*19.-height*3.2+side);
      float materialU=clamp(panelU+curtainMotion*pinned*strain,0.,1.);
      float hem=curtainMotion*(curtainSway.x*.16+velocity*.002)*pow(height,5.)*sin(panelU*3.14159);
      vec2 uv=vec2(mix(.066,.934,materialU),1.-mix(.016,.984,clamp(q.y+hem,0.,1.)));
      vec4 cloth=texture2D(curtainMap,uv);
      float edgeAA=1.-smoothstep(.992,1.,panelU);
      float lighting=.30+.48*naturalLight+.28*lightLevel;
      vec3 warmBounce=mix(vec3(.94,.97,1.02),vec3(1.055,1.015,.95),lightLevel);
      vec3 textile=cloth.rgb*lighting*warmBounce;
      textile*=1.+curtainMotion*.7*curtainSway.y*sin(panelU*16.+height*2.);
      textile=mix(textile,behind,.035*naturalLight);
      textile*=1.-.12*exp(-q.y*90.);
      behind=mix(behind,textile,cloth.a*edgeAA);
    }
    return behind;
  }
`;
