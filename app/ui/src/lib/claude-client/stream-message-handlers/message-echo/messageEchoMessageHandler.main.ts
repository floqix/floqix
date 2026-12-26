// Takes in claude's echo of a message written to it, which says it has taken the message in.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { MessageEchoMessageInput } from './messageEchoMessageInput.main.ts';

export class MessageEchoMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.message.type === 'user' && Boolean(given.message.isReplay);
  }

  handle(given: StreamMessageInput) {
    const input = new MessageEchoMessageInput(given);
    this.listener.messageTaken?.(input.id);
  }
}
