// The request's ID, and what it asks.
import type { StreamMessage } from '../../../interfaces/StreamMessage.main.ts';
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class ControlRequestMessageInput extends StreamMessageInput {
  readonly id: string | undefined;
  readonly request: StreamMessage['request'];

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.id = given.message.request_id;
    this.request = given.message.request;
  }
}
