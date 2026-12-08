import {usePageVisible} from '../../hooks/usePageVisible';
import { AdvancedCanLab } from './AdvancedCanLab';
import { useEffect, useMemo, useState } from 'react';
import { arbitrate, encode, FD_DLC_BYTES, voltage } from './canCore';
import type { Frame } from './canCore';
const descriptions:Record<string,string>={
 SOF:'Dominant start bit synchronizes receivers.',Identifier:'11-bit message identifier, not a destination address.',
 'Base ID':'Most significant 11 bits of the extended identifier.',SRR:'Recessive substitute remote request; a standard data frame with the same base ID wins.',
 IDE:'Dominant for standard format; recessive for extended format.','Extended ID':'Remaining 18 identifier bits.',
 RTR:'Dominant data frame or recessive remote request; remote frames carry no payload.',r0:'Reserved control bit, dominant in this encoder.',r1:'Reserved control bit, dominant in this encoder.',
 DLC:'Data length code: this Classical CAN lab models values 0–8.','CRC sequence':'15-bit polynomial remainder (0x4599), calculated before dynamic stuffing.',
 'CRC delimiter':'Recessive bit separating CRC from ACK.','ACK slot':'Transmitter sends recessive; any correctly receiving node may drive dominant. ACK does not guarantee application delivery.',
 'ACK delimiter':'Recessive boundary after acknowledgment.',EOF:'Seven recessive end-of-frame bits.',Intermission:'Three recessive bits outside the frame.'
};
const control='rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white';
function parse(id:string,extended:boolean,remote:boolean,payload:string,dlc:number):Frame {
 if(!/^[0-9a-f]{1,8}$/i.test(id)) throw Error('Enter hexadecimal ID without 0x');
 const tokens=payload.trim()?payload.trim().split(/\s+/):[];
 if(!remote&&tokens.some(t=>!(/^[0-9a-f]{2}$/i.test(t)))) throw Error('Use two-digit hex bytes separated by spaces');
 return {id:parseInt(id,16),extended,remote,data:remote?[]:tokens.map(t=>parseInt(t,16)),dlc};
}
export function CanLab(){
 const pageVisible=usePageVisible();
 const [id,setId]=useState('123'),[peer,setPeer]=useState('120'),[extended,setExtended]=useState(false),[peerExtended,setPeerExtended]=useState(false);
 const [remote,setRemote]=useState(false),[peerRemote,setPeerRemote]=useState(false),[payload,setPayload]=useState('01 02 00 FF'),[dlc,setDlc]=useState(4);
 const [ack,setAck]=useState(true),[bitrate,setBitrate]=useState(500),[step,setStep]=useState(0),[playing,setPlaying]=useState(false);
 const [fdDlc,setFdDlc]=useState(15),[brs,setBrs]=useState(true),[dataRate,setDataRate]=useState(2000);
 const [term,setTerm]=useState(2),[selected,setSelected]=useState('SOF'),[arbStep,setArbStep]=useState(0);
 const calculation=useMemo(()=>{
   try{
    const a=parse(id,extended,remote,payload,dlc),b=parse(peer,peerExtended,peerRemote,'',0);
    const frame=encode(a,ack),arb=arbitrate(a,b);
    return {frame,arb,error:''};
   }catch(e){return {frame:null,arb:null,error:e instanceof Error?e.message:'Invalid frame'};}
 },[id,peer,extended,peerExtended,remote,peerRemote,payload,dlc,ack]);
 const frame=calculation.frame,arb=calculation.arb;
 const displayWire=frame?(ack?frame.wire:frame.wire.slice(0,frame.wire.findIndex(x=>x.field==='ACK slot')+1)):[];
 const length=displayWire.length, cursor=Math.min(step,Math.max(0,length-1));
 const current=displayWire[cursor], volts=voltage(current?.bit??1);
 useEffect(()=>{setStep(0);setPlaying(false);setSelected('SOF');setArbStep(0)},[calculation]);
 useEffect(()=>{
   if(!pageVisible||!playing||length===0)return;
   const t=window.setInterval(()=>setStep(v=>Math.min(v+1,length-1)),180);
   return ()=>window.clearInterval(t);
 },[playing,length,pageVisible]);
 useEffect(()=>{if(step>=length-1)setPlaying(false)},[step,length]);
 const windowStart=Math.max(0,Math.min(cursor-4,length-12));
 const trace=displayWire.slice(windowStart,windowStart+12);
 const exportFrame=()=>{
  if(!frame)return;
  const blob=new Blob([JSON.stringify({scope:'Idealized Classical CAN single-frame trace; no physical hardware',bitrateKbps:bitrate,id,extended,remote,ack,plannedFrame:frame,displayedWire:displayWire},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='can-frame-trace.json';link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 return <section aria-labelledby="can-title" className="bg-slate-950 py-12 text-slate-100 sm:py-20">
 <div className="container-x space-y-5">
 <p className="font-mono text-xs uppercase tracking-widest text-sky-400">Engineering studio / Protocol 01</p>
 <h2 id="can-title" className="text-3xl font-bold">CAN bus engineering lab</h2>
 <p className="max-w-3xl text-sm text-slate-300">Build a real logical Classical CAN frame, inspect its encoded bits and compare arbitration. All signals are educational browser simulations, not hardware measurements. Playback illustrates a single transmitter independently of the arbitration example.</p>
 <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
 <div className="space-y-4 rounded-xl border border-slate-700 p-4">
 <h3 className="font-bold">Frame generator / device A</h3>
 <label className="block text-sm">Identifier (hex)<input className={control+' mt-1 w-full'} value={id} onChange={e=>setId(e.target.value)} maxLength={8}/></label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={extended} onChange={e=>setExtended(e.target.checked)}/>29-bit extended format</label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={remote} onChange={e=>setRemote(e.target.checked)}/>Remote request (RTR)</label>
 {remote?<label className="block text-sm">Requested DLC <input type="number" min={0} max={8} value={dlc} onChange={e=>setDlc(Number(e.target.value))} className={control+' w-full'}/></label>:<label className="block text-sm">Payload (hex bytes)<input className={control+' mt-1 w-full'} value={payload} onChange={e=>setPayload(e.target.value)} maxLength={40}/></label>}
 <label className="block text-sm">Nominal bitrate<select className={control+' mt-1 w-full'} value={bitrate} onChange={e=>setBitrate(Number(e.target.value))}>{[125,250,500,1000].map(v=><option key={v} value={v}>{v} kbit/s</option>)}</select></label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)}/>Receiver drives ACK dominant</label>
 <h3 className="border-t border-slate-700 pt-4 font-bold">Competing device B</h3>
 <label className="block text-sm">Identifier (hex)<input className={control+' mt-1 w-full'} value={peer} onChange={e=>setPeer(e.target.value)} maxLength={8}/></label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={peerExtended} onChange={e=>setPeerExtended(e.target.checked)}/>Extended format</label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={peerRemote} onChange={e=>setPeerRemote(e.target.checked)}/>Remote request</label>
 </div>
 <div className="min-w-0 space-y-4">
 {calculation.error?<p role="alert" className="rounded border border-red-400 p-4 text-red-300">{calculation.error}</p>:frame&&arb&&<>
 <div className="rounded-xl border border-slate-700 p-4">
 <h3 className="font-bold">Transmitter → differential bus → receiver</h3>
 <svg viewBox="0 0 620 150" role="img" aria-label="Two terminated CAN nodes, transceivers, and differential signal wires" className="mt-2 w-full">
 {['Controller A','Transceiver A','Transceiver B','Controller B'].map((s,i)=><g key={s}><rect x={10+i*153} y="12" width="141" height="42" rx="5" fill="#1e293b" stroke="#64748b"/><text x={80+i*153} y="37" fill="#e2e8f0" textAnchor="middle" fontSize="12">{s}</text></g>)}
 <path d="M151 33 H163 M457 33 H469" stroke="#94a3b8" strokeWidth="2"/>
 <path d="M25 88 H595 M234 54 V88 M386 54 V88" stroke="#60a5fa" strokeWidth="3"/>
 <path d="M25 118 H595 M248 54 V118 M400 54 V118" stroke="#f59e0b" strokeWidth="3"/>
 {term>=1&&<path d="M25 88 v5 l-5 4 10 5 -10 5 5 4 v7" fill="none" stroke="#e2e8f0" strokeWidth="2"/>}
 {term===2&&<path d="M595 88 v5 l-5 4 10 5 -10 5 5 4 v7" fill="none" stroke="#e2e8f0" strokeWidth="2"/>}
 <circle cx={25+570*(cursor/Math.max(1,length-1))} cy="88" r="6" fill="#e0f2fe"/>
 <text x="310" y="81" fill="#60a5fa" fontSize="11" textAnchor="middle">CAN_H</text><text x="310" y="137" fill="#f59e0b" fontSize="11" textAnchor="middle">CAN_L</text>
 </svg>
 <div className="flex flex-wrap gap-3 font-mono text-xs"><span>CAN_H {volts.high.toFixed(1)} V</span><span>CAN_L {volts.low.toFixed(1)} V</span><span>ΔV {volts.differential.toFixed(1)} V</span></div>
 <label className="mt-3 block text-sm">120 Ω terminators <select className={control+' ml-2'} value={term} onChange={e=>setTerm(Number(e.target.value))}>{[0,1,2].map(v=><option key={v}>{v}</option>)}</select></label>
 <p className="mt-2 text-xs text-slate-400">{term===2?'Two end terminators: approximately 60 Ω across an unpowered ideal bus.':term===1?'One terminator: approximately 120 Ω; reflection risk.':'No termination: reflection risk; resistance depends on connected electronics.'} Voltage waveform remains idealized; reflections are not simulated.</p>
 </div>
 <div className="rounded-xl border border-slate-700 p-4">
 <div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">Oscilloscope / serialized wire bits</h3><span className="font-mono text-xs text-sky-400">{cursor+1}/{length}</span></div>
 <svg viewBox="0 0 600 135" className="mt-2 w-full" role="img" aria-label="Ideal CAN High and CAN Low waveform for current bits">
 {trace.map((item,i)=><g key={i}><rect x={i*48+8} y="10" width="48" height="106" fill={windowStart+i===cursor?'#164e63':'#0f172a'} stroke="#334155"/><text x={i*48+32} y="130" textAnchor="middle" fontSize="12" fill={item.stuffed?'#fbbf24':'#e2e8f0'}>{item.bit}{item.stuffed?'*':''}</text></g>)}
 {[true,false].map(high=><path key={String(high)} d={trace.map((item,i)=>{const x=8+i*48,y=item.bit===1?64:high?25:103;return (i===0?'M':'V')+ (i===0?x+' '+y:y)+' H'+(x+48)}).join(' ')} stroke={high?'#60a5fa':'#f59e0b'} strokeWidth="2.5" fill="none"/>)}
 </svg>
 <input aria-label="Wire bit position" type="range" min={0} max={length-1} value={cursor} onChange={e=>{setPlaying(false);setStep(Number(e.target.value))}} className="w-full accent-sky-400"/>
 <div className="mt-3 flex flex-wrap gap-2">{[['Play',()=>{setStep(0);setPlaying(true)}],['Pause',()=>setPlaying(false)],['Next bit',()=>{setPlaying(false);setStep(v=>Math.min(v+1,length-1))}],['Reset',()=>{setPlaying(false);setStep(0)}],['Export JSON',exportFrame]].map(([label,fn])=><button key={String(label)} type="button" className={control} onClick={fn as ()=>void}>{String(label)}</button>)}</div>
 <p className="mt-3 font-mono text-xs text-sky-300">{current?.field} · {current?.bit===0?'dominant 0':'recessive 1'} {current?.stuffed?'· inserted stuff bit':''}</p>
 </div>
 <div className="rounded-xl border border-slate-700 p-4"><h3 className="font-bold">Frame inspector</h3>
 <div className="mt-3 flex flex-wrap gap-1">{Array.from(new Set(displayWire.map(x=>x.field))).map(name=><button type="button" key={name} aria-pressed={selected===name} onClick={()=>setSelected(name)} className={'rounded border px-2 py-1 text-xs '+(selected===name?'border-sky-400 bg-sky-950':'border-slate-600')}>{name}</button>)}</div>
 <p className="mt-2 text-sm text-slate-300">{descriptions[selected]??'Payload byte, serialized most significant bit first.'}</p>
 <div className="mt-3 flex flex-wrap gap-1" aria-label="All wire bits">{displayWire.map((x,i)=><button key={i} type="button" aria-label={x.field+' bit '+i+' '+x.bit+(x.stuffed?' stuffed':'')} onClick={()=>{setPlaying(false);setStep(i);setSelected(x.field)}} className={'h-7 w-6 rounded border font-mono text-xs '+(i===cursor?'border-sky-400 bg-sky-900':x.stuffed?'border-amber-500 text-amber-300':'border-slate-700')}>{x.bit}</button>)}</div>
 <p className="mt-3 font-mono text-xs">CRC15 0x{frame.crc.toString(16).toUpperCase().padStart(4,'0')} · {frame.stuffCount} stuff bits · {length} displayed bits {ack?'incl. intermission':'through ACK slot'} · nominal {((length/bitrate)*1000).toFixed(1)} µs</p>
 <p className={'mt-2 text-sm '+(ack?'text-emerald-300':'text-red-300')}>{ack?'ACK observed (assumed receiver)':'ACK error scenario: transmitter sees recessive; this trace stops short of error flag and retransmission.'}</p>
 </div>
 <div className="rounded-xl border border-slate-700 p-4"><h3 className="font-bold">Non-destructive arbitration</h3><div className="mt-3 space-y-2 overflow-x-auto" aria-label="Stepwise logical arbitration">{(['A','B','Bus'] as const).map(row=><div key={row} className="flex min-w-max items-center gap-1 font-mono text-xs"><span className="w-8">{row}</span>{Array.from({length:Math.min(arb.aa.length,arb.bb.length)},(_,i)=>{const lost=arb.index>=0&&i>arb.index&&row!=='Bus'&&row!==arb.winner;const bit=row==='A'?arb.aa[i]:row==='B'?arb.bb[i]:arb.index>=0&&i>arb.index?(arb.winner==='A'?arb.aa[i]:arb.bb[i]):Math.min(arb.aa[i],arb.bb[i]);return <span key={i} className={'inline-flex h-7 w-6 items-center justify-center rounded border '+(i===arb.index&&i<arbStep?'border-amber-400 bg-amber-950':'border-slate-700')}>{i>=arbStep?'·':lost?'–':bit}</span>})}</div>)}</div>
 <label className="mt-3 block text-sm">Arbitration bit cursor: {arbStep}<input className="w-full accent-sky-400" type="range" min="0" max={Math.min(arb.aa.length,arb.bb.length)} value={arbStep} onChange={e=>setArbStep(Number(e.target.value))}/></label>
 <p className="mt-2 text-sm" role="status">{arb.winner==='tie'?(arbStep===Math.min(arb.aa.length,arb.bb.length)?'Same arbitration bits; differing later bits may cause errors.':'Both devices are contending.'):arbStep>arb.index?'Device '+arb.winner+' wins at comparison bit '+(arb.index+1)+'; the losing node stops transmitting.':'Both devices are contending.'}</p><p className="mt-2 text-xs text-slate-400">Comparison uses logical identifier/control bits, excluding SOF and stuffing.</p></div>
 </>}
 </div></div>
 <div className="grid gap-4 md:grid-cols-2">
 <div className="rounded-xl border border-slate-700 p-4 space-y-3"><h3 className="font-bold">CAN FD reference calculator</h3><label className="block text-sm">DLC <select className={control} value={fdDlc} onChange={e=>setFdDlc(Number(e.target.value))}>{FD_DLC_BYTES.map((v,i)=><option key={i} value={i}>{i}: {v} bytes</option>)}</select></label><label className="flex gap-2 text-sm"><input type="checkbox" checked={brs} onChange={e=>setBrs(e.target.checked)}/>BRS data rate switching</label><label className="block text-sm">Data bitrate <select className={control} value={dataRate} onChange={e=>setDataRate(Number(e.target.value))}>{[1000,2000,4000,8000].map(v=><option key={v}>{v}</option>)}</select></label><p className="text-sm">{FD_DLC_BYTES[fdDlc]} bytes · CRC-{FD_DLC_BYTES[fdDlc]<=16?'17':'21'} · payload-only time {(FD_DLC_BYTES[fdDlc]*8/(brs?dataRate:bitrate)*1000).toFixed(1)} µs</p><p className="text-xs text-slate-400">Reference only; See the advanced lab below for candidate ISO FD stuff count, fixed stuffing and CRC encoding. FDF distinguishes FD; RRS replaces RTR, ESI signals error state. FD has no remote frames.</p></div>
 <div className="rounded-xl border border-slate-700 p-4 space-y-3"><h3 className="font-bold">Error and timing reference</h3><p className="text-sm text-slate-300">Bit, stuff, CRC, form and ACK errors can trigger error signaling. TEC/REC counters govern error-active, error-passive and bus-off behavior. Active error flag: six dominant bits; passive flag: six recessive bits; delimiter: eight recessive bits. Overload frames delay the next frame. These error-state transitions are explanatory, not simulated.</p><p className="text-sm text-slate-300">Bit timing: Sync Segment + Propagation Segment + Phase Segment 1 + Phase Segment 2. Sample point precedes Phase Segment 2; SJW limits resynchronization correction. Actual electrical timing depends on hardware.</p><a className="text-sm text-sky-300 underline" href="https://www.can-cia.org/can-knowledge/cyclic-redundancy-check-crc-in-can-frames" target="_blank" rel="noreferrer">CiA CRC reference</a></div>
 </div>
 <AdvancedCanLab />
 </div></section>;
}
