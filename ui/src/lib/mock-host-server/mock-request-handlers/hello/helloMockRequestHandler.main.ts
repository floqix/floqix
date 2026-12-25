// Answers hello, with the version of the protocol the app speaks.
import { HostServerConnection } from '../../../hostServerConnection.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class HelloMockRequestHandler extends MockRequestHandler {
  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'hello';
  }

  handle() {
    return new MockRequestOutput({ result: { protocol: HostServerConnection.PROTOCOL_VERSION } });
  }
}
