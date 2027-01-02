// The copies that aren't there, once all of them have been looked for.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class MissingCopiesRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['missingCopies']['result']>;

  constructor(later: Promise<Requests['missingCopies']['result']>) {
    super();
    this.later = later;
  }
}
