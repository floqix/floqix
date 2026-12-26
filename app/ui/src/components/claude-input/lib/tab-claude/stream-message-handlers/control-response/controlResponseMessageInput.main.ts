// What claude answered.
import type { ControlResponse } from '../../../interfaces/ControlResponse.main.ts';
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class ControlResponseMessageInput extends StreamMessageInput {
  readonly response: ControlResponse | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.response = given.message.response;
  }
}
