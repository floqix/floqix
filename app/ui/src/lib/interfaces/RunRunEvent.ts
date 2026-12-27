import type { Answer } from './Answer.ts';
import type { PermissionRequest } from './PermissionRequest.ts';
import type { RunEvent } from './RunEvent.ts';
import type { Step } from './Step.ts';

// A run the main process still has, for a chat that's starting over to take it up (see
// 'claude:replay-runs'), or one the chat is to take up as its run working now: a turn the
// chat's claude started by itself, as when a command it ran in the background ends, or a
// message that waited for such a turn, as claude starts on it. It says whether the run's
// finished, whether you've stopped what it's answering now (stopping), when claude started
// on that (turnStartedAt), its steps on it so far, what it waits on you to allow or deny
// (permissions), and its answers that the tab's conversation hasn't been saved with.
export interface RunRunEvent extends RunEvent {
  type: 'run';
  runId: string;
  finished: boolean;
  stopping: boolean;
  turnStartedAt: number;
  steps: Step[];
  permissions: PermissionRequest[];
  answers: Answer[];
}
