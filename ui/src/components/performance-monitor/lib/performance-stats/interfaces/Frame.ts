// A long animation frame, as pagePerformance.ts measures it (LongAnimationFrame there):
// when it started, its time in ms, and the code that ran in it.
export interface Frame {
  at: number;
  ms: number;
  scripts: { invoker: string; fn: string; file: string; source: string; ms: number; forcedLayout: number }[];
}
