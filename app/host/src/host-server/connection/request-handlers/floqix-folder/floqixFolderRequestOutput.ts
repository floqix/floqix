// What the folder has copies of, once it's made and they're listed.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class FloqixFolderRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['floqixFolder']['result']>;

  constructor(later: Promise<Requests['floqixFolder']['result']>) {
    super();
    this.later = later;
  }
}
