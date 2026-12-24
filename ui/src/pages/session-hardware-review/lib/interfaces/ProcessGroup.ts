import type { Load } from './Load.ts';
import type { SessionProcess } from './SessionProcess.ts';

// Processes of one program that a list shows on one line (see ProcessGroups): what tells
// the group apart (key); the program they all run (name) and what they're there for
// (detail), or neither, for the small ones of any kind that only help the rest; what they
// take between them (load); and each of them with what it takes (processes).
export interface ProcessGroup {
  key: string;
  name?: string;
  detail?: string;
  load: Load;
  processes: readonly { process: SessionProcess; load: Load }[];
}
