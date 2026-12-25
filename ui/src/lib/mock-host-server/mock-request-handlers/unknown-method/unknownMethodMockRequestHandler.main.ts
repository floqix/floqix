// Refuses what a host server from before previews and forks' worktrees doesn't know, as that one
// does.
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class UnknownMethodMockRequestHandler extends MockRequestHandler {
  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return Boolean(this.host.old) && (given.method === 'previewPage' || given.method === 'makeWorktree');
  }

  handle(given: MockRequestInput) {
    return new MockRequestOutput({ error: { message: `The host server has no method called ${given.method}.` } });
  }
}
