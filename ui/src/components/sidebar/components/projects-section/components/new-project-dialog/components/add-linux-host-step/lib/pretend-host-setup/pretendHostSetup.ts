import { HostSetupStatus } from '../hostSetupStatus.ts';
import type { HostSetupRun } from '../interfaces/HostSetupRun.ts';
import type { LinuxHost } from '../interfaces/LinuxHost.ts';
import type { SetupStep } from '../interfaces/SetupStep.ts';
import { type PretendScenario, PretendScenarios } from './pretendScenarios.ts';

// A stand-in for setting a Linux host up, until the real setup over SSH is built: from
// the moment it's made, it plays one of PretendScenarios' scenarios for host, as the real
// setup will report its steps, so Add a host can be tried and shown. It stops by itself
// once the host is ready.
export class PretendHostSetup implements HostSetupRun {
  // How often it looks at where its scenario has got to, in ms.
  private static readonly TICK_MS = 100;

  private readonly host: LinuxHost;
  private readonly scenario: PretendScenario;
  private readonly startedAt = performance.now();
  private readonly listeners = new Set<() => void>();
  // When Try again was pressed, in seconds after Connect, once it has been.
  private retryAt: number | undefined;
  private current: readonly SetupStep[];
  // The steps as JSON, to tell whether anything changed since the last look.
  private currentJson: string;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(host: LinuxHost, scenario: PretendScenario) {
    this.host = host;
    this.scenario = scenario;
    this.current = PretendScenarios.stepsAt(scenario, host, 0, {});
    this.currentJson = JSON.stringify(this.current);
    this.timer = setInterval(this.look, PretendHostSetup.TICK_MS);
  }

  readonly steps = () => this.current;

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  readonly retry = () => {
    if (HostSetupStatus.failed(this.current)) this.retryAt = this.secondsSinceConnect();
  };

  readonly stop = () => {
    clearInterval(this.timer);
    this.timer = undefined;
  };

  // Takes in where the scenario has got to, and tells the listeners when a step changed.
  private readonly look = () => {
    const steps = PretendScenarios.stepsAt(this.scenario, this.host, this.secondsSinceConnect(), { retryAt: this.retryAt });
    const json = JSON.stringify(steps);
    if (json === this.currentJson) return;
    this.current = steps;
    this.currentJson = json;
    for (const listener of this.listeners) listener();
    if (HostSetupStatus.isReady(steps)) this.stop();
  };

  private secondsSinceConnect() {
    return (performance.now() - this.startedAt) / 1000;
  }
}
