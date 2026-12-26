// Takes in every slash command claude has now, as they've changed, as when it finds a
// skill.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';

export class CommandsChangedMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.isSystem('commands_changed');
  }

  handle(given: StreamMessageInput) {
    this.listener.commandsChanged?.(given.message.commands);
  }

  override handleEarlier(given: StreamMessageInput) {
    this.listener.commandsChanged?.(given.message.commands);
  }
}
