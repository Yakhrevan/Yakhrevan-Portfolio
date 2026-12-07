import test from 'node:test';
import assert from 'node:assert/strict';
import {isoTp,reassembleIsoTp,j1939,canopenSdo,udsReadDid,dbcIntel,ethernetCrc,ethernetFrame,tcpHandshake} from '../src/components/ProtocolLab/advancedProtocols.ts';
test('ISO-TP single and multi-frame reassembly, wrap and bad sequence',()=>{
 for(const n of [1,7,8,30,120,4095]){const p=Array.from({length:n},(_,i)=>i&255),r=isoTp(p);assert.deepEqual(reassembleIsoTp(r.frames),p);if(n>7)assert.deepEqual(r.flowControl,[0x30,0,0]);}
 const r=isoTp(Array(9).fill(1));r.frames[1][0]^=1;assert.throws(()=>reassembleIsoTp(r.frames));
});
test('J1939 PDU1 and PDU2 PGN interpretation',()=>{
 assert.deepEqual(j1939(0x18fef100),{priority:6,pgn:0xfef1,source:0,destination:null,format:'PDU2'});
 assert.deepEqual(j1939(0x18ea80aa),{priority:6,pgn:0xea00,source:0xaa,destination:0x80,format:'PDU1'});
});
test('CANopen SDO and UDS read DID examples',()=>{
 assert.deepEqual(canopenSdo(1,0x2000,0),{requestId:0x601,responseId:0x581,data:[0x40,0,0x20,0,0,0,0,0]});
 assert.deepEqual(udsReadDid(0xf190,false).response,[0x7f,0x22,0x31]);
 assert.deepEqual(udsReadDid(0xf190,true).request,[0x22,0xf1,0x90]);
});
test('DBC Intel bit extraction and sign extension',()=>{
 assert.equal(dbcIntel([0x34,0x12],0,16,1,0).raw,0x1234);
 assert.equal(dbcIntel([0xff],0,8,.5,0,true).physical,-.5);
 assert.throws(()=>dbcIntel([0],0,9,1,0));
});
test('Ethernet IEEE CRC32 check vector and minimum frame',()=>{
 assert.equal(ethernetCrc([...Buffer.from('123456789')]),0xcbf43926);
 const r=ethernetFrame([1,2]);assert.equal(r.body.length+r.fcs.length,64);assert.equal(r.padding,44);
});
test('TCP three-way sequence arithmetic wraps unsigned values',()=>{
 const r=tcpHandshake(0xffffffff,100);assert.equal(r[1].ack,0);assert.equal(r[2].seq,0);assert.equal(r[2].ack,101);
});
