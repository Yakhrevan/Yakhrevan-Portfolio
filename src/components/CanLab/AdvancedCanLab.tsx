import { attempt, newTransmission, recover } from './transmissionCore';
import type { Scenario } from './transmissionCore';
import { useMemo, useState } from 'react';
import { bitTiming, encodeFd, faultMode, faultStep, initialFault } from './advancedCore';
import type { FaultEvent } from './advancedCore';
import { FD_DLC_BYTES } from './canCore';
const input='rounded border border-slate-600 bg-slate-900 px-2 py-2 text-sm text-white';
const button='rounded border border-slate-600 px-3 py-2 text-xs hover:bg-slate-800 disabled:opacity-40';
function TransmissionLab(){
 const [s,setS]=useState(newTransmission),[scenario,setScenario]=useState<Scenario>('isolated-ack');
 const frame={id:0x123,extended:false,remote:false,data:[0x55]};
 const mode=faultMode(s.fault),last=s.last;
 return <section aria-label="Classical CAN transmission lifecycle" className="rounded-xl border border-slate-700 p-4 space-y-3">
 <h3 className="font-bold">Transmission lifecycle / retry queue</h3>
 <p className="text-sm text-slate-300">Fixed experiment: standard ID 0x123, payload 55. Choose the bus outcome for each attempt. The pending message remains queued after failure. This is a single-transmitter logical model, not a physical bus or a full ISO fault simulator.</p>
 <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4"><span>TEC: {s.fault.tec}</span><span>Mode: {mode}</span><span>Attempts: {s.attempts}</span><span>Delivered: {s.delivered}</span></div>
 <p role="status" className="text-sm">{s.pending?'Message queued':'Message delivered'} · Recovery groups: {s.fault.idleGroups}/128</p>
 <label className="block text-sm">Bus outcome <select className={input} value={scenario} onChange={e=>setScenario(e.target.value as Scenario)}><option value="success">Receiver acknowledges</option><option value="isolated-ack">Isolated transmitter / missing ACK</option><option value="bit-error">Injected DLC bit mismatch</option><option value="arbitration-lost">Competing transmitter wins</option></select></label>
 <div className="flex flex-wrap gap-2"><button type="button" className={button} disabled={!s.pending||mode==='bus-off'} onClick={()=>setS(x=>attempt(x,frame,scenario))}>Execute attempt / retry</button><button type="button" className={button} disabled={mode!=='bus-off'} onClick={()=>setS(x=>recover(x,1))}>Observe 11 recessive bits</button><button type="button" className={button} disabled={mode!=='bus-off'} onClick={()=>setS(x=>recover(x,128))}>Observe 128 idle groups</button><button type="button" className={button} onClick={()=>setS(newTransmission())}>Reset experiment</button></div>
 {last&&<><p className="text-xs font-mono">Last: {last.outcome} · TEC {last.before.tec} → {last.after.tec} · Flag: {last.flag??'none'}</p><div className="flex max-h-48 flex-wrap gap-1 overflow-y-auto" aria-label="Last attempt bit trace">{last.wire.map((bit,i)=><span key={i} title={bit.field} className={'rounded border px-1 font-mono text-xs '+(i===last.detectedAt?'border-red-400 text-red-300':'border-slate-600')}>{bit.bit}</span>)}</div><p className="text-xs text-slate-400">{last.detectedAt===null?'No error detection position.':('Detected at bit '+(last.detectedAt+1)+'.')} {last.outcome==='arbitration-lost'?'Winner waveform not modeled.':''}</p></>}
 <p className="text-xs text-slate-400">Active/passive flags reflect the pre-error state. Isolated ACK errors stop incrementing TEC once passive under the modeled exception. Recovery requires a host request and 128 groups; overlapping flags and receiver-side faults are excluded.</p>
 </section>;
}

export function AdvancedCanLab(){
 const [id,setId]=useState('123'),[extended,setExtended]=useState(false),[brs,setBrs]=useState(true),[esi,setEsi]=useState(false),[dlc,setDlc]=useState(9),[payload,setPayload]=useState('11 22 33 44'),[cursor,setCursor]=useState(0);
 const [fault,setFault]=useState(initialFault),[last,setLast]=useState('No events');
 const [prescaler,setPrescaler]=useState(8),[prop,setProp]=useState(5),[p1,setP1]=useState(10),[p2,setP2]=useState(4),[sjw,setSjw]=useState(2);
 const result=useMemo(()=>{try{
  if(!/^[0-9a-f]{1,8}$/i.test(id))throw Error('Invalid hexadecimal ID');
  const tokens=payload.trim()?payload.trim().split(/\s+/):[];
  if(tokens.some(t=>!(/^[0-9a-f]{2}$/i.test(t))))throw Error('Use two-digit hexadecimal bytes');
  const size=FD_DLC_BYTES[dlc];if(tokens.length>size)throw Error('Payload exceeds selected DLC');
  return {frame:encodeFd({id:parseInt(id,16),extended,brs,esi,data:Array.from({length:size},(_,i)=>i<tokens.length?parseInt(tokens[i],16):0)}),error:''};
 }catch(e){return {frame:null,error:e instanceof Error?e.message:'Invalid frame'}}},[id,extended,brs,esi,dlc,payload]);
 const frame=result.frame,position=Math.min(cursor,Math.max(0,(frame?.wire.length??1)-1)),item=frame?.wire[position];
 const state=faultMode(fault);
 const apply=(event:FaultEvent,n=1)=>{setFault(s=>{let next=s;for(let i=0;i<n;i++)next=faultStep(next,event);return next});setLast(event+' × '+n)};
 let timing:ReturnType<typeof bitTiming>|null=null;
 try{timing=bitTiming(80,prescaler,prop,p1,p2,sjw)}catch{/* invalid combination */}
 const start=Math.max(0,position-6),trace=frame?.wire.slice(start,start+14)??[];
 return <section aria-label="Advanced CAN diagnostics" className="mt-8 space-y-5 border-t border-slate-700 pt-8">
 <h2 className="text-2xl font-bold">CAN FD and diagnostics</h2>
 <p className="text-sm text-slate-300">Educational ISO FD candidate encoder: check against independent hardware/reference traces before production use. No real bus connection.</p>
 <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
 <div className="space-y-3 rounded-xl border border-slate-700 p-4"><h3 className="font-bold">FD frame builder</h3>
 <label className="block text-sm">Hex ID <input className={input+' mt-1 w-full'} value={id} maxLength={8} onChange={e=>setId(e.target.value)}/></label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={extended} onChange={e=>setExtended(e.target.checked)}/>29-bit ID</label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={brs} onChange={e=>setBrs(e.target.checked)}/>BRS: switch to data bitrate</label>
 <label className="flex gap-2 text-sm"><input type="checkbox" checked={esi} onChange={e=>setEsi(e.target.checked)}/>ESI: error-passive transmitter</label>
 <label className="block text-sm">DLC <select className={input} value={dlc} onChange={e=>setDlc(Number(e.target.value))}>{FD_DLC_BYTES.map((n,i)=><option key={i} value={i}>{i}: {n} bytes</option>)}</select></label>
 <label className="block text-sm">Hex payload (zero-padded to selected DLC)<textarea className={input+' mt-1 w-full'} rows={3} maxLength={192} value={payload} onChange={e=>setPayload(e.target.value)}/></label>
 <p className="text-xs text-slate-400">RRS is dominant; FD does not support remote frames. CRC width changes above 16 bytes.</p>
 </div>
 <div className="min-w-0 rounded-xl border border-slate-700 p-4 space-y-3">
 <h3 className="font-bold">Serialized FD wire inspector</h3>
 {result.error?<p role="alert" className="text-red-300">{result.error}</p>:frame&&<>
 <div className="grid grid-cols-2 gap-2 text-xs font-mono sm:grid-cols-3"><span>CRC-{frame.width}: 0x{frame.crc.toString(16).toUpperCase()}</span><span>Dynamic stuff: {frame.count}</span><span>Fixed stuff: {frame.fixedCount}</span><span>Gray SBC: {frame.gray.toString(2).padStart(3,'0')}</span><span>Parity: {frame.parity}</span><span>Wire bits: {frame.wire.length}</span></div>
 <svg viewBox="0 0 600 105" className="w-full" role="img" aria-label="Ideal differential waveform around selected FD bit">
 {trace.map((b,i)=><g key={i}><rect x={i*42+5} y="5" width="42" height="80" fill={start+i===position?'#164e63':b.phase==='data'?'#172554':'#0f172a'} stroke="#334155"/><text x={i*42+26} y="99" fontSize="10" textAnchor="middle" fill="#e2e8f0">{b.bit}{b.fixed?'F':b.stuffed?'S':''}</text></g>)}
 {[true,false].map(high=><path key={String(high)} d={trace.map((b,i)=>{const x=5+i*42,y=b.bit?45:high?15:75;return(i===0?'M'+x+' '+y:'V'+y)+' H'+(x+42)}).join(' ')} stroke={high?'#60a5fa':'#f59e0b'} strokeWidth="2" fill="none"/>)}
 </svg>
 <label className="block text-sm">Bit {position+1}/{frame.wire.length}<input type="range" min={0} max={frame.wire.length-1} value={position} onChange={e=>setCursor(Number(e.target.value))} className="w-full accent-sky-400"/></label>
 <p className="font-mono text-xs text-sky-300">{item?.field} · {item?.bit} · {item?.phase} {item?.fixed?'· fixed stuff':item?.stuffed?'· dynamic stuff':''}</p>
 <div className="flex flex-wrap gap-2"><button type="button" className={button} onClick={()=>setCursor(Math.max(0,position-1))}>Previous</button><button type="button" className={button} onClick={()=>setCursor(Math.min(frame.wire.length-1,position+1))}>Next</button><button type="button" className={button} onClick={()=>setCursor(0)}>Reset</button></div>
 <div className="flex max-h-52 flex-wrap gap-1 overflow-y-auto">{frame.wire.map((b,i)=><button key={i} type="button" onClick={()=>setCursor(i)} aria-label={b.field+' bit '+i} className={'h-7 w-7 rounded border font-mono text-xs '+(i===position?'border-sky-400 bg-sky-900':b.fixed?'border-purple-400':b.stuffed?'border-amber-500':'border-slate-700')}>{b.bit}{b.fixed?'F':b.stuffed?'S':''}</button>)}</div>
 <p className="text-xs text-slate-400">F = fixed stuff; S = dynamic stuff. Blue data phase; transition bits span rates at sample points. Equal-width drawing is not a time-scaled trace.</p>
 </>}
 </div></div>
 <TransmissionLab />
 <div className="rounded-xl border border-slate-700 p-4 space-y-3"><h3 className="font-bold">Fault confinement simulator</h3>
 <div className="grid gap-2 sm:grid-cols-3"><div className="rounded bg-slate-900 p-3">TEC <strong className="ml-2 text-xl">{fault.tec}</strong><progress className="block w-full" max={256} value={fault.tec}/></div><div className="rounded bg-slate-900 p-3">REC <strong className="ml-2 text-xl">{fault.rec}</strong><progress className="block w-full" max={255} value={fault.rec}/></div><div className="rounded bg-slate-900 p-3"><p className="text-xs">Node state</p><strong className="text-sky-300">{state}</strong></div></div>
 <div className="flex flex-wrap gap-2">{([['TX error','tx-error',1],['16 TX errors','tx-error',16],['RX error','rx-error',1],['TX success','tx-ok',1],['RX success','rx-ok',1],['Isolated ACK error','isolated-ack',1],['Arbitration loss','arbitration-lost',1],['Request recovery','request-recovery',1],['11 recessive bits','idle-group',1],['128 idle groups','idle-group',128],['Reset simulation','reset',1]] as const).map(([name,event,n])=><button type="button" key={name} className={button} onClick={()=>apply(event,n)}>{name}</button>)}</div>
 <p role="status" className="font-mono text-xs">Last: {last} · Recovery request: {fault.recoverRequested?'yes':'no'} · idle groups: {fault.idleGroups}/128</p>
 <div className="flex gap-1" aria-label="Error flag and delimiter example">{Array.from({length:14},(_,i)=><span key={i} className={'flex h-7 w-7 items-center justify-center rounded border text-xs '+(i<6?'border-amber-500':'border-slate-700')}>{i<6&&state==='error-active'?0:1}</span>)}</div>
 <p className="text-xs text-slate-400">{state==='bus-off'?'Bus-off: no error flag is transmitted; above is a placeholder.':state==='error-active'?'Active flag: six dominant bits.':'Passive flag: six recessive bits.'} Delimiter: eight recessive bits. Common counter rules only: detailed exceptional error-flag interactions and arbitration stuff exceptions are not modeled. Recovery is host-requested in this example.</p>
 </div>
 <div className="rounded-xl border border-slate-700 p-4 space-y-3"><h3 className="font-bold">Bit timing calculator (80 MHz example clock)</h3>
 <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{([{label:'Prescaler',v:prescaler,set:setPrescaler,max:512},{label:'PROP',v:prop,set:setProp,max:64},{label:'PHASE1',v:p1,set:setP1,max:64},{label:'PHASE2',v:p2,set:setP2,max:64},{label:'SJW',v:sjw,set:setSjw,max:64}]).map(x=><label key={x.label} className="text-xs">{x.label}<input type="number" min={1} max={x.max} value={x.v} onChange={e=>x.set(Number(e.target.value))} className={input+' mt-1 w-full'}/></label>)}</div>
 {timing?<><div className="flex h-10 overflow-hidden rounded text-[10px] font-bold">{[['SYNC',1,'bg-slate-600'],['PROP',prop,'bg-blue-800'],['PH1',p1,'bg-sky-700'],['PH2',p2,'bg-purple-800']].map(([label,n,color])=><div key={String(label)} className={String(color)+' flex items-center justify-center overflow-hidden'} style={{width:(Number(n)/timing!.total*100)+'%'}}>{label}</div>)}</div><p className="text-sm">{timing.bitrate.toFixed(2)} kbit/s · {timing.total} TQ · {timing.tq.toFixed(3)} µs/TQ · Sample point {timing.samplePoint.toFixed(1)}% · SJW {sjw} TQ</p></>:<p role="alert" className="text-red-300">Invalid timing parameters; SJW must not exceed either phase segment in this teaching model.</p>}
 <p className="text-xs text-slate-400">Generic teaching calculation, not MCU register configuration or a propagation-delay verification.</p>
 </div></section>;
}
