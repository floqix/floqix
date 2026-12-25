// What's at the folder, once it has been looked at.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class CheckFolderRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['checkFolder']['result']>;

  constructor(result: Promise<Requests['checkFolder']['result']>) {
    super();
    this.result = result;
  }
}
