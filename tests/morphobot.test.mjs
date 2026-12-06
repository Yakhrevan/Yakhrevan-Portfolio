import test from 'node:test';
import assert from 'node:assert/strict';
import { initialMorph, morphReducer, armAngle } from '../src/components/Morphobot/morphCore.ts';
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
