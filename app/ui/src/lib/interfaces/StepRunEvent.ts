import type { Step } from '../bridge.ts';

// The event that tells the page of a step Claude takes in a run (see RunEvent): the run's
// ID (runId) and the step, as Claude takes it and each time it changes.
export interface StepRunEvent {
  type: 'step';
  runId: string;
  step: Step;
}
