import { HostLine } from '../../../../../../../../../../../lib/hostLine.ts';
import type { RemoteComputer } from './RemoteComputer.ts';

// What the app has found of the other computer, as its address says at its end: nothing
// yet, as it's still looking; that it answers; no answer; or no computer by that name.
export type FoundComputer = 'looking' | 'found' | 'nothing' | 'unknown';

// What Add a container says while it waits for its container on another computer, from
// what the app has found there (see RemoteComputer): that it goes on by itself, and once
// something looks wrong, what that is and what to check.
export class WaitingWords {
  // What the computer is called: its address, which names its container too, or the other
  // computer, while what you've typed isn't one yet.
  static nameOf(computer: RemoteComputer) {
    return HostLine.hostOf(computer.address) ?? 'the other computer';
  }

  // What the app has found of the computer itself, or undefined while it hasn't looked, or
  // no longer does. Something that takes connections there means that it answers, whatever
  // it is.
  static found({ setup }: RemoteComputer): FoundComputer | undefined {
    if (!setup || setup.step === 'failed') return undefined;
    if (setup.step !== 'look') return 'found';
    if (setup.found === 'looking' || setup.found === 'nothing' || setup.found === 'unknown') return setup.found;
    return 'found';
  }

  // What the app waits for, or what's in the way.
  static line(computer: RemoteComputer) {
    const name = WaitingWords.nameOf(computer);
    const { port, setup, overdue } = computer;
    if (computer.problem) return 'The app starts looking for the container once the address and the port are right.';
    if (setup?.step !== 'look') return "Give the computer's address, and the app starts looking for it.";
    if (setup.found === 'unknown') return `There's no computer called ${name} on this network. Check the address.`;
    if (setup.found === 'stranger') return `${name} answers on port ${port}, but doesn't let this app in yet. Running the command there does that.`;
    if (setup.found === 'lapsed') return 'The command ran more than 15 minutes ago, so its one-time code has lapsed. Run it there again.';
    if (overdue && setup.found === 'computer') return `${name} answers, but nothing is on port ${port} yet. The app keeps trying.`;
    if (overdue) return `Still no answer from ${name}. The app keeps trying.`;
    return "Waiting for the container. The app connects by itself once it's running.";
  }

  // What to check there, once what's in the way could be one of a few things.
  static checks({ port, setup, overdue }: RemoteComputer) {
    if (setup?.step !== 'look') return [];
    if (setup.found === 'stranger') return [`If something else there uses port ${port}, give the app another port.`];
    if (!overdue || setup.found === 'unknown' || setup.found === 'lapsed') return [];
    if (setup.found === 'computer') {
      return ['If the command is still running there, give it time: the first time, it downloads about 300 MB.', 'If it has finished, check that it ended without an error.'];
    }
    return [
      'If the command is still running there, give it time.',
      `If it has finished, let port ${port} in through that computer's firewall, such as its security group on AWS, and check the address.`,
    ];
  }
}
