import type { Requests } from '../../../interfaces/Requests.ts';
import type { Method } from '../../../protocol.ts';

// What a request is answered with.
export interface RequestAnswer {
  // The answer, or a promise of it for a request that takes longer, which those after it
  // don't wait for.
  result: Requests[Method]['result'] | Promise<Requests[Method]['result']>;
  // Called just after the answer has been sent, in the same turn.
  afterReply?: () => void;
}
