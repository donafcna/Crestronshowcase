import test from 'node:test';
import assert from 'node:assert/strict';
import { createCurtainDrape } from '../public/plan3d/curtain-reference.js';

function travel(model,from,to,seconds=2,fps=60) {
  let state;
  for(let i=1;i<=seconds*fps;i++)state=model.advance(from+(to-from)*i/(seconds*fps),1/fps);
  return state;
}

test('the first frame and a stationary curtain do not invent movement',()=>{
  const model=createCurtainDrape();model.advance(.42,0);
  for(let i=0;i<180;i++)model.advance(.42,1/60);
  const state=model.state();
  assert.equal(state.energy,0);
  assert.ok([...state.rows].every(v=>Math.abs(v-.42)<1e-6));
});

test('the heading follows the motor while the hem lags during travel',()=>{
  const model=createCurtainDrape();model.advance(0,0);
  const state=travel(model,0,.5);
  assert.equal(state.rows[0],.5);
  assert.ok(state.rows[12]<.48 && state.rows[12]>.38);
  assert.ok(state.rows[6]<state.rows[1]);
});

test('an intermediate motor stop stays fixed while the textile settles to it',()=>{
  const model=createCurtainDrape();model.advance(0,0);travel(model,0,.73);
  let state=model.advance(.73,1/60);
  assert.ok(state.energy>.01);
  for(let i=0;i<240;i++)state=model.advance(.73,1/60);
  assert.equal(state.energy,0);
  assert.ok([...state.rows].every(v=>Math.abs(v-.73)<1e-6));
});

test('reversal remains bounded and settles at the new endpoint',()=>{
  const model=createCurtainDrape();model.advance(0,0);travel(model,0,.7);
  let state=travel(model,.7,0);
  assert.equal(state.rows[0],0);
  assert.ok([...state.rows,...state.speeds,...state.sway].every(Number.isFinite));
  assert.ok([...state.rows].every(v=>v>=-.0181&&v<=1.0181));
  for(let i=0;i<240;i++)state=model.advance(0,1/60);
  assert.equal(state.energy,0);
});

test('the result is consistent at 30 and 120 frames per second',()=>{
  const slow=createCurtainDrape(),fast=createCurtainDrape();
  slow.advance(0,0);fast.advance(0,0);
  const a=travel(slow,0,1,4,30),b=travel(fast,0,1,4,120);
  assert.ok(Math.abs(a.rows[12]-b.rows[12])<.003);
});

test('reduced motion and a long hidden-tab gap remove residual inertia',()=>{
  const model=createCurtainDrape();model.advance(0,0);travel(model,0,.5);
  assert.equal(model.advance(.5,1/60,false).energy,0);
  travel(model,.5,1);
  assert.equal(model.advance(.2,8).energy,0);
  assert.ok([...model.state().rows].every(v=>Math.abs(v-.2)<1e-6));
});

// ---- Troisième passe : plis sur chariots (tissu lesté).
import { CURTAIN_FOLDS, PANEL_STACKED, PANEL_EXTENDED, panelWidth } from '../public/plan3d/curtain-reference.js';
const GAP_MIN=PANEL_STACKED/CURTAIN_FOLDS, GAP_MAX=PANEL_EXTENDED/CURTAIN_FOLDS, EPS=1e-6;
function gaps(carriers){const g=[];let p=0;for(const c of carriers){g.push(c-p);p=c;}return g;}

test('pleats are always bounded, ordered and end exactly at the leading edge',()=>{
  const model=createCurtainDrape();model.advance(0,0);
  for(const [a,b] of [[0,1],[1,.3],[.3,.8],[.8,0]]) {
    for(let i=1;i<=120;i++) {
      const s=model.advance(a+(b-a)*i/120,1/60);
      assert.ok(gaps(s.carriers).every(g=>g>=GAP_MIN-EPS&&g<=GAP_MAX+EPS));
      assert.ok(Math.abs(s.carriers[CURTAIN_FOLDS-1]-panelWidth(s.rows[0]))<EPS);
    }
  }
});

test('closing extends the pleats from the leading edge while the stack at the jamb stays packed',()=>{
  const model=createCurtainDrape();model.advance(0,0);
  const s=travel(model,0,.5);
  const g=gaps(s.carriers);
  assert.ok(g.slice(0,4).every(v=>Math.abs(v-GAP_MIN)<EPS));
  assert.ok(g.slice(-3).every(v=>Math.abs(v-GAP_MAX)<EPS));
  assert.ok(s.folds[0]>.99 && s.folds[CURTAIN_FOLDS-1]<.05);
});

test('opening compresses the pleats from the leading edge, not from the jamb',()=>{
  const model=createCurtainDrape();model.advance(1,0);
  const s=travel(model,1,.6);
  const g=gaps(s.carriers);
  assert.ok(g[0]>GAP_MAX-EPS);
  assert.ok(g[CURTAIN_FOLDS-1]<GAP_MIN+EPS);
});

test('a stop keeps the stacked and extended pleats instead of redistributing them',()=>{
  const model=createCurtainDrape();model.advance(0,0);
  const during=[...travel(model,0,.5).carriers];
  let s;for(let i=0;i<300;i++)s=model.advance(.5,1/60);
  assert.equal(s.energy,0);
  assert.ok(during.every((v,i)=>Math.abs(v-s.carriers[i])<EPS));
  assert.ok([...s.folds].every((v,i)=>Math.abs(v-(i<5?1:0))<.01));
});

test('a released pleat relaxes its valley within half a second and never overshoots',()=>{
  const model=createCurtainDrape();model.advance(0,0);
  travel(model,0,.5,.5);
  let s=model.advance(.5,1/60);
  const deep=s.folds[CURTAIN_FOLDS-1];
  assert.ok(deep>0 && deep<=1);
  for(let i=0;i<30;i++)s=model.advance(.5,1/60);
  assert.ok(s.folds[CURTAIN_FOLDS-1]<.05);
  assert.ok([...s.folds].every(v=>v>=0&&v<=1));
});
