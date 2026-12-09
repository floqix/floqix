import type { Step } from '../bridge.ts';
import type { ForkPoint } from './ForkPoint.ts';

// Claude's reply, with how long it worked on it (workedMs), when it came (at), the
// answer's ID (answerId, see Answer), the steps it took on the way, and where the
// conversation can be forked at it (forkPoint), which a reply from before forks, or one
// Claude wrote nothing for, such as a slash command's, doesn't have.
export interface ClaudeMessage {
  role: 'claude';
  text: string;
  at: number;
  workedMs: number;
  answerId: string;
  steps?: Step[];
  forkPoint?: ForkPoint;
  restored?: boolean;
  files?: undefined;
  runId?: undefined;
  steerId?: undefined;
}
