// Nothing to answer, after which claude reads what was written.
import type { MockHostClaude } from '../../mock-host-claude/mockHostClaude.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class WriteMockRequestOutput extends MockRequestOutput {
  private readonly claude: MockHostClaude;
  private readonly data: string;

  constructor(claude: MockHostClaude, data: string) {
    super();
    this.claude = claude;
    this.data = data;
  }

  override afterReply() {
    this.claude.write(this.data);
  }
}
