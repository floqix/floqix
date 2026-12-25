import { HostLine } from '../../../../../../../../../lib/hostLine.ts';
import type { ContainerHostView } from './ContainerHostView.ts';

// What the app has found of a container's host, as its address says at its end: nothing
// yet, as it's still looking; that it's reachable; no answer; or a hostname that doesn't
// resolve.
export type HostLookup = 'looking' | 'found' | 'no-answer' | 'unresolved';

// What Add a container says of its container's host, from what the app has found there (see
// ContainerHostView): what it's called, and whether it's reachable; and while it waits for
// the container on a remote host, that it goes on by itself, and once something looks
// wrong, what that is and what to check.
export class WaitingWords {
  // What the host is called: its address, or localhost for the local machine, which names
  // its container too, or the host, while what you've typed isn't one yet.
  static nameOf(host: ContainerHostView) {
    if (host.localSetup) return HostLine.LOCAL_MACHINE;
    return HostLine.hostOf(host.address) ?? 'the host';
  }

  // What the app has found of the host itself, or undefined while it hasn't looked, or no
  // longer does. The local machine is always there. On a remote host, a port that accepts a
  // connection, or refuses one, means that the host is reachable, whatever listens on it.
  static lookup({ localSetup, remoteSetup }: ContainerHostView): HostLookup | undefined {
    if (localSetup) return 'found';
    if (!remoteSetup || remoteSetup.step === 'failed') return undefined;
    if (remoteSetup.step !== 'look') return 'found';
    if (remoteSetup.found === 'looking' || remoteSetup.found === 'no-answer' || remoteSetup.found === 'unresolved') return remoteSetup.found;
    return 'found';
  }

  // What the app waits for on a remote host, or what's in the way.
  static line(host: ContainerHostView) {
    const name = WaitingWords.nameOf(host);
    const { port, remoteSetup, overdue } = host;
    if (host.problem) return 'The app starts looking for the container once the address and the port are valid.';
    if (remoteSetup?.step !== 'look') return "Enter the host's address, and the app starts looking for the container.";
    if (remoteSetup.found === 'unresolved') return `Couldn't resolve the hostname ${name}. Check the address.`;
    if (remoteSetup.found === 'unauthorized') return `${name} answers on port ${port}, but hasn't authorized the app's key yet. The command does that.`;
    if (remoteSetup.found === 'code-expired') return 'The command ran more than 15 minutes ago, so its one-time pairing code has expired. Run it again.';
    if (overdue && remoteSetup.found === 'port-closed') return `${name} is reachable, but nothing is listening on port ${port} yet. The app keeps trying.`;
    if (overdue) return `Still no answer from ${name}. The app keeps trying.`;
    return "Waiting for the container. The app connects by itself once it's running.";
  }

  // What to check, once what's in the way could be one of a few things.
  static checks({ port, remoteSetup, overdue }: ContainerHostView) {
    if (remoteSetup?.step !== 'look') return [];
    if (remoteSetup.found === 'unauthorized') return [`If something else on the host is using port ${port}, enter another port.`];
    if (!overdue || remoteSetup.found === 'unresolved' || remoteSetup.found === 'code-expired') return [];
    if (remoteSetup.found === 'port-closed') {
      return ['If the command is still running there, give it time: the first time, it downloads about 130 MB.', 'If it has finished, check that it ended without an error.'];
    }
    return [
      'If the command is still running there, give it time.',
      `If it has finished, allow inbound connections on port ${port} in the host's firewall, such as its security group on AWS, and check the address.`,
    ];
  }
}
