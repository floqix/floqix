// The process's response, once it has come.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class VisitRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['visit']['result']>;

  constructor(result: Promise<Requests['visit']['result']>) {
    super();
    this.result = result;
  }
}
