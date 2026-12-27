import { SetupStepState } from './setupStepState.ts';

// A step that stopped on a problem.
export class FailedStepState extends SetupStepState {
  readonly text = 'failed';
  readonly titleClass = 'font-medium text-destructive-heading';
}
