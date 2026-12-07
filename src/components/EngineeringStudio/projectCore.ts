export const RADIUS=0.08, TRACK=0.48, DT=0.05;
export interface DriveState {x:number;y:number;theta:number;left:number;right:number;seconds:number;distance:number;stopped:boolean}
export const initialDrive:DriveState={x:0,y:0,theta:0,left:0,right:0,seconds:0,distance:0,stopped:false};
export function wheelRates(v:number,w:number){return [(v-w*TRACK/2)/RADIUS,(v+w*TRACK/2)/RADIUS] as const}
export function driveStep(s:DriveState,v:number,w:number,dt=DT):DriveState{
 if(s.stopped||![v,w,dt].every(Number.isFinite)||dt<=0||dt>.25)return s;
 v=Math.max(-.6,Math.min(.6,v));w=Math.max(-1.5,Math.min(1.5,w));
 const turn=w*dt, mid=s.theta+turn/2;
 const travel=Math.abs(turn)<1e-9?v*dt:2*v/w*Math.sin(turn/2);
 const x=s.x+travel*Math.cos(mid),y=s.y+travel*Math.sin(mid);
 if(Math.abs(x)>2.7||Math.abs(y)>2.7)return {...s,stopped:true};
 const [l,r]=wheelRates(v,w);
 return {x,y,theta:s.theta+turn,left:s.left+l*dt,right:s.right+r*dt,seconds:s.seconds+dt,distance:s.distance+Math.abs(v*dt),stopped:false};
}
export interface FleetState {soc:number;temp:number;distance:number;time:number;speed:number}
export const initialFleet:FleetState={soc:80,temp:28,distance:0,time:0,speed:0};
export function fleetStep(s:FleetState,speed:number,ambient:number,charging:boolean,dt=1):FleetState{
 if(![speed,ambient,dt].every(Number.isFinite)||dt<=0||dt>60)return s;
 const target=charging||s.soc<=0||s.temp>=85?0:Math.max(0,Math.min(80,speed));
 const power=0.4+.0018*target*target;
 const soc=Math.max(0,Math.min(100,s.soc+(charging?4.5:-power)*dt/3600/12*100));
 const temp=s.temp+(ambient+target*.35-s.temp)*Math.min(1,dt/90);
 return {soc,temp,distance:s.distance+target*dt/3600,time:s.time+dt,speed:target};
}
export interface IrrigationState {moisture:number;tank:number;time:number;pump:boolean}
export const initialIrrigation:IrrigationState={moisture:30,tank:60,time:0,pump:false};
export function irrigationStep(s:IrrigationState,threshold:number,evap:number,automatic:boolean,manual:boolean,dt=1):IrrigationState{
 if(![threshold,evap,dt].every(Number.isFinite)||dt<=0||dt>60)return s;
 const requested=automatic?(s.pump?s.moisture<Math.min(100,threshold+5):s.moisture<threshold):manual;
 const flow=requested?Math.min(s.tank,0.15*dt):0;
 return {moisture:Math.max(0,Math.min(100,s.moisture+flow*1.8-Math.max(0,evap)*dt/60)),tank:Math.max(0,s.tank-flow),time:s.time+dt,pump:flow>0&&s.tank-flow>0};
}
