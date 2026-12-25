// The name of the process that the installer runs as.
import { MockRequestInput } from '../mockRequestInput.main.ts';

export class InstallMockRequestInput extends MockRequestInput {
  readonly process: string;

  constructor(given: MockRequestInput) {
    super(given.method, given.params, given.claude);
    this.process = given.params.process ?? '';
  }
}
