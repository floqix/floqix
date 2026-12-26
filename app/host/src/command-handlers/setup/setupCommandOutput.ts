// The host is set up. Setup fails with a SetupProblem when it can't be.
import { CommandOutput } from '../commandOutput.ts';

export class SetupCommandOutput extends CommandOutput {
  constructor() {
    super(0);
  }
}
