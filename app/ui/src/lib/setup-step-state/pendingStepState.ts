import { SetupStepState } from './setupStepState.ts';

// A step that hasn't started.
export class PendingStepState extends SetupStepState {
  readonly text = 'pending';
  readonly titleClass = 'text-muted-foreground';
}
