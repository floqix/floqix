import type { SetupStep } from '../../../lib/interfaces/SetupStep.ts';
import { HostKinds } from '../../../lib/host-kind/hostKinds.ts';
import { SetupStepStates } from '../../../lib/setup-step-state/setupStepStates.ts';
import type { HostSetupView } from './HostSetupView.ts';
import { WaitingWords } from './waitingWords.ts';

// The three steps of connecting to what the command starts on a remote host, in a container or
// on an SSH host itself, as the second step of setting one up shows them: reaching the host,
// the container or host server listening on its port, and pairing with it and connecting. The
// app can't see what the command does in your terminal, so they're what it can tell from
// outside, and while one waits on something that may be in the way, it says what to check (see
// WaitingWords).
export class RemoteSteps {
  // The steps, in the order they run, for the host as it is now.
  static of(host: HostSetupView): SetupStep[] {
    return [RemoteSteps.reach(host), RemoteSteps.server(host), RemoteSteps.connect(host)];
  }

  private static reach(host: HostSetupView): SetupStep {
    const name = WaitingWords.nameOf(host);
    const { remoteSetup, overdue } = host;
    if (!remoteSetup || host.problem) return { id: 'reach', state: SetupStepStates.PENDING, title: WaitingWords.line(host).replace(/\.$/, '') };
    if (remoteSetup.step !== 'look') return { id: 'reach', state: SetupStepStates.DONE, title: `${name} is reachable` };
    if (remoteSetup.found === 'looking') return { id: 'reach', state: SetupStepStates.RUNNING, title: `Looking for ${name}` };
    if (remoteSetup.found === 'unresolved') return { id: 'reach', state: SetupStepStates.NEEDS_INPUT, title: `Couldn't resolve the hostname ${name}`, fix: 'Check the address.' };
    if (remoteSetup.found !== 'no-answer') return { id: 'reach', state: SetupStepStates.DONE, title: `${name} is reachable` };
    if (!overdue) return { id: 'reach', state: SetupStepStates.RUNNING, title: `Looking for ${name}` };
    return { id: 'reach', state: SetupStepStates.RUNNING, title: `Still no answer from ${name}`, detail: 'The app keeps trying', checks: WaitingWords.checks(host) };
  }

  private static server(host: HostSetupView): SetupStep {
    const { noun } = HostKinds.of(host.kind);
    const { remoteSetup, port, overdue } = host;
    const name = WaitingWords.nameOf(host);
    const listening: SetupStep = { id: 'server', state: SetupStepStates.DONE, title: `The ${noun} is listening on port ${port}` };
    const waiting: SetupStep = { id: 'server', state: SetupStepStates.PENDING, title: `Wait for the ${noun} on port ${port}` };
    if (!remoteSetup || host.problem) return waiting;
    if (remoteSetup.step === 'pair' || remoteSetup.step === 'connected' || remoteSetup.step === 'failed') return listening;
    if (remoteSetup.found === 'code-expired') return listening;
    if (remoteSetup.found === 'unauthorized') {
      return { id: 'server', state: SetupStepStates.NEEDS_INPUT, title: `${name} hasn't authorized the app's key on port ${port} yet`, fix: 'The command does that.', checks: WaitingWords.checks(host) };
    }
    if (remoteSetup.found !== 'port-closed') return waiting;
    const running: SetupStep = { id: 'server', state: SetupStepStates.RUNNING, title: `Waiting for the ${noun} on port ${port}`, detail: 'The app connects by itself once it runs' };
    if (!overdue) return running;
    return { ...running, title: `Nothing is listening on port ${port} yet`, detail: 'The app keeps trying', checks: WaitingWords.checks(host) };
  }

  private static connect(host: HostSetupView): SetupStep {
    const name = WaitingWords.nameOf(host);
    const { expected } = HostKinds.of(host.kind);
    const { remoteSetup } = host;
    const command = 'host-server connect';
    if (remoteSetup?.step === 'pair') return { id: 'connect', state: SetupStepStates.RUNNING, title: `Connecting to ${name}`, detail: `Checking it's ${expected}`, command };
    if (remoteSetup?.step === 'connected') return { id: 'connect', state: SetupStepStates.DONE, title: `Connected to ${name}`, detail: `It's ${expected}`, command };
    if (remoteSetup?.step === 'failed' && remoteSetup.problem) return { id: 'connect', state: SetupStepStates.FAILED, title: remoteSetup.problem.what.replace(/\.$/, ''), fix: remoteSetup.problem.fix, command };
    if (remoteSetup?.step === 'look' && remoteSetup.found === 'code-expired') {
      return { id: 'connect', state: SetupStepStates.NEEDS_INPUT, title: 'The one-time pairing code has expired', fix: 'The command ran more than 15 minutes ago. Run it again.', command };
    }
    return { id: 'connect', state: SetupStepStates.PENDING, title: `Connect to ${name}`, command };
  }
}
