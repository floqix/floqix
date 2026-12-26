// Takes in that a request of claude's to the API has failed, and that claude is to send it
// again.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';

export class ApiRetryMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.isSystem('api_retry');
  }

  handle() {
    this.listener.requestRetried();
  }
}
