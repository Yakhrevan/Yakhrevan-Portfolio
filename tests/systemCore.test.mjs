import test from 'node:test';
import assert from 'node:assert/strict';
import {internetChecksum,ipv4,udpIpv4,mqttPublish,initialMotor,stepperTick,pidResponse} from '../src/components/ProtocolLab/systemCore.ts';
test('IPv4 UDP validates both checksums and detects corruption',()=>{
 const p=udpIpv4('192.0.2.1','192.0.2.2',49152,5000,[0xa5,0x5a]);
 assert.equal(p.ip.length,20);assert.equal(p.udp.length,10);assert.equal(p.validIp,true);assert.equal(p.validUdp,true);
 assert.equal(internetChecksum(p.ip),0);
 assert.equal(udpIpv4('192.0.2.1','192.0.2.2',49152,5000,[1],true).validUdp,false);
 assert.throws(()=>ipv4('256.0.0.1'));
});
test('MQTT QoS 0 packet and multibyte remaining length',()=>{
 assert.deepEqual(mqttPublish('a','b'),[0x30,4,0,1,97,98]);
 assert.equal(mqttPublish('a','b'.repeat(130))[1]&128,128);
 assert.throws(()=>mqttPublish('a/#','b'));
});
test('stepper ramp, change microsteps, disable and direction',()=>{
 let s=stepperTick(initialMotor,60,8,.5,true);assert.equal(s.rpm,60);
 assert.ok(Math.abs(s.angle-Math.PI)<1e-8);
 s=stepperTick(s,60,16,.5,true);assert.ok(Math.abs(s.angle-2*Math.PI)<1e-8);
 const off=stepperTick(s,60,16,.1,false);assert.equal(off.rpm,0);assert.equal(off.angle,s.angle);
 assert.ok(stepperTick(initialMotor,-60,8,.5,true).angle<0);
});
test('PID trajectory responds to gains without fabricated overshoot',()=>{
 assert.equal(pidResponse(0,0,0,1).at(-1).position,0);
 const result=pidResponse(2,.4,.6,1);assert.equal(result.length,200);assert.ok(result.every(s=>Number.isFinite(s.position)&&Math.abs(s.command)<=5));
 assert.ok(result.at(-1).position>0);
});
