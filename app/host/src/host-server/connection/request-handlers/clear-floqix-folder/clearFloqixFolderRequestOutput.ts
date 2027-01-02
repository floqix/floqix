// Nothing to answer but that the app's copies are gone, once they are.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class ClearFloqixFolderRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['clearFloqixFolder']['result']>;

  constructor(later: Promise<Requests['clearFloqixFolder']['result']>) {
    super();
    this.later = later;
  }
}
