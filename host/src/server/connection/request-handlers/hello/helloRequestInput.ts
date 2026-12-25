// The version of the protocol the app speaks, and the kind of host it expects, if it says.
import { RequestInput } from '../requestInput.ts';

export class HelloRequestInput extends RequestInput {
  readonly protocol: number;
  readonly kind: string | undefined;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.protocol = given.params.count('protocol', 0);
    this.kind = given.params.textIfAny('kind');
  }
}
