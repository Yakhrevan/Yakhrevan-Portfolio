export type QualityLevel='low'|'balanced'|'high';
export type QualityMode='auto'|QualityLevel;
export const QUALITY_LEVELS:QualityLevel[]=['low','balanced','high'];
export const QUALITY_BUDGET={
 low:{dpr:0.75,shadows:false,shadowMap:512,contact:false},
 balanced:{dpr:1,shadows:true,shadowMap:512,contact:false},
 high:{dpr:1.5,shadows:true,shadowMap:1024,contact:true}
} as const;
export type BudgetState={level:QualityLevel;slowWindows:number;fastWindows:number};
export const initialBudget:BudgetState={level:'balanced',slowWindows:0,fastWindows:0};
/** One observation per non-overlapping sample window. Use hysteresis to avoid oscillation. */
export function updateBudget(state:BudgetState,frameMs:number):BudgetState{
 if(!Number.isFinite(frameMs)||frameMs<=0)return state;
 const slow=frameMs>27,fast=frameMs<19;
 const slowWindows=slow?state.slowWindows+1:0,fastWindows=fast?state.fastWindows+1:0;
 const i=QUALITY_LEVELS.indexOf(state.level);
 if(slowWindows>=2&&i>0)return {level:QUALITY_LEVELS[i-1],slowWindows:0,fastWindows:0};
 if(fastWindows>=4&&i<2)return {level:QUALITY_LEVELS[i+1],slowWindows:0,fastWindows:0};
 return {level:state.level,slowWindows:Math.min(slowWindows,2),fastWindows:Math.min(fastWindows,4)};
}
