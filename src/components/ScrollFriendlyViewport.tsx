import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type ComponentProps } from 'react';
import { OrbitControls } from '@react-three/drei';
const Interaction = createContext(false);
export function ScrollFriendlyViewport({children}:{children:ReactNode}){
 const [enabled,setEnabled]=useState(false);
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!enabled)return;
  const el=ref.current;
  const release=()=>setEnabled(false);
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape')release()};
  const outside=(e:PointerEvent)=>{if(el&&!el.contains(e.target as Node))release()};
  const hidden=()=>{if(document.hidden)release()};
  window.addEventListener('keydown',key);
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('visibilitychange',hidden);
  const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)release()});
  if(el)observer?.observe(el);
  return()=>{window.removeEventListener('keydown',key);document.removeEventListener('pointerdown',outside,true);document.removeEventListener('visibilitychange',hidden);observer?.disconnect()};
 },[enabled]);
 return <div ref={ref} className="relative h-full w-full" data-orbit-interactive={enabled?'true':'false'}>
  <div className="h-full w-full" style={{pointerEvents:enabled?'auto':'none'}}>
   <Interaction.Provider value={enabled}>{children}</Interaction.Provider>
  </div>
  <button type="button" aria-pressed={enabled} className="absolute right-2 top-2 z-20 rounded-md border border-slate-500 bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-sm" onClick={()=>setEnabled(v=>!v)}>{enabled?'Release 3D controls':'Enable 3D controls'}</button>
 </div>;
}
export function ScrollFriendlyOrbit(props:ComponentProps<typeof OrbitControls>){
 const enabled=useContext(Interaction);
 return <OrbitControls {...props} enabled={enabled} enableZoom={enabled&&props.enableZoom!==false} autoRotate={enabled&&props.autoRotate} />;
}
