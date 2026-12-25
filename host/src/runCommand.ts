// host-server run <program>: runs a program, with its arguments, in this one's place, with
// the environment a terminal of the user's has.
import { spawn } from 'node:child_process';
import { LoginEnvironment } from './loginEnvironment.ts';
import { ServerLog } from './serverLog.ts';
import { ServerSettings } from './serverSettings.ts';

export class RunCommand {
  // Runs program with args, on this program's own stdin, stdout and stderr, and exits with
  // its exit code, or with 127, as a shell does, when there's no such program.
  static async run(program: string, args: string[]) {
    if (ServerSettings.LOGIN) await LoginEnvironment.enter();
    const child = spawn(program, args, { stdio: 'inherit' });
    child.once('error', (error) => {
      ServerLog.write(error.message);
      process.exitCode = 127;
    });
    child.once('exit', (code) => (process.exitCode = code ?? 1));
  }
}
