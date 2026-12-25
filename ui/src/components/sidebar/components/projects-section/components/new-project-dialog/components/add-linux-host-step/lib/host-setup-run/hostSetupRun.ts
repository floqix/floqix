// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { HostsBridge, LinuxSetupState } from '../../../../../../../../../../lib/bridge.ts';
import { PairingCode } from '../../../../lib/pairingCode.ts';
import { ConnectionDetails } from '../connectionDetails.ts';
import { ConnectionWords } from '../connectionWords.ts';
import { HostSetupSteps } from '../hostSetupSteps.ts';
import type { HostConnectionView } from '../interfaces/HostConnectionView.ts';
import type { LinuxHost } from '../interfaces/LinuxHost.ts';

// What a run asks of the main process, which is window.hosts in the app.
export type HostSetupBridge = Pick<HostsBridge, 'startLinuxSetup' | 'retryLinuxSetup' | 'linuxCommandMayHaveRun' | 'stopLinuxSetup' | 'onLinuxSetup'>;

// Setting a Linux host up, for the Add a host that shows it (AddLinuxHostStep), up to where
// the app can run Claude there. The main process does all of it by itself (see LinuxSetup),
// from the moment there's an address: it looks for the host, waits for the app's command to
// run there, connects and goes on. It says where it has got to each time that changes, which
// this keeps for the page. A change to the address or the port starts it over there. One
// HostSetupRun is made for one Add a host, by useHostSetupRun, and stops as the step goes.
export class HostSetupRun {
  // How long after the last key you press the app acts on an address, in ms, so it doesn't
  // for each part of one.
  private static readonly TYPED_MS = 400;

  // How long the fields stay once the app has connected, in ms, so you see them done.
  private static readonly CONNECTED_MS = 1000;

  // How long the command may take from when you copied it, in ms, before something may be in
  // the way.
  private static readonly OVERDUE_MS = 90_000;

  // How often it looks at how long the step under way has taken, in ms.
  private static readonly TICK_MS = 100;

  private static readonly EMPTY: HostConnectionView = { address: '', port: '22', host: null, overdue: false, settingUp: false, stopped: false };

  // The pairing code in the command, the same for as long as Add a host is open, so that a
  // command you copied stays the right one.
  readonly code = PairingCode.create();

  private readonly bridge: HostSetupBridge;
  private now = HostSetupRun.EMPTY;
  private readonly listeners = new Set<() => void>();
  // The setup's ID, which the main process sends each of its states with, so that those of one
  // before it are passed over, or '' while there's none; when it started, and its steps as the
  // main process said last.
  private setupId = '';
  private startedAt = 0;
  private said: LinuxSetupState['steps'] = [];
  private copied = false;
  private typedTimer: ReturnType<typeof setTimeout> | undefined;
  private connectedTimer: ReturnType<typeof setTimeout> | undefined;
  private overdueTimer: ReturnType<typeof setTimeout> | undefined;
  // What looks at how long the step under way has taken, while the page shows that.
  private tickTimer: ReturnType<typeof setInterval> | undefined;

  constructor(bridge: HostSetupBridge) {
    this.bridge = bridge;
  }

  // The run for the step that calls it, made once for it, which asks the main process
  // through bridge, and draws the step again each time the host changes.
  static useHostSetupRun(bridge: HostSetupBridge) {
    const made = useRef<HostSetupRun | null>(null);
    made.current ??= new HostSetupRun(bridge);
    const run = made.current;
    useSyncExternalStore(run.subscribe, run.view);
    useEffect(() => run.begin(), [run]);
    return run;
  }

  // Follows what the main process says, and gives what ends the run.
  begin() {
    const unsubscribe = this.bridge.onLinuxSetup((setupId, state) => {
      if (setupId === this.setupId) this.take(state);
    });
    return () => {
      unsubscribe();
      this.stop();
      clearTimeout(this.overdueTimer);
    };
  }

  // The host, and where setting it up has got to.
  readonly view = () => this.now;

  // The host the setup under way is of, once the address and the port name one.
  linuxHost(): LinuxHost | undefined {
    const checked = ConnectionDetails.check(this.now.address, this.now.port);
    return 'host' in checked ? checked.host : undefined;
  }

  readonly changeAddress = (address: string) => {
    this.change({ address });
    this.startAfresh();
  };

  readonly changePort = (port: string) => {
    this.change({ port });
    this.startAfresh();
  };

  // You've copied the command, so from now on it may run on the host.
  readonly commandCopied = () => {
    this.copied = true;
    this.waitFromNow();
    if (this.setupId) void this.bridge.linuxCommandMayHaveRun(this.setupId, 'soon');
  };

  // You've come back to the app's window, maybe from running the command.
  readonly windowFocused = () => {
    if (this.copied && this.setupId) void this.bridge.linuxCommandMayHaveRun(this.setupId, 'now');
  };

  // Runs the step that failed again, and goes on from it.
  readonly retry = () => {
    void this.bridge.retryLinuxSetup(this.setupId);
  };

  // Goes back from the setup shown to the fields, as they were, and stops it, until resume or
  // a change to the fields.
  pause() {
    if (!this.now.settingUp) return;
    this.stop();
    this.change({ settingUp: false, stopped: true });
  }

  // Sets the host up again after pause.
  readonly resume = () => {
    this.stop();
    this.reset();
    this.start();
  };

  // Stops what's under way, and sets the host at the address and port as they are now up,
  // once you've stopped typing.
  private startAfresh() {
    this.stop();
    this.reset();
    if (this.now.address.trim()) this.typedTimer = setTimeout(() => this.start(), HostSetupRun.TYPED_MS);
  }

  // Forgets what the last setup came to.
  private reset() {
    this.change({ problem: undefined, steps: undefined, host: null, settingUp: false, stopped: false });
    this.waitFromNow();
  }

  // Sets the host up, or says what's wrong with its address or port.
  private start() {
    const checked = ConnectionDetails.check(this.now.address, this.now.port);
    if ('problem' in checked) {
      this.change({ problem: checked.problem });
      return;
    }
    this.setupId = crypto.randomUUID();
    this.startedAt = performance.now();
    void this.bridge.startLinuxSetup(this.setupId, { ...checked.host, code: this.code });
    if (!this.copied) return;
    void this.bridge.linuxCommandMayHaveRun(this.setupId, 'soon');
    void this.bridge.linuxCommandMayHaveRun(this.setupId, 'now');
  }

  private take({ steps, host }: LinuxSetupState) {
    this.said = steps;
    this.change({ steps: this.stepsByNow(), host });
    if (ConnectionWords.isConnected(this.now)) this.connectedTimer ??= setTimeout(() => this.showSetup(), HostSetupRun.CONNECTED_MS);
    this.followTime();
  }

  // Shows the setup in place of the fields.
  private showSetup() {
    this.change({ settingUp: true });
    this.followTime();
  }

  // Looks again and again at how long the step under way has taken, while the page shows it.
  private followTime() {
    clearInterval(this.tickTimer);
    if (!this.now.settingUp || !this.said.some((step) => step.state === 'running')) return;
    this.tickTimer = setInterval(() => this.change({ steps: this.stepsByNow() }), HostSetupRun.TICK_MS);
  }

  // The steps, with how long each has taken by now.
  private stepsByNow() {
    return HostSetupSteps.at(this.said, (performance.now() - this.startedAt) / 1000);
  }

  // Counts how long the command takes from now, once you've copied it.
  private waitFromNow() {
    clearTimeout(this.overdueTimer);
    this.change({ overdue: false });
    if (this.copied) this.overdueTimer = setTimeout(() => this.change({ overdue: true }), HostSetupRun.OVERDUE_MS);
  }

  private stop() {
    clearTimeout(this.typedTimer);
    clearTimeout(this.connectedTimer);
    clearInterval(this.tickTimer);
    this.connectedTimer = undefined;
    if (this.setupId) void this.bridge.stopLinuxSetup(this.setupId);
    this.setupId = '';
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(changes: Partial<HostConnectionView>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}
