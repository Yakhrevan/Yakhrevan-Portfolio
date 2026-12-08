import {usePageVisible} from '../../hooks/usePageVisible';
import { AdvancedProtocolLab } from './AdvancedProtocolLab';
import { SystemsLab } from './SystemsLab';
import { useEffect,useMemo,useState } from 'react';
import { uart,spi,i2c,modbus,usbData,parseHex,hex,qosExperiment } from './protocolCore';
import type { Trace } from './protocolCore';
type Kind='UART'|'SPI'|'I2C'|'RS485 / Modbus'|'USB'|'ROS 2 / DDS';
const modes:Kind[]=['UART','SPI','I2C','RS485 / Modbus','USB','ROS 2 / DDS'];
const notes:Record<Kind,string>={
 UART:'Asynchronous LSB-first 8-bit frames. Start is low, stop is high. Parity detects odd numbers of flipped bits. TX/RX here compare sent and sampled levels.',
 SPI:'Full-duplex shift registers, active-low chip select. CPOL chooses idle clock level; CPHA chooses the sampling edge. The trace is logical, not a setup/hold-time measurement.',
 I2C:'Open-drain SCL/SDA with pull-ups. START/STOP are SDA transitions while SCL is high; a target ACK pulls SDA low on the ninth clock. Register reads use a repeated START.',
 'RS485 / Modbus':'Half-duplex driver enable and logical complementary differential levels. Modbus RTU FC03 request with low-byte-first CRC. A/B polarity naming varies by vendor; these are logical levels, not voltages. Silence is symbolic.',
 USB:'Full-speed DATA0/DATA1 packet: SYNC, PID, payload, CRC16, NRZI, stuffing and EOP. Token, handshake, enumeration and electrical rise times are outside this demonstration.',
 'ROS 2 / DDS':'Offered/requested reliability and durability determine compatibility. History, selected loss and idealized reliable retry demonstrate message delivery, not an actual DDS implementation.'
};
const links:Record<Kind,string>={
 UART:'https://www.microchip.com/en-us/products/microcontrollers-and-microprocessors/8-bit-mcus/peripherals/communication-connectivity/usart',
 SPI:'https://www.analog.com/en/resources/analog-dialogue/articles/introduction-to-spi-interface.html',
 I2C:'https://www.nxp.com/docs/en/user-guide/UM10204.pdf',
 'RS485 / Modbus':'https://www.modbus.org/specs.php',
 USB:'https://www.usb.org/document-library/usb-20-specification',
 'ROS 2 / DDS':'https://docs.ros.org/en/humble/Concepts/Intermediate/About-Quality-of-Service-Settings.html'
};
const field='rounded border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white w-full';
const btn='rounded border border-slate-600 px-3 py-2 text-sm hover:bg-slate-800 disabled:opacity-40';
function Toggle({label,value,onChange}:{label:string;value:boolean;onChange:(v:boolean)=>void}){return <label className="flex items-center gap-2 text-sm min-h-10"><input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)}/>{label}</label>}
function Num({label,value,onChange,min,max}:{label:string;value:number;onChange:(v:number)=>void;min:number;max:number}){return <label className="block text-sm">{label}<input className={field+' mt-1'} type="number" min={min} max={max} value={value} onChange={e=>onChange(Math.max(min,Math.min(max,Number(e.target.value))))}/></label>}
function Analyzer({trace,cursor}:{trace:Trace;cursor:number}){
 const start=Math.max(0,Math.min(cursor-4,trace.steps.length-12)),samples=trace.steps.slice(start,start+12);
 const height=trace.lines.length*48+24;
 return <svg className="w-full" viewBox={'0 0 620 '+height} role="img" aria-label="Logic analyzer showing digital signal levels">
 {samples.map((s,i)=><g key={i}><rect x={80+i*44} y="0" width="44" height={height-18} fill={start+i===cursor?'#164e63':'#0e1a28'} stroke="#23364a"/><text x={102+i*44} y={height-4} textAnchor="middle" fontSize="9" fill={s.sample?'#fbbf24':'#94a3b8'}>{start+i+1}</text></g>)}
 {trace.lines.map((name,row)=><g key={name}><text x="4" y={row*48+24} fontSize="11" fill="#e2e8f0">{name}</text><path d={samples.map((s,i)=>{const x=80+i*44,y=row*48+(s.levels[row]===1?9:35);return (i===0?'M'+x+' '+y:'V'+y)+' H'+(x+44)}).join(' ')} stroke={['#38bdf8','#fbbf24','#34d399','#c084fc'][row]} fill="none" strokeWidth="2.5"/></g>)}
 </svg>;
}
export function ProtocolLab(){
 const pageVisible=usePageVisible();
 const [kind,setKind]=useState<Kind>('UART'),[payload,setPayload]=useState('A5 5A'),[reply,setReply]=useState('12 34'),[fault,setFault]=useState(false),[parity,setParity]=useState<'none'|'even'|'odd'>('even'),[stop,setStop]=useState(1),[baud,setBaud]=useState(115200),[mode,setMode]=useState(0),[address,setAddress]=useState(80),[register,setRegister]=useState(16),[read,setRead]=useState(true),[stretch,setStretch]=useState(false),[count,setCount]=useState(2),[toggle,setToggle]=useState(false),[cursor,setCursor]=useState(0),[playing,setPlaying]=useState(false);
 const [offRel,setOffRel]=useState(true),[reqRel,setReqRel]=useState(true),[offDur,setOffDur]=useState(false),[reqDur,setReqDur]=useState(false),[depth,setDepth]=useState(3),[drop,setDrop]=useState(3),[late,setLate]=useState(false);
 const result=useMemo(()=>{try{const d=parseHex(payload);let trace:Trace|null=null;switch(kind){case 'UART':trace=uart(d,parity,stop,fault);break;case 'SPI':trace=spi(d,parseHex(reply),mode,fault);break;case 'I2C':trace=i2c(address,register,d,read,stretch,fault);break;case 'RS485 / Modbus':trace=modbus(address,register,count,fault);break;case 'USB':trace=usbData(d,toggle,fault);break;}return {trace,error:''};}catch(e){return {trace:null,error:e instanceof Error?e.message:'Invalid input'}}},[kind,payload,reply,fault,parity,stop,mode,address,register,read,stretch,count,toggle]);
 const trace=result.trace,len=trace?.steps.length??0,pos=Math.min(cursor,Math.max(0,len-1));
 useEffect(()=>{setCursor(0);setPlaying(false)},[result]);
 useEffect(()=>{if(!pageVisible||!playing||!len)return;const timer=window.setInterval(()=>setCursor(c=>Math.min(c+1,len-1)),140);return()=>window.clearInterval(timer)},[playing,len,pageVisible]);
 useEffect(()=>{if(cursor>=len-1)setPlaying(false)},[cursor,len]);
 const qos=qosExperiment(12,depth,offRel,reqRel,offDur,reqDur,drop,late);
 function download(){const blob=new Blob([JSON.stringify({scope:'Browser-local teaching model',protocol:kind,trace,qos:kind==='ROS 2 / DDS'?qos:undefined},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='protocol-trace.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <section className="bg-slate-950 py-12 text-slate-100 sm:py-20" aria-labelledby="protocol-title"><div className="container-x space-y-5">
 <p className="font-mono text-xs uppercase tracking-widest text-sky-400">Engineering Studio / Communication</p><h2 id="protocol-title" className="text-3xl font-bold">Embedded protocol laboratory</h2><p className="text-sm text-slate-300">Interactive logical traces and diagnostic experiments, independent of physical devices. No hardware, cloud, or live ROS 2 connection.</p>
 <div className="flex flex-wrap gap-2">{modes.map(m=><button type="button" key={m} aria-pressed={kind===m} onClick={()=>{setKind(m);setFault(false);setAddress(m==='RS485 / Modbus'?1:80);setRegister(16)}} className={btn+(kind===m?' border-sky-400 bg-sky-950':'')}>{m}</button>)}</div>
 <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"><div className="space-y-3 rounded-xl border border-slate-700 p-4"><h3 className="font-bold">{kind} configuration</h3>
 {kind==='ROS 2 / DDS'?<><Toggle label="Publisher reliable" value={offRel} onChange={setOffRel}/><Toggle label="Subscriber requires reliable" value={reqRel} onChange={setReqRel}/><Toggle label="Publisher transient local" value={offDur} onChange={setOffDur}/><Toggle label="Subscriber requests transient local" value={reqDur} onChange={setReqDur}/><Toggle label="Subscriber joins after publishing" value={late} onChange={setLate}/><Num label="History depth" value={depth} min={1} max={12} onChange={setDepth}/><Num label="Drop every Nth sample (0 = none)" value={drop} min={0} max={12} onChange={setDrop}/></>:<>
 {kind!=='RS485 / Modbus'&&<label className="block text-sm">Payload (hex bytes)<input className={field+' mt-1'} value={payload} onChange={e=>setPayload(e.target.value)} maxLength={48}/></label>}
 {kind==='UART'&&<><label className="block text-sm">Parity<select className={field} value={parity} onChange={e=>setParity(e.target.value as typeof parity)}><option value="none">None</option><option value="even">Even</option><option value="odd">Odd</option></select></label><Num label="Stop bits" value={stop} min={1} max={2} onChange={setStop}/><label className="block text-sm">Baud rate<select className={field} value={baud} onChange={e=>setBaud(Number(e.target.value))}>{[9600,19200,115200,1000000].map(b=><option key={b}>{b}</option>)}</select></label></>}
 {kind==='SPI'&&<><label className="block text-sm">MISO reply bytes<input className={field} value={reply} onChange={e=>setReply(e.target.value)}/></label><label className="block text-sm">SPI mode<select className={field} value={mode} onChange={e=>setMode(Number(e.target.value))}>{[0,1,2,3].map(n=><option key={n} value={n}>Mode {n} · CPOL {n>>1} · CPHA {n&1}</option>)}</select></label></>}
 {(kind==='I2C'||kind==='RS485 / Modbus')&&<><Num label="Address (decimal)" value={address} min={kind==='I2C'?0:1} max={kind==='I2C'?127:247} onChange={setAddress}/><Num label="Register (decimal)" value={register} min={0} max={kind==='I2C'?255:65535} onChange={setRegister}/></>}
 {kind==='I2C'&&<><Toggle label="Register read" value={read} onChange={setRead}/><Toggle label="Clock stretching" value={stretch} onChange={setStretch}/></>}
 {kind==='RS485 / Modbus'&&<Num label="Read register count" value={count} min={1} max={125} onChange={setCount}/>}
 {kind==='USB'&&<Toggle label="DATA1 toggle" value={toggle} onChange={setToggle}/>}
 <Toggle label={kind==='I2C'?'Inject address NACK':'Inject transmission fault'} value={fault} onChange={setFault}/>
 </>}</div>
 <div className="min-w-0 space-y-3 rounded-xl border border-slate-700 p-4">
 <h3 className="font-bold">{kind==='ROS 2 / DDS'?'Publisher → middleware → subscriber':'Device A → interface → Device B'}</h3>
 {kind==='ROS 2 / DDS'?<><p role="status" className="text-sky-300">{qos.compatible?'QoS compatible':'QoS incompatible — no delivery'}</p><div className="grid grid-cols-3 gap-2 text-xs">{[['Published',qos.published],['Received',qos.received],['Lost',qos.lost],['Retried',qos.retried]].map(([label,items])=><div className="rounded border border-slate-700 p-2" key={String(label)}><strong>{label}</strong><p className="mt-2 break-words font-mono">{(items as number[]).join(', ')||'None'}</p></div>)}</div></>:result.error?<p role="alert" className="text-red-300">{result.error}</p>:trace&&<>
 <Analyzer trace={trace} cursor={pos}/><p className="font-mono text-sm text-sky-300">{pos+1}/{len} · {trace.steps[pos]?.label} {trace.steps[pos]?.sample?'· Sample edge':''}</p>
 <input type="range" aria-label="Trace cursor" className="w-full accent-sky-400" min={0} max={len-1} value={pos} onChange={e=>{setPlaying(false);setCursor(Number(e.target.value))}}/>
 <div className="flex flex-wrap gap-2"><button type="button" className={btn} onClick={()=>{setCursor(0);setPlaying(true)}}>Play trace</button><button type="button" className={btn} onClick={()=>setPlaying(false)}>Pause</button><button type="button" className={btn} onClick={()=>{setPlaying(false);setCursor(c=>Math.min(c+1,len-1))}}>Next step</button></div>
 <p className="break-all font-mono text-xs">{hex(trace.bytes)||'No bytes'}</p><p role="status" className="text-sm font-semibold">{trace.result}</p>{kind==='UART'&&<p className="text-xs text-slate-400">Bit duration {(1e6/baud).toFixed(2)} µs; waveform playback is slowed for learning.</p>}</>}
 <button type="button" className={btn} onClick={download}>Export experiment JSON</button>
 <p className="text-sm text-slate-300">{notes[kind]}</p><a className="text-sm text-sky-300 underline" href={links[kind]} target="_blank" rel="noreferrer">Technical reference</a>
 </div></div><SystemsLab /><AdvancedProtocolLab /></div></section>;
}
