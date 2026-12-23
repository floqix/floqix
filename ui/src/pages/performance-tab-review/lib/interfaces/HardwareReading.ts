import type { WorkPhase } from './WorkPhase.ts';

// One reading of what the demos' made-up session takes from the computer, every 2 s, as
// the Performance page reads: when, in seconds since the chat opened (at); how busy the
// session's processes were, claude and everything under it, as a share of the whole
// computer, in percent (sessionCpu), the memory they held, in bytes, and how many there
// were; the whole computer's CPU and memory in use; and what Claude was doing then (kind),
// as the chat's working row said it (doing), on which answer, if any (answer, its number).
export interface HardwareReading {
  at: number;
  sessionCpu: number;
  sessionMemory: number;
  sessionProcesses: number;
  computerCpu: number;
  computerMemory: number;
  kind: WorkPhase['kind'];
  doing: string;
  answer?: number;
}
