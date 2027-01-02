// Where the claude has got to, having just started, and whether it hands on the pages it opens
// (handsLinksOn). It does what it was started for just after this has been sent.
import type { MockHostClaude } from '../../mock-host-claude/mockHostClaude.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class StartMockRequestOutput extends MockRequestOutput {
  private readonly claude: MockHostClaude;
  private readonly args: string[];
  private readonly handsLinksOn: boolean;

  constructor(claude: MockHostClaude, args: string[], handsLinksOn: boolean) {
    super({ result: { seq: 0, input: 0, running: true, ...(handsLinksOn ? { links: true } : {}) } });
    this.claude = claude;
    this.args = args;
    this.handsLinksOn = handsLinksOn;
  }

  override afterReply() {
    this.claude.start(this.args, this.handsLinksOn);
  }
}
