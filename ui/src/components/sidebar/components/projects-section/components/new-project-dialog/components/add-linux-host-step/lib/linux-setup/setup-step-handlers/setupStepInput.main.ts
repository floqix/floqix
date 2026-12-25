// What a step of a Linux host's setup is given, as every step's handler gets it: which step it
// is, the host to set up, as the page asked for it, and what the steps before it found. Each
// step's own input extends it with what that step needs of them.
import type { LinuxSetupStepId, PairingRequest } from '../../../../../../../../../../../lib/bridge.ts';
import type { SetupFindings } from './SetupFindings.main.ts';

export class SetupStepInput {
  readonly id: LinuxSetupStepId;
  readonly request: PairingRequest;
  readonly findings: SetupFindings;

  constructor(id: LinuxSetupStepId, request: PairingRequest, findings: SetupFindings) {
    this.id = id;
    this.request = request;
    this.findings = findings;
  }
}
