// host-server run <program>: runs a program, with its arguments, in this one's place, with
// the environment a terminal of the user's has.
import { spawn } from 'node:child_process';
import { LoginEnvironment } from '../../loginEnvironment.ts';
import { ServerLog } from '../../serverLog.ts';
import { ServerSettings } from '../../serverSettings.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { CommandOutput } from '../commandOutput.ts';
import { RunCommandInput } from './runCommandInput.ts';

export class RunCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'run' && Boolean(given.args[0]);
  }

  // Runs the program on this one's own stdin, stdout and stderr, and exits with its exit
  // code, or with 127, as a shell does, when there's no such program.
  async handle(given: CommandInput) {
    const input = new RunCommandInput(given);
    if (ServerSettings.LOGIN) await LoginEnvironment.enter();
    const child = spawn(input.program, input.programArgs, { stdio: 'inherit' });
    return new Promise<CommandOutput>((resolve) => {
      child.once('error', (error) => {
        ServerLog.write(error.message);
        resolve(new CommandOutput(127));
      });
      child.once('exit', (code) => resolve(new CommandOutput(code ?? 1)));
    });
  }
}
