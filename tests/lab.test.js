import test from 'node:test';
import assert from 'node:assert/strict';
import {laboratory, snapshot, experiment} from '../js/projectile-lab.js';
import {createClock} from '../js/clock.js';
const input={speed:20,angleDeg:30,g:9.8,initialHeight:0};

test('A/B complementary angles share range and axes; earlier landing holds at its own endpoint',()=>{
  const lab=laboratory([{params:input},{params:{...input,angleDeg:60}}]);
  const [a,b]=lab.runs;
  assert.ok(Math.abs(a.result.range-b.result.range)<1e-10);
  assert.ok(b.result.maxHeight>a.result.maxHeight);
  assert.equal(lab.extent.time,b.result.timeOfFlight);
  const later=a.result.timeOfFlight+.25;
  const [finished,flying]=lab.frame(later);
  assert.ok(finished.landed && !flying.landed);
  assert.ok(Math.abs(finished.y)<1e-10);
  assert.equal(finished.x,a.result.range);assert.equal(finished.t,a.result.timeOfFlight);
  assert.equal(flying.t,later);
  assert.ok([...a.path,...b.path].every(p=>p.z===0));
  assert.equal(a.milestones[0].point.vy,0);
});

test('snapshot round-trips via version; missing bounds and unknown versions fail without substitution',()=>{
  const record=JSON.parse(JSON.stringify(snapshot(input)));
  assert.deepEqual(experiment(record.paramsSnapshot,record.engineVersion).result,record.result);
  assert.throws(()=>experiment(record.paramsSnapshot,'new-engine'),/chưa được hỗ trợ/);
  assert.throws(()=>experiment({speed:20,angleDeg:30}),{code:'VALIDATION_HEIGHT'});
});

test('seek cancels the pending frame; changing speed rebases wall time without changing sampled position',()=>{
  let now=0, next=0, sampled;
  const callbacks=new Map();
  const c=createClock({now:()=>now,request:callback=>{callbacks.set(++next,callback);return next;},
    cancel:id=>callbacks.delete(id), onUpdate:t=>{sampled=t;}});
  const tick=milliseconds=>{now=milliseconds;const frames=[...callbacks.values()];callbacks.clear();frames.forEach(fn=>fn(now));};
  c.reset(3);c.run();tick(500);assert.equal(sampled,.5);
  c.setSpeed(2);assert.equal(sampled,.5);tick(750);assert.equal(sampled,1);
  c.seek(.31);assert.equal(c.phase,'paused');assert.equal(sampled,.31);assert.equal(callbacks.size,0);
  c.run();tick(1000);assert.ok(Math.abs(sampled-.81)<1e-12);
  assert.deepEqual(experiment(input).at(1),experiment(input).at(1));
});

