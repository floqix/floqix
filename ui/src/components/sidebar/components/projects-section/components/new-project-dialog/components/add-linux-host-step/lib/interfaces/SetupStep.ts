import type { LinuxSetupStep } from '../../../../../../../../../../lib/bridge.ts';
import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';
import type { SetupStepId } from '../hostSetupSteps.ts';

// A step of setting up a Linux host, as Add a host shows it: one the main process runs, as it
// says it is, or signing in to Claude (see HostSetupSteps.signIn), which may wait on the user;
// with how long it took, or has taken so far, in seconds (elapsed).
export interface SetupStep extends Omit<LinuxSetupStep, 'id' | 'state'> {
  id: SetupStepId;
  state: SetupStepState;
  elapsed: number;
}
