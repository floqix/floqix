// Nothing to answer, after which claude ends.
import type { MockClaudeAuth } from '../../mockClaudeAuth.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class KillMockRequestOutput extends MockRequestOutput {
  private readonly claude: MockClaudeAuth;

  constructor(claude: MockClaudeAuth) {
    super();
    this.claude = claude;
  }

  override afterReply() {
    this.claude.kill();
  }
}
