// Nothing to answer, after which claude's input ends.
import type { MockHostClaude } from '../../mock-host-claude/mockHostClaude.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class EndMockRequestOutput extends MockRequestOutput {
  private readonly claude: MockHostClaude;

  constructor(claude: MockHostClaude) {
    super();
    this.claude = claude;
  }

  override afterReply() {
    this.claude.end();
  }
}
