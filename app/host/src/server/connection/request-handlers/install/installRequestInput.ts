// The name of the process that the installer runs as.
import { RequestInput } from '../requestInput.ts';

export class InstallRequestInput extends RequestInput {
  readonly process: string;

  constructor(given: RequestInput) {
    super(given.method, given.params);
    this.process = given.params.text('process');
  }
}
