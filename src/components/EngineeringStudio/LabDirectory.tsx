import { ArrowUpRight, Box, CircuitBoard, Radio } from 'lucide-react';
const labs=[
 {id:'lab',title:'Robot mechanics',summary:'Inspect the articulated robot, camera and animation controls.',icon:Box},
 {id:'can-lab',title:'CAN engineering',summary:'Frame construction, arbitration, CAN FD and fault confinement.',icon:CircuitBoard},
 {id:'protocol-lab',title:'Embedded communication',summary:'UART, SPI, I2C, USB, networking, DDS and motor-control experiments.',icon:Radio}
] as const;
export function LabDirectory(){
 return <section id="engineering" aria-labelledby="engineering-title" className="border-t border-slate-200 bg-white py-12 sm:py-16">
  <div className="container-x">
   <div className="grid items-end gap-4 md:grid-cols-[1fr_0.8fr]">
    <div><p className="font-mono text-xs font-bold uppercase tracking-widest text-brand-blue">Engineering workspace / 03 groups</p>
    <h2 id="engineering-title" className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">Learn by inspecting the system.</h2></div>
    <p className="max-w-lg text-sm leading-relaxed text-brand-slate">Choose a browser-local experiment. Labs open on demand, so the portfolio stays light while you browse. Simulation results are not physical hardware measurements.</p>
   </div>
   <div className="mt-7 border-y border-slate-200 divide-y divide-slate-200">
    {labs.map(({id,title,summary,icon:Icon},i)=><a key={id} href={'#'+id} className="group grid min-h-20 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 py-4 text-brand-navy transition-colors hover:bg-slate-50 sm:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)_auto] sm:px-2">
     <span className="font-mono text-xs text-brand-slate">0{i+1}</span><span className="flex items-center gap-3 font-bold"><Icon className="h-5 w-5 shrink-0 text-brand-blue" aria-hidden="true"/>{title}</span>
     <span className="col-start-2 row-start-2 text-sm leading-relaxed text-brand-slate sm:col-start-3 sm:row-start-1">{summary}</span>
     <ArrowUpRight className="col-start-3 row-start-1 h-5 w-5 text-brand-blue sm:col-start-4" aria-hidden="true"/>
    </a>)}
   </div>
  </div>
 </section>;
}
