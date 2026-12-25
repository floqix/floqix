// The host server runs: what the page adds the host with.
import { SetupStepOutput } from '../setupStepOutput.main.ts';

export class ServiceStepOutput extends SetupStepOutput {
  constructor(reach: string, user: string) {
    super('done', { host: { reach, user } });
  }
}
