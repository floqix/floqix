// Takes in claude's start of a turn (system/init).
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { TurnStartMessageInput } from './turnStartMessageInput.main.ts';

export class TurnStartMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.isSystem('init');
  }

  handle(given: StreamMessageInput) {
    const input = new TurnStartMessageInput(given);
    this.listener.turnStarted?.(input.model, input.permissionMode);
  }

  override handleEarlier(given: StreamMessageInput) {
    const input = new TurnStartMessageInput(given);
    this.listener.turnStartedEarlier?.(input.model);
  }
}
