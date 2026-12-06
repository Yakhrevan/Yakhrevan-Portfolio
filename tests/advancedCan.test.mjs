import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeFd, fdCrc, initialFault, faultMode, faultStep, bitTiming } from '../src/components/CanLab/advancedCore.ts';
const fd=(n,extended=false,brs=true)=>({id:0x123,extended,brs,esi:false,data:Array(n).fill(0)});
test('FD payload size, CRC width and fixed stuffing structure',()=>{
 for(const n of [0,8,12,16,20,64]){
  const r=encodeFd(fd(n));
  assert.equal(r.width,n<=16?17:21);assert.equal(r.fixedCount,n<=16?6:7);
  const first=r.wire.findIndex(b=>b.fixed);
  assert.equal(r.wire[first].bit,1-r.wire[first-1].bit);
  assert.equal(r.wire.filter(b=>b.field==='CRC sequence').length,r.width);
  assert.equal(r.wire.filter(b=>b.field==='Stuff count').length,3);
  assert.equal(r.wire.filter(b=>b.field==='SBC parity').length,1);
  assert.equal(r.parity,((r.gray>>2)^(r.gray>>1)^r.gray)&1);
  for(let i=first;i<r.wire.length;i++)if(r.wire[i].fixed)assert.equal(r.wire[i].bit,1-r.wire[i-1].bit);
 }
});
test('FD phase, extended fields and invalid payload',()=>{
 const r=encodeFd(fd(20,true));
 assert.equal(r.wire.filter(b=>b.field==='Extended ID'&&!b.stuffed).length,18);
 assert.equal(r.wire.find(b=>b.field==='FDF').bit,1);
 assert.equal(r.wire.find(b=>b.field==='RRS').bit,0);
 assert.equal(r.wire.find(b=>b.field==='BRS').phase,'transition');
 assert.equal(r.wire.find(b=>b.field==='CRC delimiter').phase,'transition');
 assert.ok(encodeFd(fd(0,false,false)).wire.every(b=>b.phase==='nominal'));
 assert.throws(()=>encodeFd(fd(9)));
 assert.throws(()=>encodeFd({...fd(1),id:0x800}));
});
test('CRC register range and deterministic sensitivity',()=>{
 for(const width of [17,21]){
 assert.equal(fdCrc([],width),1<<(width-1));
 assert.notEqual(fdCrc([0,1,1],width),fdCrc([0,0,1],width));
 assert.ok(fdCrc([1,0],width)<2**width);
 }
});
test('counter thresholds and host requested recovery',()=>{
 let s=initialFault;
 for(let i=0;i<16;i++)s=faultStep(s,'tx-error');
 assert.equal(faultMode(s),'error-passive');
 assert.equal(faultStep(s,'isolated-ack'),s);
 for(let i=0;i<16;i++)s=faultStep(s,'tx-error');
 assert.equal(faultMode(s),'bus-off');
 assert.equal(faultStep(s,'tx-ok'),s);
 assert.equal(faultStep(s,'idle-group'),s);
 s=faultStep(s,'request-recovery');
 for(let i=0;i<127;i++)s=faultStep(s,'idle-group');
 assert.equal(faultMode(s),'bus-off');
 assert.deepEqual(faultStep(s,'idle-group'),initialFault);
});
test('receiver counter and arbitration loss',()=>{
 let s=initialFault;
 for(let i=0;i<128;i++)s=faultStep(s,'rx-error');
 assert.equal(faultMode(s),'error-passive');
 assert.equal(faultStep(s,'arbitration-lost'),s);
 assert.equal(faultStep(s,'rx-ok').rec,127);
});
test('timing formula and invalid SJW',()=>{
 const r=bitTiming(80,8,5,10,4,2);
 assert.equal(r.total,20);assert.equal(r.bitrate,500);assert.equal(r.samplePoint,80);
 assert.throws(()=>bitTiming(80,8,5,10,4,5));
});
