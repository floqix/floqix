// Takes in claude's word that it no longer needs the answer to a request of its own.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { ControlCancelMessageInput } from './controlCancelMessageInput.main.ts';

export class ControlCancelMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.message.type === 'control_cancel_request';
  }

  handle(given: StreamMessageInput) {
    const input = new ControlCancelMessageInput(given);
    this.listener.requestCancelled?.(input.id);
  }
}
