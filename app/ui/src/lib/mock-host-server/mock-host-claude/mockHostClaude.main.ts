// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: a mock of a claude on a host, which MockHostServer runs as a process of the
// app's: one that's asked about its sign-in (MockClaudeAuth), or how much of the plan is used
// (MockClaudeUsage), or one that crashes (MockCrashingClaude), each of which says what it does.
import type { PageResponse } from '../../../../../host/src/protocol/interfaces/PageResponse.ts';
import { MockHostProcess } from '../mockHostProcess.main.ts';

export abstract class MockHostClaude extends MockHostProcess {
  // Does what claude does with args. With links, it hands on the pages it opens in a
  // browser.
  abstract start(args: string[], links: boolean): void;

  // Takes text the app wrote to it.
  abstract write(text: string): void;

  // Its input has ended, after which it exits, as it has done all it was told.
  end() {
    this.tell({ type: 'exit', code: 0 });
  }

  // Answers the browser at url, where only one that waits for its page's OAuth callback
  // listens.
  visit(_url: string): PageResponse {
    return { status: 404, text: '' };
  }

  kill() {
    this.tell({ type: 'exit', signal: 'SIGTERM' });
  }
}
