export function internetChecksum(bytes:number[]){
 let sum=0;for(let i=0;i<bytes.length;i+=2){sum+=(bytes[i]<<8)|(bytes[i+1]??0);while(sum>0xffff)sum=(sum&0xffff)+(sum>>>16);}return (~sum)&0xffff;
}
export function ipv4(address:string){
 const fields=address.split('.');if(fields.length!==4||fields.some(v=>!/^\d{1,3}$/.test(v)||Number(v)>255))throw Error('Invalid IPv4 address');return fields.map(Number);
}
const word=(v:number)=>[v>>>8&255,v&255];
export function udpIpv4(src:string,dst:string,sport:number,dport:number,payload:number[],corrupt=false){
 const a=ipv4(src),b=ipv4(dst);
 if(![sport,dport].every(n=>Number.isInteger(n)&&n>=0&&n<=65535)||payload.length>256||payload.some(n=>!Number.isInteger(n)||n<0||n>255))throw Error('Invalid port or payload');
 const len=8+payload.length;
 const pseudo=[...a,...b,0,17,...word(len)];
 const udp=[...word(sport),...word(dport),...word(len),0,0,...payload];
 const checksum=internetChecksum([...pseudo,...udp])||0xffff;udp.splice(6,2,...word(checksum));
 const ip=[0x45,0,...word(20+len),0,1,0x40,0,64,17,0,0,...a,...b];
 ip.splice(10,2,...word(internetChecksum(ip)));
 const wire=[...ip,...udp];if(corrupt&&payload.length)wire[wire.length-1]^=1;
 return {ip,udp:wire.slice(20),wire,validIp:internetChecksum(ip)===0,validUdp:internetChecksum([...pseudo,...wire.slice(20)])===0};
}
export function mqttPublish(topic:string,message:string){
 const name=Array.from(new TextEncoder().encode(topic)),payload=Array.from(new TextEncoder().encode(message));
 if(!name.length||name.length>128||payload.length>512||/[#+\u0000]/.test(topic))throw Error('Use a concrete nonempty MQTT topic (up to 128 UTF-8 bytes)');
 const body=[...word(name.length),...name,...payload],length:number[]=[];let n=body.length;do{const digit=n%128;n=Math.floor(n/128);length.push(digit|(n?128:0));}while(n);
 return [0x30,...length,...body];
}
export const initialMotor={angle:0,rpm:0,elapsed:0,steps:0};
export type MotorState=typeof initialMotor;
export function stepperTick(s:MotorState,targetRpm:number,microstep:number,dt:number,enabled:boolean){
 if(!Number.isFinite(targetRpm)||!Number.isInteger(microstep)||microstep<1||microstep>32||!Number.isFinite(dt)||dt<=0||dt>1)return s;
 const target=enabled?Math.max(-180,Math.min(180,targetRpm)):0;
 const rpm=enabled?s.rpm+Math.max(-120*dt,Math.min(120*dt,target-s.rpm)):0;
 const pulses=rpm/60*200*microstep*dt;
 const steps=s.steps+pulses;
 return {angle:steps/(200*microstep)*2*Math.PI,rpm,elapsed:s.elapsed+dt,steps};
}
export function pidResponse(kp:number,ki:number,kd:number,target:number){
 let position=0,velocity=0,integral=0,prior=target;
 return Array.from({length:200},(_,i)=>{const dt=.02,e=target-position;integral=Math.max(-2,Math.min(2,integral+e*dt));const u=Math.max(-5,Math.min(5,kp*e+ki*integral+kd*(e-prior)/dt));prior=e;velocity+=(u-.9*velocity)*dt;position+=velocity*dt;return {t:(i+1)*dt,position,velocity,command:u};});
}
