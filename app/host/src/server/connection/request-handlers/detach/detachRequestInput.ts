// The process to stop following.
import { RequestInput } from '../requestInput.ts';

export class DetachRequestInput extends RequestInput {
  readonly process: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
  }
}
