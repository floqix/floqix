import { SetupStepState } from './setupStepState.ts';

// A step under way.
export class RunningStepState extends SetupStepState {
  readonly text = 'running';
  readonly titleClass = 'font-medium text-foreground';
}
