// The folder the project is to work in.
import { RequestInput } from '../requestInput.ts';

export class CheckFolderRequestInput extends RequestInput {
  readonly folder: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
  }
}
