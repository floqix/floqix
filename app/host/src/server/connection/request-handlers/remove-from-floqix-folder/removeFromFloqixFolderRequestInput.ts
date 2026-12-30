// The project's folder, and the IDs of the copies to delete.
import { RequestInput } from '../requestInput.ts';

export class RemoveFromFloqixFolderRequestInput extends RequestInput {
  readonly folder: string;
  readonly ids: string[];

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.ids = given.params.texts('ids');
  }
}
