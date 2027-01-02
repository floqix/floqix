// Runs in the main process (see the top of main.ts): a claude the app runs, as what runs
// it talks to it. The app writes to its stdin, and it tells the app, as events, what it
// prints on stdout and stderr and how it ends, as a process does; what the two say goes through
// a ClaudeClient (claudeClient.main.ts). HostClaudeCli (hostClaudeCli.main.ts) runs one through
// a host server, the one the app runs for a chat on the local machine, or a host's for a chat
// there and to sign Claude in there; ChildProcessClaudeCli (childProcessClaudeCli.main.ts) is
// a process of the app's own, for a question or two; and MockClaudeCli (mockClaudeCli.main.ts)
// mocks one, calling no model, in an app started with --mock-claude. ClaudeCliProvider says
// which of them the app gets each time. It needs nothing of Electron's, so the tests can load it.
import type { ChildProcess } from 'node:child_process';
import { EventEmitter } from 'node:events';
import type { PageResponse } from '../../../../host/src/protocol/interfaces/PageResponse.ts';
import type { HostClaudeProgress } from '../host-clients/host-client/host-claude-cli/interfaces/HostClaudeProgress.main.ts';

// What a claude tells the app: text it printed on stdout or stderr, as it came, which
// may end partway through a line; an error, when it couldn't start, with the code ENOENT
// when claude isn't installed; and close, once it has ended and printed all it will,
// with its exit code, or the signal that ended it, as Node gives a child process's, with
// null for the other. One on a host that was started for the app to open its pages (see
// HostClaudeCli) also tells it each page it opens in a browser (link), or that none will
// come (noLinks), as from a container from before those could; and one that an earlier run
// of the app left running says once it has printed again all that app had read (caughtUp).
type ClaudeCliEvents = {
  stdout: [text: string];
  stderr: [text: string];
  error: [error: NodeJS.ErrnoException];
  close: [code: ChildProcess['exitCode'], signal: ChildProcess['signalCode']];
  link: [url: string];
  noLinks: [];
  caughtUp: [];
};

export abstract class ClaudeCli extends EventEmitter<ClaudeCliEvents> {
  // Writes text to claude's stdin: one or more lines of stream-json, each ending in a
  // newline, such as a message or a control request. Once stdin has closed, nothing more
  // reaches claude.
  abstract write(text: string): void;

  // Sends claude a message, its line of stream-json (text), on its stdin, in order with all
  // else that's written. One that a host server runs gets it through the event bus of that
  // server (see HostClaudeCli).
  sendMessage(text: string) {
    this.write(text);
  }

  // Closes claude's stdin, which lets it end once it has done what it was told.
  abstract end(): void;

  // Gives up on claude, as when it hasn't answered in time: it's let end, or where that's safe,
  // ended at once.
  giveUp() {
    this.end();
  }

  // Stops claude, whatever it's doing: one on a host at once (see HostClaudeCli), and any other
  // as the app gives up on it.
  stop() {
    this.giveUp();
  }

  // Goes to url for the browser on the local machine, which a page that claude opened redirected
  // there, back to claude, and resolves with claude's response. Only a claude on a host needs
  // it (see HostClaudeCli), as the browser reaches one on the local machine by itself.
  visit(_url: string): Promise<PageResponse> {
    return Promise.reject(new Error('Only a claude on a host has its pages visited for the browser.'));
  }

  // The ID of the process it runs in on the local machine, as Node gives a child process's,
  // which the session's CPU and memory usage is measured from (see ChatPerformance.main.ts),
  // or undefined while it has none there, as on a host.
  pid(): ChildProcess['pid'] {
    return undefined;
  }

  // Whether it can run on once the app has quit, as one on a host can (see HostClaudeCli):
  // one on the local machine ends with the app.
  canOutliveApp() {
    return false;
  }

  // Has it run on as the app quits (outlives), or end with it, where it can run on.
  setOutlivesApp(_outlives: boolean) {}

  // Whether it runs on as the app quits.
  outlivesApp() {
    return false;
  }

  // Leaves it running as the app quits, where it can run on.
  leave() {}

  // Whether the app could take it up when it opens again, were it to quit now: only one on a
  // host, while it runs there (see HostClaudeCli).
  canBeTakenUp() {
    return false;
  }

  // How far the app has got with one that can be taken up, for the app to do so from there when
  // it opens again.
  progress(): HostClaudeProgress {
    throw new Error('Only a claude that runs on a host can be taken up when the app opens again.');
  }
}
