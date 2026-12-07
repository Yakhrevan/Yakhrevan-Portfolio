import { createContext, useContext, useState, type ReactNode, type ComponentProps } from 'react';
import { OrbitControls } from '@react-three/drei';
const Interaction = createContext(false);
export function ScrollFriendlyViewport({children}:{children:ReactNode}){
 const [enabled,setEnabled]=useState(false);
 return <div className="relative h-full w-full" data-orbit-interactive={enabled?'true':'false'} onKeyDown={e=>{if(e.key==='Escape')setEnabled(false)}}>
  <Interaction.Provider value={enabled}>{children}</Interaction.Provider>
  <button type="button" aria-pressed={enabled} className="absolute right-2 top-2 z-20 rounded-md border border-slate-500 bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-sm" onClick={()=>setEnabled(v=>!v)}>{enabled?'Release 3D controls':'Enable 3D controls'}</button>
 </div>;
}
export function ScrollFriendlyOrbit(props:ComponentProps<typeof OrbitControls>){
 const enabled=useContext(Interaction);
 return <OrbitControls {...props} enabled={enabled} enableZoom={enabled&&props.enableZoom!==false} />;
}
