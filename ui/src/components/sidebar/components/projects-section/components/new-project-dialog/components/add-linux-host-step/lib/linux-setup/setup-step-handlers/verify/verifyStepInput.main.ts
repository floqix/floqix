// The host's address, and the pairing code that the app's command wrote on it.
import { SetupStepInput } from '../setupStepInput.main.ts';

export class VerifyStepInput extends SetupStepInput {
  readonly address: string;
  readonly code: string;

  constructor(given: SetupStepInput) {
    super(given.id, given.request, given.findings);
    this.address = given.request.address;
    this.code = given.request.code;
  }
}
