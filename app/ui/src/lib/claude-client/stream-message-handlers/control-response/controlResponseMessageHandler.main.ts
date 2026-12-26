// Takes in claude's answer to a control request of the app's, which goes to what waits on it
// (see ControlRequests).
import type { ControlRequests } from '../../controlRequests.main.ts';
import type { ClaudeListener } from '../../interfaces/ClaudeListener.main.ts';
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { ControlResponseMessageInput } from './controlResponseMessageInput.main.ts';

export class ControlResponseMessageHandler extends StreamMessageHandler {
  private readonly requests: ControlRequests;

  constructor(listener: Partial<ClaudeListener>, requests: ControlRequests) {
    super(listener);
    this.requests = requests;
  }

  isMatch(given: StreamMessageInput) {
    return given.message.type === 'control_response';
  }

  handle(given: StreamMessageInput) {
    const input = new ControlResponseMessageInput(given);
    this.requests.answered(input.response);
  }
}
