// What a request is answered with, as every request's handler returns it. Each request's own
// output extends it with that request's result.
import type { Requests } from '../../../interfaces/Requests.ts';
import type { Method } from '../../../protocol.ts';

export abstract class RequestOutput {
  // The answer, or a promise of it for a request that takes longer, which those after it
  // don't wait for.
  abstract readonly result: Requests[Method]['result'] | Promise<Requests[Method]['result']>;

  // Called just after the answer has been sent, in the same turn, and not when that says why
  // the request failed.
  afterReply() {}
}
