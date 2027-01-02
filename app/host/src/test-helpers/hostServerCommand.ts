// The host-server command, which a test runs with args in a process of its own (child),
// serving at a socket and a folder of the test's own (where), as the tests can't have the
// container's, and with whatever else its environment is to have (more). It updates no
// Claude Code unless more says so, not even in the container, where the tests run too. It
// keeps what the command prints, to stdout and to stderr, for the test to read.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Environment } from '../protocol/interfaces/Environment.ts';

export class HostServerCommand {
  // The command's own file, at the top of src/.
  private static readonly MAIN = fileURLToPath(new URL('../main.ts', import.meta.url));

  readonly child: ChildProcessWithoutNullStreams;
  private outputText = '';
  private errorText = '';

  constructor(args: string[], where: { socket: string; data: string }, more: Environment = {}) {
    this.child = spawn(process.execPath, [HostServerCommand.MAIN, ...args], {
      env: {
        ...process.env,
        HOST_SERVER_SOCKET: where.socket,
        HOST_SERVER_DATA: where.data,
        HOST_SERVER_COPIES: path.join(where.data, 'copies'),
        HOST_SERVER_UPDATE_CLAUDE: '',
        ...more,
      },
    });
    this.child.stdout.setEncoding('utf8');
    this.child.stderr.setEncoding('utf8');
    this.child.stdout.on('data', (chunk: string) => (this.outputText += chunk));
    this.child.stderr.on('data', (chunk: string) => (this.errorText += chunk));
  }

  // What it has printed to stdout so far.
  output() {
    return this.outputText;
  }

  // What it has printed to stderr so far.
  errors() {
    return this.errorText;
  }

  // Resolves with its exit code once it has ended.
  async ended() {
    const [code] = await once(this.child, 'close');
    return code;
  }
}
