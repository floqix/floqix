// The address and port to reach the host at.
import { SetupStepInput } from '../setupStepInput.main.ts';

export class ReachStepInput extends SetupStepInput {
  readonly address: string;
  readonly port: number;

  constructor(given: SetupStepInput) {
    super(given.id, given.request, given.findings);
    this.address = given.request.address;
    this.port = given.request.port;
  }
}
