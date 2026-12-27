import { spawn } from 'node:child_process';
import { once } from 'node:events';
import type { ProgramResult } from './interfaces/ProgramResult.ts';

// Runs programs on the runner, such as docker and ssh, without holding up the test's own
// process, which answers the hosts as the mock internet meanwhile (see MockInternet).
export class Programs {
  // How a program asks for a password, at the end of what it has printed.
  private static readonly ASKS = /password.*: ?$/i;

  // Runs the program called name with args, and resolves with how it ended, whatever its exit
  // code. Each time it asks for a password, as sudo does, password is typed, if it's given.
  static async run(name: string, args: string[], password?: string): Promise<ProgramResult> {
    const child = spawn(name, args, { stdio: 'pipe' });
    let printed = '';
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding('utf8');
      stream.on('data', (chunk: string) => {
        printed += chunk;
        if (password !== undefined && Programs.ASKS.test(chunk)) child.stdin.write(`${password}\n`);
      });
    }
    // A program that ends before it has read what's typed closes the pipe, which is for its
    // exit code to tell.
    child.stdin.on('error', () => {});
    if (password === undefined) child.stdin.end();
    await once(child, 'close');
    return { ...(child.exitCode !== null && { exitCode: child.exitCode }), printed };
  }

  // The same, for a program that has to work: resolves with what it printed, trimmed, or
  // fails with it.
  static async check(name: string, args: string[]) {
    const { exitCode, printed } = await Programs.run(name, args);
    if (exitCode !== 0) throw new Error(`${[name, ...args].join(' ')} exited with code ${exitCode}:\n${printed.trim().slice(-4000)}`);
    return printed.trim();
  }
}
