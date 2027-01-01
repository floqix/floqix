// What a request is answered with, as every request's handler returns it. Each request's own
// output extends it with that request's result, or with the promise of it.
import type { Requests } from '../../../protocol/interfaces/Requests.ts';
import type { Method } from '../../../protocol/protocol.ts';

export abstract class RequestOutput {
  // The answer, which is sent at once.
  readonly result?: Requests[Method]['result'];

  // Or, for a request that takes longer, a promise of the answer, which the requests after it
  // don't wait for.
  readonly later?: Promise<Requests[Method]['result']>;

  // Called just after the answer has been sent, in the same turn, and not when that says why
  // the request failed.
  afterReply() {}
}
