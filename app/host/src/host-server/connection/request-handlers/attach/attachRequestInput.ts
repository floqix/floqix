// The process to follow, and the sequence number of the last of its events the app has.
import { RequestInput } from '../requestInput.ts';

export class AttachRequestInput extends RequestInput {
  readonly process: string;
  readonly after: number;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.after = given.params.count('after', 0);
  }
}
