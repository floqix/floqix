// The page's file.
import { RequestInput } from '../requestInput.ts';

export class PreviewPageRequestInput extends RequestInput {
  readonly file: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.file = given.params.text('file');
  }
}
