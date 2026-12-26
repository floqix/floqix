// Takes in claude's answer to a control request of the app's.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { ControlResponseMessageInput } from './controlResponseMessageInput.main.ts';

export class ControlResponseMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.message.type === 'control_response';
  }

  handle(given: StreamMessageInput) {
    const input = new ControlResponseMessageInput(given);
    this.listener.requestAnswered(input.response);
  }
}
