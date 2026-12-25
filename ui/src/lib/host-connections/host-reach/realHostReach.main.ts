// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how the app joins the host server on a host (see host/CLAUDE.md, at the
// repository's root), by what HostLine reads from the line the app keeps for the
// host, as Add a container or Add a host first reached it: docker exec for the app's
// container on the local machine (Docker), or ssh with the app's own key (Ssh) for a remote
// host or an SSH host, at the first of its addresses that answers, trusting only the host's
// SSH key that the line gives (KnownHosts.pin).
import { once } from 'node:events';
import net from 'node:net';
import { Docker } from '../../docker/docker.main.ts';
import { HostLine } from '../../hostLine.ts';
import type { ConnectCommand } from '../../hostServerConnection.main.ts';
import { KnownHosts } from '../../knownHosts.main.ts';
import { Ssh } from '../../ssh.main.ts';
import { HostReach } from './hostReach.main.ts';

// An address of a host, and its SSH port.
type Address = { host: string; port: number };

export class RealHostReach extends HostReach {
  // How long the host's addresses have to answer, in ms, before they time out.
  // ssh itself then waits 10s for the one that did.
  private static readonly ANSWER_MS = 8000;

  // What keeps the command from starting is a line that says no way to reach a host, none of
  // the host's addresses answering, or no docker or ssh on the local machine. A host with
  // one address, as Add a host and Add a container give it, gets one connection, ssh's own,
  // which fails when nothing answers: finding out first would take another, and a firewall
  // may limit how many one machine makes (see LinuxSetup).
  async command(line: string, folder: string): Promise<ConnectCommand> {
    const target = HostLine.read(line);
    if ('problem' in target) throw new Error(target.problem);
    if (target.kind === 'local') return new Docker().connect();
    const { addresses } = target;
    const at = addresses.length === 1 ? addresses[0] : await RealHostReach.firstAnswering(addresses);
    if (!at) throw new Error(`Nothing answered at ${HostLine.addressesOf(target)}.`);
    await KnownHosts.pin(folder, target);
    const ssh = Ssh.connect(folder, target.user, at.host, at.port);
    await once(ssh, 'spawn');
    return ssh;
  }

  // The first of addresses that takes a connection on its port, all tried at once, or
  // undefined once none has within ANSWER_MS, or each has turned the app away.
  private static firstAnswering(addresses: Address[]): Promise<Address | undefined> {
    const answered = Promise.withResolvers<Address | undefined>();
    const sockets = addresses.map((address) => {
      const socket = net.connect(address);
      socket.once('connect', () => answered.resolve(address));
      socket.once('error', () => {
        if (sockets.every((each) => each.destroyed)) answered.resolve(undefined);
      });
      return socket;
    });
    const late = setTimeout(() => answered.resolve(undefined), RealHostReach.ANSWER_MS);
    return answered.promise.finally(() => {
      clearTimeout(late);
      for (const socket of sockets) socket.destroy();
    });
  }
}
