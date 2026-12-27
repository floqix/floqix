import type { SetupStep } from '../../../../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../../../../lib/setup-step-state/setupStepStates.ts';
import { InPlaceUpdateState } from './inPlaceUpdateState.ts';

// The host server has installed version, and is restarting. It may have found a version that
// came out since the app read the latest, so the step says which it was.
export class RestartingHostServer extends InPlaceUpdateState {
  readonly version: string;

  constructor(version: string) {
    super();
    this.version = version;
  }

  installStep(): SetupStep {
    return { id: 'install', state: SetupStepStates.DONE, title: `Installed version ${this.version}` };
  }

  restartStep(name: string, overdue: boolean): SetupStep {
    if (overdue) return { id: 'restart', state: SetupStepStates.NEEDS_INPUT, title: `Still no answer from ${name}`, fix: 'The app keeps trying.' };
    return { id: 'restart', state: SetupStepStates.RUNNING, title: 'Restarting the host server' };
  }
}
