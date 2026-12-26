// Claude Code's CLI, claude, as the host server starts it (see Processes): RealClaudeCli
// starts the claude that's installed, and MockClaudeCli a mock of it, for the tests. Each
// says only which program it is, so the server starts the mock just as it does claude.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';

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
}
