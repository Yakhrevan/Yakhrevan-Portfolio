export type Level=0|1;
export type Sample={label:string;levels:Level[];sample?:boolean};
export type Trace={lines:string[];steps:Sample[];bytes:number[];result:string};
const bit=(n:number,i:number):Level=>((n>>>i)&1) as Level;
const msb=(n:number,width=8)=>Array.from({length:width},(_,i)=>bit(n,width-1-i));
const lsb=(n:number,width=8)=>Array.from({length:width},(_,i)=>bit(n,i));
export const hex=(bytes:number[])=>bytes.map(b=>b.toString(16).toUpperCase().padStart(2,'0')).join(' ');
export function parseHex(input:string,max=16){const p=input.trim()?input.trim().split(/\s+/):[];if(p.length>max||p.some(x=>!(/^[0-9a-f]{2}$/i.test(x))))throw Error('Enter up to '+max+' two-digit hexadecimal bytes');return p.map(x=>parseInt(x,16));}
export function uart(data:number[],parity:'none'|'even'|'odd'='none',stop=1,fault=false):Trace{
 const steps:Sample[]=[{label:'Idle',levels:[1,1]}];
 let errors=0;data.forEach((b,i)=>{const bits=lsb(b);const p=(bits.reduce<number>((a,x)=>a+x,0)%2) as Level;
 steps.push({label:'Start',levels:[0,0]});bits.forEach((v,j)=>steps.push({label:'D'+j,levels:[v,v],sample:true}));
 if(parity!=='none'){const sent=(parity==='even'?p:1-p) as Level;const rx=(fault&&i===0?1-sent:sent) as Level;steps.push({label:'Parity',levels:[sent,rx],sample:true});if(sent!==rx)errors++;}
 for(let j=0;j<stop;j++){const rx=fault&&i===0&&j===0&&parity==='none'?0:1;steps.push({label:'Stop',levels:[1,rx],sample:true});if(rx===0)errors++;}
 });return {lines:['TX','RX'],steps,bytes:data,result:errors?'Receiver detected '+errors+' '+(parity==='none'?'framing':'parity')+' error(s)':'All modeled frames received'};
}
export function spi(tx:number[],rx:number[],mode:number,fault=false):Trace{
 const cpol=bit(mode,1),cpha=bit(mode,0),active=(1-cpol) as Level;
 const steps:Sample[]=[{label:'Idle',levels:[1,cpol,0,0]},{label:'Select',levels:[0,cpol,0,0]}];
 tx.forEach((b,i)=>msb(b).forEach((m,j)=>{const r=bit(rx[i]??0,7-j);const f=(fault&&i===0&&j===0?1-r:r) as Level;
 if(!cpha)steps.push({label:'Setup',levels:[0,cpol,m,f]});
 steps.push({label:cpha?'Leading / shift':'Leading / sample',levels:[0,active,m,f],sample:!cpha});
 steps.push({label:cpha?'Trailing / sample':'Trailing / shift',levels:[0,cpol,m,f],sample:!!cpha});}));
 steps.push({label:'Deselect',levels:[1,cpol,0,0]});const received=tx.map((_,i)=>(rx[i]??0)^(fault&&i===0?128:0));
 return {lines:['CS_n','SCLK','MOSI','MISO'],steps,bytes:received,result:'Received '+hex(received)+(fault?' (bit flipped; SPI itself has no universal CRC)':'')};
}
export function i2c(address:number,register:number,data:number[],read:boolean,stretch:boolean,nack:boolean):Trace{
 if(!Number.isInteger(address)||address<0||address>127||register<0||register>255||!Number.isInteger(register))throw Error('Invalid 7-bit address or register');
 const steps:Sample[]=[{label:'Idle',levels:[1,1]},{label:'START',levels:[1,0]}];const sent:number[]=[];
 const pulse=(v:Level,label:string,st=false)=>{steps.push({label,levels:[0,v]});if(st)steps.push({label:'Stretch',levels:[0,v]});steps.push({label,levels:[1,v],sample:true});};
 const byte=(n:number,label:string,ack:Level=0)=>{sent.push(n);msb(n).forEach((v,i)=>pulse(v,label+' '+(7-i),stretch&&sent.length===1&&i===2));pulse(ack,ack?'NACK':'ACK');};
 byte(address*2,'Address + W',nack?1:0);
 if(!nack){byte(register,'Register');if(read){steps.push({label:'Prepare restart',levels:[0,1]},{label:'Restart setup',levels:[1,1]},{label:'Repeated START',levels:[1,0]});byte(address*2+1,'Address + R');}data.forEach((b,i)=>byte(b,read?'Target data':'Controller data',read&&i===data.length-1?1:0));}
 steps.push({label:'STOP setup',levels:[0,0]},{label:'STOP setup',levels:[1,0]},{label:'STOP',levels:[1,1]});
 return {lines:['SCL','SDA'],steps,bytes:sent,result:nack?'Address NACK: transaction aborted':read?'Register read, final byte NACK from controller':'Register write acknowledged'};
}
export function crc16Modbus(bytes:number[]){let crc=0xffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc&1)?(crc>>>1)^0xa001:crc>>>1;}return crc;}
export function modbus(address:number,reg:number,count:number,fault:boolean):Trace{
 if(!Number.isInteger(address)||address<1||address>247||!Number.isInteger(reg)||reg<0||reg>65535||!Number.isInteger(count)||count<1||count>125)throw Error('Invalid Modbus request');
 const p=[address,3,reg>>8,reg&255,count>>8,count&255],crc=crc16Modbus(p),bytes=[...p,crc&255,crc>>8];if(fault)bytes[3]^=1;
 const t=uart(bytes,'even',1);
 const calculated=crc16Modbus(bytes.slice(0,-2)),received=bytes[6]|bytes[7]<<8;
 return {lines:['DE','A logic','B logic'],steps:[{label:'Silence ≥3.5 chars',levels:[0,1,0]},...t.steps.slice(1).map(s=>({label:s.label,levels:[1,s.levels[0],(1-s.levels[0]) as Level],sample:s.sample} as Sample)),{label:'Release bus',levels:[0,1,0]}],bytes,result:calculated===received?'CRC valid, FC03 read holding registers request':'CRC mismatch: server discards request'};
}
export function usbCrc16(bytes:number[]){let crc=0xffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc&1)?(crc>>>1)^0xa001:crc>>>1;}return crc^0xffff;}
export function usbData(data:number[],toggle:boolean,fault:boolean):Trace{
 const pid=toggle?0x4b:0xc3,crc=usbCrc16(data),bytes=[pid,...data,crc&255,crc>>8];if(fault)bytes[bytes.length-1]^=1;
 const steps:Sample[]=[];let j=true,ones=0;
 const push=(v:Level,label:string)=>{if(!v)j=!j;steps.push({label,levels:j?[1,0]:[0,1]});};
 lsb(0x80).forEach(v=>push(v,'SYNC'));ones=1;
 bytes.forEach((b,i)=>lsb(b).forEach(v=>{push(v,i===0?'PID':i>bytes.length-3?'CRC16':'Data');ones=v?ones+1:0;if(ones===6){push(0,'Stuff 0');ones=0;}}));
 steps.push({label:'EOP SE0',levels:[0,0]},{label:'EOP SE0',levels:[0,0]},{label:'EOP J',levels:[1,0]});
 return {lines:['D+','D−'],steps,bytes,result:fault?'Data CRC mismatch (injected)':'DATA'+(toggle?'1':'0')+' packet; handshake not included'};
}
export function qosCompatible(offeredReliable:boolean,requestedReliable:boolean,offeredDurable:boolean,requestedDurable:boolean){return (!requestedReliable||offeredReliable)&&(!requestedDurable||offeredDurable);}
export function qosExperiment(count:number,depth:number,offeredReliable:boolean,requestedReliable:boolean,offeredDurable:boolean,requestedDurable:boolean,dropEvery:number,late:boolean){
 const compatible=qosCompatible(offeredReliable,requestedReliable,offeredDurable,requestedDurable);
 const published=Array.from({length:count},(_,i)=>i+1),history=published.slice(-depth);
 const candidates=late?(offeredDurable&&requestedDurable?history:[]):published;
 const lost=compatible&&dropEvery>0?candidates.filter(n=>n%dropEvery===0):[];
 const received=compatible?candidates.filter(n=>offeredReliable&&requestedReliable||!lost.includes(n)):[];
 return {compatible,published,received,lost:compatible&&!(offeredReliable&&requestedReliable)?lost:[],retried:compatible&&offeredReliable&&requestedReliable?lost:[]};
}
