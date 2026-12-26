// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the host server on the local machine (see app/host/CLAUDE.md, at the repository's
// root), which runs the chats' claudes there as the ones in a container and on an SSH host run
// them there. It's a child process of the app's, host-server stdio, which the app talks to
// over its stdin and stdout, as it does to a command that joins it to a host server elsewhere
// (see ConnectCommand). It ends with the app, and its claudes with it: its stdin closes then,
// however the app ends, which tells it to stop on every system alike.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { once } from 'node:events';
import type { ConnectCommand } from '../hostServerConnection.main.ts';

export class LocalHostServer implements ConnectCommand {
  readonly stdin: ChildProcessWithoutNullStreams['stdin'];
  readonly stdout: ChildProcessWithoutNullStreams['stdout'];
  readonly stderr: ChildProcessWithoutNullStreams['stderr'];
  // Resolves once it has ended, with every claude it ran.
  readonly ended: Promise<void>;

  private constructor(child: ChildProcessWithoutNullStreams) {
    this.stdin = child.stdin;
    this.stdout = child.stdout;
    this.stderr = child.stderr;
    this.ended = new Promise((resolve) => child.once('exit', () => resolve()));
  }

  // Starts it from its file, main, on the program this one runs on: the app's own Electron, as
  // plain Node, so there's nothing else to install. It keeps in dataFolder what outlasts it (see
  // StdioCommandHandler in app/host/src/command-handlers/stdio/). Rejects with why it couldn't
  // start.
  static async start(main: string, dataFolder: string) {
    const child = spawn(process.execPath, [main, 'stdio'], { env: LocalHostServer.environment(dataFolder), windowsHide: true });
    await once(child, 'spawn');
    return new LocalHostServer(child);
  }

  // Has it stop, by closing its stdin, so it ends its claudes first, on Windows too, where a
  // signal would end it at once.
  kill() {
    this.stdin.end();
    return true;
  }

  // The app's environment, without NODE_OPTIONS, which wherever the app was started from may
  // set for another program, such as a debugger's. Each claude gets its own with the request
  // that starts it (see ClaudeCommand.forHostServer). With it goes what's the host server's own.
  private static environment(dataFolder: string) {
    const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => name.toUpperCase() !== 'NODE_OPTIONS'));
    return { ...own, ELECTRON_RUN_AS_NODE: '1', HOST_SERVER_KIND: 'local-machine', HOST_SERVER_DATA: dataFolder };
  }
}
