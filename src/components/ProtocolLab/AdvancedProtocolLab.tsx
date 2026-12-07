import {useState} from 'react';
import {isoTp,reassembleIsoTp,j1939,canopenSdo,udsReadDid,dbcIntel,ethernetFrame,tcpHandshake} from './advancedProtocols';
import {hex,parseHex} from './protocolCore';
import {udpIpv4} from './systemCore';
const input='w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-sm';
const btn='rounded border border-slate-600 px-3 py-2 text-sm';
const modes=['ISO-TP','J1939','CANopen','UDS','DBC','Ethernet','TCP'] as const;
type Mode=typeof modes[number];
const initial:Record<Mode,string>={'ISO-TP':'01 02 03 04 05 06 07 08 09 0A','J1939':'18FEF100','CANopen':'2000','UDS':'F190','DBC':'34 12','Ethernet':'01 02 03 04','TCP':'1000'};
const notes:Record<Mode,string>={'ISO-TP':'Classical CAN normal addressing; first frame, flow control CTS (BS=0, STmin=0), consecutive frames and sequence validation. No extended addressing or timers.','J1939':'PDU1 uses PS as destination, PDU2 uses PS as group extension in the PGN.','CANopen':'Default SDO client-to-server COB-ID 0x600 + node and server-to-client 0x580 + node. Initiate upload request only.','UDS':'Service 0x22 ReadDataByIdentifier; simulated positive response or NRC 0x31. No real ECU or diagnostic session.','DBC':'Little-endian Intel signal, configurable start and length, sign and scale. No Motorola bit numbering.','Ethernet':'Ethernet II IPv4/UDP encapsulation, minimum payload padding and reflected CRC32 FCS; no PHY preamble or actual link.','TCP':'Three-way handshake, SYN consumes one sequence number; modulo 2^32 arithmetic. No transport socket or congestion control.'};
export function AdvancedProtocolLab(){
 const [mode,setMode]=useState<Mode>('ISO-TP'),[value,setValue]=useState(initial['ISO-TP']),[arg,setArg]=useState(1),[length,setLength]=useState(8),[flag,setFlag]=useState(false),[cursor,setCursor]=useState(0);
 const rows:{label:string;value:string}[]=[];let error='';
 const numeric=()=>{if(!/^[\da-f]+$/i.test(value))throw Error('Enter hexadecimal number');return parseInt(value,16)};
 try{
 if(mode==='ISO-TP'){const p=parseHex(value,64),r=isoTp(p);if(flag&&r.frames.length>1)r.frames[1][0]^=1;for(let i=0;i<r.frames.length;i++){rows.push({label:i===0?r.frames.length>1?'First frame':'Single frame':'Consecutive frame '+i,value:hex(r.frames[i])});if(i===0&&r.flowControl)rows.push({label:'Receiver flow control',value:hex(r.flowControl)});}try{rows.push({label:'Reassembled payload',value:hex(reassembleIsoTp(r.frames))})}catch(e){rows.push({label:'Receiver diagnostic',value:(e as Error).message})}}
 if(mode==='J1939'){const r=j1939(numeric());rows.push(...Object.entries(r).map(([k,v])=>({label:k,value:k==='pgn'?'0x'+Number(v).toString(16).toUpperCase():v===null?'Not destination-specific':String(v)})))}
 if(mode==='CANopen'){const r=canopenSdo(arg,numeric(),0);rows.push({label:'Request CAN ID',value:'0x'+r.requestId.toString(16)},{label:'Request data',value:hex(r.data)},{label:'Expected response CAN ID',value:'0x'+r.responseId.toString(16)})}
 if(mode==='UDS'){const r=udsReadDid(numeric(),!flag);rows.push({label:'Request',value:hex(r.request)},{label:'Simulated response',value:hex(r.response)})}
 if(mode==='DBC'){const r=dbcIntel(parseHex(value),arg-1,length,.1,-10,flag);rows.push({label:'Raw signal',value:String(r.raw)},{label:'Physical value (raw × 0.1 − 10)',value:r.physical.toFixed(3)})}
 if(mode==='Ethernet'){const p=udpIpv4('192.0.2.1','192.0.2.2',49152,5000,parseHex(value)),r=ethernetFrame(p.wire);rows.push({label:'MAC header + IPv4/UDP + padding',value:hex(r.body)},{label:'Padding bytes',value:String(r.padding)},{label:'FCS (wire byte order)',value:hex(r.fcs)})}
 if(mode==='TCP'){const n=Number(value);for(const r of tcpHandshake(n,arg))rows.push({label:r.direction+' · '+r.flags,value:'SEQ '+r.seq+' · ACK '+r.ack})}
 }catch(e){error=e instanceof Error?e.message:'Invalid input'}
 const index=Math.min(cursor,Math.max(0,rows.length-1));
 return <section aria-label="Advanced application protocols" className="mt-8 space-y-3 rounded-xl border border-slate-700 p-4">
 <h2 className="text-xl font-bold">Advanced CAN and network protocols</h2><div className="flex flex-wrap gap-2">{modes.map(m=><button key={m} type="button" aria-pressed={mode===m} className={btn+(mode===m?' border-sky-400 bg-sky-950':'')} onClick={()=>{setMode(m);setValue(initial[m]);setArg(1);setLength(8);setFlag(false);setCursor(0)}}>{m}</button>)}</div>
 <p className="text-sm text-slate-300">{notes[mode]}</p>
 <label className="block text-sm">{mode==='TCP'?'Client initial sequence (decimal)':mode==='J1939'?'29-bit identifier (hex)':mode==='CANopen'?'Object index (hex)':mode==='UDS'?'Data identifier (hex)':'Payload (hex bytes)'}<input className={input} maxLength={192} value={value} onChange={e=>{setValue(e.target.value);setCursor(0)}}/></label>
 {(mode==='CANopen'||mode==='DBC'||mode==='TCP')&&<label className="block text-sm">{mode==='CANopen'?'Node ID':mode==='TCP'?'Server initial sequence':'Start bit + 1'}<input className={input} type="number" min={1} max={mode==='CANopen'?127:mode==='DBC'?128:4294967295} value={arg} onChange={e=>setArg(Number(e.target.value))}/></label>}
 {mode==='DBC'&&<label className="block text-sm">Signal length (bits)<input className={input} type="number" min={1} max={32} value={length} onChange={e=>setLength(Number(e.target.value))}/></label>}
 {(['ISO-TP','UDS','DBC'] as const).some(x=>x===mode)&&<label className="flex gap-2 text-sm"><input type="checkbox" checked={flag} onChange={e=>setFlag(e.target.checked)}/>{mode==='ISO-TP'?'Inject wrong consecutive sequence':mode==='UDS'?'Unsupported DID':'Signed signal'}</label>}
 {error?<p role="alert" className="text-red-300">{error}</p>:<><ol className="space-y-2">{rows.map((r,i)=><li key={i} className={'rounded border p-2 '+(i===index?'border-sky-400 bg-sky-950':'border-slate-700')}><p className="text-xs text-slate-300">{r.label}</p><p className="break-all font-mono text-sm">{r.value}</p></li>)}</ol><button type="button" className={btn} onClick={()=>setCursor(c=>(c+1)%Math.max(1,rows.length))}>Next packet / field</button></>}
 <p className="text-xs text-slate-400">All examples are local educational calculations. They do not transmit frames or control a vehicle.</p><div className="flex flex-wrap gap-4 text-xs"><a className="text-sky-300 underline" href="https://docs.kernel.org/networking/iso15765-2.html">ISO-TP</a><a className="text-sky-300 underline" href="https://docs.kernel.org/networking/j1939.html">J1939</a><a className="text-sky-300 underline" href="https://www.rfc-editor.org/rfc/rfc9293.html">TCP</a></div>
 </section>;
}
