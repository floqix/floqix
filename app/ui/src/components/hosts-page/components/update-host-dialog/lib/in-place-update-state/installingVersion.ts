import type { SetupStep } from '../../../../../../lib/interfaces/SetupStep.ts';
import { InPlaceUpdateState } from './inPlaceUpdateState.ts';

// The host server is installing the latest version.
export class InstallingVersion extends InPlaceUpdateState {
  installStep(latest: string): SetupStep {
    return { id: 'install', state: 'running', title: `Installing version ${latest}` };
  }
}
