// Takes in one of Claude's messages, for whether the API answers claude: what the message
// says is for ClaudeSteps.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { AssistantMessageInput } from './assistantMessageInput.main.ts';

export class AssistantMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.message.type === 'assistant';
  }

  handle(given: StreamMessageInput) {
    const input = new AssistantMessageInput(given);
    if (input.error !== undefined) this.listener.requestFailed?.(input.error);
    else if (input.byClaude) this.listener.claudeWrote?.();
  }
}
