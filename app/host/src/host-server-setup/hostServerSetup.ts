// The base class of getting the host server running on a host, where the container and an SSH
// host differ: what Setup, which sets up either, asks of it. In a container, Docker runs it
// (ContainerSetup, in container/), and on an SSH host, systemd does (SshHostSetup, in
// ssh-host/).
import type { AuthorizeResult } from './AuthorizeResult.ts';

export abstract class HostServerSetup {
  // What runs the host server here, as setup calls it: the floqix container, or this host.
  abstract readonly name: string;

  // Gets the host server running, with its SSH server on port, leaving one that already runs
  // so as it is.
  abstract start(port: number): Promise<void>;

  // Runs host-server authorize where the host server runs, for key, with the pairing code
  // (code), if there is one, in its environment, where no one else on the host can see it.
  abstract authorize(key: string, code: string | null): Promise<AuthorizeResult>;

  // The port of this host that the SSH server is on, once it has started.
  abstract port(): Promise<number>;
}
