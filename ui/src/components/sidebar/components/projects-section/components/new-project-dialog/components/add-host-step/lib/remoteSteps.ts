import type { SetupStep } from '../../../../../../../../../lib/interfaces/SetupStep.ts';
import { HostKindWords } from '../../../../../../../../../lib/hostKindWords.ts';
import type { HostSetupView } from './HostSetupView.ts';
import { WaitingWords } from './waitingWords.ts';

// The three steps of connecting to what the command starts on a remote host, in a container or
// on an SSH host itself, as Add a container and Add a host show them under the command: reaching
// the host, the container or host server listening on its port, and pairing with it and
// connecting. The app can't see what the command does in your terminal, so they're what it can
// tell from outside, and while one waits on something that may be in the way, it says what to
// check (see WaitingWords).
export class RemoteSteps {
  // The steps, in the order they run, for the host as it is now.
  static of(host: HostSetupView): SetupStep[] {
    return [RemoteSteps.reach(host), RemoteSteps.server(host), RemoteSteps.connect(host)];
  }

  private static reach(host: HostSetupView): SetupStep {
    const name = WaitingWords.nameOf(host);
    const { remoteSetup, overdue } = host;
    if (!remoteSetup || host.problem) return { id: 'reach', state: 'pending', title: WaitingWords.line(host).replace(/\.$/, '') };
    if (remoteSetup.step !== 'look') return { id: 'reach', state: 'done', title: `${name} is reachable` };
    if (remoteSetup.found === 'looking') return { id: 'reach', state: 'running', title: `Looking for ${name}` };
    if (remoteSetup.found === 'unresolved') return { id: 'reach', state: 'needs', title: `Couldn't resolve the hostname ${name}`, fix: 'Check the address.' };
    if (remoteSetup.found !== 'no-answer') return { id: 'reach', state: 'done', title: `${name} is reachable` };
    if (!overdue) return { id: 'reach', state: 'running', title: `Looking for ${name}` };
    return { id: 'reach', state: 'running', title: `Still no answer from ${name}`, detail: 'The app keeps trying', checks: WaitingWords.checks(host) };
  }

  private static server(host: HostSetupView): SetupStep {
    const { noun } = HostKindWords.of(host.kind);
    const { remoteSetup, port, overdue } = host;
    const name = WaitingWords.nameOf(host);
    const listening: SetupStep = { id: 'server', state: 'done', title: `The ${noun} is listening on port ${port}` };
    const waiting: SetupStep = { id: 'server', state: 'pending', title: `Wait for the ${noun} on port ${port}` };
    if (!remoteSetup || host.problem) return waiting;
    if (remoteSetup.step === 'pair' || remoteSetup.step === 'connected' || remoteSetup.step === 'failed') return listening;
    if (remoteSetup.found === 'code-expired') return listening;
    if (remoteSetup.found === 'unauthorized') {
      return { id: 'server', state: 'needs', title: `${name} hasn't authorized the app's key on port ${port} yet`, fix: 'The command does that.', checks: WaitingWords.checks(host) };
    }
    if (remoteSetup.found !== 'port-closed') return waiting;
    const running: SetupStep = { id: 'server', state: 'running', title: `Waiting for the ${noun} on port ${port}`, detail: 'The app connects by itself once it runs' };
    if (!overdue) return running;
    return { ...running, title: `Nothing is listening on port ${port} yet`, detail: 'The app keeps trying', checks: WaitingWords.checks(host) };
  }

  private static connect(host: HostSetupView): SetupStep {
    const name = WaitingWords.nameOf(host);
    const { expected } = HostKindWords.of(host.kind);
    const { remoteSetup } = host;
    const command = 'host-server connect';
    if (remoteSetup?.step === 'pair') return { id: 'connect', state: 'running', title: `Connecting to ${name}`, detail: `Checking it's ${expected}`, command };
    if (remoteSetup?.step === 'connected') return { id: 'connect', state: 'done', title: `Connected to ${name}`, detail: `It's ${expected}`, command };
    if (remoteSetup?.step === 'failed') return { id: 'connect', state: 'failed', title: remoteSetup.problem.what.replace(/\.$/, ''), fix: remoteSetup.problem.fix, command };
    if (remoteSetup?.step === 'look' && remoteSetup.found === 'code-expired') {
      return { id: 'connect', state: 'needs', title: 'The one-time pairing code has expired', fix: 'The command ran more than 15 minutes ago. Run it again.', command };
    }
    return { id: 'connect', state: 'pending', title: `Connect to ${name}`, command };
  }
}
