// The host can run Claude Code: its architecture, as it names it.
import { SetupStepOutput } from '../setupStepOutput.main.ts';

export class SystemStepOutput extends SetupStepOutput {
  constructor(arch: string | undefined) {
    super('done', { arch });
  }
}
