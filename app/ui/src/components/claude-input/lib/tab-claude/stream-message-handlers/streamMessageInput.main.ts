// A message claude printed, as every message's handler gets it. Each kind of message's own
// input extends it with what that kind says.
import type { StreamMessage } from '../../interfaces/StreamMessage.main.ts';

export class StreamMessageInput {
  readonly message: StreamMessage;

  constructor(message: StreamMessage) {
    this.message = message;
  }

  // Whether it's a system message with the subtype given.
  isSystem(subtype: string) {
    return this.message.type === 'system' && this.message.subtype === subtype;
  }
}
