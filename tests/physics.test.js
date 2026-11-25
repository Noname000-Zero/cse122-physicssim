import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {evaluate, projectile, positionAt} from '../js/physics.js';
import {createClock} from '../js/clock.js';
const {cases}=JSON.parse(readFileSync(new URL('../TaiLieu/04_KienThuc/physics-reference-cases.json',import.meta.url)));
for(const fixture of cases){
  test(fixture.id+' '+fixture.engine,()=>{
    if(fixture.expectedError){
      assert.throws(()=>evaluate(fixture.engine,fixture.input),{code:fixture.expectedError});
      return;
    }
    const result=evaluate(fixture.engine,fixture.input);
    for(const [key,expected] of Object.entries(fixture.expected)){
      const actual=result[key];
      if(typeof expected==='number'){
        assert.ok(Number.isFinite(actual) && Math.abs(actual-expected)<=fixture.absTolerance,key+': '+actual);
      }else assert.equal(actual,expected,key);
    }
  });
}
test('projectile rejects nonfinite input and slides stop at landing',()=>{
  const data={speed:20,angleDeg:45,initialHeight:0,g:9.8};
  for(const speed of [NaN,Infinity,-1,51,'20'])assert.throws(()=>projectile({...data,speed}));
  const model=projectile(data);
  assert.equal(positionAt(model,100).x,model.range);
  assert.ok(positionAt(model,100).y<1e-10);
  assert.equal(positionAt(model,-1).t,0);
});
test('clock uses one callback and consistent elapsed time at different FPS',()=>{
  function fixture(){
    let now=0, next=0, updates=[];
    const frames=new Map();
    const clock=createClock({now:()=>now,request:cb=>{frames.set(++next,cb);return next;},
      cancel:id=>frames.delete(id), onUpdate:(time,phase)=>updates.push({time,phase})});
    const advance=ms=>{now=ms; const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(now));};
    return {clock,frames,advance,updates};
  }
  const a=fixture(),b=fixture();
  for(const row of [a,b]){row.clock.reset(2);row.clock.run();row.clock.run();assert.equal(row.frames.size,1);}
  [100,200,900,1000].forEach(a.advance);
  [700,1000].forEach(b.advance);
  assert.deepEqual(a.updates.at(-1),b.updates.at(-1));
  a.clock.pause();assert.equal(a.frames.size,0);a.advance(1500);a.clock.step();
  assert.deepEqual(a.updates.at(-1),{time:1.1,phase:'paused'});
  a.clock.run();a.advance(5000);assert.deepEqual(a.updates.at(-1),{time:2,phase:'completed'});
  assert.equal(a.frames.size,0);a.clock.reset(2);assert.deepEqual(a.updates.at(-1),{time:0,phase:'idle'});
});

