// Takes in a request claude makes of the app, such as to use a tool.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { ControlRequestMessageInput } from './controlRequestMessageInput.main.ts';

export class ControlRequestMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.message.type === 'control_request';
  }

  handle(given: StreamMessageInput) {
    const input = new ControlRequestMessageInput(given);
    this.listener.requested(input.id, input.request);
  }

  override handleEarlier(given: StreamMessageInput) {
    const input = new ControlRequestMessageInput(given);
    this.listener.requestedEarlier(input.id, input.request);
  }
}
