import { useSyncExternalStore } from 'react';
function subscribe(notify:()=>void){
 document.addEventListener('visibilitychange',notify);
 return()=>document.removeEventListener('visibilitychange',notify);
}
const snapshot=()=>!document.hidden;
/** Pause simulation clocks in a hidden tab without catching up missed ticks. */
export function usePageVisible(){return useSyncExternalStore(subscribe,snapshot,()=>true);}
