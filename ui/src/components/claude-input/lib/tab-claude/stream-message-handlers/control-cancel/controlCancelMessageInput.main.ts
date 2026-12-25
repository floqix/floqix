// The ID of the request.
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class ControlCancelMessageInput extends StreamMessageInput {
  readonly id: string | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.id = given.message.request_id;
  }
}
