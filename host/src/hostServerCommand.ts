// The host-server command, which a test runs with args in a process of its own (child),
// serving at a socket and a folder of the test's own (where), as the tests can't have the
// container's, and with whatever else its environment is to have (more). It keeps what the command prints, to its output and to its errors, for the
// test to read.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

export class HostServerCommand {
  // The command's own file, beside this one.
  private static readonly MAIN = fileURLToPath(new URL('./main.ts', import.meta.url));

  readonly child: ChildProcessWithoutNullStreams;
  private outputText = '';
  private errorText = '';

  constructor(args: string[], where: { socket: string; data: string }, more: Record<string, string> = {}) {
    this.child = spawn(process.execPath, [HostServerCommand.MAIN, ...args], {
      env: { ...process.env, HOST_SERVER_SOCKET: where.socket, HOST_SERVER_DATA: where.data, ...more },
    });
    this.child.stdout.setEncoding('utf8');
    this.child.stderr.setEncoding('utf8');
    this.child.stdout.on('data', (chunk: string) => (this.outputText += chunk));
    this.child.stderr.on('data', (chunk: string) => (this.errorText += chunk));
  }

  // What it has printed to its output so far.
  output() {
    return this.outputText;
  }

  // What it has printed to its errors so far.
  errors() {
    return this.errorText;
  }

  // Resolves with its exit code once it has ended.
  async ended() {
    const [code] = await once(this.child, 'close');
    return code;
  }
}
