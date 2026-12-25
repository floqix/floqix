// The process, and the page it opens.
import { RequestInput } from '../requestInput.ts';

export class OpenLinkRequestInput extends RequestInput {
  readonly process: string;
  readonly url: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.url = given.params.text('url');
  }
}
