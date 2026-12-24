import type { LinuxSetupStepId } from '../../../lib/bridge.ts';
import { HostSetupSteps } from '../../../components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps.ts';
import type { SetupStep } from '../../../components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupStep.ts';

// The steps of setting a demo's mock host up, once the app has connected to it, as they are
// some seconds in. They're today's steps, which none of the options changes.
export class MockSetupSteps {
  // When each step starts and ends, in seconds, and what it finds.
  private static readonly TIMES: Record<LinuxSetupStepId, { from: number; to: number; found?: string; version?: string }> = {
    reach: { from: 0, to: 0 },
    verify: { from: 0, to: 0 },
    system: { from: 0, to: 0.8, found: 'Ubuntu 24.04 · x86-64' },
    node: { from: 0.8, to: 3, version: '24.24.0' },
    server: { from: 3, to: 4 },
    claude: { from: 4, to: 6, version: '2.1.353' },
    service: { from: 6, to: 7 },
  };
  private static readonly SIGNED_IN_S = 8;

  static at(seconds: number): SetupStep[] {
    const steps = HostSetupSteps.ORDER.map((id) => {
      const { from, to, found = null, version = null } = MockSetupSteps.TIMES[id];
      const step = HostSetupSteps.pending(id);
      if (seconds < from) return step;
      if (seconds < to) return { ...step, state: 'running' as const, version, started: from };
      return { ...step, state: 'done' as const, found, version, started: from, ended: to };
    });
    return [...HostSetupSteps.at(steps, seconds), MockSetupSteps.signIn(seconds)];
  }

  // Claude is signed in there already, so the demo doesn't stop to ask.
  private static signIn(seconds: number) {
    if (seconds < MockSetupSteps.TIMES.service.to) return HostSetupSteps.signIn(undefined);
    return HostSetupSteps.signIn(seconds < MockSetupSteps.SIGNED_IN_S ? { step: 'checking' } : { step: 'signed-in', account: 'you@example.com' });
  }
}
