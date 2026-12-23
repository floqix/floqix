import type { ToolLoad } from './ToolLoad.ts';

// A stretch of what Claude does in the demos' made-up chat (see PerformanceSimulation):
// the model working (claude), a tool running (tool), Claude waiting for you to allow a
// tool (wait), or Claude done and waiting for your next message (idle). label says it as
// the chat's working row would, such as "Running npm test", and seconds is how long it
// lasts. A tool that starts processes says what they take (load).
export interface WorkPhase {
  kind: 'claude' | 'tool' | 'wait' | 'idle';
  label: string;
  seconds: number;
  load?: ToolLoad;
}
