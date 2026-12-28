import type { SetupStep } from '../../../../../../lib/interfaces/SetupStep.ts';
import { SetupStepStates } from '../../../../../../lib/setup-step-state/setupStepStates.ts';
import { InPlaceUpdateState } from './inPlaceUpdateState.ts';

// The host server is installing the latest version.
export class InstallingVersion extends InPlaceUpdateState {
  installStep(latest: string): SetupStep {
    return { id: 'install', state: SetupStepStates.RUNNING, title: `Installing version ${latest}` };
  }
}
