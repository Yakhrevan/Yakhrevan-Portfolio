import { useViewportActivity } from '../../hooks/useViewportActivity';
import { ScrollFriendlyViewport, ScrollFriendlyOrbit } from '../ScrollFriendlyViewport';
import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import { Safe3D } from '../SafeEnv';
import type { ReactNode } from 'react';

export type Part='chassis'|'wheels'|'motors'|'controller'|'battery'|'lidar'|'caster';
const colors={metal:'#9aa9b5',frame:'#223449',blue:'#3673ad',tire:'#161c24',orange:'#f28c2e',pcb:'#237453'};
function Block({size,at,color,selected=false}: {size:[number,number,number];at:[number,number,number];color:string;selected?:boolean}){
 return <mesh position={at} castShadow receiveShadow><boxGeometry args={size}/><meshStandardMaterial color={color} metalness={.35} roughness={.48} emissive={selected?'#155e75':'#000000'} emissiveIntensity={selected ? .8 : 0}/></mesh>;
}
function Cylinder({r,h,at,color,rotation=[0,0,0],selected=false}: {r:number;h:number;at:[number,number,number];color:string;rotation?:[number,number,number];selected?:boolean}){
 return <mesh position={at} rotation={rotation} castShadow receiveShadow><cylinderGeometry args={[r,r,h,32]}/><meshStandardMaterial color={color} metalness={.35} roughness={.48} emissive={selected?'#155e75':'#000000'} emissiveIntensity={selected ? .8 : 0}/></mesh>;
}
export function MobileAssembly({left=0,right=0,explode=0,selected,variant='diff',heading=0,position=[0,0,0]}:{left?:number;right?:number;explode?:number;selected?:Part;variant?:'diff'|'amr'|'ev';heading?:number;position?:[number,number,number]}){
 const amr=variant==='amr',ev=variant==='ev',wheelZ=.24,span=amr||ev ? .34 : .18;
 const wheelR=.08,bodyY=.115;
 const wheelPairs=ev?[-.18,.18]:[0];
 return <group position={position} rotation={[0,heading,0]}>
   <Block size={[span*2,.045,.32]} at={[0,bodyY,0]} color={colors.metal} selected={selected==='chassis'}/>
   <Block size={[span*2-.025,.07,.315]} at={[0,bodyY+.055+explode*.14,0]} color={amr?'#253f54':colors.blue} selected={selected==='chassis'}/>
   {[-1,1].map(side=><group key={side}>
    {wheelPairs.map(x=><group key={x}>
      <Cylinder r={.034} h={.10} at={[x,.08,side*.15]} color={colors.metal} rotation={[Math.PI/2,0,0]} selected={selected==='motors'}/>
      <Cylinder r={.015} h={.14} at={[x,.08,side*(.18+explode*.035)]} color={colors.metal} rotation={[Math.PI/2,0,0]}/>
      <group position={[x,wheelR,side*(wheelZ+explode*.10)]} rotation={[0,0,-(side===-1?left:right)]}>
        <Cylinder r={wheelR} h={.039} at={[0,0,0]} color={colors.tire} rotation={[Math.PI/2,0,0]} selected={selected==='wheels'}/>
        <Cylinder r={.045} h={.041} at={[0,0,0]} color={colors.metal} rotation={[Math.PI/2,0,0]}/>
        {Array.from({length:6},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/3]}><Block size={[.035,.009,.045]} at={[.04,0,0]} color={colors.orange}/></group>)}
      </group>
    </group>)}
   </group>)}
   {!ev&&<group><Cylinder r={.035} h={.018} at={[-span+.05,.076,0]} color={colors.metal}/><Cylinder r={.035} h={.027} at={[-span+.05,.035,0]} color={colors.tire} rotation={[Math.PI/2,0,0]} selected={selected==='caster'}/></group>}
   <Block size={[.13,.05,.12]} at={[-.07,.20+explode*.21,0]} color="#374151" selected={selected==='battery'}/>
   <group position={[.075,.21+explode*.32,0]}>
    <Block size={[.12,.012,.16]} at={[0,0,0]} color={colors.pcb} selected={selected==='controller'}/>
    <Block size={[.043,.014,.04]} at={[0,.013,0]} color="#121826"/>
    {[-1,1].map(i=><Block key={i} size={[.022,.022,.10]} at={[i*.049,.013,0]} color={colors.metal}/>)}
   </group>
   {!ev&&<group position={[.07,.26+explode*.45,0]}><Cylinder r={.065} h={.035} at={[0,0,0]} color={colors.metal} selected={selected==='lidar'}/><Cylinder r={.055} h={.025} at={[0,.028,0]} color="#111827" selected={selected==='lidar'}/><Cylinder r={.045} h={.01} at={[0,.047,0]} color={colors.blue}/></group>}
   {amr&&<Block size={[.035,.055,.29]} at={[span,.105,0]} color={colors.orange}/>}
   {ev&&<Block size={[.25,.095,.28]} at={[-.035,.26+explode*.25,0]} color="#4b7b9f"/>}
 </group>;
}
export function StudioCanvas({children,large=false}:{children:ReactNode;large?:boolean}){
 const [view,setView]=useState(0);
 const {ref,active}=useViewportActivity<HTMLDivElement>();
 return <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-[#0e1a28]">
  <div className="absolute left-2 top-2 z-10 flex gap-1"><button type="button" className="rounded bg-slate-800 px-3 py-2 text-xs text-white" onClick={()=>setView(v=>v+1)}>Reset view</button></div>
  <div ref={ref} className={large?'h-[360px] sm:h-[440px]':'h-72 sm:h-96'}>
   <ScrollFriendlyViewport><Safe3D fallback={<p className="p-8 text-sm text-slate-200">3D unavailable. Numerical simulation controls remain usable.</p>}>
    <Canvas key={view} camera={{position:large?[4,4,4]:[.95,.7,.85],fov:46,near:.01,far:100}} dpr={[1,1.25]} frameloop={active?'demand':'never'}>
     <color attach="background" args={['#0e1a28']}/><ambientLight intensity={1.5}/><directionalLight position={[3,6,5]} intensity={2.5}/><directionalLight position={[-3,2,-4]} intensity={1.1}/>
     <Grid args={large?[6,6]:[2,2]} cellSize={large ? .5 : .1} sectionSize={large?1:.5} cellColor="#31485d" sectionColor="#4d718d" fadeDistance={large?12:4}/>
     {children}<ScrollFriendlyOrbit makeDefault target={[0,.15,0]} minDistance={.35} maxDistance={large?16:5}/>
    </Canvas>
   </Safe3D></ScrollFriendlyViewport>
  </div>
 </div>;
}
export function IrrigationAssembly({tank,moisture,pump,time}:{tank:number;moisture:number;pump:boolean;time:number}){
 const drops=useMemo(()=>Array.from({length:7},(_,i)=>i),[]);
 return <group>
  <Block size={[3,.14,2]} at={[0,.07,0]} color={moisture>45?'#3e4131':'#755438'}/>
  <mesh position={[-1,.53,-.55]}><boxGeometry args={[.6,.8,.6]}/><meshStandardMaterial color="#385b70" transparent opacity={.25} depthWrite={false}/></mesh>
  {tank>0&&<mesh position={[-1,.14+.35*tank/60,-.55]}><boxGeometry args={[.54,.7*tank/60,.54]}/><meshStandardMaterial color="#38bdf8" transparent opacity={.65}/></mesh>}
  <Cylinder r={.10} h={.27} at={[-.55,.26,-.55]} color={pump?'#29a36b':'#475569'} rotation={[0,0,Math.PI/2]}/>
  <Block size={[2,.035,.045]} at={[.37,.23,-.55]} color="#7893a5"/>
  {[-.3,.3,.9].map(x=><group key={x}><Block size={[.035,.035,1.15]} at={[x,.23,.02]} color="#7893a5"/>
   {[-.4,0,.4].map(z=><group key={z} position={[x,.14,z]}><Cylinder r={.025} h={.22} at={[0,.11,0]} color="#479b50"/>
    {[-1,1].map(side=><mesh key={side} position={[side*.045,.16,0]} rotation={[0,0,side*-.65]} scale={[1,.35,.6]}><sphereGeometry args={[.08,12,8]}/><meshStandardMaterial color="#39924f"/></mesh>)}
   </group>)}
   {pump&&drops.map(i=><mesh key={i} position={[x,.18+((i+time)%3)*.018,-.5+((i*.16+time*.07)%1.1)]}><sphereGeometry args={[.018,8,8]}/><meshStandardMaterial color="#38bdf8" emissive="#0e7490"/></mesh>)}
  </group>)}
  <Block size={[.12,.4,.14]} at={[1.25,.30,.55]} color={colors.pcb}/>
  <Cylinder r={.012} h={.32} at={[1.25,.22,.55]} color={colors.metal}/>
 </group>;
}
