// The page, once it has been read, or why it can't be shown.
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class PreviewPageRequestOutput extends RequestOutput {
  readonly later: Promise<Requests['previewPage']['result']>;

  constructor(later: Promise<Requests['previewPage']['result']>) {
    super();
    this.later = later;
  }
}
