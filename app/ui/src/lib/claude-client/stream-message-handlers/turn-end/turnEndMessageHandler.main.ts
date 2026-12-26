// Takes in the result a turn ends with, which the listener reads whole.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';

export class TurnEndMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.message.type === 'result';
  }

  handle(given: StreamMessageInput) {
    this.listener.turnEnded?.(given.message);
  }

  override handleEarlier(given: StreamMessageInput) {
    this.listener.turnEndedEarlier?.(given.message);
  }
}
