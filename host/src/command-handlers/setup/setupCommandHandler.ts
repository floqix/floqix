// host-server setup <key>: starts the container on a host and authorizes the app's key (see
// Setup), with the pairing code that the app's command pipes it.
import { PipedInput } from '../../pipedInput.ts';
import { Setup } from '../../setup/setup.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { SetupCommandInput } from './setupCommandInput.ts';
import { SetupCommandOutput } from './setupCommandOutput.ts';

export class SetupCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'setup';
  }

  async handle(given: CommandInput) {
    const input = new SetupCommandInput(given);
    await Setup.run(input.key, process.env, await PipedInput.read(process.stdin));
    return new SetupCommandOutput();
  }
}
