// Answers hello, with the version of the protocol the app speaks, the host's version, and
// whether it keeps copies of your skills and plugins, claude there loads those in a project, and it
// can update itself, each of which one that can't leaves out.
import { Protocol } from '../../../../../../host/src/protocol/protocol.ts';
import type { MockHost } from '../../interfaces/MockHost.main.ts';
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
    const { version = '', old, withoutCopies, update } = this.host;
    return new MockRequestOutput({
      result: { protocol: Protocol.VERSION, version, ...(!old && !withoutCopies && { keepsCopies: true, loadsCopies: true }), ...(update && { updatesItself: true }) },
    });
  }
}
