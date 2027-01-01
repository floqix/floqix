// Claude Code's CLI, claude, as the host server starts it (see Processes): RealClaudeCli
// starts the claude that's installed, and MockClaudeCli a mock of it, for the tests. Each
// says only which program it is, so the server starts the mock just as it does claude.
// ClaudeCliProvider says which of the two it gets.
import { execFile, spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';

export abstract class ClaudeCli {
  // The program that runs, and the arguments that go before the app's.
  protected abstract readonly program: string;
  protected abstract readonly programArgs: string[];

  // Starts it in a process of its own, with the arguments args, in the folder cwd and with
  // the environment env, and without a console window on Windows. When it can't start, the
  // process emits an error, as Node's do.
  start(args: string[], cwd: string, env: NodeJS.ProcessEnv): ChildProcessWithoutNullStreams {
    return spawn(this.program, [...this.programArgs, ...args], { cwd, env, windowsHide: true });
  }

  // Updates it, with `claude update`, if it's installed yet, while this program gets on with its
  // work, and logs what it says of it. One that's running already goes on with the version it
  // started with. claude looks for a newer version by itself only while it runs in a terminal,
  // which it doesn't for the app. The newer one comes from the release channel that Claude Code's
  // settings name, which is stable in the container.
  update(log: (message: string) => void) {
    execFile(this.program, [...this.programArgs, 'update'], (error, stdout, stderr) => {
      // There's no claude yet: the app installs the newest one (see RealClaudeInstaller).
      if (error?.code === 'ENOENT') return;
      log(`claude update: ${`${stdout}${stderr}`.trim()}`);
    });
  }
}
