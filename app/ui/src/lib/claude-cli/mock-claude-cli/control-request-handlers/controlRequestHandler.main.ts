// The base class of what does what one of the app's control requests asks of the mock claude
// (see ControlRequestHandlers).
import type { ControlRequestInput } from './controlRequestInput.main.ts';
import type { ControlRequestOutput } from './controlRequestOutput.main.ts';

export abstract class ControlRequestHandler {
  // Whether given is this request, and one it can answer.
  abstract isMatch(given: ControlRequestInput): boolean;

  // Does what the request asks, once isMatch has said that given is it.
  abstract handle(given: ControlRequestInput): ControlRequestOutput;
}
