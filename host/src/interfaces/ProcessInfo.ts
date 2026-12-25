import type { Exit } from './Exit.ts';
import type { ProcessState } from './ProcessState.ts';

// A process as list gives it: its name, the arguments claude was started with, none for
// its installer, and the folder it was started in, when it started (an ISO date), where it
// has got to, and how it ended, once it has.
export interface ProcessInfo extends ProcessState {
  process: string;
  args: string[];
  cwd: string;
  startedAt: string;
  exit?: Exit;
}
