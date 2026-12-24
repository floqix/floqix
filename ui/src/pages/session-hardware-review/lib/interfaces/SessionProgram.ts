import type { Load } from './Load.ts';
import type { SessionProcess } from './SessionProcess.ts';

// A program the session started, with the processes under it: a command that an agent
// runs, an MCP server, or claude itself. What tells it apart (key), what it's for in
// Claude's words (name), its command line (line), when it started and ended, in seconds
// on the simulation's clock, the most it has taken (peak), what it took at each reading
// kept, the oldest first (history), nothing while it wasn't running, and its processes.
export interface SessionProgram {
  key: string;
  name: string;
  line: string;
  startedAt: number;
  endedAt?: number;
  peak: Load;
  history: readonly Load[];
  processes: readonly SessionProcess[];
}
