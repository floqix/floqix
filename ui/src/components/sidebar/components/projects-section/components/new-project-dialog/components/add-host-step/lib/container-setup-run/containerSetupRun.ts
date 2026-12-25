// Its imports come by their path rather than through @/, and with their extension, so the
// test beside this file, which Node runs, can load it.
import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { HostsBridge } from '../../../../../../../../../../lib/bridge.ts';
import { HostLine } from '../../../../../../../../../../lib/hostLine.ts';
import { PairingCode } from '../../../../lib/pairingCode.ts';
import { ContainerCommand } from '../containerCommand.ts';
import type { ContainerHostView } from '../ContainerHostView.ts';

// What a run asks of the main process, which is window.hosts in the app.
export type SetupBridge = Pick<HostsBridge, 'startLocalSetup' | 'startRemoteSetup' | 'stopSetup' | 'onLocalSetup' | 'onRemoteSetup'>;

// Setting the app's container up on a host, for the Add a container that shows it
// (AddHostStep): the address you give, which says where the host is, and what the app has
// done or found there. On the local machine, the main process gets the container running
// itself (see LocalSetup in localSetup.main.ts); on a remote host, it looks for the one
// that the command starts, and pairs with it (see RemoteSetup in remoteSetup.main.ts). It
// goes on by itself from the moment there's an address, and says where it has got to each
// time it moves on, which this keeps for the page. A change to the address or the port
// starts it over there. One ContainerSetupRun is made for one Add a container, by
// useContainerSetupRun, and stops as the step goes.
export class ContainerSetupRun {
  // How long after the last key you press the app acts on an address, in ms, so it doesn't
  // for each part of one.
  private static readonly TYPED_MS = 400;

  // How long the container may take to answer once you've copied its command, in ms, before
  // something may be in the way: longer than its image takes to download.
  private static readonly OVERDUE_MS = 120_000;

  // The pairing code in the command, the same for as long as Add a container is open, so
  // that a command you copied stays the right one.
  readonly code = PairingCode.create();

  private readonly bridge: SetupBridge;
  // The host as it is now, and what to tell when that changes.
  private now: ContainerHostView = { address: '', port: String(ContainerCommand.PORT), overdue: false };
  private readonly listeners = new Set<() => void>();
  // The name the setup under way was started with, which the main process says each of its
  // states with, so that those of one before it are passed over; or '' while there's none.
  private name = '';
  // What acts on the address once you've stopped typing, and what says the container is
  // overdue, once you've copied its command.
  private typedTimer: ReturnType<typeof setTimeout> | undefined;
  private overdueTimer: ReturnType<typeof setTimeout> | undefined;
  private copied = false;

  constructor(bridge: SetupBridge) {
    this.bridge = bridge;
  }

  // The run for the step that calls it, made once for it, which asks the main process
  // through bridge, and draws the step again each time the host changes.
  static useContainerSetupRun(bridge: SetupBridge) {
    const made = useRef<ContainerSetupRun | null>(null);
    made.current ??= new ContainerSetupRun(bridge);
    const run = made.current;
    useSyncExternalStore(run.subscribe, run.host);
    useEffect(() => run.begin(), [run]);
    return run;
  }

  // Follows what the main process says, and gives what ends the run.
  begin() {
    const unsubscribeLocal = this.bridge.onLocalSetup((name, localSetup) => {
      if (name === this.name) this.change({ localSetup });
    });
    const unsubscribeRemote = this.bridge.onRemoteSetup((name, remoteSetup) => {
      if (name === this.name) this.change({ remoteSetup });
    });
    return () => {
      unsubscribeLocal();
      unsubscribeRemote();
      this.stop();
      clearTimeout(this.overdueTimer);
    };
  }

  // The host, and where setting the container up there has got to.
  readonly host = () => this.now;

  // How the app reaches the container (see HostLine), once it has connected to it.
  reach() {
    const { localSetup, remoteSetup } = this.now;
    if (localSetup?.step === 'connected') return localSetup.reach;
    return remoteSetup?.step === 'connected' ? remoteSetup.reach : undefined;
  }

  readonly changeAddress = (address: string) => {
    this.change({ address });
    this.startAfresh();
  };

  readonly changePort = (port: string) => {
    this.change({ port });
    this.startAfresh();
  };

  // You've copied the command, so from now on the container may come.
  readonly commandCopied = () => {
    this.copied = true;
    this.waitFromNow();
  };

  // Starts over with the same host, as Try again asks.
  readonly retry = () => {
    this.startAfresh();
  };

  // Stops what's under way, and sets the container up at the address and port as they are
  // now, once you've stopped typing.
  private startAfresh() {
    this.stop();
    const local = this.isLocalMachine();
    const remote = !local && this.now.address.trim() !== '';
    this.change({ problem: undefined, localSetup: local ? { step: 'docker' } : undefined, remoteSetup: remote ? { step: 'look', found: 'looking' } : undefined });
    this.waitFromNow();
    this.typedTimer = setTimeout(() => this.start(), ContainerSetupRun.TYPED_MS);
  }

  // Sets the container up at the address and port, or says what's wrong with them.
  private start() {
    const address = HostLine.hostOf(this.now.address);
    const port = HostLine.portOf(this.now.port);
    if (port === null) {
      this.change({ problem: { field: 'port', text: 'The port must be a number from 1 to 65535.' }, remoteSetup: undefined });
      return;
    }
    if (!this.now.address.trim()) return;
    if (!address) {
      this.change({ problem: { field: 'address', text: `${this.now.address.trim()} isn't a valid hostname or IP address.` }, remoteSetup: undefined });
      return;
    }
    this.name = crypto.randomUUID();
    if (this.isLocalMachine()) void this.bridge.startLocalSetup(this.name);
    else void this.bridge.startRemoteSetup(this.name, { address, port, code: this.code });
  }

  // Whether the host is the local machine, where the app needs no port, as it reaches the
  // container there through Docker. With a port you gave in place of the usual one, it's
  // that port you want, such as the end of an SSH tunnel to a remote host.
  private isLocalMachine() {
    return HostLine.isLocalMachine(this.now.address) && HostLine.portOf(this.now.port) === ContainerCommand.PORT;
  }

  // Counts how long the container takes from now, once you've copied its command.
  private waitFromNow() {
    clearTimeout(this.overdueTimer);
    this.change({ overdue: false });
    if (this.copied) this.overdueTimer = setTimeout(() => this.change({ overdue: true }), ContainerSetupRun.OVERDUE_MS);
  }

  private stop() {
    clearTimeout(this.typedTimer);
    if (this.name) void this.bridge.stopSetup(this.name);
    this.name = '';
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(changes: Partial<ContainerHostView>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}
