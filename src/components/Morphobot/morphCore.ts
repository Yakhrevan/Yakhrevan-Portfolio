export type Mode = 'rover' | 'transform' | 'flight';
export interface MorphState { mode: Mode; progress: number; altitude: number; travel: number; }
export const initialMorph: MorphState = { mode: 'rover', progress: 0, altitude: 0, travel: 0 };
export type MorphAction = { type: 'transform'; progress: number } | { type: 'altitude'; altitude: number } | { type: 'drive'; distance: number } | { type: 'reset' };
export function morphReducer(state: MorphState, action: MorphAction): MorphState {
  if (action.type === 'reset') return { ...initialMorph };
  if (action.type === 'transform') {
    if (state.altitude > 0 || !Number.isFinite(action.progress)) return state;
    const progress = Math.max(0, Math.min(1, action.progress));
    return { ...state, progress, mode: progress === 0 ? 'rover' : progress === 1 ? 'flight' : 'transform' };
  }
  if (action.type === 'altitude') {
    if (state.mode !== 'flight' || !Number.isFinite(action.altitude)) return state;
    return { ...state, altitude: Math.max(0, Math.min(2, action.altitude)) };
  }
  if (state.mode !== 'rover' || !Number.isFinite(action.distance)) return state;
  return { ...state, travel: Math.max(-1.25, Math.min(1.25, state.travel + action.distance)) };
}
// Normalized illustrative geometry, not measured CAD angles or controller commands.
export function armAngle(progress: number, side: -1 | 1): number {
  return side * Math.PI * Math.max(0, Math.min(1, progress)) / 2;
}

export type MissionPhase='approach'|'transform-out'|'takeoff'|'cross'|'land'|'transform-in'|'resume'|'complete';
export interface MorphMission {robot:MorphState;phase:MissionPhase;elapsed:number}
export const createMorphMission=():MorphMission=>({robot:{...initialMorph,travel:-2.2},phase:'approach',elapsed:0});
export function missionTick(s:MorphMission):MorphMission{
 if(s.phase==='complete')return s;
 let robot={...s.robot},phase:MissionPhase=s.phase;
 const increment=.05;
 switch(s.phase){
  case 'approach': robot.travel=Math.min(-1.55,robot.travel+increment);if(robot.travel>=-1.55)phase='transform-out';break;
  case 'transform-out': robot=morphReducer(robot,{type:'transform',progress:Math.min(1,robot.progress+.04)});if(robot.progress===1)phase='takeoff';break;
  case 'takeoff': robot=morphReducer(robot,{type:'altitude',altitude:Math.min(1.4,robot.altitude+increment)});if(robot.altitude>=1.4)phase='cross';break;
  case 'cross': robot.travel=Math.min(1.55,robot.travel+increment);if(robot.travel>=1.55)phase='land';break;
  case 'land': robot=morphReducer(robot,{type:'altitude',altitude:Math.max(0,robot.altitude-increment)});if(robot.altitude===0)phase='transform-in';break;
  case 'transform-in': robot=morphReducer(robot,{type:'transform',progress:Math.max(0,robot.progress-.04)});if(robot.progress===0)phase='resume';break;
  case 'resume': robot.travel=Math.min(2.2,robot.travel+increment);if(robot.travel>=2.2)phase='complete';break;
 }
 return {robot,phase,elapsed:s.elapsed+.1};
}
