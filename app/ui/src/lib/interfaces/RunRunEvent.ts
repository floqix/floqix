import type { Answer, Step } from '../bridge.ts';
import type { PermissionRequest } from './PermissionRequest.ts';

// The event that gives the page a run the main process has, for the chat to take up (see
// RunEvent): the run's ID (runId), whether it's finished, whether you've stopped what it's
// answering now (stopping), when claude started on that (turnStartedAt, a Date.now()
// time), its steps on it so far, what it waits on you to allow or deny (permissions), and
// its answers that the tab's conversation hasn't been saved with.
export interface RunRunEvent {
  type: 'run';
  runId: string;
  finished: boolean;
  stopping: boolean;
  turnStartedAt: number;
  steps: Step[];
  permissions: PermissionRequest[];
  answers: Answer[];
}
