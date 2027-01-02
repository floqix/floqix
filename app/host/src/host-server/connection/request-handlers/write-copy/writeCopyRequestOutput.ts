// Nothing to answer but that the copy is written, once it is.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class WriteCopyRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['writeCopy']['result']>;

  constructor(later: Promise<Requests['writeCopy']['result']>) {
    super();
    this.later = later;
  }
}
