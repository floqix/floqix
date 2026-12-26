import type { Step } from '../../../lib/bridge.ts';

// The steps Claude has taken on what it's answering, as the chat keeps them while it works.
export class StepList {
  // The steps so far (steps) with step, which claude sent as it took it or as it changed, in
  // the place of the one with its ID, or added at the end.
  static withStep(steps: Step[], step: Step) {
    const index = steps.findIndex((each) => each.id === step.id);
    return index < 0 ? [...steps, step] : steps.with(index, step);
  }
}
