// The app's public key, and its nonce.
import { RequestInput } from '../requestInput.ts';

export class PairRequestInput extends RequestInput {
  readonly key: string;
  readonly nonce: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.key = given.params.text('key');
    this.nonce = given.params.text('nonce');
  }
}
