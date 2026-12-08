import {usePageVisible} from '../../hooks/usePageVisible';
import { useEffect, useState, type ReactNode } from 'react';
import { MobileAssembly, StudioCanvas, IrrigationAssembly } from './MechanicalScene';
import type { Part } from './MechanicalScene';
import { DT, driveStep, initialDrive, wheelRates, fleetStep, initialFleet, irrigationStep, initialIrrigation } from './projectCore';
const btn='rounded-lg border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-800 disabled:opacity-40';
const parts:Record<Part,string>={chassis:'Two stacked structural plates support the payload. This geometry is illustrative, not manufacturing CAD.',wheels:'Two driven wheels rotate independently. Their speed difference changes heading.',motors:'Motor and shaft are separate meshes; the virtual wheel angles follow integrated angular rates.',controller:'The control board represents the embedded interface. It is not a replica of a specific PCB.',battery:'Illustrative battery volume and mounting position; no actual cell or BMS parameters are claimed.',lidar:'Illustrative scan-head geometry. The navigation lab computes its own raycast returns.',caster:'Passive support caster with its centre positioned above the ground plane.'};
function Range({label,value,min,max,step,onChange}:{label:string;value:number;min:number;max:number;step:number;onChange:(v:number)=>void}){
 return <label className="block text-sm">{label} <strong className="font-mono text-sky-300">{value.toFixed(step<1?2:0)}</strong><input className="mt-2 w-full accent-sky-400" type="range" value={value} min={min} max={max} step={step} onChange={e=>onChange(Number(e.target.value))}/></label>;
}
function Stats({values}:{values:[string,string][]}){
 return <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">{values.map(([k,v])=><div key={k} className="min-w-0 rounded-lg border border-slate-700 bg-slate-900 p-3"><dt className="text-xs text-slate-400">{k}</dt><dd className="mt-1 break-words font-mono text-sm font-bold text-sky-200">{v}</dd></div>)}</dl>;
}
function exportReport(name:string,data:unknown){
 const blob=new Blob([JSON.stringify({scope:'Browser-local illustrative simulation; not measured hardware data',data},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name+'.json';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function Frame({title,children}:{title:string;children:ReactNode}){
 return <section className="mt-12 space-y-4 rounded-2xl border border-slate-700 bg-slate-950 p-4 text-slate-100 sm:p-6" aria-label={title}><p className="font-mono text-xs uppercase tracking-widest text-sky-400">Engineering Studio / Browser simulation</p><h2 className="text-2xl font-bold">{title}</h2><p className="text-sm text-slate-300">Original procedural 3D geometry, not manufacturing CAD. All control and telemetry are calculated locally; no hardware is connected.</p>{children}</section>;
}
export function DifferentialStudio(){
 const pageVisible=usePageVisible();
 const [s,setS]=useState(initialDrive),[v,setV]=useState(.25),[w,setW]=useState(0),[running,setRunning]=useState(false),[explode,setExplode]=useState(0),[part,setPart]=useState<Part>('wheels');
 useEffect(()=>{if(!pageVisible||!running||s.stopped)return;const timer=window.setInterval(()=>setS(prev=>driveStep(prev,v,w)),DT*1000);return ()=>window.clearInterval(timer)},[running,s.stopped,v,w,pageVisible]);
 useEffect(()=>{if(s.stopped)setRunning(false)},[s.stopped]);
 const [l,r]=wheelRates(running&&!s.stopped?v:0,running&&!s.stopped?w:0);
 return <Frame title="Differential drive · articulated engineering lab">
  <StudioCanvas large><MobileAssembly position={[s.x,0,-s.y]} heading={s.theta} left={s.left} right={s.right} explode={explode} selected={part}/></StudioCanvas>
  <div className="grid gap-3 sm:grid-cols-2"><Range label="Linear velocity (m/s)" value={v} min={-.6} max={.6} step={.05} onChange={setV}/><Range label="Angular velocity (rad/s)" value={w} min={-1.5} max={1.5} step={.1} onChange={setW}/><Range label="Exploded assembly" value={explode} min={0} max={1} step={.05} onChange={setExplode}/></div>
  <div className="flex flex-wrap gap-2"><button type="button" className={btn} disabled={s.stopped} onClick={()=>setRunning(a=>!a)}>{running?'Pause':'Run'}</button><button type="button" className={btn} onClick={()=>{setRunning(false);setS(p=>driveStep(p,v,w))}} disabled={s.stopped}>Step 50 ms</button><button type="button" className={btn+' !border-red-500'} onClick={()=>{setRunning(false);setS(p=>({...p,stopped:true}))}}>Virtual E-stop</button><button type="button" className={btn} onClick={()=>{setRunning(false);setS(p=>({...p,stopped:false}))}}>Release stop</button><button type="button" className={btn} onClick={()=>{setRunning(false);setS(initialDrive)}}>Reset</button><button type="button" className={btn} onClick={()=>exportReport('differential-drive',s)}>Export run</button></div>
  <Stats values={[['Left wheel',l.toFixed(2)+' rad/s'],['Right wheel',r.toFixed(2)+' rad/s'],['X / Y',s.x.toFixed(2)+' / '+s.y.toFixed(2)+' m'],['Heading',(s.theta*180/Math.PI).toFixed(1)+'°'],['Distance',s.distance.toFixed(2)+' m'],['State',s.stopped?'Stopped':running?'Moving':'Paused']]}/>
  <div className="flex flex-wrap gap-2">{(Object.keys(parts) as Part[]).map(p=><button type="button" className={btn+(part===p?' !border-sky-400':'')} key={p} aria-pressed={part===p} onClick={()=>setPart(p)}>{p}</button>)}</div><p className="text-sm text-slate-300">{parts[part]}</p>
  <p className="text-xs text-slate-400">Experiment: set v=0 and nonzero ω to turn in place; set ω=0 to move straight. Wheel radius 0.08 m, track 0.48 m. ωL=(v−ωb/2)/r, ωR=(v+ωb/2)/r. No contact/friction dynamics.</p>
 </Frame>;
}
export function FleetStudio(){
 const pageVisible=usePageVisible();
 const [s,setS]=useState(initialFleet),[speed,setSpeed]=useState(35),[ambient,setAmbient]=useState(30),[charging,setCharging]=useState(false),[running,setRunning]=useState(false);
 useEffect(()=>{if(!pageVisible||!running)return;const timer=window.setInterval(()=>setS(p=>fleetStep(p,speed,ambient,charging,10)),500);return ()=>window.clearInterval(timer)},[running,speed,ambient,charging,pageVisible]);
 return <Frame title="EV fleet · telemetry engineering lab"><StudioCanvas><MobileAssembly variant="ev" left={s.distance*1000/.08} right={s.distance*1000/.08}/></StudioCanvas>
 <div className="grid gap-3 sm:grid-cols-2"><Range label="Requested speed (km/h)" value={speed} min={0} max={80} step={1} onChange={setSpeed}/><Range label="Ambient temperature (°C)" value={ambient} min={10} max={65} step={1} onChange={setAmbient}/></div>
 <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={charging} onChange={e=>setCharging(e.target.checked)}/>Charging (drive inhibited)</label>
 <div className="flex flex-wrap gap-2"><button type="button" className={btn} onClick={()=>setRunning(a=>!a)}>{running?'Pause':'Run 20×'}</button><button type="button" className={btn} onClick={()=>{setRunning(false);setS(p=>fleetStep(p,speed,ambient,charging,10))}}>Step 10 s</button><button type="button" className={btn} onClick={()=>{setRunning(false);setS(initialFleet)}}>Reset</button><button type="button" className={btn} onClick={()=>exportReport('fleet-telemetry',s)}>Export</button></div>
 <Stats values={[['SOC',s.soc.toFixed(2)+'%'],['Motor temperature',s.temp.toFixed(1)+' °C'],['Speed',s.speed.toFixed(0)+' km/h'],['Distance',s.distance.toFixed(2)+' km'],['Time',s.time+' s'],['Status',charging?'Charging':s.temp>=85?'Thermal stop':s.soc<=0?'Empty':'Available']]}/>
 <div className="rounded-lg border border-slate-700 p-3 text-sm"><p className="font-bold">Telemetry path</p><p className="mt-1 text-slate-300">Virtual vehicle sensors → CAN-style data → simulated gateway → application telemetry. No actual Firebase, medical data or device connection.</p></div><p className="text-xs text-slate-400">Demonstration assumptions: 12 kWh capacity, 4.5 kW charger and simplified thermal/load equations. Wheel rotation is based on simulated distance at 20×; the model is a schematic vehicle, not actual project hardware.</p></Frame>;
}
export function IrrigationStudio(){
 const pageVisible=usePageVisible();
 const [s,setS]=useState(initialIrrigation),[threshold,setThreshold]=useState(45),[evap,setEvap]=useState(.4),[auto,setAuto]=useState(true),[manual,setManual]=useState(false),[running,setRunning]=useState(false);
 useEffect(()=>{if(!pageVisible||!running)return;const timer=window.setInterval(()=>setS(p=>irrigationStep(p,threshold,evap,auto,manual,1)),250);return ()=>window.clearInterval(timer)},[running,threshold,evap,auto,manual,pageVisible]);
 return <Frame title="Smart irrigation · sensor-to-actuator lab"><StudioCanvas large><IrrigationAssembly tank={s.tank} moisture={s.moisture} pump={s.pump} time={s.time}/></StudioCanvas>
 <div className="grid gap-3 sm:grid-cols-2"><Range label="Moisture threshold (%)" value={threshold} min={15} max={80} step={1} onChange={setThreshold}/><Range label="Evaporation (%/min)" value={evap} min={0} max={3} step={.1} onChange={setEvap}/></div>
 <div className="flex flex-wrap gap-3 text-sm"><label><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/> Automatic hysteresis control</label><label><input type="checkbox" checked={manual} disabled={auto} onChange={e=>setManual(e.target.checked)}/> Manual pump request</label></div>
 <div className="flex flex-wrap gap-2"><button type="button" className={btn} onClick={()=>setRunning(a=>!a)}>{running?'Pause':'Run 4×'}</button><button type="button" className={btn} onClick={()=>{setRunning(false);setS(p=>irrigationStep(p,threshold,evap,auto,manual,1))}}>Step 1 s</button><button type="button" className={btn} onClick={()=>setS(p=>({...p,tank:60}))}>Refill virtual tank</button><button type="button" className={btn} onClick={()=>{setRunning(false);setS(initialIrrigation)}}>Reset</button><button type="button" className={btn} onClick={()=>exportReport('irrigation',s)}>Export</button></div>
 <Stats values={[['Soil moisture',s.moisture.toFixed(2)+'%'],['Tank',s.tank.toFixed(2)+' L'],['Pump',s.pump?'ON':'OFF'],['Time',s.time+' s'],['Mode',auto?'Auto':'Manual'],['Interlock',s.tank<=0?'Dry tank':'Water available']]}/>
 <p className="text-sm text-slate-300">Virtual soil sensor → gateway → threshold decision → pump relay → water flow → soil moisture feedback. Auto mode uses a 5-point hysteresis band. The dry tank prevents further simulated flow. No live LoRa/GSM or Firebase connection.</p><p className="text-xs text-slate-400">Illustrative water balance: 0.15 L/s pump and synthetic moisture/evaporation coefficient; not a validated agronomic model.</p></Frame>;
}
