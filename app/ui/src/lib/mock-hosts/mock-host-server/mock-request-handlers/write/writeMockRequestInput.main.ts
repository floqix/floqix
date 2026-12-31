// The claude, and what to write to it.
import type { MockHostClaude } from '../../mock-host-claude/mockHostClaude.main.ts';
import { MockRequestInput, type MockClaudeRequestInput } from '../mockRequestInput.main.ts';

export class WriteMockRequestInput extends MockRequestInput {
  override readonly claude: MockHostClaude;
  readonly data: string;

  constructor(given: MockClaudeRequestInput) {
    super(given.method, given.params, given.claude);
    this.claude = given.claude;
    this.data = given.params.data ?? '';
  }
}
