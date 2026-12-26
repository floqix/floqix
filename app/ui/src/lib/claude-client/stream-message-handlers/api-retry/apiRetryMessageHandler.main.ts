// Takes in that a request of claude's to the API has failed, whether the API answered it or
// not, and that claude is to send it again.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { ApiRetryMessageInput } from './apiRetryMessageInput.main.ts';

export class ApiRetryMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.isSystem('api_retry');
  }

  handle(given: StreamMessageInput) {
    const input = new ApiRetryMessageInput(given);
    if (input.answered) this.listener.requestRejected?.(input.error, input.attempt);
    else this.listener.requestUnanswered?.();
  }
}
