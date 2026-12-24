// Runs in the main process (see the top of main.ts): the claude a chat works with, as
// TabClaude (tabClaude.main.ts) talks to it. The app writes stream-json to its
// stdin, and it tells the app, as events, what it prints on stdout and stderr and how it
// ends, as a process does. RealClaudeCli (realClaudeCli.main.ts) runs the claude that's
// installed; MockClaudeCli (mockClaudeCli.main.ts) stands in for it, calling no model, in
// an app started with --mock-claude. It needs nothing of Electron's, so the tests beside
// it can load it.
import { EventEmitter } from 'node:events';

// What a claude tells the app: text it printed on stdout or stderr, as it came, which
// may end partway through a line; an error, when it couldn't start, with the code ENOENT
// when claude isn't installed; and close, once it has ended and printed all it will,
// with its exit code, or the signal that ended it.
type ClaudeCliEvents = {
  stdout: [text: string];
  stderr: [text: string];
  error: [error: NodeJS.ErrnoException];
  close: [code: number | null, signal: NodeJS.Signals | null];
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
