// The process, and the signal to send it, if one is given, one of Protocol.SIGNALS.
import { RequestInput } from '../requestInput.ts';

export class KillRequestInput extends RequestInput {
  readonly process: string;
  readonly signal?: NodeJS.Signals;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.signal = given.params.signal();
  }
}
