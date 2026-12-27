// The file, as Claude's tool call names it, and the folder Claude works in, if it was given one.
import { RequestInput } from '../requestInput.ts';

export class ReadTextFileRequestInput extends RequestInput {
  readonly file: string;
  readonly folder: string | undefined;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.file = given.params.text('file');
    this.folder = given.params.folderIfAny();
  }
}
