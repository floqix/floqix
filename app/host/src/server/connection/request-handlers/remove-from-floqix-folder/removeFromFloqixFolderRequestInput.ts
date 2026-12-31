// The project's folder, the ID of the app that asks, and the IDs of the copies to delete.
import { RequestInput } from '../requestInput.ts';

export class RemoveFromFloqixFolderRequestInput extends RequestInput {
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
