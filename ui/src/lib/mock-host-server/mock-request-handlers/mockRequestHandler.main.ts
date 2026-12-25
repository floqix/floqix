// The base class of what answers one of the requests the app sends a mock host server (see
// MockRequestHandlers). Case is what the request it answers is known to have.
import type { MockRequestInput } from './mockRequestInput.main.ts';
import type { MockRequestOutput } from './mockRequestOutput.main.ts';

export abstract class MockRequestHandler<Case extends MockRequestInput = MockRequestInput> {
  // Whether given is this request, and one the mock can answer.
  abstract isMatch(given: MockRequestInput): given is Case;

  // Answers the request, once isMatch has said that given is it.
  abstract handle(given: Case): MockRequestOutput;
}
