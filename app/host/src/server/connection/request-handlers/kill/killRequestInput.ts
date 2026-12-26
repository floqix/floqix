// The process, and the signal to send it, if one is given.
import type { Signal } from '../../../../protocol.ts';
import { RequestInput } from '../requestInput.ts';

export class KillRequestInput extends RequestInput {
  readonly process: string;
  readonly signal: Signal | undefined;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.signal = given.params.signal();
  }
}
