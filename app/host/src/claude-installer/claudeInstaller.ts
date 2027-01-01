// Claude Code's installer, as the host server runs it where there's no claude yet (see
// Processes): RealClaudeInstaller runs Anthropic's own, and MockClaudeInstaller a mock of
// it, for the tests. Each says only which program it is, so the server runs the mock just as
// it does Anthropic's. ClaudeInstallerProvider says which of the two it gets.
import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';

export abstract class ClaudeInstaller {
  // The program that runs, and its arguments.
  protected abstract readonly program: string;
  protected abstract readonly programArgs: string[];

  // Starts it in a process of its own, in the folder cwd and with the environment env. When
  // it can't start, the process emits an error, as Node's do.
  start(cwd: string, env: NodeJS.ProcessEnv): ChildProcessWithoutNullStreams {
    return spawn(this.program, this.programArgs, { cwd, env });
  }
}
