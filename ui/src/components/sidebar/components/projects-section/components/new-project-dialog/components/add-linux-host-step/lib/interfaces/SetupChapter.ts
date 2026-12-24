import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';
import type { SetupChapterId } from '../hostSetupSteps.ts';
import type { SetupStep } from './SetupStep.ts';

// One of the three chapters a host's setup is told in (see HostSetupChapters): its
// steps, where it has got to, the step it's on, and how long it has taken.
export interface SetupChapter {
  id: SetupChapterId;
  // From its steps: failed, waiting on you or running while one of them is; done, or
  // done with a warning, once all are; pending before any starts.
  state: SetupStepState;
  steps: SetupStep[];
  // The step that's running, waiting on you or failed, or null while none is.
  current: SetupStep | null;
  // How long its steps took, or have taken so far, in seconds, or null before any
  // started.
  elapsed: number | null;
}
