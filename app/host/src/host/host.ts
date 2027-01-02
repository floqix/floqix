// The base class of a host, as the app's command sets it up (see "One model for containers and
// SSH hosts" in CLAUDE.md, beside src/): the app's container (AppContainer, in container/), where
// Docker runs the host server, or an SSH host (SshHost, in ssh-host/), where systemd does. The
// steps are the same for both, and each kind has its own way of doing what differs.
import type { AuthorizeResult } from './interfaces/AuthorizeResult.ts';
import type { SetupOptions } from './interfaces/SetupOptions.ts';
import type { SshEndpoint } from './interfaces/SshEndpoint.ts';
import { SetupProblem } from './setupProblem.ts';

export abstract class Host {
  // A host key, as host-server authorize prints it.
  private static readonly HOST_KEY = /^ssh-ed25519 [A-Za-z0-9+/]+={0,3}$/;

  // What setup calls it, to the person who ran it: the floqix container, or this host.
  abstract readonly name: string;

  // Sets the host up for an app: gets the host server running, and authorizes the app's key on
  // its SSH server, with the app's pairing code, if it gave one. Gives where the app then
  // reaches that server, once it accepts connections.
  async setUp(options: SetupOptions): Promise<SshEndpoint> {
    await this.startServer(options);
    const hostKey = Host.hostKeyFrom(await this.authorize(options));
    return { port: await this.sshPort(options.port), hostKey };
  }

  // Gets the host server running as options say, with its SSH server on their port, leaving one
  // that already runs so as it is.
  protected abstract startServer(options: SetupOptions): Promise<void>;

  // Runs host-server authorize where the host server runs, for the app's key, with its pairing
  // code, if there is one, in its environment, where no one else on the host can see it.
  protected abstract authorize(options: SetupOptions): Promise<AuthorizeResult>;

  // The port of this host that the SSH server is on, once startServer has put it on port.
  protected abstract sshPort(port: number): Promise<number>;

  // The SSH server's host key, which host-server authorize printed once the server accepted
  // connections, by how it ended (authorized).
  private static hostKeyFrom(authorized: AuthorizeResult) {
    const hostKey = authorized.stdout.trim();
    if (authorized.exitCode !== 0 || !Host.HOST_KEY.test(hostKey)) throw new SetupProblem(`Couldn't authorize the app's key: ${authorized.why}`);
    return hostKey;
  }
}
