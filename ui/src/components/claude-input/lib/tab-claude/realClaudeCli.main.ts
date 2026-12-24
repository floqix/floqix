// Runs in the main process (see the top of main.ts): the claude that's installed, as a
// ClaudeCli (claudeCli.main.ts), run as ClaudeCommand says (claudeCommand.main.ts beside
// ClaudeInput.tsx). It needs nothing of Electron's, so the tests beside it can load it.
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { ClaudeCommand } from '../../claudeCommand.main.ts';
import { ClaudeCli } from '../../../../lib/claudeCli.main.ts';

export class RealClaudeCli extends ClaudeCli {
  private readonly child: ChildProcessWithoutNullStreams;

  // Starts claude with args, in the folder cwd, or where the app was started when it's
  // undefined.
  constructor(args: string[], cwd: string | undefined) {
    super();
    this.child = ClaudeCommand.spawn(args, { cwd });
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (text: string) => this.emit('stdout', text));
    this.child.stderr.setEncoding('utf8');
    this.child.stderr.on('data', (text: string) => this.emit('stderr', text));
    this.child.on('error', (error) => this.emit('error', error));
    this.child.on('close', (code, signal) => this.emit('close', code, signal));
    // If claude never started, writing to it fails as well; the error event says why.
    this.child.stdin.on('error', () => {});
  }

  write(text: string) {
    this.child.stdin.write(text);
  }

  end() {
    this.child.stdin.end();
  }

  pid() {
    return this.child.pid;
  }
}
