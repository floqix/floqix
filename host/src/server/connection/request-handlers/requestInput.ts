// A request that came in on a connection, as every request's handler gets it: its method, and
// its params, each checked as it's read. Each request's own input extends it with that
// request's params.
import type { RequestParams } from './requestParams.ts';

export class RequestInput {
  readonly method: string;
  readonly params: RequestParams;

  constructor(method: string, params: RequestParams) {
    this.method = method;
    this.params = params;
  }
}
