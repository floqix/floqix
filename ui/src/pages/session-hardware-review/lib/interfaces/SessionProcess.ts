import type { Load } from './Load.ts';

// A process the system runs for the session, under one of its programs (see
// SessionProgram): its process ID (pid), the program it runs (name), such as
// node, what it's there for (detail), such as "test worker", and what it took at each
// reading kept, the oldest first (history), nothing while it wasn't running.
export interface SessionProcess {
  pid: number;
  name: string;
  detail: string;
  history: readonly Load[];
}
