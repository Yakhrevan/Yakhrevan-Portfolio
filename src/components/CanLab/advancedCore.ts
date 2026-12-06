import type { Bit, WireBit } from './canCore.ts';
import { FD_DLC_BYTES, stuff } from './canCore.ts';
export interface FdFrame {id:number; extended:boolean; brs:boolean; esi:boolean; data:number[]}
export interface FdBit extends WireBit {fixed?:boolean; phase?:'nominal'|'data'|'transition'}
const field=(name:string,value:number,width:number):WireBit[]=>Array.from({length:width},(_,i)=>({field:name,bit:((value>>>(width-1-i))&1) as Bit}));
export function fdCrc(bits:readonly Bit[],width:17|21) {
 const poly=width===17?0x1685b:0x102899;
 const mask=(1<<width)-1;
 let reg=1<<(width-1);
 for(const bit of bits){const feedback=((reg>>>(width-1))&1)^bit;reg=(reg<<1)&mask;if(feedback)reg^=poly;}
 return reg;
}
export function encodeFd(frame:FdFrame){
 const dlc=FD_DLC_BYTES.findIndex(n=>n===frame.data.length);
 if(dlc<0||frame.data.some(n=>!Number.isInteger(n)||n<0||n>255))throw Error('Invalid FD data length or byte');
 if(!Number.isInteger(frame.id)||frame.id<0||frame.id>(frame.extended?0x1fffffff:0x7ff))throw Error('Invalid identifier');
 const header=[...field('SOF',0,1),...(frame.extended?[...field('Base ID',frame.id>>>18,11),...field('SRR',1,1),...field('IDE',1,1),...field('Extended ID',frame.id&0x3ffff,18),...field('RRS',0,1)]:[...field('Identifier',frame.id,11),...field('RRS',0,1),...field('IDE',0,1)]),...field('FDF',1,1),...field('res',0,1),...field('BRS',Number(frame.brs),1),...field('ESI',Number(frame.esi),1),...field('DLC',dlc,4),...frame.data.flatMap((b,i)=>field('Data '+i,b,8))];
 const dynamic=stuff(header);
 // At the dynamic/fixed boundary the mandatory fixed bit replaces any trailing dynamic stuff bit.
 if(dynamic[dynamic.length-1]?.stuffed)dynamic.pop();
 const count=dynamic.filter(b=>b.stuffed).length, modulo=count%8, gray=modulo^(modulo>>1);
 const parity=((gray>>2)^(gray>>1)^gray)&1;
 const sbc=[...field('Stuff count',gray,3),...field('SBC parity',parity,1)];
 const width=frame.data.length<=16?17:21;
 const crc=fdCrc([...dynamic,...sbc].map(b=>b.bit),width);
 const raw=[...sbc,...field('CRC sequence',crc,width)];
 const crcField:FdBit[]=[];
 let prior=dynamic[dynamic.length-1].bit;
 for(let i=0;i<raw.length;i++){
  if(i%4===0){crcField.push({field:'Fixed stuff',bit:(1-prior) as Bit,stuffed:true,fixed:true});prior=(1-prior) as Bit;}
  crcField.push(raw[i]);prior=raw[i].bit;
 }
 const tail=[...field('CRC delimiter',1,1),...field('ACK slot',0,1),...field('ACK delimiter',1,1),...field('EOF',127,7),...field('Intermission',7,3)];
 const wire:FdBit[]=[...dynamic,...crcField,...tail];
 let fast=false;
 for(const b of wire){if(frame.brs&&b.field==='BRS'&&!b.stuffed){b.phase='transition';fast=true;}else if(fast&&b.field==='CRC delimiter'){b.phase='transition';fast=false;}else b.phase=fast?'data':'nominal';}
 return {wire,width,crc,dlc,gray,parity,count,fixedCount:crcField.filter(b=>b.fixed).length};
}
export interface FaultState {tec:number;rec:number;idleGroups:number;recoverRequested:boolean}
export const initialFault:FaultState={tec:0,rec:0,idleGroups:0,recoverRequested:false};
export const faultMode=(s:FaultState)=>s.tec>=256?'bus-off':s.tec>=128||s.rec>=128?'error-passive':'error-active';
export type FaultEvent='tx-error'|'rx-error'|'tx-ok'|'rx-ok'|'isolated-ack'|'arbitration-lost'|'request-recovery'|'idle-group'|'reset';
export function faultStep(s:FaultState,event:FaultEvent):FaultState{
 if(event==='reset')return {...initialFault};
 const mode=faultMode(s);
 if(mode==='bus-off'){
  if(event==='request-recovery')return {...s,recoverRequested:true};
  if(event==='idle-group'&&s.recoverRequested){const idleGroups=s.idleGroups+1;return idleGroups>=128?{...initialFault}:{...s,idleGroups};}
  return s;
 }
 if(event==='tx-error'||(event==='isolated-ack'&&mode==='error-active'))return {...s,tec:Math.min(256,s.tec+8)};
 if(event==='rx-error')return {...s,rec:Math.min(255,s.rec+1)};
 if(event==='tx-ok')return {...s,tec:Math.max(0,s.tec-1)};
 if(event==='rx-ok')return {...s,rec:s.rec>127?127:Math.max(0,s.rec-1)};
 return s;
}
export function bitTiming(clockMHz:number,prescaler:number,prop:number,phase1:number,phase2:number,sjw:number){
 const v=[prescaler,prop,phase1,phase2,sjw];
 if(!Number.isFinite(clockMHz)||clockMHz<=0||v.some(x=>!Number.isInteger(x)||x<1)||sjw>phase2||sjw>phase1)throw Error('Invalid educational timing parameters');
 const tq=prescaler/clockMHz,total=1+prop+phase1+phase2;
 return {tq,total,bitrate:1000/(tq*total),samplePoint:100*(1+prop+phase1)/total,bitTime:tq*total};
}
