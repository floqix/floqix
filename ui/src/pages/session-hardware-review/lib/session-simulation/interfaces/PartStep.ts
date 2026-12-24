import type { ProgramScript } from './ProgramScript.ts';

// A step of what a simulated agent does: for so many seconds, it runs a command (program),
// or, without one, thinks, reads and edits, running so many commands that end too soon to
// measure (short).
export interface PartStep {
  seconds: number;
  program?: ProgramScript;
  short?: number;
}
