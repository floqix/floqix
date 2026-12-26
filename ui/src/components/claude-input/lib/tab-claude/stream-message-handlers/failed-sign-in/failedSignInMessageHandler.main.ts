// Takes in the message that claude writes in Claude's place when it isn't signed in, or
// Anthropic has rejected its sign-in. Its words differ, and only some name /login (see
// SignedOutNotice), but the error is the same for each.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';

export class FailedSignInMessageHandler extends StreamMessageHandler {
  private static readonly ERROR = 'authentication_failed';

  isMatch({ message }: StreamMessageInput) {
    return message.type === 'assistant' && message.error === FailedSignInMessageHandler.ERROR;
  }

  handle() {
    this.listener.signInFailed();
  }
}
