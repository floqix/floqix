// Refuses what a host server from before previews, forks' worktrees, installing Claude Code,
// a project's .floqix folder, checking a new project's folder, health checks, reading a file
// that Claude asks to write and the events of its event bus doesn't know, as that one does, or
// what one from before a project's .floqix folder alone doesn't.
import type { MockHost } from '../../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class UnknownMethodMockRequestHandler extends MockRequestHandler {
  private static readonly COPY_METHODS = ['floqixFolder', 'copyToFloqixFolder', 'removeFromFloqixFolder', 'floqixFolderCopies'];
  private static readonly METHODS = ['previewPage', 'makeWorktree', 'install', ...UnknownMethodMockRequestHandler.COPY_METHODS, 'checkFolder', 'health', 'readTextFile', 'busEvents'];

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    const { METHODS, COPY_METHODS } = UnknownMethodMockRequestHandler;
    return (Boolean(this.host.old) && METHODS.includes(given.method)) || (Boolean(this.host.withoutCopies) && COPY_METHODS.includes(given.method));
  }

  handle(given: MockRequestInput) {
    return new MockRequestOutput({ error: { message: `The host server has no method called ${given.method}.` } });
  }
}
