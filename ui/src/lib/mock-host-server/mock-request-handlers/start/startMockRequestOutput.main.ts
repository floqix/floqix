// Where the claude has got to, having just started, and whether it hands on the pages it opens
// (handsLinksOn). It does what it was started for just after this has been sent.
import type { MockClaudeAuth } from '../../mockClaudeAuth.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class StartMockRequestOutput extends MockRequestOutput {
  private readonly claude: MockClaudeAuth;
  private readonly args: string[];
  private readonly handsLinksOn: boolean;

  constructor(claude: MockClaudeAuth, args: string[], handsLinksOn: boolean) {
    super({ result: { seq: 0, input: 0, running: true, ...(handsLinksOn ? { links: true } : {}) } });
    this.claude = claude;
    this.args = args;
    this.handsLinksOn = handsLinksOn;
  }

  override afterReply() {
    this.claude.start(this.args, this.handsLinksOn);
  }
}
