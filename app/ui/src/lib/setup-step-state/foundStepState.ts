import { SetupStepState } from './setupStepState.ts';

// A step that found what it's for already there, which needed nothing done.
export class FoundStepState extends SetupStepState {
  readonly text = 'found';
  readonly titleClass = 'text-foreground';
}
