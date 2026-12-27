// Takes in a request claude makes of the app: one to use a tool waits on the listener's answer
// (see ClaudeClient.answerPermission); a message for an MCP server the app runs, the listener
// answers at once; and any other is refused, as is one that the listener doesn't take, so claude
// doesn't wait on it for ever.
import type { ControlAnswers } from '../../controlAnswers.main.ts';
import type { ClaudeListener } from '../../interfaces/ClaudeListener.main.ts';
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { ControlRequestMessageInput } from './controlRequestMessageInput.main.ts';

export class ControlRequestMessageHandler extends StreamMessageHandler {
  private readonly answers: ControlAnswers;

  constructor(listener: Partial<ClaudeListener>, answers: ControlAnswers) {
    super(listener);
    this.answers = answers;
  }

  isMatch(given: StreamMessageInput) {
    return given.message.type === 'control_request';
  }

  handle(given: StreamMessageInput) {
    const { id, subtype, permission, mcpMessage } = new ControlRequestMessageInput(given);
    if (id === undefined) return;
    if (permission && this.listener.permissionAsked) {
      this.listener.permissionAsked(id, permission);
    } else if (mcpMessage && this.listener.mcpMessage) {
      this.answers.give(id, { mcp_response: this.listener.mcpMessage(mcpMessage.message ?? {}, mcpMessage.server_name) });
    } else {
      this.answers.refuse(id, subtype);
    }
  }

  override handleEarlier(given: StreamMessageInput) {
    const { id, permission } = new ControlRequestMessageInput(given);
    if (id !== undefined && permission) this.listener.permissionAskedEarlier?.(id, permission);
  }
}
