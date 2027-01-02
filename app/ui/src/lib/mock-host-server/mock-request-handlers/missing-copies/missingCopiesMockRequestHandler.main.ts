// Says which copies of your skills and plugins the host lacks: none, as no claude of a mock host loads
// any, so there's nothing for the app to send it.
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class MissingCopiesMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'missingCopies' && !this.host.old;
  }

  handle() {
    return new MockRequestOutput({ result: { missing: [] } });
  }
}
