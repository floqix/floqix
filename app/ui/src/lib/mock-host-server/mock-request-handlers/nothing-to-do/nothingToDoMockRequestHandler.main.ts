// Makes or removes a fork's worktree, writes a copy of a skill or a plugin, clears a project's .floqix
// folder, or forgets a process, each of which leaves nothing to do or to answer there: none of a mock
// host's folders is in a git repository, and no claude there has anything of yours.
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class NothingToDoMockRequestHandler extends MockRequestHandler {
  // Those that any host server takes, and those that only one that isn't old does.
  private static readonly ANY = ['forget', 'removeWorktree'];
  private static readonly NOT_OLD = ['makeWorktree', 'writeCopy', 'clearFloqixFolder'];

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    const { ANY, NOT_OLD } = NothingToDoMockRequestHandler;
    return ANY.includes(given.method) || (NOT_OLD.includes(given.method) && !this.host.old);
  }

  handle() {
    return new MockRequestOutput();
  }
}
