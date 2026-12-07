import { useState, type ReactNode } from 'react';
interface DeferredSectionProps { id: string; children: ReactNode; placeholder: ReactNode; }
/** Large interactive labs load only on explicit request, keeping navigation stable. */
export function DeferredSection({ id, children }: DeferredSectionProps) {
 const [open,setOpen]=useState(false);
 const title=id==='lab'?'Robot Lab':id==='can-lab'?'CAN Lab':'Protocol Lab';
 return <div id={id} className="scroll-mt-20">
  <div className="bg-slate-950 px-5 py-6 text-slate-100">
   <div className="container-x flex flex-wrap items-center justify-between gap-3">
    <div><p className="text-xs font-mono uppercase tracking-widest text-sky-300">Interactive engineering</p><h2 className="text-xl font-bold">{title}</h2><p className="mt-1 text-sm text-slate-400">{open?'Closing the lab resets its local experiment.':'Open when you want to experiment; browsing stays lightweight.'}</p></div>
    <button type="button" aria-expanded={open} aria-controls={id+'-content'} onClick={()=>setOpen(v=>!v)} className="rounded-lg bg-sky-700 px-4 py-3 text-sm font-bold text-white">{open?'Close':'Open'} {title}</button>
   </div>
  </div>
  <div id={id+'-content'}>{open?children:null}</div>
 </div>;
}
