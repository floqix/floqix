// The process to forget.
import { RequestInput } from '../requestInput.ts';

export class ForgetRequestInput extends RequestInput {
  readonly process: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
  }
}
