// A program that an update runs, such as curl, to its end: what it printed, or why it failed.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ServerEnvironment } from '../../serverEnvironment.ts';

export class UpdateProgram {
  // Runs program with args, giving it input, with the environment variables given on top of this
  // server's own, and resolves with what it wrote to stdout, or rejects with how it failed (see
  // reasonOf).
  static async run(program: string, args: string[], input = '', variables: NodeJS.ProcessEnv = {}) {
    const running = promisify(execFile)(program, args, { env: { ...ServerEnvironment.forPrograms(), ...variables } });
    // One that ends before it has read its input fails on its own account.
    running.child.stdin?.on('error', () => {});
    running.child.stdin?.end(input);
    return (await running).stdout;
  }

  // Why a program that failed with error did: the last line it wrote to stderr, which is where
  // each says so, or how it couldn't start.
  static reasonOf(error: unknown) {
    if (!(error instanceof Error)) return String(error);
    const said = 'stderr' in error ? String(error.stderr).trim() : '';
    return said.split(/[\r\n]+/).pop() || error.message;
  }
}
