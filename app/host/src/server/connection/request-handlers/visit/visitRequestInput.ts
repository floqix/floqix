// The process, and the URL to go to.
import { RequestInput } from '../requestInput.ts';

export class VisitRequestInput extends RequestInput {
  readonly process: string;
  readonly url: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
    this.url = given.params.text('url');
  }
}
