// host-server run <program>: runs a program, with its arguments, in this one's place, with
// the environment a terminal of the user's has.
import { spawn } from 'node:child_process';
import { ServerLog } from '../../serverLog.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { LoginEnvironment } from '../../startup/ssh-host/loginEnvironment.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { CommandOutput } from '../commandOutput.ts';
import { RunCommandInput } from './runCommandInput.ts';

export class RunCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'run' && Boolean(given.args[0]);
  }

  async handle(given: CommandInput) {
    const input = new RunCommandInput(given);
    if (ServerSettings.LOGIN) await LoginEnvironment.enter();
    return RunCommandHandler.run(input.program, input.programArgs);
  }

  // Runs program with args on this one's own stdin, stdout and stderr, and resolves with its
  // exit code, or with 127, as a shell does, when there's no such program.
  private static run(program: string, args: string[]) {
    const child = spawn(program, args, { stdio: 'inherit' });
    return new Promise<CommandOutput>((resolve) => {
      child.once('error', (error) => {
        ServerLog.write(error.message);
        resolve(new CommandOutput(127));
      });
      child.once('exit', (code) => resolve(new CommandOutput(code ?? 1)));
    });
  }
}
