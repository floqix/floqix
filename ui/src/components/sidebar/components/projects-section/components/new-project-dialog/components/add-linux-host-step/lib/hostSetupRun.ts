import type { LinuxSetupState, PairingRequest } from '../../../../../../../../../lib/bridge.ts';
import { HostSetupSteps } from './hostSetupSteps.ts';
import type { SetupStep } from './interfaces/SetupStep.ts';

// A Linux host's setup, as Add a host follows it from the moment you press Connect, up to
// where the app can run Claude there. The main process does all of it by itself (see
// LinuxSetup), and says where it has got to each time that changes, which this keeps for the
// page, with how long each step has taken by now. It starts as it's made, and goes on until
// it's done, or stopped.
export class HostSetupRun {
  // How often it looks at how long the step under way has taken, in ms.
  private static readonly TICK_MS = 100;

  // The setup's ID, which the main process sends each of its states with, so that those of one
  // before it are passed over.
  private readonly id = crypto.randomUUID();
  private readonly startedAt = performance.now();
  private readonly listeners = new Set<() => void>();
  private readonly unsubscribe: () => void;
  // Where it has got to, as the main process said last, and its steps as they are by now.
  private said: LinuxSetupState = { steps: HostSetupSteps.ORDER.map(HostSetupSteps.pending), host: null };
  private shown: readonly SetupStep[] = HostSetupSteps.at(this.said.steps, 0);
  // What looks at how long the step under way has taken, while there's one.
  private timer: number | undefined;

  // The setup of the host request names.
  constructor(request: PairingRequest) {
    this.unsubscribe = window.hosts.onLinuxSetup((setupId, state) => {
      if (setupId === this.id) this.take(state);
    });
    void window.hosts.startLinuxSetup(this.id, request);
  }

  // The steps as they are now, in the order they run: the same array until one changes, as
  // useSyncExternalStore needs.
  readonly steps = () => this.shown;

  // How the app reaches the host, and who it runs Claude as there, once it can, or null.
  readonly host = () => this.said.host;

  // Calls listener whenever a step changes, until the function it returns is called.
  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // Runs the step that failed again, and goes on from it.
  retry() {
    void window.hosts.retryLinuxSetup(this.id);
  }

  // Stops setting the host up.
  stop() {
    window.clearInterval(this.timer);
    this.unsubscribe();
    void window.hosts.stopLinuxSetup(this.id);
  }

  private take(state: LinuxSetupState) {
    this.said = state;
    window.clearInterval(this.timer);
    const underWay = state.steps.some((step) => step.state === 'running');
    this.timer = underWay ? window.setInterval(this.look, HostSetupRun.TICK_MS) : undefined;
    this.look();
  }

  // Takes in how long each step has taken by now, and tells the listeners.
  private readonly look = () => {
    this.shown = HostSetupSteps.at(this.said.steps, (performance.now() - this.startedAt) / 1000);
    for (const listener of this.listeners) listener();
  };
}
