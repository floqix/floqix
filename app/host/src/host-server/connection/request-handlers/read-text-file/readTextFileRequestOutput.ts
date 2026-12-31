// What the file holds, once it has been read, or why that can't be said.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class ReadTextFileRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['readTextFile']['result']>;

  constructor(later: Promise<Requests['readTextFile']['result']>) {
    super();
    this.later = later;
  }
}
