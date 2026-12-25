// Writes to a claude's input.
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockClaudeRequestInput, MockRequestInput } from '../mockRequestInput.main.ts';
import { WriteMockRequestInput } from './writeMockRequestInput.main.ts';
import { WriteMockRequestOutput } from './writeMockRequestOutput.main.ts';

export class WriteMockRequestHandler extends MockRequestHandler<MockClaudeRequestInput> {
  isMatch(given: MockRequestInput): given is MockClaudeRequestInput {
    return given.method === 'write' && given.claude !== undefined;
  }

  handle(given: MockClaudeRequestInput) {
    const { claude, data } = new WriteMockRequestInput(given);
    return new WriteMockRequestOutput(claude, data);
  }
}
