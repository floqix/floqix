import type { Step } from '../bridge.ts';
import type { ForkPoint } from './ForkPoint.ts';

// Where you stopped Claude before it answered, with how long it worked first, the steps
// it took (see stop in ClaudeInput.tsx), and where the conversation can be forked after
// it (forkPoint), which a stop from before stopped turns could be forked, or one that
// came before claude started, doesn't have.
export interface StoppedMessage {
  role: 'stopped';
  workedMs: number;
  answerId: string;
  steps?: Step[];
  forkPoint?: ForkPoint;
  restored?: boolean;
  text?: undefined;
  at?: undefined;
  files?: undefined;
  runId?: undefined;
  steerId?: undefined;
}
