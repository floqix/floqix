// The process, the input's sequence number, what to write, and whether that's a message to
// Claude.
import { RequestInput } from '../requestInput.ts';

export class WriteRequestInput extends RequestInput {
  readonly process: string;
  readonly input: number;
  readonly data: string;
  readonly message: boolean;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.input = given.params.count('input', 1);
    this.data = given.params.text('data');
    this.message = given.params.flag('message');
  }
}
