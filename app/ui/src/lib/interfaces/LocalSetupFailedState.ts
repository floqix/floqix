import type { LocalSetupFailure } from './LocalSetupFailure.ts';

// Where setting up the app's container on the local machine ends when something keeps it from
// going on (see LocalSetupState): failed, with what kept it (see LocalSetupFailure).
export interface LocalSetupFailedState extends LocalSetupFailure {
  step: 'failed';
}
