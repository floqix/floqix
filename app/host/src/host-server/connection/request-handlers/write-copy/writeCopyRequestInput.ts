// The copy to write.
import type { FolderCopy } from '../../../../protocol/interfaces/FolderCopy.ts';
import { RequestInput } from '../requestInput.ts';

export class WriteCopyRequestInput extends RequestInput {
  readonly copy: FolderCopy;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.copy = given.params.folderCopy();
  }
}
