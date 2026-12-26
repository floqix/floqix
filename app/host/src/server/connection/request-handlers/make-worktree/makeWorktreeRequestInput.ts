// The folder of the session that was forked.
import { RequestInput } from '../requestInput.ts';

export class MakeWorktreeRequestInput extends RequestInput {
  readonly folder: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
  }
}
