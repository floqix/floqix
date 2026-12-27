import { SetupStepState } from './setupStepState.ts';

// A step that's done.
export class DoneStepState extends SetupStepState {
  readonly text = 'done';
  readonly titleClass = 'text-foreground';
}
