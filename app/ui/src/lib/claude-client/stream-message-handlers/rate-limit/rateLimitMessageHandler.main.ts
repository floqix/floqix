// Takes in claude's report of how much of your plan is used.
import { StreamMessageHandler } from '../streamMessageHandler.main.ts';
import type { StreamMessageInput } from '../streamMessageInput.main.ts';
import { RateLimitMessageInput } from './rateLimitMessageInput.main.ts';

export class RateLimitMessageHandler extends StreamMessageHandler {
  isMatch(given: StreamMessageInput) {
    return given.message.type === 'rate_limit_event';
  }

  handle(given: StreamMessageInput) {
    const input = new RateLimitMessageInput(given);
    this.listener.usageReported?.(input.info);
  }

  override handleEarlier(given: StreamMessageInput) {
    const input = new RateLimitMessageInput(given);
    this.listener.usageReportedEarlier?.(input.info);
  }
}
