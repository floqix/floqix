// Nothing to answer, after which the claude, or the installer, ends.
import type { MockHostProcess } from '../../interfaces/MockHostProcess.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class KillMockRequestOutput extends MockRequestOutput {
  private readonly running?: MockHostProcess;

  constructor(running?: MockHostProcess) {
    super();
    this.running = running;
  }

  override afterReply() {
    this.running?.kill();
  }
}
