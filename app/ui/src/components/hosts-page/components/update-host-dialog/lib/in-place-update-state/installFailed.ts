import type { SetupStep } from '../../../../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../../../../lib/setup-step-state/setupStepStates.ts';
import { InPlaceUpdateState } from './inPlaceUpdateState.ts';

// The host server couldn't install the version, with why, in a sentence (problem).
export class InstallFailed extends InPlaceUpdateState {
  readonly problem: string;

  constructor(problem: string) {
    super();
    this.problem = problem;
  }

  isFailed() {
    return true;
  }

  installStep(latest: string): SetupStep {
    return { id: 'install', state: SetupStepStates.FAILED, title: `Couldn't install version ${latest}`, fix: this.problem };
  }
}
