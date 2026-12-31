// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: how the app joins the host server on a host (see app/host/CLAUDE.md, at the
// repository's root), by what HostLine reads from the line the app keeps for the
// host, as it last reached it when the host was set up: docker exec for the app's
// container on the local machine (LocalContainer), or ssh for a remote host or an SSH host
// (SshClient), at the first of its addresses that answers, trusting only the host key that the
// line gives.
import { RealLocalContainer } from '../local-container/real-local-container/realLocalContainer.main.ts';
import { NoTarget } from '../host-target/noTarget.ts';
import { SshTarget } from '../host-target/sshTarget.ts';
import { HostLine } from '../hostLine.ts';
import type { ConnectCommand } from '../hostServerConnection.main.ts';
import { SshClient } from '../ssh-client/sshClient.main.ts';
import { HostReach } from './hostReach.main.ts';

export class RealHostReach extends HostReach {
  // What keeps the command from starting is a line that says no way to reach a host, none of
  // the host's addresses answering, or no docker or ssh on the local machine.
  async command(line: string, folder: string): Promise<ConnectCommand> {
    const target = HostLine.read(line);
    if (target instanceof NoTarget) throw new Error(target.problem);
    return target instanceof SshTarget ? new SshClient(folder).connect(target) : new RealLocalContainer().connect();
  }
}
