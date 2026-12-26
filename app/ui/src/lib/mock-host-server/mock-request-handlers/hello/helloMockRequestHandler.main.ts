// Answers hello, with the version of the protocol the app speaks, the host's version, and
// whether it can update itself, which one that can't leaves out.
import { HostServerConnection } from '../../../hostServerConnection.main.ts';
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
    const result = { protocol: HostServerConnection.PROTOCOL_VERSION, version: this.host.version ?? '' };
    return new MockRequestOutput({ result: this.host.update ? { ...result, updatesItself: true } : result });
  }
}
