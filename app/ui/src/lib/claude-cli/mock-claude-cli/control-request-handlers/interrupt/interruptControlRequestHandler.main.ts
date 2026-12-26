// Stops the turn under way (see stop in MockClaudeCli), which answers the request as the turn
// ends.
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';
import { InterruptControlRequestInput } from './interruptControlRequestInput.main.ts';

export class InterruptControlRequestHandler extends ControlRequestHandler {
  private readonly stop: (id: string, cancelQueued: boolean) => void;

  constructor(stop: (id: string, cancelQueued: boolean) => void) {
    super();
    this.stop = stop;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'interrupt';
  }

  handle(given: ControlRequestInput) {
    const { id, cancelQueued } = new InterruptControlRequestInput(given);
    this.stop(id, cancelQueued);
    return new ControlRequestOutput(undefined);
  }
}
