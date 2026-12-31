// The process, as it started.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class StartRequestOutput extends RequestOutput {
  readonly result: Requests['start']['result'];

  constructor(result: Requests['start']['result']) {
    super();
    this.result = result;
  }
}
