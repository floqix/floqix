// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the claude that's installed, as a child process of the app's own, which the app
// starts for a question or two that no session's claude answers, such as which models claude
// offers (see OneOffClaude). A chat's runs through the host server instead (see HostClaudeCli).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { ClaudeCommand } from '../claude-command/claudeCommand.main.ts';
import { ClaudeCli } from './claudeCli.main.ts';

export class ChildProcessClaudeCli extends ClaudeCli {
  private readonly child: ChildProcessWithoutNullStreams;

  // Starts claude with args, in the folder cwd, or where the app was started when it's
  // undefined.
  constructor(args: string[], cwd?: string) {
    super();
    this.child = ClaudeCommand.spawn(args, { cwd });
    this.child.stdout.setEncoding('utf8');
    this.child.stdout.on('data', (text: string) => this.emit('stdout', text));
    this.child.stderr.setEncoding('utf8');
    this.child.stderr.on('data', (text: string) => this.emit('stderr', text));
    this.child.on('error', (error: NodeJS.ErrnoException) => this.emit('error', error));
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

  // It's ended at once, as nothing it does outlasts it.
  override giveUp() {
    this.end();
    this.child.kill();
  }

  override pid() {
    return this.child.pid;
  }
}
