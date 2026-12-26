// The requests the app makes of a claude (a control_request each), and claude's answer to each
// (a control_response), which names the request it answers by its ID.
import crypto from 'node:crypto';
import type { ControlResponse } from './interfaces/ControlResponse.main.ts';

// What claude is asked: the kind of request it is (subtype), and what goes with one of its kind.
export type ControlRequest = { subtype: string; [field: string]: unknown };

export class ControlRequests {
  // What a request gets as its answer once claude has ended, as none will come.
  private static readonly EXITED: ControlResponse = { subtype: 'error', error: 'claude exited.' };

  private readonly write: (message: object) => void;
  // The requests claude hasn't answered yet, by their IDs.
  private readonly waiting = new Map<string, PromiseWithResolvers<ControlResponse>>();
  private ended = false;

  // write writes claude a message.
  constructor(write: (message: object) => void) {
    this.write = write;
  }

  // Asks claude request, and resolves with its answer, or with an error once claude has ended.
  ask(request: ControlRequest): Promise<ControlResponse> {
    if (this.ended) return Promise.resolve(ControlRequests.EXITED);
    const id = `${request.subtype}-${crypto.randomUUID()}`;
    const answer = Promise.withResolvers<ControlResponse>();
    this.waiting.set(id, answer);
    this.write({ type: 'control_request', request_id: id, request });
    return answer.promise;
  }

  // Hands claude's answer to a request (response) to what waits on it, if anything does.
  answered(response: ControlResponse | undefined) {
    const id = response?.request_id ?? '';
    const answer = this.waiting.get(id);
    if (!response || !answer) return;
    this.waiting.delete(id);
    answer.resolve(response);
  }

  // claude has ended: what waits on an answer gets an error, as does whatever is asked from now
  // on.
  end() {
    this.ended = true;
    for (const answer of this.waiting.values()) answer.resolve(ControlRequests.EXITED);
    this.waiting.clear();
  }
}
