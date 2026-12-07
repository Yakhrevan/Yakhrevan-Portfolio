import test from 'node:test';
import assert from 'node:assert/strict';
import {initialDrive,driveStep,wheelRates,initialFleet,fleetStep,initialIrrigation,irrigationStep,RADIUS,TRACK} from '../src/components/EngineeringStudio/projectCore.ts';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
test('straight differential drive integrates distance and equal wheel angles',()=>{
 let s=initialDrive;for(let i=0;i<20;i++)s=driveStep(s,.4,0);
 near(s.x,.4);near(s.y,0);near(s.left,.4/RADIUS);near(s.right,s.left);near(s.distance,.4);
});
test('pure rotation has opposite wheel angles and stationary center',()=>{
 const s=driveStep(initialDrive,0,1,.2);near(s.x,0);near(s.y,0);near(s.theta,.2);near(s.left,-TRACK/2/RADIUS*.2);near(s.right,-s.left);
});
test('arc integration, invalid inputs and stop interlock',()=>{
 const s=driveStep(initialDrive,.3,1,.2);near(s.x,.3*Math.sin(.2));near(s.y,.3*(1-Math.cos(.2)));
 assert.equal(driveStep({...s,stopped:true},.3,0).x,s.x);assert.equal(driveStep(s,NaN,0),s);
 const boundary={...s,x:2.69,theta:0};assert.equal(driveStep(boundary,.6,0,.05).stopped,true);
 assert.deepEqual(wheelRates(0,0),[0,0]);
});
test('EV driving consumes SOC, advances distance and heats motor',()=>{
 const s=fleetStep(initialFleet,40,30,false,60);
 assert.ok(s.soc<80);near(s.distance,40/60);assert.ok(s.temp>28);assert.equal(s.speed,40);
});
test('charging and fault conditions inhibit virtual drive',()=>{
 const s=fleetStep(initialFleet,40,30,true,60);assert.equal(s.speed,0);assert.ok(s.soc>80);
 assert.equal(fleetStep({...initialFleet,temp:86},40,30,false).speed,0);
 assert.equal(fleetStep({...initialFleet,soc:0},40,30,false).speed,0);
});
test('irrigation thresholds, hysteresis and dry-tank cutoff',()=>{
 const s=irrigationStep(initialIrrigation,45,0,true,false);assert.ok(s.pump);near(s.tank,59.85);assert.ok(s.moisture>30);
 assert.ok(irrigationStep({...s,moisture:47},45,0,true,false).pump);
 assert.equal(irrigationStep({...s,moisture:50},45,0,true,false).pump,false);
 const empty=irrigationStep({...s,tank:.01},45,0,true,false);assert.equal(empty.tank,0);assert.equal(empty.pump,false);
 assert.equal(irrigationStep({...s,tank:0},45,0,false,true).pump,false);
});
