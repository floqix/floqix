// The proof of the pairing code.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class PairRequestOutput extends RequestOutput {
  readonly result: Requests['pair']['result'];

  constructor(result: Requests['pair']['result']) {
    super();
    this.result = result;
  }
}
