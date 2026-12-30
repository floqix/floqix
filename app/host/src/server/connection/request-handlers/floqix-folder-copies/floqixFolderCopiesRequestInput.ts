// The project's folder, and the IDs of the copies to look at.
import { RequestInput } from '../requestInput.ts';

export class FloqixFolderCopiesRequestInput extends RequestInput {
  readonly folder: string;
  readonly ids: string[];

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.ids = given.params.texts('ids');
  }
}
