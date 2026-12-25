// The base class of what carries out one of the requests a connection makes (see Requests and
// RequestHandlers).
import type { RequestInput } from './requestInput.ts';
import type { RequestOutput } from './requestOutput.ts';

export abstract class RequestHandler {
  // Whether the connection has to have said hello before the request, as for all but hello.
  readonly needsHello: boolean = true;

  // Whether given is this request.
  abstract isMatch(given: RequestInput): boolean;

  // Carries out the request, once isMatch has said that given is it, or throws a Refusal,
  // saying why.
  abstract handle(given: RequestInput): RequestOutput;
}
