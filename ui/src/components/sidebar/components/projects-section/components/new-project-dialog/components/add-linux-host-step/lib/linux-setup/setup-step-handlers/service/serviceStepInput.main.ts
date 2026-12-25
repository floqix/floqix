// The host's address, how to reach it, the user there, and whether the server that's running
// there is older than its files.
import { SetupStepInput } from '../setupStepInput.main.ts';

export class ServiceStepInput extends SetupStepInput {
  readonly address: string;
  readonly reach: string;
  readonly user: string;
  readonly serverIsOutdated: boolean;

  constructor(given: SetupStepInput) {
    super(given.id, given.request, given.findings);
    this.address = given.request.address;
    this.reach = given.findings.reach;
    this.user = given.findings.user;
    this.serverIsOutdated = given.findings.serverIsOutdated;
  }
}
