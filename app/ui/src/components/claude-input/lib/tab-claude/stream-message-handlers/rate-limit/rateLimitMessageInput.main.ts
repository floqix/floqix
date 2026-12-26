// How close the account is to its usage limit.
import type { RateLimitInfo } from '../../../interfaces/RateLimitInfo.main.ts';
import { StreamMessageInput } from '../streamMessageInput.main.ts';

export class RateLimitMessageInput extends StreamMessageInput {
  readonly info: RateLimitInfo | undefined;

  constructor(given: StreamMessageInput) {
    super(given.message);
    this.info = given.message.rate_limit_info;
  }
}
