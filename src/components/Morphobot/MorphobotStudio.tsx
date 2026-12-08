import {usePageVisible} from '../../hooks/usePageVisible';
import {useViewportActivity} from '../../hooks/useViewportActivity';
import { ScrollFriendlyViewport, ScrollFriendlyOrbit } from '../ScrollFriendlyViewport';
import { LocalCadViewer } from './LocalCadViewer';
import { useEffect, useReducer, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import { Safe3D } from '../SafeEnv';
import { armAngle, initialMorph, morphReducer, createMorphMission, missionTick } from './morphCore';
import type { MorphState, MorphMission } from './morphCore';

function Ring({ side, z, state, rotorAngle }: { side: -1 | 1; z: number; state: MorphState; rotorAngle: number }) {
  const wheelSpin = state.travel / 0.54;
  return <group position={[side * (0.39 + 0.23 * state.progress), 0.16, z]} rotation={[0, 0, armAngle(state.progress, side)]}>
    <mesh position={[side * 0.29, 0, 0]}><boxGeometry args={[0.58,0.12,0.18]}/><meshStandardMaterial color="#25374a" metalness={0.55} roughness={0.45}/></mesh>
    <group position={[side * 0.64, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <group rotation={[0,0,wheelSpin]}>
        <mesh><torusGeometry args={[0.54,0.045,16,96]}/><meshStandardMaterial color="#1a2635" metalness={0.2} roughness={0.8}/></mesh>
        {[-1,1].map(face=><mesh key={face} position={[0,0,face*.028]}><torusGeometry args={[.50,.018,8,64]}/><meshStandardMaterial color="#3b77bf" metalness={.65} roughness={.28}/></mesh>)}
        {Array.from({length:24},(_,i)=><group key={'tread'+i} rotation={[0,0,i*Math.PI/12]}><mesh position={[.557,0,0]}><boxGeometry args={[.05,.028,.085]}/><meshStandardMaterial color="#141c26" roughness={.9}/></mesh></group>)} 
        {Array.from({length:3}, (_, i) => <group key={i} rotation={[0,0,i*Math.PI*2/3]}><mesh position={[0.27,0,0]}><boxGeometry args={[0.54,0.065,0.045]}/><meshStandardMaterial color="#245db5"/></mesh></group>)}
      </group>
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.11,0.11,0.15,32]}/><meshStandardMaterial color="#a4acb8" metalness={0.8} roughness={0.3}/></mesh>
      {Array.from({length:8},(_,i)=><mesh key={'bolt'+i} position={[Math.cos(i*Math.PI/4)*.081,Math.sin(i*Math.PI/4)*.081,.081]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.012,.012,.018,6]}/><meshStandardMaterial color="#273142" metalness={.8}/></mesh>)}
      <group position={[0,0,0.1]} rotation={[0,0, state.mode === 'flight' ? rotorAngle : 0]}>
        {[0,1,2].map(i=><group key={i} rotation={[0,0,i*Math.PI*2/3]}><mesh position={[0.22,0,0]}><boxGeometry args={[0.42,0.095,0.025]}/><meshStandardMaterial color="#24272d"/></mesh></group>)}
      </group>
    </group>
  </group>;
}
function Robot({ state, exploded, rotorAngle }: { state: MorphState; exploded: boolean; rotorAngle: number }) {
  const spread = exploded ? 0.35 : 0;
  return <group position={[0,0.45 + state.altitude,state.travel]}>
    <mesh><boxGeometry args={[0.75,0.28,1.32]}/><meshStandardMaterial color="#252932" metalness={0.4}/></mesh>
    {([-1,1] as const).map(side=><mesh key={side} position={[side*(0.39+spread),0.18,0]}><boxGeometry args={[0.07,0.55,1.3]}/><meshStandardMaterial color="#343c48" metalness={0.45}/></mesh>)}
    <mesh position={[0,-0.18-spread,0.05]}><boxGeometry args={[0.46,0.17,0.68]}/><meshStandardMaterial color="#4b5563"/></mesh>
    <mesh position={[0,0.29+spread,-0.24]}><boxGeometry args={[0.44,0.06,0.44]}/><meshStandardMaterial color="#22664a"/></mesh>
    <mesh position={[0,0.34+spread,-0.24]}><boxGeometry args={[0.15,0.04,0.15]}/><meshStandardMaterial color="#1f2937"/></mesh>
    {[-1,1].map(side=><group key={'detail'+side}>
      {[-.48,.48].map(z=><mesh key={z} position={[side*.42,.41,z]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.025,.025,.028,6]}/><meshStandardMaterial color="#b3beca" metalness={.8}/></mesh>)}
      <mesh position={[side*.43,.27,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.115,.115,.042,32]}/><meshStandardMaterial color="#8b99a6" metalness={.7}/></mesh>
      <group position={[side*.43,.295,0]} rotation={[0,state.progress*Math.PI*side,0]}>{Array.from({length:16},(_,i)=><group key={i} rotation={[0,i*Math.PI/8,0]}><mesh position={[.12,0,0]}><boxGeometry args={[.035,.035,.026]}/><meshStandardMaterial color="#9aa9b6" metalness={.7}/></mesh></group>)}</group>
    </group>)}
    {Array.from({length:6},(_,i)=><mesh key={'pin'+i} position={[.19,.34+spread,-.42+i*.05]}><boxGeometry args={[.025,.018,.012]}/><meshStandardMaterial color="#c6a04b" metalness={.75}/></mesh>)}
    <mesh position={[0,0.12,0.73+spread]}><boxGeometry args={[0.7,0.15,0.13]}/><meshStandardMaterial color="#245db5"/></mesh>
    {[-0.21,0,0.21].map(x=><mesh key={x} position={[x,0.12,0.805+spread]}><sphereGeometry args={[0.05,16,12]}/><meshStandardMaterial color="#0f172a" roughness={0.1}/></mesh>)}
    {([-1,1] as const).map(side=><group key={side}>
      <mesh position={[side*0.42,0.25+spread,0]}><boxGeometry args={[0.18,0.16,0.26]}/><meshStandardMaterial color="#b33a32"/></mesh>
      {[-0.64,0.64].map(z=><Ring key={z} side={side} z={z} state={state} rotorAngle={rotorAngle}/>)}
    </group>)}
  </group>;
}
export function MorphobotStudio({ groundStation = false }: { groundStation?: boolean }) {
  const {ref,active}=useViewportActivity<HTMLDivElement>();
  const pageVisible=usePageVisible();
  const [manualState, dispatch] = useReducer(morphReducer, initialMorph);
  const [mission,setMission]=useState<MorphMission|null>(null);
  const [missionRunning,setMissionRunning]=useState(false);
  const state=mission?.robot??manualState;
  useEffect(()=>{if(!pageVisible||!missionRunning)return;const timer=window.setInterval(()=>setMission(m=>m?missionTick(m):m),100);return()=>window.clearInterval(timer)},[missionRunning,pageVisible]);
  useEffect(()=>{if(mission?.phase==='complete')setMissionRunning(false)},[mission?.phase]);
  const [exploded,setExploded] = useState(false);
  const [playing,setPlaying] = useState(false);
  const [direction,setDirection] = useState<1|-1>(1);
  const [selected,setSelected] = useState('mechanical');
  const [flow,setFlow] = useState<'command'|'telemetry'|'video'>('command');
  const [flowStep,setFlowStep] = useState(0);
  const [flowPlaying,setFlowPlaying] = useState(false);
  const flows = {
    command: ['Operator UI','WebSocket relay','ROS 2 bridge','Virtual controller','Virtual actuator'],
    telemetry: ['Virtual sensor','ROS 2 bridge','WebSocket relay','Operator UI'],
    video: ['Virtual camera','Media conversion','WebRTC peer','Operator video']
  };
  const stages = flows[flow];
  useEffect(()=>{
    if(!pageVisible||!flowPlaying) return;
    const timer=window.setInterval(()=>setFlowStep(v=>Math.min(v+1,stages.length-1)),650);
    return ()=>window.clearInterval(timer);
  },[flowPlaying,stages.length,pageVisible]);
  useEffect(()=>{if(flowStep===stages.length-1) setFlowPlaying(false)},[flowStep,stages.length]);
  useEffect(()=>{
    if(!pageVisible||!playing) return;
    const id=window.setInterval(()=>dispatch({type:'transform',progress:state.progress+direction*0.025}),60);
    return ()=>window.clearInterval(id);
  },[playing,direction,state.progress,pageVisible]);
  useEffect(()=>{if (playing && (state.altitude > 0 || (direction===1 && state.progress===1) || (direction===-1 && state.progress===0))) setPlaying(false)},[playing,direction,state.progress,state.altitude]);
  const details: Record<string,string> = {
    mechanical:'Illustrative dual side-arm mechanism, four circular wheel/rotor assemblies, servo-actuated transformation, central electronics and forward camera. Geometry and clearances are not calibrated.',
    embedded:'An STM32 actuator-control layer and a flight controller are documented in the original project. This lab does not send motor, servo or flight commands.',
    ros:'The source documents ROS 2 and RTAB-Map. This demonstration models a command-to-telemetry path without running ROS 2, SLAM or MAVROS.',
    network:'WebSocket carries commands and telemetry; WebRTC carries video. The simulated flow below is local and does not establish a network connection.'
  };
  return <section aria-label="Morphobot virtual engineering lab" className="mt-12 rounded-2xl border border-slate-700 bg-slate-950 p-4 text-slate-100 sm:p-6">
    <p className="font-mono text-xs uppercase tracking-widest text-sky-400">Engineering studio / Virtual simulation</p>
    <h2 className="mt-2 text-2xl font-bold">{groundStation ? 'Morphobot ground station lab' : 'Morphobot transformation lab'}</h2>
    <p className="mt-2 text-sm text-slate-300">Original design-inspired procedural geometry. Not an exact CAD model, validated flight simulation or hardware connection.</p>
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div ref={ref} className="h-80 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 sm:h-96">
        <ScrollFriendlyViewport><Safe3D fallback={<div className="flex h-full items-center justify-center p-6 text-center">3D unavailable. Transformation controls and telemetry remain usable below.</div>}>
          <Canvas camera={{position:[4,3,4],fov:45}} dpr={[1,1.25]} frameloop={active?'demand':'never'}>
            <ambientLight intensity={1.1}/><directionalLight position={[3,6,4]} intensity={2}/>
            <Grid args={[10,10]} cellSize={0.25} sectionSize={1} cellColor="#334155" sectionColor="#64748b" fadeDistance={10}/>
            <Robot state={state} exploded={exploded} rotorAngle={mission?mission.elapsed*20:state.altitude*8}/>{mission&&<mesh position={[0,.25,0]}><boxGeometry args={[2.2,.5,.3]}/><meshStandardMaterial color="#a45b37" roughness={.8}/></mesh>}<ScrollFriendlyOrbit makeDefault minDistance={2} maxDistance={10}/>
          </Canvas>
        </Safe3D></ScrollFriendlyViewport>
      </div>
      <div className="space-y-4 rounded-xl border border-slate-700 p-4">
        <div className="space-y-2 border-b border-slate-700 pb-3"><p className="text-sm font-bold">Obstacle mission</p><button type="button" className="w-full rounded bg-sky-700 p-2 text-sm" onClick={()=>{setPlaying(false);setExploded(false);setMission(createMorphMission());setMissionRunning(true)}}>Start autonomous demo</button>{mission&&<><button type="button" className="w-full rounded border border-slate-600 p-2 text-sm" disabled={mission.phase==='complete'} onClick={()=>setMissionRunning(v=>!v)}>{missionRunning?'Pause mission':'Resume mission'}</button><button type="button" className="w-full rounded border border-slate-600 p-2 text-sm" onClick={()=>{setMissionRunning(false);setMission(null);dispatch({type:'reset'})}}>Return to manual</button><p className="text-xs text-sky-300" role="status">{mission.phase} · {mission.elapsed.toFixed(1)} simulated s</p></>}</div>
        <fieldset disabled={mission!==null} className="space-y-4 disabled:opacity-60">
        <label className="block text-sm">Transformation: {Math.round(state.progress*100)}%
          <input className="mt-2 w-full accent-sky-400" type="range" min="0" max="1" step="0.01" value={state.progress} disabled={state.altitude>0} onChange={e=>{setPlaying(false);dispatch({type:'transform',progress:Number(e.target.value)})}}/>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={state.altitude>0} onClick={()=>{setDirection(-1);setPlaying(true)}} className="rounded border border-slate-600 p-2 text-sm disabled:opacity-40">Rover mode</button>
          <button type="button" disabled={state.altitude>0} onClick={()=>{setDirection(1);setPlaying(true)}} className="rounded border border-slate-600 p-2 text-sm disabled:opacity-40">Flight mode</button>
          <button type="button" onClick={()=>setPlaying(false)} className="rounded border border-slate-600 p-2 text-sm">Pause</button>
          <button type="button" onClick={()=>setExploded(v=>!v)} aria-pressed={exploded} className="rounded border border-slate-600 p-2 text-sm">{exploded?'Assemble':'Inspect parts'}</button>
        </div>
        <label className="block text-sm">Virtual altitude: {state.altitude.toFixed(2)} units
          <input className="mt-2 w-full accent-sky-400" type="range" min="0" max="2" step="0.05" value={state.altitude} disabled={state.mode!=='flight'} onChange={e=>dispatch({type:'altitude',altitude:Number(e.target.value)})}/>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={state.mode!=='rover'} className="rounded border border-slate-600 p-2 text-sm disabled:opacity-40" onClick={()=>dispatch({type:'drive',distance:-0.1})}>Reverse</button>
          <button type="button" disabled={state.mode!=='rover'} className="rounded border border-slate-600 p-2 text-sm disabled:opacity-40" onClick={()=>dispatch({type:'drive',distance:0.1})}>Forward</button>
        </div>
        <button type="button" className="w-full rounded bg-sky-700 p-2 text-sm font-bold" onClick={()=>{setPlaying(false);setExploded(false);dispatch({type:'reset'})}}>Reset simulation</button>
        <dl className="grid grid-cols-2 gap-2 font-mono text-xs"><dt>Mode</dt><dd>{state.mode}</dd><dt>Travel</dt><dd>{state.travel.toFixed(2)} units</dd><dt>Interlock</dt><dd>{state.altitude>0?'Airborne lock':'Grounded'}</dd></dl></fieldset>
      </div>
    </div>
    <div className="mt-5 flex flex-wrap gap-2">{Object.keys(details).map(key=><button type="button" key={key} aria-pressed={selected===key} className={'rounded border px-3 py-2 text-sm capitalize '+(selected===key?'border-sky-400 bg-sky-950':'border-slate-700')} onClick={()=>setSelected(key)}>{key}</button>)}</div>
    <p className="mt-3 text-sm text-slate-300">{details[selected]}</p>
    <LocalCadViewer />
    <h3 className="mt-5 font-bold">Command and telemetry architecture</h3>
    <div className="mt-3 flex flex-wrap gap-2">
      {(['command','telemetry','video'] as const).map(mode=><button key={mode} type="button" aria-pressed={flow===mode} onClick={()=>{setFlow(mode);setFlowStep(0);setFlowPlaying(false)}} className={'rounded border p-2 text-xs capitalize '+(flow===mode?'border-sky-400':'border-slate-700')}>{mode}</button>)}
      <button type="button" onClick={()=>{setFlowStep(0);setFlowPlaying(true)}} className="rounded bg-sky-700 p-2 text-xs font-bold">Play packet</button>
      <button type="button" onClick={()=>{setFlowPlaying(false);setFlowStep(v=>Math.min(v+1,stages.length-1))}} disabled={flowStep===stages.length-1} className="rounded border border-slate-600 p-2 text-xs disabled:opacity-40">Next hop</button>
      <button type="button" onClick={()=>setFlowPlaying(false)} className="rounded border border-slate-600 p-2 text-xs">Pause packet</button>
    </div>
    <ol className="mt-3 grid gap-2 sm:grid-cols-5">{stages.map((stage,i)=><li key={stage} aria-current={i===flowStep?'step':undefined} className={'rounded border p-3 text-xs '+(i===flowStep?'border-sky-400 bg-sky-900':i<flowStep?'border-emerald-700':'border-slate-700')}><span className="block text-sky-400">{i===flowStep?'PACKET HERE':i<flowStep?'DELIVERED':'HOP '+(i+1)}</span>{stage}</li>)}</ol>
    <div className="mt-3 rounded bg-slate-900 p-3 font-mono text-xs" role="status">{flowStep===stages.length-1?'Illustrative delivery complete':stages[flowStep]+' → '+stages[flowStep+1]} | {flow==='video'?'Simulated media path':flow==='command'?'Simulated command path':'Simulated telemetry path'}</div>
    <p className="mt-3 text-xs text-slate-400">Educational architecture only. No live video, physical hardware, credentials or network endpoint is included. Mechanical motion and the autonomous obstacle sequence are normalized and not flight-dynamics or safety validated.</p>
  </section>;
}
