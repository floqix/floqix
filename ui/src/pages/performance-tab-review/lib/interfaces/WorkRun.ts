import type { WorkPhase } from './WorkPhase.ts';

// Readings in a row with Claude doing the same kind of thing (kind) on the same answer
// (answer, its number, if any), for the timeline's strip: the first and last reading's
// places in the list of readings (from and to).
export interface WorkRun {
  kind: WorkPhase['kind'];
  answer?: number;
  from: number;
  to: number;
}
