// The claude, and the URL to go to.
import type { MockClaudeAuth } from '../../mockClaudeAuth.main.ts';
import { MockRequestInput, type MockClaudeRequestInput } from '../mockRequestInput.main.ts';

export class VisitMockRequestInput extends MockRequestInput {
  override readonly claude: MockClaudeAuth;
  readonly url: string;

  constructor(given: MockClaudeRequestInput) {
    super(given.method, given.params, given.claude);
    this.claude = given.claude;
    this.url = given.params.url ?? '';
  }
}
