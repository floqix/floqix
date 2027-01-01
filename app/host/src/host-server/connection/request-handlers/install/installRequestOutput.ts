// The installer's process, as it started.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class InstallRequestOutput extends RequestOutput {
  readonly result: Requests['install']['result'];

  constructor(result: Requests['install']['result']) {
    super();
    this.result = result;
  }
}
