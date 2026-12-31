// How each copy in the folder is, once they've all been read.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class FloqixFolderCopiesRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['floqixFolderCopies']['result']>;

  constructor(later: Promise<Requests['floqixFolderCopies']['result']>) {
    super();
    this.later = later;
  }
}
