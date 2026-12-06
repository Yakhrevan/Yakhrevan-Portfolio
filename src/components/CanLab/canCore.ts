export type Bit = 0 | 1;
export interface WireBit { bit: Bit; field: string; stuffed?: boolean; }
export interface Frame { id: number; extended: boolean; remote: boolean; data: number[]; dlc?: number; }
const bits = (value:number,width:number): Bit[] => Array.from({length:width},(_,i)=>((value >>> (width-1-i))&1) as Bit);
export function crc15(input: readonly Bit[]): number {
  let crc=0;
  for (const bit of input) {
    const feedback=((crc>>>14)&1)^bit;
    crc=(crc<<1)&0x7fff;
    if(feedback) crc^=0x4599;
  }
  return crc;
}
export function stuff(input: readonly WireBit[]): WireBit[] {
  const output: WireBit[]=[];
  let previous: Bit|undefined, run=0;
  for(const item of input) {
    output.push(item);
    run=item.bit===previous?run+1:1;
    previous=item.bit;
    if(run===5) {
      previous=(1-item.bit) as Bit;
      output.push({bit:previous,field:item.field,stuffed:true});
      run=1;
    }
  }
  return output;
}
function field(name:string,value:number,width:number): WireBit[] {
  return bits(value,width).map(bit=>({bit,field:name}));
}
export function validate(frame:Frame) {
  if(!Number.isInteger(frame.id)||frame.id<0||frame.id>(frame.extended?0x1fffffff:0x7ff)) throw new Error('Identifier outside selected format');
  if(frame.data.length>8||frame.data.some(x=>!Number.isInteger(x)||x<0||x>255)) throw new Error('Classical CAN supports 0–8 bytes');
  if(frame.remote&&frame.data.length) throw new Error('Remote frames contain no payload');
  const dlc=frame.remote?(frame.dlc??0):frame.data.length;
  if(!Number.isInteger(dlc)||dlc<0||dlc>8) throw new Error('DLC outside 0–8 teaching range');
  return dlc;
}
export function encode(frame:Frame,ack=true) {
  const dlc=validate(frame);
  const head:WireBit[]=[...field('SOF',0,1)];
  if(frame.extended) head.push(...field('Base ID',frame.id>>>18,11),...field('SRR',1,1),...field('IDE',1,1),...field('Extended ID',frame.id&0x3ffff,18),...field('RTR',Number(frame.remote),1),...field('r1',0,1),...field('r0',0,1));
  else head.push(...field('Identifier',frame.id,11),...field('RTR',Number(frame.remote),1),...field('IDE',0,1),...field('r0',0,1));
  head.push(...field('DLC',dlc,4),...frame.data.flatMap((byte,i)=>field('Data '+i,byte,8)));
  const crc=crc15(head.map(x=>x.bit));
  const logical=[...head,...field('CRC sequence',crc,15)];
  const wire=[...stuff(logical),...field('CRC delimiter',1,1),...field('ACK slot',ack?0:1,1),...field('ACK delimiter',1,1),...field('EOF',127,7),...field('Intermission',7,3)];
  return {crc,logical,wire,stuffCount:wire.filter(x=>x.stuffed).length};
}
export function arbitrationBits(frame:Frame):Bit[] {
  validate(frame);
  return frame.extended?[...bits(frame.id>>>18,11),1,1,...bits(frame.id&0x3ffff,18),Number(frame.remote) as Bit]:[...bits(frame.id,11),Number(frame.remote) as Bit,0];
}
export function arbitrate(a:Frame,b:Frame) {
  const aa=arbitrationBits(a),bb=arbitrationBits(b);
  for(let i=0;i<Math.min(aa.length,bb.length);i++) if(aa[i]!==bb[i]) return {winner:aa[i]===0?'A':'B',index:i,aa,bb};
  return {winner:'tie',index:-1,aa,bb};
}
export const FD_DLC_BYTES=[0,1,2,3,4,5,6,7,8,12,16,20,24,32,48,64] as const;
export const voltage=(bit:Bit)=>bit===0?{high:3.5,low:1.5,differential:2}:{high:2.5,low:2.5,differential:0};
