// A step Claude took, or one that changed, in the run working now. One of any other run is passed
// over.
import type { StepRunEvent, RunEvent } from '@/lib/bridge';
import { RunEventHandler } from '../runEventHandler';

export class StepRunEventHandler extends RunEventHandler<StepRunEvent> {
  isMatch(given: RunEvent): given is StepRunEvent {
    return given.type === 'step';
  }

  handle(given: StepRunEvent) {
    if (this.chat.isUnderWay(given.runId)) this.chat.showStep(given.step);
  }
}
