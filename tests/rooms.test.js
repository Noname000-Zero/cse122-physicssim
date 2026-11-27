import test from 'node:test';
import assert from 'node:assert/strict';
import {labRooms,roomFrame,roomInputs} from '../js/rooms.js';

test('Newton: static balance, equal threshold and breakaway',()=>{
  const room=labRooms.force, base=roomInputs(room);
  const threshold=base.mass*9.8*base.muS;
  const at=force=>roomFrame(room,{...base,appliedForce:force},0);
  assert.equal(at(threshold).state,'rest');
  assert.equal(at(threshold).frictionMagnitude,threshold);
  assert.equal(at(threshold).ax,0);
  assert.equal(at(threshold+.01).state,'start');
  assert.ok(at(threshold+.01).ax>0);
});

test('Newton: moving block stops under friction, then remains at rest',()=>{
  const room=labRooms.force, values={...roomInputs(room),initialSpeed:1,appliedForce:0};
  assert.equal(roomFrame(room,values,1).state,'sliding');
  const stopped=roomFrame(room,values,8);
  assert.equal(stopped.state,'stopped');
  assert.equal(stopped.speed,0);
  assert.equal(stopped.ax,0);
  assert.equal(stopped.frictionMagnitude,0);
  assert.ok(Math.abs(stopped.position-1/(2*.2*9.8))<1e-12);
  assert.equal(roomFrame(room,values,12).position,stopped.position);
  assert.throws(()=>roomFrame(room,{...values,muS:.1},0),{code:'FRICTION_ORDER'});
});

test('DC ideal meters: open circuit, normal readings and 0 Ω rejection',()=>{
  const room=labRooms.ohm, p=roomInputs(room);
  assert.deepEqual(roomFrame(room,p,2),{voltage:12,resistance:6,closed:true,current:2,resistorVoltage:12,power:24});
  const off=roomFrame(room,{...p,closed:false},2);
  assert.equal(off.voltage,12);
  assert.equal(off.resistorVoltage,0);
  assert.equal(off.current,0);
  assert.equal(off.power,0);
  assert.equal(roomFrame(room,{...p,resistance:12},2).current,1);
  assert.throws(()=>roomFrame(room,{...p,resistance:0,closed:false},2),{code:'LAB_PARAMETERS'});
});

test('Optics: normal, equal indices, critical angle, and total internal reflection',()=>{
  const room=labRooms.optics,p=roomInputs(room);
  const measure=(n1,n2,incidenceDeg)=>roomFrame(room,{n1,n2,incidenceDeg},4);
  assert.equal(measure(1,1.5,0).refractionDeg,0);
  assert.equal(measure(1.5,1.5,37).refractionDeg,37);
  const critical=measure(1.5,1,0).criticalDeg;
  assert.equal(measure(1.5,1,critical).refractionDeg,90);
  assert.equal(measure(1.5,1,critical+.01).refractionDeg,null);
  assert.equal(measure(1.5,1,50).reflectedDeg,50);
  assert.throws(()=>roomFrame(room,{...p,incidenceDeg:90},4),{code:'LAB_PARAMETERS'});
});

test('Calorimetry: energy fraction, zero heating, and model ceiling',()=>{
  const room=labRooms.heat,p=roomInputs(room);
  assert.equal(roomFrame(room,p,0).finalTemperature,20);
  assert.equal(roomFrame(room,p,10).heat,10450);
  assert.equal(roomFrame(room,p,10).finalTemperature,25);
  assert.equal(roomFrame(room,p,20).deltaTemperature,10);
  assert.equal(roomFrame(room,{...p,mass:1},20).deltaTemperature,5);
  assert.equal(roomFrame(room,{...p,heat:0},15).finalTemperature,20);
  assert.equal(roomFrame(room,{...p,mass:.1,specificHeat:1000,heat:7500},20).finalTemperature,95);
  assert.throws(()=>roomFrame(room,{...p,mass:.1,specificHeat:1000,heat:7501},20),{code:'MODEL_TEMPERATURE_LIMIT'});
});
