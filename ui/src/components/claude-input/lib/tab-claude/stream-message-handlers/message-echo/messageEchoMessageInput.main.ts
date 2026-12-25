// The ID of the message.
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class MessageEchoMessageInput extends StreamMessageInput {
  readonly id: string | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.id = given.message.uuid;
  }
}
