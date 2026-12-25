// The host's address, and its architecture.
import { SetupStepInput } from '../setupStepInput.main.ts';

export class NodeStepInput extends SetupStepInput {
  readonly address: string;
  readonly arch: string | undefined;

  constructor(given: SetupStepInput) {
    super(given.id, given.request, given.findings);
    this.address = given.request.address;
    this.arch = given.findings.arch;
  }
}
