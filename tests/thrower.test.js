import assert from 'node:assert/strict';
import {test} from 'node:test';
import {experiment} from '../js/projectile-lab.js';
import {throwPose,throwerPreset,hasThrower} from '../js/thrower.js';
import {createClock} from '../js/clock.js';

test('thrower keeps constant arm lengths, releases at the physics origin and follows through',()=>{
  const params={...throwerPreset,g:9.8};
  const shot=experiment(params);
  const zero=shot.at(0);
  const before=throwPose(-1e-6,zero);
  for(const [i,coordinate] of [zero.x,zero.y,zero.z].entries())
    assert.ok(Math.abs(before.held[i]-coordinate)<1e-5);
  assert.equal(throwPose(0).held,null);
  assert.equal(throwPose(throwerPreset.lead).phase,'Chuẩn bị');
  assert.equal(throwPose(-.33).phase,'Đưa tay');
  assert.equal(throwPose(0).phase,'Thả bóng');
  assert.equal(throwPose(.25).phase,'Kết thúc động tác');
  const distance=(a,b)=>Math.hypot(...a.map((value,i)=>value-b[i]));
  for(let t=throwerPreset.lead;t<=shot.result.timeOfFlight;t+=.005){
    const pose=throwPose(t,zero);
    assert.ok(Math.abs(distance(pose.shoulder,pose.elbow)-.33)<1e-9);
    assert.ok(Math.abs(distance(pose.wrist,pose.elbow)-.36)<1e-9);
    assert.equal(pose.wrist[2],0);
    if(t>=.18)assert.ok(distance(pose.wrist,[shot.at(t).x,shot.at(t).y,0])>=.127);
  }
  assert.ok(hasThrower(throwerPreset.id,params));
  assert.equal(hasThrower(throwerPreset.id,{...params,initialHeight:0}),false);
});

test('signed presentation clock preserves start, release, speed, pause, seek and reset',()=>{
  let ms=0, pending, output;
  const clock=createClock({now:()=>ms,request:callback=>{pending=callback;return 1;},
    cancel:()=>{pending=null;},onUpdate:(time,phase)=>{output=[time,phase];}});
  clock.reset(2,-1.1);
  assert.deepEqual(output,[-1.1,'idle']);
  clock.run();ms=550;pending(ms);
  assert.deepEqual(output,[-.55,'running']);
  clock.setSpeed(2);ms=825;pending(ms);
  assert.equal(output[0],0);
  clock.pause();
  assert.deepEqual(output,[0,'paused']);
  clock.seek(-20);assert.equal(clock.time,-1.1);
  clock.reset(2);assert.equal(clock.time,0);
});
