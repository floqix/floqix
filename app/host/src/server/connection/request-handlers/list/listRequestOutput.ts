// The processes, the oldest first.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class ListRequestOutput extends RequestOutput {
  readonly result: Requests['list']['result'];

  constructor(result: Requests['list']['result']) {
    super();
    this.result = result;
  }
}
