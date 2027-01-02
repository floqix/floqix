// Refuses what a host server from before previews, forks' worktrees, installing Claude Code,
// copies of your skills and plugins, a project's .floqix folder, checking a new project's folder,
// health checks, reading a file that Claude asks to write and the events of its event bus doesn't
// know, as that one does.
import type { MockHost } from '../../interfaces/MockHost.main.ts';
import { MockRequestHandler } from '../mockRequestHandler.main.ts';
import type { MockRequestInput } from '../mockRequestInput.main.ts';
import { MockRequestOutput } from '../mockRequestOutput.main.ts';

export class UnknownMethodMockRequestHandler extends MockRequestHandler {
  private static readonly METHODS = [
    'previewPage',
    'makeWorktree',
    'install',
    'missingCopies',
    'writeCopy',
    'clearFloqixFolder',
    'floqixFolder',
    'copyToFloqixFolder',
    'removeFromFloqixFolder',
    'floqixFolderCopies',
    'checkFolder',
    'health',
    'readTextFile',
    'busEvents',
  ];

  private readonly host: MockHost;

  constructor(host: MockHost) {
    super();
    this.host = host;
  }

  isMatch(given: MockRequestInput): given is MockRequestInput {
    return Boolean(this.host.old) && UnknownMethodMockRequestHandler.METHODS.includes(given.method);
  }

  handle(given: MockRequestInput) {
    return new MockRequestOutput({ error: { message: `The host server has no method called ${given.method}.` } });
  }
}
