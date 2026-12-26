// A render of a part of the app (id, as its Profiler names it, such as 'sidebar' or
// 'conversation:3'), as React reports it: when React started on it (at, a
// performance.now() time) and how long it took (ms).
export interface Render {
  id: string;
  at: number;
  ms: number;
}
