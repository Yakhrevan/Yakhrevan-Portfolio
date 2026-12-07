import test from 'node:test';
import assert from 'node:assert/strict';
import { initialMorph, morphReducer, armAngle, createMorphMission, missionTick } from '../src/components/Morphobot/morphCore.ts';
test('rover movement is clamped and disabled during transformation',()=>{
  const moved=morphReducer(initialMorph,{type:'drive',distance:5});
  assert.equal(moved.travel,1.25);
  const mid=morphReducer(moved,{type:'transform',progress:.5});
  assert.equal(mid.mode,'transform');
  assert.equal(morphReducer(mid,{type:'drive',distance:1}),mid);
  assert.equal(morphReducer(mid,{type:'altitude',altitude:1}),mid);
});
test('flight lock requires landing before transformation',()=>{
  const ready=morphReducer(initialMorph,{type:'transform',progress:1});
  const airborne=morphReducer(ready,{type:'altitude',altitude:1});
  assert.equal(airborne.altitude,1);
  assert.equal(morphReducer(airborne,{type:'transform',progress:0}),airborne);
  assert.equal(morphReducer(airborne,{type:'drive',distance:.1}),airborne);
  const landed=morphReducer(airborne,{type:'altitude',altitude:0});
  assert.equal(morphReducer(landed,{type:'transform',progress:0}).mode,'rover');
});
test('limits, reset and symmetric normalized joint angles',()=>{
  assert.equal(morphReducer(initialMorph,{type:'transform',progress:NaN}),initialMorph);
  const ready=morphReducer(initialMorph,{type:'transform',progress:2});
  assert.equal(ready.progress,1);
  assert.equal(morphReducer(ready,{type:'altitude',altitude:5}).altitude,2);
  assert.deepEqual(morphReducer(ready,{type:'reset'}),initialMorph);
  assert.equal(armAngle(1,1),Math.PI/2);
  assert.equal(armAngle(1,-1),-Math.PI/2);
});

test('obstacle mission crosses only in flight and lands before transforming',()=>{
 let m=createMorphMission();const phases=new Set();for(let i=0;i<500&&m.phase!=='complete';i++){phases.add(m.phase);if(m.phase==='cross'){assert.equal(m.robot.mode,'flight');assert.ok(m.robot.altitude>=1.4);}if(m.phase==='transform-in')assert.equal(m.robot.altitude,0);m=missionTick(m);}
 assert.equal(m.phase,'complete');assert.equal(m.robot.mode,'rover');assert.equal(m.robot.altitude,0);assert.equal(m.robot.travel,2.2);assert.equal(phases.size,7);assert.equal(missionTick(m),m);
});
