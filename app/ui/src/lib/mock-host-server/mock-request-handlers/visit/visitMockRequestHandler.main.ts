// Goes to a claude's OAuth callback for the browser.
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockClaudeRequestInput, MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';
import { VisitMockRequestInput } from './visitMockRequestInput.main.ts';

export class VisitMockRequestHandler extends MockRequestHandler<MockClaudeRequestInput> {
  isMatch(given: MockRequestInput): given is MockClaudeRequestInput {
    return given.method === 'visit' && given.claude !== undefined;
  }

  handle(given: MockClaudeRequestInput) {
    const { claude, url } = new VisitMockRequestInput(given);
    return new MockRequestOutput({ result: claude.visit(url) });
  }
}
