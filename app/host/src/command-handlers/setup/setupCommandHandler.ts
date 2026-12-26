// host-server setup <key>: gets the host server running on this host, in the app's container
// or, on an SSH host, as a systemd service, and authorizes the app's key (see Setup), with the
// pairing code that the app's command pipes it.
import { ContainerSetup } from '../../host-server-setup/container/containerSetup.ts';
import { SshHostSetup } from '../../host-server-setup/ssh-host/sshHostSetup.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { PipedInput } from './pipedInput.ts';
import { Setup } from './setup/setup.ts';
import { SetupCommandInput } from './setupCommandInput.ts';
import { SetupCommandOutput } from './setupCommandOutput.ts';

export class SetupCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'setup';
  }

  async handle(given: CommandInput) {
    const input = new SetupCommandInput(given);
    await Setup.run(SetupCommandHandler.host(), input.key, process.env, await PipedInput.read(process.stdin));
    return new SetupCommandOutput();
  }

  // What gets the host server running on this kind of host.
  private static host() {
    if (ServerSettings.KIND === 'ssh-host') return new SshHostSetup(ServerSettings.COMMAND, ServerSettings.BUILD);
    return new ContainerSetup(process.env.FLOQIX_CONTAINER);
  }
}
