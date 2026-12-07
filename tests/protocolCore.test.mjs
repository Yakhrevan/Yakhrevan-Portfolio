import test from 'node:test';
import assert from 'node:assert/strict';
import {uart,spi,i2c,modbus,crc16Modbus,usbCrc16,usbData,parseHex,qosCompatible,qosExperiment} from '../src/components/ProtocolLab/protocolCore.ts';
test('UART start LSB first even parity and injected parity error',()=>{
 const t=uart([0x81],'even',1);
 assert.deepEqual(t.steps.slice(2,10).map(s=>s.levels[0]),[1,0,0,0,0,0,0,1]);
 assert.equal(t.steps[10].levels[0],0);
 assert.match(uart([1],'even',1,true).result,/parity error/);
 assert.match(uart([1],'none',1,true).result,/framing error/);
});
test('SPI modes each sample eight bits at the correct edge',()=>{
 for(let mode=0;mode<4;mode++){const t=spi([0x55],[0xa5],mode);
 assert.equal(t.steps[0].levels[1],mode>>1);
 const samples=t.steps.filter(s=>s.sample);assert.equal(samples.length,8);
 assert.ok(samples.every(s=>s.levels[1]===((mode&1)?mode>>1:1-(mode>>1))));
 assert.equal(t.bytes[0],0xa5);}
 assert.equal(spi([0],[0xa5],0,true).bytes[0],0x25);
});
test('I2C register read with repeated START and last NACK',()=>{
 const t=i2c(0x50,0x10,[0xab],true,true,false);
 assert.deepEqual(t.bytes,[0xa0,0x10,0xa1,0xab]);
 assert.ok(t.steps.some(s=>s.label==='Repeated START'));assert.ok(t.steps.some(s=>s.label==='Stretch'));
 assert.equal(t.steps.filter(s=>s.sample).at(-1).label,'NACK');
 assert.deepEqual(i2c(0x50,0,[1],false,false,true).bytes,[0xa0]);
});
test('Modbus canonical CRC check and FC03 request',()=>{
 assert.equal(crc16Modbus([...Buffer.from('123456789')]),0x4b37);
 assert.deepEqual(modbus(1,0,1,false).bytes,[1,3,0,0,0,1,0x84,0x0a]);
 assert.match(modbus(1,0,1,true).result,/CRC mismatch/);
});
test('USB CRC16 canonical check and packet stuffing',()=>{
 assert.equal(usbCrc16([...Buffer.from('123456789')]),0xb4c8);
 const t=usbData([255,255],false,false);assert.equal(t.bytes[0],0xc3);
 assert.ok(t.steps.some(s=>s.label==='Stuff 0'));assert.deepEqual(t.steps.at(-1).levels,[1,0]);
 assert.equal(usbData([],true,false).bytes[0],0x4b);
});
test('QoS incompatible, late joiner history, loss and retry',()=>{
 assert.equal(qosCompatible(false,true,true,false),false);
 assert.equal(qosCompatible(true,false,false,true),false);
 assert.deepEqual(qosExperiment(6,2,true,true,true,true,0,true).received,[5,6]);
 assert.deepEqual(qosExperiment(6,3,false,false,false,false,2,false).received,[1,3,5]);
 assert.deepEqual(qosExperiment(6,3,true,true,false,false,2,false).retried,[2,4,6]);
 assert.throws(()=>parseHex('XYZ'));
});
