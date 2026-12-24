import { HostLine } from '../../../../../../../../../../../lib/hostLine.ts';
import type { RemoteHostView } from './RemoteHostView.ts';

// What the app has found of a remote host, as its address says at its end: nothing yet, as
// it's still looking; that it's reachable; no answer; or a hostname that doesn't resolve.
export type HostLookup = 'looking' | 'found' | 'no-answer' | 'unresolved';

// What Add a container says while it waits for its container on a remote host, from what
// the app has found there (see RemoteHostView): that it goes on by itself, and once
// something looks wrong, what that is and what to check.
export class WaitingWords {
  // What the host is called: its address, which names its container too, or the host, while
  // what you've typed isn't one yet.
  static nameOf(host: RemoteHostView) {
    return HostLine.hostOf(host.address) ?? 'the host';
  }

  // What the app has found of the host itself, or undefined while it hasn't looked, or no
  // longer does. A port that accepts a connection there, or refuses one, means that the
  // host is reachable, whatever listens on it.
  static lookup({ setup }: RemoteHostView): HostLookup | undefined {
    if (!setup || setup.step === 'failed') return undefined;
    if (setup.step !== 'look') return 'found';
    if (setup.found === 'looking' || setup.found === 'no-answer' || setup.found === 'unresolved') return setup.found;
    return 'found';
  }

  // What the app waits for, or what's in the way.
  static line(host: RemoteHostView) {
    const name = WaitingWords.nameOf(host);
    const { port, setup, overdue } = host;
    if (host.problem) return 'The app starts looking for the container once the address and the port are valid.';
    if (setup?.step !== 'look') return "Enter the host's address, and the app starts looking for the container.";
    if (setup.found === 'unresolved') return `Couldn't resolve the hostname ${name}. Check the address.`;
    if (setup.found === 'unauthorized') return `${name} answers on port ${port}, but hasn't authorized the app's key yet. The command does that.`;
    if (setup.found === 'code-expired') return 'The command ran more than 15 minutes ago, so its one-time pairing code has expired. Run it again.';
    if (overdue && setup.found === 'port-closed') return `${name} is reachable, but nothing is listening on port ${port} yet. The app keeps trying.`;
    if (overdue) return `Still no answer from ${name}. The app keeps trying.`;
    return "Waiting for the container. The app connects by itself once it's running.";
  }

  // What to check, once what's in the way could be one of a few things.
  static checks({ port, setup, overdue }: RemoteHostView) {
    if (setup?.step !== 'look') return [];
    if (setup.found === 'unauthorized') return [`If something else on the host is using port ${port}, enter another port.`];
    if (!overdue || setup.found === 'unresolved' || setup.found === 'code-expired') return [];
    if (setup.found === 'port-closed') {
      return ['If the command is still running there, give it time: the first time, it downloads about 300 MB.', 'If it has finished, check that it ended without an error.'];
    }
    return [
      'If the command is still running there, give it time.',
      `If it has finished, allow inbound connections on port ${port} in the host's firewall, such as its security group on AWS, and check the address.`,
    ];
  }
}
