// Where the installer has got to, having just started, its input ended. It installs Claude Code
// just after this has been sent.
import type { MockClaudeInstaller } from '../../mockClaudeInstaller.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class InstallMockRequestOutput extends MockRequestOutput {
  private readonly installer: MockClaudeInstaller;

  constructor(installer: MockClaudeInstaller) {
    super({ result: { seq: 0, input: 1, running: true } });
    this.installer = installer;
  }

  override afterReply() {
    void this.installer.run();
  }
}
