import { DoneStepState } from './doneStepState.ts';
import { FailedStepState } from './failedStepState.ts';
import { FoundStepState } from './foundStepState.ts';
import { NeedsInputStepState } from './needsInputStepState.ts';
import { PendingStepState } from './pendingStepState.ts';
import { RunningStepState } from './runningStepState.ts';

// Every state a step of setting a host up can be in (see SetupStepState), one of each, which
// a step and a check of a host (see HostFinding) take theirs from. Node runs it too, for the
// tests, and finds our files by their paths, with .ts.
export class SetupStepStates {
  static readonly PENDING = new PendingStepState();
  static readonly RUNNING = new RunningStepState();
  static readonly DONE = new DoneStepState();
  static readonly FOUND = new FoundStepState();
  static readonly NEEDS_INPUT = new NeedsInputStepState();
  static readonly FAILED = new FailedStepState();
}
