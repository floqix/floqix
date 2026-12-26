// Answers hello, with the version of the protocol the app speaks, and the host's version.
import { Protocol } from '../../../../../../host/src/protocol.ts';
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class HelloMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'hello';
  }

  handle() {
    return new MockRequestOutput({ result: { protocol: Protocol.VERSION, version: this.host.version ?? '' } });
  }
}
