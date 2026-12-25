// Nothing to answer, after which the claude, or the installer, ends.
import type { MockClaudeAuth } from '../../mockClaudeAuth.main.ts';
import type { MockClaudeInstaller } from '../../mockClaudeInstaller.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class KillMockRequestOutput extends MockRequestOutput {
  private readonly running: MockClaudeAuth | MockClaudeInstaller | undefined;

  constructor(running: MockClaudeAuth | MockClaudeInstaller | undefined) {
    super();
    this.running = running;
  }

  override afterReply() {
    this.running?.kill();
  }
}
