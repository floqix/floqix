// Back-to-back tool calls, drawn as one run (see StepRun). It keeps its first step's ID as
// its key, so it stays the same element as more steps join it.
import type { ToolStep } from '@/lib/bridge';
import { StepLabels } from '../step-labels/stepLabels';
import { TurnItem } from './turnItem';

export class RunTurnItem extends TurnItem {
  readonly steps: ToolStep[];

  constructor(first: ToolStep) {
    super(first.id);
    this.steps = [first];
  }

  // A run stays in view when it holds a call that failed.
  staysInView() {
    return this.steps.some(StepLabels.isFailedCall);
  }
}
