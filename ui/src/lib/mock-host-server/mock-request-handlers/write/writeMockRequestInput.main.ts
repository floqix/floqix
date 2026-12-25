// The claude, and what to write to it.
import type { MockClaudeAuth } from '../../mockClaudeAuth.main.ts';
import { MockRequestInput, type MockClaudeRequestInput } from '../mockRequestInput.main.ts';

export class WriteMockRequestInput extends MockRequestInput {
  override readonly claude: MockClaudeAuth;
  readonly data: string;

  constructor(given: MockClaudeRequestInput) {
    super(given.method, given.params, given.claude);
    this.claude = given.claude;
    this.data = given.params.data ?? '';
  }
}
