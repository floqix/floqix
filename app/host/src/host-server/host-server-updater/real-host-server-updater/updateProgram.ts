// A program that an update runs, such as curl, to its end: what it printed, or why it failed.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { ServerEnvironment } from '../../../server-environment/serverEnvironment.ts';

export class UpdateProgram {
  // What a program says when the disk is full: curl's error when it can't write what it
  // downloads, or the system's.
  private static readonly DISK_FULL = /curl: \(23\)|no space left/i;
  // What curl exits with then, which says nothing when only the last of it doesn't fit.
  private static readonly CURL_DISK_FULL = 23;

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

  // Whether a program failed with error because the disk is full.
  static isDiskFull(error: unknown) {
    if (error instanceof Error && 'code' in error && error.code === UpdateProgram.CURL_DISK_FULL) return true;
    return UpdateProgram.DISK_FULL.test(UpdateProgram.saidIn(error));
  }

  // Why a program that failed with error did: that the disk is full, with what to do about it,
  // or else the last line it wrote to stderr, which is where each says so, or how it couldn't
  // start.
  static reasonOf(error: unknown) {
    if (UpdateProgram.isDiskFull(error)) return "the host's disk is full. Make some room on it, then try again.";
    const said = UpdateProgram.saidIn(error);
    return said.split(/[\r\n]+/).pop() ?? said;
  }

  // What a program that failed with error wrote to stderr, or how it couldn't start.
  private static saidIn(error: unknown) {
    if (!(error instanceof Error)) return String(error);
    const said = 'stderr' in error ? String(error.stderr).trim() : '';
    return said || error.message.trim();
  }
}
