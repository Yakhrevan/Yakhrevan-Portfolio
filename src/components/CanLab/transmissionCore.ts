import { encode } from './canCore.ts';
import type { Frame, WireBit } from './canCore.ts';
import { faultMode, faultStep, initialFault } from './advancedCore.ts';
import type { FaultState } from './advancedCore.ts';

export type Scenario = 'success' | 'isolated-ack' | 'bit-error' | 'arbitration-lost';
export interface Attempt { outcome: Scenario; wire: WireBit[]; detectedAt: number | null; before: FaultState; after: FaultState; flag: 'active' | 'passive' | null; }
export interface Transmission { fault: FaultState; pending: boolean; attempts: number; delivered: number; last: Attempt | null; }
export const newTransmission = (): Transmission => ({fault: {...initialFault}, pending: true, attempts: 0, delivered: 0, last: null});
const repeated = (field:string, bit:0|1, n:number):WireBit[] => Array.from({length:n},()=>({field,bit}));
/** Single transmitter with ideal receiver and optional competing-node arbitration event.
 * A step is one complete attempt (or arbitration loss), not one physical clock tick.
 * The retry queue is retained until delivery or explicit reset. */
export function attempt(s:Transmission, frame:Frame, scenario:Scenario):Transmission {
 if(!s.pending || faultMode(s.fault)==='bus-off') return s;
 const before=s.fault;
 const encoded=encode(frame,scenario!=='isolated-ack').wire;
 let wire:WireBit[]=[], detectedAt:number|null=null, flag:Attempt['flag']=null;
 let after=before;
 if(scenario==='arbitration-lost') {
   // No fabricated winner waveform: the competing frame is not specified.
   after=faultStep(before,'arbitration-lost');
 } else if(scenario==='success') {
   wire=encoded;
   after=faultStep(before,'tx-ok');
 } else {
   const index=scenario==='isolated-ack' ? encoded.findIndex(x=>x.field==='ACK slot') :
     encoded.findIndex(x=>x.field==='DLC'&&!x.stuffed);
   detectedAt=index;
   wire=encoded.slice(0,index+1);
   if(scenario==='bit-error') wire[index]={...wire[index],bit:wire[index].bit===0?1:0,field:'Injected bit mismatch'};
   flag=faultMode(before)==='error-active'?'active':'passive';
   wire.push(...repeated(flag==='active'?'Active error flag':'Passive error flag',flag==='active'?0:1,6),
     ...repeated('Error delimiter',1,8),...repeated('Intermission',1,3));
   after=faultStep(before,scenario==='isolated-ack'?'isolated-ack':'tx-error');
 }
 if(scenario!=='arbitration-lost' && faultMode(after)==='error-passive') {
   wire.push(...repeated('Suspend transmission',1,8));
 }
 const delivered=scenario==='success';
 return {fault:after,pending:!delivered,attempts:s.attempts+1,delivered:s.delivered+Number(delivered),
 last:{outcome:scenario,wire,detectedAt,before,after,flag}};
}
export function recover(s:Transmission, groups:number):Transmission {
 if(!Number.isInteger(groups)||groups<0||groups>128) throw Error('Idle groups must be 0–128');
 if(faultMode(s.fault)!=='bus-off')return s;
 let fault=faultStep(s.fault,'request-recovery');
 for(let i=0;i<groups;i++)fault=faultStep(fault,'idle-group');
 return {...s,fault};
}
