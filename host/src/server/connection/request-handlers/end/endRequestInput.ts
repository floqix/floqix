// The process, and the sequence number of its input's end.
import { RequestInput } from '../requestInput.ts';

export class EndRequestInput extends RequestInput {
  readonly process: string;
  readonly input: number;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.input = given.params.count('input', 1);
  }
}
