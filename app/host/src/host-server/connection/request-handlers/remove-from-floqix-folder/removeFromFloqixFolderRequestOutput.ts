// Nothing to answer but that the copies are gone, once they are.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class RemoveFromFloqixFolderRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['removeFromFloqixFolder']['result']>;

  constructor(later: Promise<Requests['removeFromFloqixFolder']['result']>) {
    super();
    this.later = later;
  }
}
