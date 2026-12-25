// The version of the protocol the app speaks.
import { RequestInput } from '../requestInput.ts';

export class HelloRequestInput extends RequestInput {
  readonly protocol: number;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.protocol = given.params.count('protocol', 0);
  }
}
