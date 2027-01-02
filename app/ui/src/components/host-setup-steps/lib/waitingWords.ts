import { HostLine } from '../../../lib/hostLine.ts';
import { HostKinds } from '../../../lib/host-kind/hostKinds.ts';
import type { HostSetupView } from './HostSetupView.ts';
import { HostFound } from './address-state/hostFound.ts';
import { HostnameUnresolved } from './address-state/hostnameUnresolved.ts';
import { NoAnswerYet } from './address-state/noAnswerYet.ts';
import { StillLooking } from './address-state/stillLooking.ts';

// What the steps that set a host up say of it, from what the app has found there (see
// HostSetupView): what it's called, and whether it's reachable; and while the app waits for
// what the command starts there, that it goes on by itself, and once something looks wrong,
// what that is and what to check.
export class WaitingWords {
  // What the host is called: its address, or localhost for the local machine, which names
  // its container too, or the host, while what you've typed isn't one yet.
  static nameOf(host: HostSetupView) {
    if (host.localSetup) return HostLine.LOCAL_MACHINE;
    return HostLine.hostOf(host.address) ?? 'the host';
  }

  // What the app has found of the host itself (see AddressState), or nothing while it hasn't
  // looked, or no longer does. The local machine is always there. On a remote host, a port
  // that accepts a connection, or refuses one, means that the host is reachable, whatever
  // listens on it.
  static addressState({ localSetup, remoteSetup }: HostSetupView) {
    if (localSetup) return new HostFound();
    if (!remoteSetup || remoteSetup.step === 'failed') return undefined;
    if (remoteSetup.step !== 'look') return new HostFound();
    if (remoteSetup.found === 'looking') return new StillLooking();
    if (remoteSetup.found === 'no-answer') return new NoAnswerYet();
    if (remoteSetup.found === 'unresolved') return new HostnameUnresolved();
    return new HostFound();
  }

  // What the app waits for, or what's in the way.
  static line(host: HostSetupView) {
    const name = WaitingWords.nameOf(host);
    const { port, remoteSetup, overdue } = host;
    const { noun } = HostKinds.of(host.kind);
    if (host.problem) return `The app starts looking for the ${noun} once the address and the port are valid.`;
    if (host.mountProblem !== undefined) return `The app starts looking for the ${noun} once it can mount the folder.`;
    if (remoteSetup?.step !== 'look') return `Enter the host's address, and the app starts looking for the ${noun}.`;
    if (remoteSetup.found === 'unresolved') return `Couldn't resolve the hostname ${name}. Check the address.`;
    if (remoteSetup.found === 'unauthorized') return `${name} answers on port ${port}, but hasn't authorized the app's key yet. The command does that.`;
    if (remoteSetup.found === 'code-expired') return 'The command ran more than 15 minutes ago, so its one-time pairing code has expired. Run it again.';
    if (overdue && remoteSetup.found === 'port-closed') return `${name} is reachable, but nothing is listening on port ${port} yet. The app keeps trying.`;
    if (overdue) return `Still no answer from ${name}. The app keeps trying.`;
    return `Waiting for the ${noun}. The app connects by itself once it's running.`;
  }

  // What to check, once what's in the way could be one of a few things.
  static checks({ kind, port, remoteSetup, overdue }: HostSetupView) {
    if (remoteSetup?.step !== 'look') return [];
    if (remoteSetup.found === 'unauthorized') return [`If something else on the host is using port ${port}, enter another port.`];
    if (!overdue || remoteSetup.found === 'unresolved' || remoteSetup.found === 'code-expired') return [];
    if (remoteSetup.found === 'port-closed') {
      return [
        `If the command is still running there, give it time: the first time, it downloads ${HostKinds.of(kind).download}.`,
        'If it has finished, check that it ended without an error.',
      ];
    }
    return [
      'If the command is still running there, give it time.',
      `If it has finished, allow inbound connections on port ${port} in the host's firewall, such as its security group on AWS, and check the address.`,
    ];
  }
}
