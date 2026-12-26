// The folder the fork worked in.
import { RequestInput } from '../requestInput.ts';

export class RemoveWorktreeRequestInput extends RequestInput {
  readonly folder: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
  }
}
