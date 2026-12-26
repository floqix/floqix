// host-server setup, which the app's command runs on a host (see "One model for containers
// and SSH hosts" in CLAUDE.md, beside src/): it gets the host server running there, and
// authorizes the app's key on its SSH server (see sshKeys.ts), with the one-time pairing code
// the command pipes it, which the app proves the host with the first time it connects (see
// pairing.ts). The code comes in on stdin rather than as an argument, which anyone on a Linux
// host could read as the command runs. Only getting the host server running differs between
// the two kinds of host (see HostServerSetup).
//
// The commands of apps from before pairing pipe it no code. For them, setup prints the line
// they take back, with the host's addresses, as before: FLOQIX_NAME, its hostname, which a
// container can't see, and its public IP address.
import { SetupProblem } from '../../../setupProblem.ts';
import { SshKeys } from '../../../sshKeys.ts';
import { HostLine } from './hostLine.ts';
import type { HostServerSetup } from '../../../host-server-setup/hostServerSetup.ts';
import { SetupInput } from './setupInput.ts';

export class Setup {
  // Authorizes key with the pairing code (code), if any, on the server that host has started,
  // and gives the server's host key, once it accepts connections.
  private static async authorizeOn(host: HostServerSetup, key: string, code: string | null) {
    const authorized = await host.authorize(key, code);
    const hostKey = authorized.stdout.trim();
    if (authorized.exitCode !== 0 || !/^ssh-ed25519 [A-Za-z0-9+/]+={0,3}$/.test(hostKey)) {
      throw new SetupProblem(`Couldn't authorize the app's key: ${authorized.why}`);
    }
    return hostKey;
  }

  // Says that name, which runs the host server, is ready, with its SSH server on port, for
  // the app, which connects by itself once it reaches it, and what the port takes for the app
  // to reach it. It names the port alone, not SSH, as the user asked: SSH's usual port is 22,
  // and this isn't the host's own SSH server.
  private static printReady(name: string, port: number) {
    console.log('');
    console.log(`${name} is ready. The app connects to the Floqix server on port ${port} by itself, at the address you gave it.`);
    console.log('');
    console.log(`If this host has a firewall, allow inbound TCP connections on port ${port}. On AWS or another cloud, that's in its security group.`);
  }

  // Sets this host up for the app whose public key text is, with the pairing code the
  // command piped it (piped), if any, on the port it was given (env), host getting the host
  // server running.
  static async run(host: HostServerSetup, text: string, env: NodeJS.ProcessEnv, piped: string) {
    const key = SshKeys.appKey(text);
    if (!key) throw new SetupProblem('Give the app\'s key, as its command does: host-server setup "ssh-ed25519 AAAA… floqix-app".');
    const code = SetupInput.codeOf(piped);
    await host.start(SetupInput.portOf(env.FLOQIX_PORT));
    const hostKey = await Setup.authorizeOn(host, key, code);
    const port = await host.port();
    if (code) Setup.printReady(host.name, port);
    else await HostLine.print(host.name, env.FLOQIX_NAME, port, hostKey);
  }
}
