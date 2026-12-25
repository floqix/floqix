import type { HostLookup } from '../../add-host-step/lib/waitingWords.ts';
import type { ConnectionLine } from './interfaces/ConnectionLine.ts';
import type { HostConnectionView } from './interfaces/HostConnectionView.ts';

// What Add a host says as the app connects to the host by itself (see HostConnectionView):
// at the end of its address, whether it answers; and under the command, what the app waits
// for, and once something may be in the way, what to check.
export class ConnectionWords {
  // What to check once the command has taken long.
  private static readonly CHECKS = [
    'If the command is still running there, give it time.',
    'If it has finished, check that it ended with "Done".',
    'The app tries again when you come back to this window, and by itself up to 10 minutes apart, as a host may block an address that fails to log in too often.',
  ];

  // What the host is called: its address, or the host before it has one.
  static nameOf(view: HostConnectionView) {
    return view.address.trim() || 'the host';
  }

  // What the app has found of the host, or undefined while it isn't looking.
  static lookup(view: HostConnectionView): HostLookup | undefined {
    const reach = ConnectionWords.step(view, 'reach');
    if (reach?.state === 'done') return 'found';
    if (reach?.state !== 'running') return undefined;
    return reach.problem === null ? 'looking' : 'no-answer';
  }

  // Whether the app has logged in to the host and verified it.
  static isConnected(view: HostConnectionView) {
    const verify = ConnectionWords.step(view, 'verify');
    return verify?.state === 'done' || verify?.state === 'found';
  }

  // What stopped the setup before it connected, if anything has.
  static failure(view: HostConnectionView) {
    const steps = [ConnectionWords.step(view, 'reach'), ConnectionWords.step(view, 'verify')];
    return steps.find((step) => step?.state === 'failed')?.problem ?? undefined;
  }

  // Where connecting has got to.
  static line(view: HostConnectionView): ConnectionLine {
    const name = ConnectionWords.nameOf(view);
    const reach = ConnectionWords.step(view, 'reach');
    const verify = ConnectionWords.step(view, 'verify');
    if (view.problem) return { state: 'pending', title: 'The app connects by itself once the address and the port are valid', notes: [] };
    if (!reach || !verify) return { state: 'pending', title: "Enter the host's address, and the app connects by itself", notes: [] };
    if (view.stopped) return { state: 'pending', title: `Stopped setting up ${name}`, notes: [] };
    if (ConnectionWords.isConnected(view)) return { state: 'done', title: `Connected to ${name}`, notes: [] };
    if (ConnectionWords.failure(view) !== undefined) return { state: 'failed', title: `Couldn't connect to ${name}`, notes: [] };
    if (verify.waitsForCommand) {
      const notes = [...(verify.problem === null ? [] : [verify.problem]), ...(view.overdue ? ConnectionWords.CHECKS : [])];
      return { state: 'running', title: 'Waiting for the command to run', detail: 'The app then connects by itself', notes };
    }
    const problem = reach.problem ?? verify.problem;
    if (problem !== null) return { state: 'running', title: `Can't connect to ${name} yet`, detail: 'Still trying', notes: [problem] };
    if (reach.state === 'done') return { state: 'running', title: `Connecting to ${name}`, detail: 'Verifying the pairing code', notes: [] };
    return { state: 'running', title: `Looking for ${name}`, notes: [] };
  }

  private static step({ steps }: HostConnectionView, id: 'reach' | 'verify') {
    return steps?.find((step) => step.id === id);
  }
}
