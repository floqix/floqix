import { HostSetupSteps } from './hostSetupSteps.ts';
import type { LinuxHost } from './interfaces/LinuxHost.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

// Where a host's setup has got to as a whole, from its steps: whether it's ready, and the
// one line beside Add a host's buttons that says so, which a screen reader hears as it
// changes.
export class HostSetupStatus {
  // Whether every step is done, found already there, or done with a warning.
  static isReady(steps: readonly SetupStep[]) {
    return steps.every((step) => step.state === 'done' || step.state === 'found' || step.state === 'warning');
  }

  // The step that failed, if one has.
  static failed(steps: readonly SetupStep[]) {
    return steps.find((step) => step.state === 'failed') ?? null;
  }

  // The line that says where the setup is: the step under way, by its title alone, so a
  // download's figures don't make a screen reader read it out again and again; what the
  // user must do; what stopped it; or that the host is ready.
  static line(steps: readonly SetupStep[], host: LinuxHost) {
    if (HostSetupStatus.isReady(steps)) {
      return steps.some((step) => step.state === 'warning')
        ? `${host.address} is ready, but the server runs until you log out.`
        : `${host.address} is ready.`;
    }
    const failed = HostSetupStatus.failed(steps);
    if (failed) return `Setup stopped: ${HostSetupStatus.continued(HostSetupSteps.title(failed, host))}.`;
    const needs = steps.find((step) => step.state === 'needs');
    if (needs) return `Waiting for you: ${HostSetupStatus.continued(HostSetupSteps.title(needs, host))}.`;
    const running = steps.find((step) => step.state === 'running');
    return running ? `${HostSetupSteps.title(running, host)}…` : '';
  }

  // A step's line as it reads after a colon, in the middle of a sentence: with its first
  // letter in lower case.
  private static continued(title: string) {
    return title.charAt(0).toLowerCase() + title.slice(1);
  }
}
