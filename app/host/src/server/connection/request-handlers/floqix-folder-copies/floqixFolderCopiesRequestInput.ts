// The project's folder, the ID of the app that asks, and the IDs of the copies to look at.
import { RequestInput } from '../requestInput.ts';

export class FloqixFolderCopiesRequestInput extends RequestInput {
  readonly folder: string;
  readonly app: string;
  readonly ids: string[];

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.app = given.params.text('app');
    this.ids = given.params.texts('ids');
  }
}
