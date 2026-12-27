// What the file holds, once it has been read, or why that can't be said.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class ReadTextFileRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['readTextFile']['result']>;

  constructor(result: Promise<Requests['readTextFile']['result']>) {
    super();
    this.result = result;
  }
}
