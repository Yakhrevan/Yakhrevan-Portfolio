import test from 'node:test';
import assert from 'node:assert/strict';
import { encode, crc15, stuff, arbitrate, FD_DLC_BYTES, voltage } from '../src/components/CanLab/canCore.ts';
const f=(id,extended=false,remote=false,data=[])=>({id,extended,remote,data,dlc:remote?4:undefined});
test('CRC-15/CAN standard check vector 123456789',()=>{
 const bits=Array.from(Buffer.from('123456789')).flatMap(x=>Array.from({length:8},(_,i)=>(x>>(7-i))&1));
 assert.equal(crc15(bits),0x059e);
});
test('stuff bit inserted after five identical bits including terminal run',()=>{
 const input=Array.from({length:5},()=>({bit:0,field:'ID'}));
 const output=stuff(input);
 assert.deepEqual(output.map(x=>x.bit),[0,0,0,0,0,1]);
 assert.equal(output[5].stuffed,true);
});
test('standard zero data frame length and CRC',()=>{
 const result=encode(f(0));
 assert.equal(result.logical.length,34);
 assert.equal(result.crc,0);
 assert.equal(result.wire.length,47+result.stuffCount);
 assert.deepEqual(result.wire.slice(-3).map(x=>x.bit),[1,1,1]);
});
test('extended remote encoding, DLC and reserved control fields',()=>{
 const result=encode(f(0x1fffffff,true,true));
 assert.equal(result.logical.filter(x=>x.field==='Extended ID').length,18);
 assert.equal(result.logical.find(x=>x.field==='RTR').bit,1);
 assert.equal(result.logical.filter(x=>x.field==='DLC').map(x=>x.bit).join(''),'0100');
 assert.equal(result.logical.some(x=>x.field.startsWith('Data')),false);
});
test('data field is MSB first, ACK is outside CRC and stuffing',()=>{
 const a=encode(f(0x123,false,false,[0xa5]),true),b=encode(f(0x123,false,false,[0xa5]),false);
 assert.equal(a.logical.filter(x=>x.field==='Data 0').map(x=>x.bit).join(''),'10100101');
 assert.equal(a.crc,b.crc);
 assert.equal(a.wire.find(x=>x.field==='ACK slot').bit,0);
 assert.equal(b.wire.find(x=>x.field==='ACK slot').bit,1);
});
test('arbitration handles priority, RTR, IDE and extended IDs',()=>{
 assert.equal(arbitrate(f(0x100),f(0x120)).winner,'A');
 assert.equal(arbitrate(f(0x100,false,true),f(0x100)).winner,'B');
 assert.equal(arbitrate(f(0x100,false,true),f(0x100<<18,true)).winner,'A');
 assert.equal(arbitrate(f(0x100<<18,true),f((0x100<<18)+1,true)).winner,'A');
 assert.equal(arbitrate(f(0x100),f(0x100)).winner,'tie');
});
test('reject invalid frames and provide ideal voltage and FD DLC mapping',()=>{
 assert.throws(()=>encode(f(0x800)));
 assert.throws(()=>encode(f(0x20000000,true)));
 assert.throws(()=>encode(f(1,false,true,[1])));
 assert.throws(()=>encode(f(1,false,false,Array(9).fill(0))));
 assert.equal(FD_DLC_BYTES[15],64);
 assert.equal(voltage(0).differential,2);
 assert.equal(voltage(1).differential,0);
});
