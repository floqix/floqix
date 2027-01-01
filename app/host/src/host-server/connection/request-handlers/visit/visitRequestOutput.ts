// The process's response, once it has come.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class VisitRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['visit']['result']>;

  constructor(later: Promise<Requests['visit']['result']>) {
    super();
    this.later = later;
  }
}
