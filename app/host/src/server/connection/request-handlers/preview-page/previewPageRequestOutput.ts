// The page, once it has been read, or why it can't be shown.
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class PreviewPageRequestOutput extends RequestOutput {
  readonly result: Promise<Requests['previewPage']['result']>;

  constructor(result: Promise<Requests['previewPage']['result']>) {
    super();
    this.result = result;
  }
}
