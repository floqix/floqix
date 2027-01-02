// Ends a claude's input.
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockClaudeRequestInput, MockRequestInput } from '../mockRequestInput.main.ts';
import { EndMockRequestOutput } from './endMockRequestOutput.main.ts';

export class EndMockRequestHandler extends MockRequestHandler<MockClaudeRequestInput> {
  isMatch(given: MockRequestInput): given is MockClaudeRequestInput {
    return given.method === 'end' && given.claude !== undefined;
  }

  handle(given: MockClaudeRequestInput) {
    return new EndMockRequestOutput(given.claude);
  }
}
