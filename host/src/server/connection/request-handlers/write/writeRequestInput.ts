// The process, the input's sequence number, and what to write.
import { RequestInput } from '../requestInput.ts';

export class WriteRequestInput extends RequestInput {
  readonly process: string;
  readonly input: number;
  readonly data: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.input = given.params.count('input', 1);
    this.data = given.params.text('data');
  }
}
