import type { RunEvent } from './RunEvent.ts';
import type { Step } from './Step.ts';

// A step Claude takes in the run with the ID runId, as it takes it and each time it
// changes.
export interface StepRunEvent extends RunEvent {
  type: 'step';
  runId: string;
  step: Step;
}
