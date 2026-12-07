export function isoTp(payload:number[]){
 if(payload.length<1||payload.length>4095||payload.some(b=>!Number.isInteger(b)||b<0||b>255))throw Error('ISO-TP classic payload length must be 1–4095 bytes');
 if(payload.length<=7)return {frames:[[payload.length,...payload]],flowControl:null};
 const frames=[[0x10|(payload.length>>>8),payload.length&255,...payload.slice(0,6)]];
 for(let i=6,seq=1;i<payload.length;i+=7,seq=(seq+1)&15)frames.push([0x20|seq,...payload.slice(i,i+7)]);
 return {frames,flowControl:[0x30,0,0]};
}
export function reassembleIsoTp(frames:number[][]){
 if(!frames.length)throw Error('No frames');
 const first=frames[0],type=first[0]>>>4;
 if(type===0){const n=first[0]&15;if(n<1||n>7||first.length<n+1||frames.length!==1)throw Error('Invalid single frame');return first.slice(1,1+n);}
 if(type!==1||first.length!==8)throw Error('Invalid first frame');
 const length=((first[0]&15)<<8)|first[1];if(length<8)throw Error('Invalid multi-frame length');
 const result=first.slice(2);let seq=1;
 for(const frame of frames.slice(1)){
 if(result.length>=length||frame[0] !== (0x20|seq)||frame.length<2||frame.length>8)throw Error('Invalid consecutive frame or sequence');
 result.push(...frame.slice(1));seq=(seq+1)&15;}
 if(result.length<length)throw Error('Incomplete transfer');return result.slice(0,length);
}
export function j1939(id:number){
 if(!Number.isInteger(id)||id<0||id>0x1fffffff)throw Error('Expected 29-bit identifier');
 const priority=(id>>>26)&7,dp=(id>>>24)&1,reserved=(id>>>25)&1,pf=(id>>>16)&255,ps=(id>>>8)&255,source=id&255;
 return {priority,pgn:(reserved<<17)|(dp<<16)|(pf<<8)|(pf>=240?ps:0),source,destination:pf<240?ps:null,format:pf<240?'PDU1':'PDU2'};
}
export function canopenSdo(node:number,index:number,sub:number){
 if(![node,index,sub].every(Number.isInteger)||node<1||node>127||index<0||index>65535||sub<0||sub>255)throw Error('Invalid node or object dictionary address');
 return {requestId:0x600+node,responseId:0x580+node,data:[0x40,index&255,index>>>8,sub,0,0,0,0]};
}
export function udsReadDid(did:number,supported:boolean){
 if(!Number.isInteger(did)||did<0||did>65535)throw Error('Invalid data identifier');
 return {request:[0x22,did>>>8,did&255],response:supported?[0x62,did>>>8,did&255,0x12,0x34]:[0x7f,0x22,0x31]};
}
export function dbcIntel(bytes:number[],start:number,length:number,factor:number,offset:number,signed=false){
 if(![start,length].every(Number.isInteger)||start<0||length<1||length>32||start+length>bytes.length*8||![factor,offset].every(Number.isFinite))throw Error('Invalid signal bounds');
 let raw=0;for(let i=0;i<length;i++)raw+=((bytes[(start+i)>>3]>>((start+i)&7))&1)*2**i;
 if(signed&&raw>=2**(length-1))raw-=2**length;
 return {raw,physical:raw*factor+offset};
}
export function ethernetCrc(bytes:number[]){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc&1)?(crc>>>1)^0xedb88320:crc>>>1;}return (crc^0xffffffff)>>>0;}
export function ethernetFrame(payload:number[]){
 if(payload.length>1500||payload.some(b=>!Number.isInteger(b)||b<0||b>255))throw Error('Invalid Ethernet payload');
 const header=[0x02,0,0,0,0,2,0x02,0,0,0,0,1,0x08,0x00];
 const body=[...header,...payload,...Array(Math.max(0,46-payload.length)).fill(0)],crc=ethernetCrc(body);
 return {body,fcs:[crc&255,(crc>>>8)&255,(crc>>>16)&255,crc>>>24],padding:Math.max(0,46-payload.length)};
}
export function tcpHandshake(client:number,server:number){
 if(![client,server].every(n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff))throw Error('Invalid sequence number');
 const next=(n:number)=>(n+1)>>>0;
 return [{direction:'Client → Server',flags:'SYN',seq:client,ack:0},{direction:'Server → Client',flags:'SYN, ACK',seq:server,ack:next(client)},{direction:'Client → Server',flags:'ACK',seq:next(client),ack:next(server)}];
}
