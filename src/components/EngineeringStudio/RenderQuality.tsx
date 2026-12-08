import {useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {useFrame,useThree} from '@react-three/fiber';
import {initialBudget,QUALITY_BUDGET,updateBudget} from './renderBudget';
import type {QualityMode,QualityLevel,BudgetState} from './renderBudget';

export function useRenderBudget(){
 const [mode,setMode]=useState<QualityMode>('auto');
 const [level,setLevel]=useState<QualityLevel>('balanced');
 const onLevel=useCallback((value:QualityLevel)=>setLevel(value),[]);
 const effective=mode==='auto'?level:mode;
 return {mode,setMode,effective,budget:QUALITY_BUDGET[effective],onLevel};
}
export function QualitySelector({mode,effective,onChange}:{mode:QualityMode;effective:QualityLevel;onChange:(m:QualityMode)=>void}){
 return <label className="absolute bottom-12 right-2 z-20 flex items-center gap-2 rounded-md border border-slate-600 bg-slate-900 px-2 py-1 text-xs text-white">3D quality
  <select aria-label="3D rendering quality" className="rounded bg-slate-800 p-1" value={mode} onChange={e=>onChange(e.target.value as QualityMode)}>
   <option value="auto">Auto ({effective})</option><option value="low">Performance</option><option value="balanced">Balanced</option><option value="high">High</option>
  </select>
 </label>;
}
/** For continuously rendered canvases only: demand-rendered frames are not a valid FPS sample. */
export function AdaptiveFrameMonitor({active,mode,onLevel}:{active:boolean;mode:QualityMode;onLevel:(v:QualityLevel)=>void}){
 const state=useRef<BudgetState>({...initialBudget}),samples=useRef<number[]>([]);
 useEffect(()=>{samples.current=[];state.current={...initialBudget};if(mode==='auto')onLevel('balanced')},[active,mode,onLevel]);
 useFrame((_,delta)=>{
  if(!active||mode!=='auto'||!Number.isFinite(delta)||delta<=0)return;
  // Drop resume/suspension discontinuities; use p75 to resist isolated stalls.
  if(delta>.5){samples.current=[];return;}
  samples.current.push(delta*1000);
  if(samples.current.length<45)return;
  const sorted=samples.current.sort((a,b)=>a-b);samples.current=[];
  const next=updateBudget(state.current,sorted[Math.floor(sorted.length*.75)]);
  if(next.level!==state.current.level)onLevel(next.level);
  state.current=next;
 });
 return null;
}

/** Synchronize the actual drawing buffer with the requested quality, even after initial Canvas configuration. */
export function ApplyRenderQuality({dpr}:{dpr:number}){
 const setDpr=useThree(s=>s.setDpr),invalidate=useThree(s=>s.invalidate),gl=useThree(s=>s.gl),size=useThree(s=>s.size);
 useLayoutEffect(()=>{
  setDpr(dpr);
  if(Math.abs(gl.getPixelRatio()-dpr)>0.001){gl.setPixelRatio(dpr);gl.setSize(size.width,size.height,false);}
  invalidate();
 },[dpr,setDpr,invalidate,gl,size.width,size.height]);
 return null;
}
