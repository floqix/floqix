// The session's title.
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class SessionTitleMessageInput extends StreamMessageInput {
  readonly title: string | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.title = given.message.title;
  }
}
