// Ends a claude.
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockClaudeRequestInput, MockRequestInput } from '../mockRequestInput.main.ts';
import { KillMockRequestOutput } from './killMockRequestOutput.main.ts';

export class KillMockRequestHandler extends MockRequestHandler<MockClaudeRequestInput> {
  isMatch(given: MockRequestInput): given is MockClaudeRequestInput {
    return given.method === 'kill' && given.claude !== undefined;
  }

  handle(given: MockClaudeRequestInput) {
    return new KillMockRequestOutput(given.claude);
  }
}
