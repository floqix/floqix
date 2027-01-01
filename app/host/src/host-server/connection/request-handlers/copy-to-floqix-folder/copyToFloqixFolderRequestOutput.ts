// Nothing to answer but that the copies are written, once they are.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class CopyToFloqixFolderRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['copyToFloqixFolder']['result']>;

  constructor(later: Promise<Requests['copyToFloqixFolder']['result']>) {
    super();
    this.later = later;
  }
}
