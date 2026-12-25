// Whether the stop drops the messages the mock claude hasn't started on.
import { ControlRequestInput } from '../controlRequestInput.main.ts';

export class InterruptControlRequestInput extends ControlRequestInput {
  readonly cancelQueued: boolean;

  constructor(given: ControlRequestInput) {
    super(given.id, given.request);
    this.cancelQueued = given.request.cancel_queued === true;
  }
}
