// What's at the folder, once it has been looked at.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class CheckFolderRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['checkFolder']['result']>;

  constructor(later: Promise<Requests['checkFolder']['result']>) {
    super();
    this.later = later;
  }
}
