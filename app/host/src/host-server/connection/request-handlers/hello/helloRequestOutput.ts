// The version of the protocol the server speaks, the server's own version, and whether it can
// update itself.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class HelloRequestOutput extends RequestOutput {
  readonly result: Requests['hello']['result'];

  constructor(result: Requests['hello']['result']) {
    super();
    this.result = result;
  }
}
