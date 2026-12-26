// Lists the processes that ran there before the app connected, which are none.
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class ListMockRequestHandler extends MockRequestHandler {
  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'list';
  }

  handle() {
    return new MockRequestOutput({ result: { processes: [] } });
  }
}
