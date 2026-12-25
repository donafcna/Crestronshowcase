// Numeric checks of the shade dynamics and the procedural tiles used by the villa photo backdrop.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createShadeDynamics, createShadeNoise, shadeMaterialsShader } from '../public/plan3d/shade-materials.js';

const fakeT = {
  DataTexture: class { constructor(data, w, h, format) { Object.assign(this, { data, width: w, height: h, format }); } },
  RGBAFormat: 'rgba', RepeatWrapping: 'repeat', LinearFilter: 'linear', NoColorSpace: '',
};

test('procedural tile is square, repeating, fully opaque-ranged and deterministic', () => {
  const a = createShadeNoise(fakeT, 64), b = createShadeNoise(fakeT, 64);
  assert.equal(a.width, 64); assert.equal(a.height, 64);
  assert.equal(a.wrapS, 'repeat'); assert.equal(a.needsUpdate, true);
  assert.deepEqual(Array.from(a.data.slice(0, 64)), Array.from(b.data.slice(0, 64)));
  for (let c = 0; c < 4; c++) {
    let lo = 255, hi = 0;
    for (let i = c; i < a.data.length; i += 4) { lo = Math.min(lo, a.data[i]); hi = Math.max(hi, a.data[i]); }
    assert.ok(hi - lo > 100, `channel ${c} spans ${lo}..${hi}`);
  }
});

test('shutter spread opens while the apron moves and settles after the stop', () => {
  const d = createShadeDynamics();
  d.advance(10, [0, 0, 0], 1 / 60);
  let s;
  for (let i = 1; i <= 60; i++) s = d.advance(10, [i / 240, 0, 0], 1 / 60);
  assert.ok(s.speeds[0] > .2 && s.speeds[0] < .3, `closing speed ${s.speeds[0]}`);
  assert.ok(s.spread > .85, `spread while moving ${s.spread}`);
  for (let i = 0; i < 120; i++) s = d.advance(10, [.25, 0, 0], 1 / 60);
  assert.equal(s.spread, 0);
  assert.equal(s.speeds[0], 0);
});

test('speeds are signed per family and a room change resets everything', () => {
  const d = createShadeDynamics();
  d.advance(4, [1, 1, 1], 1 / 60);
  let s;
  for (let i = 1; i <= 30; i++) s = d.advance(4, [1 - i / 240, 1, 1 - i / 120], 1 / 60);
  assert.ok(s.speeds[0] < 0 && s.speeds[2] < s.speeds[0] && s.speeds[1] === 0);
  s = d.advance(5, [0, .5, 1], 1 / 60);
  assert.deepEqual([...s.speeds], [0, 0, 0]);
  assert.equal(s.spread, 0);
  s = d.advance(5, [1, .5, 1], 3);           // a hidden tab : no fake burst of speed
  assert.deepEqual([...s.speeds], [0, 0, 0]);
});

test('shader source declares its uniforms and both material functions', () => {
  for (const token of ['uniform sampler2D shadeNoise', 'uniform vec3 motorSpeeds', 'uniform float shutterSpread, windowAspect', 'vec3 rollerShutter(', 'vec3 screenBlind('])
    assert.ok(shadeMaterialsShader.includes(token), token);
});
