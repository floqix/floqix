import { SetupStepState } from './setupStepState.ts';

// A step that waits on you.
export class NeedsInputStepState extends SetupStepState {
  readonly text = 'needs';
  readonly titleClass = 'font-medium text-needs-input';
}
