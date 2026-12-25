// Runs in the main process (see the top of main.ts): a claude the app runs, as what runs
// it talks to it. The app writes to its stdin, and it tells the app, as events, what it
// prints on stdout and stderr and how it ends, as a process does. A chat works with one,
// writing it stream-json (see TabClaude in tabClaude.main.ts): HostClaudeCli
// (hostClaudeCli.main.ts) runs one through a host server, the app's local backend for a chat
// on the local machine, or a host's for a chat there and to sign Claude in there; and
// MockClaudeCli (mockClaudeCli.main.ts) mocks it, calling no model, in an app started with
// --mock-claude. It needs nothing of Electron's, so the tests can load
// it.
import { EventEmitter } from 'node:events';

// What a claude tells the app: text it printed on stdout or stderr, as it came, which
// may end partway through a line; an error, when it couldn't start, with the code ENOENT
// when claude isn't installed; and close, once it has ended and printed all it will,
// with its exit code, or the signal that ended it. One on a host that was started for the
// app to open its pages (see HostClaudeCli) also tells it each page it opens in a browser
// (link), or that none will come (noLinks), as from a container from before those could; and
// one that an earlier run of the app left running says once it has printed again all that
// app had read (caughtUp).
type ClaudeCliEvents = {
  stdout: [text: string];
  stderr: [text: string];
  error: [error: NodeJS.ErrnoException];
  close: [code: number | null, signal: NodeJS.Signals | null];
  link: [url: string];
  noLinks: [];
  caughtUp: [];
};

export abstract class ClaudeCli extends EventEmitter<ClaudeCliEvents> {
  // Writes text to claude's stdin: one or more lines of stream-json, each ending in a
  // newline, such as a message or a control request. Once stdin has closed, nothing more
  // reaches claude.
  abstract write(text: string): void;

  // Closes claude's stdin, which lets it end once it has done what it was told.
  abstract end(): void;

  // The ID of the process it runs in on the local machine, which the session's CPU and
  // memory usage is measured from (see ChatPerformance.main.ts), or undefined while it has
  // none there, as on a host.
  pid(): number | undefined {
    return undefined;
  }
}
