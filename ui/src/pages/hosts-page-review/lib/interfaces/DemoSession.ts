import type { SessionState } from '../../../../lib/sessionStates.ts';

// A session on a host of the review's demos: its name, the project it's in, what Claude is
// doing in it, and how much of the host's memory it uses, in GB.
export interface DemoSession {
  id: number;
  name: string;
  project: string;
  state: SessionState;
  memory: number;
}
