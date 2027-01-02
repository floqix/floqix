// host-server setup <key>, which the app's command runs on a host (see "One model for
// containers and SSH hosts" in CLAUDE.md, beside src/): sets the host up for the app, the app's
// container or an SSH host (see Host), with the one-time pairing code the command pipes it,
// which the app proves the host with the first time it connects (see PairingCodes). The code
// comes in on stdin rather than as an argument, which anyone on a Linux host could read as the
// command runs. The command can give a folder of the host's to mount in the container too, after
// --mount (see MountedFolder).
//
// The commands of apps from before pairing pipe it no code. For them, setup prints the line
// they take back (see HostLine).
import { AppContainer } from '../../host/container/appContainer.ts';
import { SshHost } from '../../host/ssh-host/sshHost.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { CommandHandler } from '../commandHandler.ts';
import type { CommandInput } from '../commandInput.ts';
import { HostLine } from './hostLine.ts';
import { PipedInput } from './pipedInput.ts';
import { SetupCommandInput } from './setupCommandInput.ts';
import { SetupCommandOutput } from './setupCommandOutput.ts';

export class SetupCommandHandler extends CommandHandler {
  isMatch(given: CommandInput) {
    return given.command === 'setup';
  }

  async handle(given: CommandInput) {
    const host = SetupCommandHandler.host();
    const input = new SetupCommandInput(given, await PipedInput.read(process.stdin));
    const { port, hostKey } = await host.setUp(input);
    if (input.code) SetupCommandHandler.printReady(host.name, port);
    else await HostLine.print(host.name, port, hostKey, input.hostname);
    return new SetupCommandOutput();
  }

  // The host this runs on, of its kind.
  private static host() {
    return ServerSettings.KIND === 'ssh-host' ? new SshHost() : new AppContainer(process.env.FLOQIX_CONTAINER);
  }

  // Says that the host, called name, is ready, with its SSH server on port, for the app, which
  // connects by itself once it reaches it, and what the port takes for the app to reach it. It
  // names the port alone, not SSH, as the user asked: SSH's usual port is 22, and this isn't
  // the host's own SSH server.
  private static printReady(name: string, port: number) {
    console.log('');
    console.log(`${name} is ready. The app connects to the Floqix server on port ${port} by itself, at the address you gave it.`);
    console.log('');
    console.log(`If this host has a firewall, allow inbound TCP connections on port ${port}. On AWS or another cloud, that's in its security group.`);
  }
}
