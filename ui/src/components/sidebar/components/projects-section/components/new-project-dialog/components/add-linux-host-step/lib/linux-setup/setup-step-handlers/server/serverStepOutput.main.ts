// The host server's files are installed: whether the server that's running started before.
import { SetupStepOutput, type StepEnd } from '../setupStepOutput.main.ts';

export class ServerStepOutput extends SetupStepOutput {
  constructor(end: StepEnd, serverIsOutdated: boolean) {
    super(end, { serverIsOutdated });
  }
}
