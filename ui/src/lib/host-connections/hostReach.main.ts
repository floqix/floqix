// Runs in the main process (see the top of main.ts): how the app joins the host server on a
// host (see host/CLAUDE.md, at the repository's root), by what HostLine read from the line
// Add a host was given (target), as Add a host's check reached it (see HostCheck): docker
// exec for the app's container on this computer (Docker), or for a host on another
// computer, ssh with the app's own key (Ssh), at the first of its addresses that answers,
// trusting only the host's SSH key that the line gives (AppKey.pin).
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { AppKey } from '../appKey.main.ts';
import { Docker } from '../docker.main.ts';
import { HostLine, type HostTarget } from '../hostLine.ts';
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import { Ssh } from '../ssh.main.ts';

// An address of a host, and its SSH port.
type Address = { host: string; port: number };

export class HostReach {
  // How long the host's addresses have to answer, in ms, before the app gives up on them.
  // ssh itself then waits 10s for the one that did.
  private static readonly ANSWER_MS = 8000;

  // Starts the command that joins the app to the host server target says how to reach,
  // with the app's files in its data folder (folder), and resolves with it once it has
  // started, or rejects with what kept it from starting: none of the host's addresses
  // answering, or no docker or ssh on this computer.
  static async command(target: HostTarget, folder: string): Promise<ConnectCommand> {
    if (target.kind === 'local') return HostReach.started(Docker.connect());
    const at = await HostReach.firstAnswering(target.addresses);
    if (!at) throw new Error(`Nothing answered at ${HostLine.addressesOf(target)}.`);
    await AppKey.pin(folder, target);
    return HostReach.started(Ssh.connect(folder, target.user, at.host, at.port));
  }

  // child, once it has started, or a rejection with why it couldn't, such as ENOENT when
  // the program isn't installed.
  private static async started(child: ChildProcessWithoutNullStreams) {
    await once(child, 'spawn');
    return child;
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
    const late = setTimeout(() => answered.resolve(undefined), HostReach.ANSWER_MS);
    return answered.promise.finally(() => {
      clearTimeout(late);
      for (const socket of sockets) socket.destroy();
    });
  }
}
