// Makes or removes a fork's worktree, forgets a process, or writes copies in a project's .floqix
// folder, each of which leaves nothing to do or to answer there: none of a mock host's folders is
// in a git repository, and it keeps no files.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class NothingToDoMockRequestHandler extends MockRequestHandler {
  // The requests that a host server from before them doesn't know.
  private static readonly NOT_ON_OLD = new Set(['makeWorktree', 'copyToFloqixFolder']);

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return given.method === 'forget' || given.method === 'removeWorktree' || (NothingToDoMockRequestHandler.NOT_ON_OLD.has(given.method) && !this.host.old);
  }

  handle() {
    return new MockRequestOutput();
  }
}
