// The project's folder, and the ID of the app that asks.
import { RequestInput } from '../requestInput.ts';

export class ClearFloqixFolderRequestInput extends RequestInput {
  readonly folder: string;
  readonly app: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.folder = given.params.folder();
    this.app = given.params.text('app');
  }
}
