// Nothing to answer, after which claude reads what was written.
import type { MockClaudeAuth } from '../../mockClaudeAuth.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class WriteMockRequestOutput extends MockRequestOutput {
  private readonly claude: MockClaudeAuth;
  private readonly data: string;

  constructor(claude: MockClaudeAuth, data: string) {
    super();
    this.claude = claude;
    this.data = data;
  }

  override afterReply() {
    this.claude.write(this.data);
  }
}
