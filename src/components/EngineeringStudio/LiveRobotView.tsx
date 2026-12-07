import { useMemo, useState } from 'react';
import { Line } from '@react-three/drei';
import { MobileAssembly, StudioCanvas } from './MechanicalScene';
type Point={x:number;y:number};
type Pose=Point&{theta:number};
type Rack=Point&{w:number;h:number};
export interface LiveRobotProps {pose:Pose;distance:number;route:Point[];obstacles?:Set<string>;racks?:Rack[];scan?:Point[];variant?:'diff'|'amr';speed?:number}
export function LiveRobotView({pose,distance,route,obstacles,racks,scan,variant='diff',speed=0}:LiveRobotProps){
 const [open,setOpen]=useState(false);
 const [inspect,setInspect]=useState(false);
 const relative=(p:Point,y=.02):[number,number,number]=>[p.x-pose.x,y,pose.y-p.y];
 const blocks=useMemo(()=>obstacles?Array.from(obstacles,cell=>{const [x,y]=cell.split(',').map(Number);return {x,y,w:1,h:1}}):racks??[],[obstacles,racks]);
 const nearby=blocks.filter(b=>Math.abs(b.x+b.w/2-pose.x)<4.5&&Math.abs(b.y+b.h/2-pose.y)<4.5);
 const path=[pose,...route].slice(0,20).map(p=>relative(p,.025));
 return <div className="mt-3 rounded-lg border border-slate-700 bg-slate-950 p-3 text-slate-100">
 <button type="button" aria-expanded={open} onClick={()=>setOpen(o=>!o)} className="w-full rounded border border-slate-600 px-3 py-2 text-left text-sm font-bold">{open?'Hide':'Open'} live articulated 3D view</button>
 {open&&<><div className="mt-3"><StudioCanvas large={!inspect}>
 {inspect?<MobileAssembly variant={variant} explode={.8}/>:<>
 <MobileAssembly variant={variant} heading={pose.theta} left={distance/.08} right={distance/.08}/>
 {nearby.map((b,i)=><mesh key={i} position={relative({x:b.x+b.w/2,y:b.y+b.h/2},.4)}><boxGeometry args={[b.w,.8,b.h]}/><meshStandardMaterial color="#334b61" transparent opacity={.65}/></mesh>)}
 {path.length>1&&<Line points={path} color="#38bdf8" lineWidth={2}/>}
 {scan?.filter((_,i)=>i%3===0).map((p,i)=><Line key={i} points={[[0,.27,0],relative(p,.27)]} color="#38bdf8" transparent opacity={.28} lineWidth={1}/>)}
 </>}
 </StudioCanvas></div>
 <div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><button type="button" onClick={()=>setInspect(v=>!v)} className="rounded border border-slate-600 px-3 py-2">{inspect?'Live mission':'Exploded inspection'}</button><span className="font-mono text-sky-300">x {pose.x.toFixed(2)} · y {pose.y.toFixed(2)} · {speed.toFixed(2)} m/s</span></div>
 <p className="mt-2 text-xs text-slate-400">Uses the active simulation pose, route and available scan/obstacle data. Camera follows robot position; wheel rotation is a distance-based visual approximation, not encoder data. The existing map remains the goal/obstacle editing surface.</p></>}
 </div>;
}
