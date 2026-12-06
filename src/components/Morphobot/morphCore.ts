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
