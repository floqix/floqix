// Takes in the session's new title.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { SessionTitleMessageInput } from './sessionTitleMessageInput.main.ts';

export class SessionTitleMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.isSystem('session_title_changed');
  }

  handle(given: StreamMessageInput) {
    const input = new SessionTitleMessageInput(given);
    this.listener.titleChanged?.(input.title);
  }

  override handleEarlier(given: StreamMessageInput) {
    const input = new SessionTitleMessageInput(given);
    this.listener.titleChanged?.(input.title);
  }
}
