import test from 'node:test';
import assert from 'node:assert/strict';
import { attempt, newTransmission, recover } from '../src/components/CanLab/transmissionCore.ts';
import { faultMode } from '../src/components/CanLab/advancedCore.ts';
const frame={id:0x123,extended:false,remote:false,data:[0x55]};
test('successful transmission removes pending frame and cannot repeat',()=>{
 const s=attempt(newTransmission(),frame,'success');
 assert.equal(s.pending,false);assert.equal(s.delivered,1);assert.equal(s.last.flag,null);
 assert.equal(attempt(s,frame,'success'),s);
});
test('arbitration loss retains pending frame without incrementing TEC',()=>{
 const s=attempt(newTransmission(),frame,'arbitration-lost');
 assert.equal(s.pending,true);assert.equal(s.fault.tec,0);assert.equal(s.last.wire.length,0);
});
test('missing ACK aborts frame and retries with active then passive error flag',()=>{
 let s=newTransmission();
 for(let i=0;i<16;i++)s=attempt(s,frame,'isolated-ack');
 assert.equal(s.fault.tec,128);assert.equal(s.last.flag,'active');
 assert.equal(s.last.wire[s.last.detectedAt].field,'ACK slot');
 assert.equal(s.last.wire[s.last.detectedAt].bit,1);
 s=attempt(s,frame,'isolated-ack');
 assert.equal(s.last.flag,'passive');assert.equal(s.fault.tec,128);
 assert.equal(s.last.wire.filter(b=>b.field==='Passive error flag'&&b.bit===1).length,6);
 assert.equal(s.last.wire.filter(b=>b.field==='Suspend transmission').length,8);
 assert.equal(s.last.wire.some(b=>b.field==='EOF'),false);
});
test('repeated bit faults reach bus-off; recover only after 128 groups',()=>{
 let s=newTransmission();
 for(let i=0;i<32;i++)s=attempt(s,frame,'bit-error');
 assert.equal(faultMode(s.fault),'bus-off');
 assert.equal(attempt(s,frame,'success'),s);
 s=recover(s,127);assert.equal(faultMode(s.fault),'bus-off');
 s=recover(s,1);assert.equal(faultMode(s.fault),'error-active');
 s=attempt(s,frame,'success');assert.equal(s.delivered,1);
});
test('bit mismatch truncates encoded frame, successful retry decrements TEC',()=>{
 let s=attempt(newTransmission(),frame,'bit-error');
 assert.equal(s.last.wire[s.last.detectedAt].field,'Injected bit mismatch');
 assert.equal(s.last.wire.filter(b=>b.field==='Error delimiter').length,8);
 assert.equal(s.fault.tec,8);s=attempt(s,frame,'success');
 assert.equal(s.fault.tec,7);assert.equal(s.pending,false);
});
test('recovery input validation',()=>assert.throws(()=>recover(newTransmission(),129)));
