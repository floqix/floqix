// Makes or removes a fork's worktree, or forgets a process, each of which leaves nothing to do
// or to answer there: none of a mock host's folders is in a git repository.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class NothingToDoMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'forget' || given.method === 'removeWorktree' || (given.method === 'makeWorktree' && !this.host.old);
  }

  handle() {
    return new MockRequestOutput();
  }
}
