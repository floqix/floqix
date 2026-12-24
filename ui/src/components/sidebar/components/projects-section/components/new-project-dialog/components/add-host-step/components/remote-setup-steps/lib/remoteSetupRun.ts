import { useEffect, useRef, useSyncExternalStore } from 'react';
import { HostLine } from '@/lib/hostLine';
import { ContainerCommand } from './containerCommand';
import type { RemoteComputer } from './RemoteComputer';

// Waiting for the app's container on another computer, for the Add a container that shows
// it (RemoteSetupSteps): where you say that computer is, and what the app has found there.
// The main process does the looking and the pairing by itself (see RemoteSetup in
// remoteSetup.main.ts), from the moment there's an address, and says where it has got to
// each time it moves on, which this keeps for the page. A change to the address or the
// port starts it over there. One RemoteSetupRun is made for one Add a container, by
// useRemoteSetupRun, and stops as its steps go.
export class RemoteSetupRun {
  // How long after the last key you press the app looks at an address, in ms, so it doesn't
  // look for each part of one.
  private static readonly TYPED_MS = 400;

  // How long the container may take to answer once you've copied its command, in ms, before
  // something may be in the way: longer than its image takes to download.
  private static readonly OVERDUE_MS = 120_000;

  // The pairing code in the command, the same for as long as Add a container is open, so
  // that a command you copied stays the right one.
  readonly code = ContainerCommand.newCode();

  // The computer as it is now, and what to tell when that changes.
  private now: RemoteComputer = { address: '', port: String(ContainerCommand.PORT), overdue: false };
  private readonly listeners = new Set<() => void>();
  // The name the setup under way was started with, which the main process says each of its
  // states with, so that those of one before it are passed over; or '' while there's none.
  private name = '';
  // What looks at the address once you've stopped typing, and what says the container is
  // overdue, once you've copied its command.
  private typedTimer: number | undefined;
  private overdueTimer: number | undefined;
  private copied = false;

  // The run for the steps that call it, made once for them, which draws them again each
  // time the computer changes.
  static useRemoteSetupRun() {
    const made = useRef<RemoteSetupRun | null>(null);
    made.current ??= new RemoteSetupRun();
    const run = made.current;
    useSyncExternalStore(run.subscribe, run.computer);
    useEffect(() => run.begin(), [run]);
    return run;
  }

  // The computer, and where waiting for its container has got to.
  readonly computer = () => this.now;

  readonly changeAddress = (address: string) => {
    this.change({ address });
    this.lookAfresh();
  };

  readonly changePort = (port: string) => {
    this.change({ port });
    this.lookAfresh();
  };

  // You've copied the command, so from now on the container may come.
  readonly commandCopied = () => {
    this.copied = true;
    this.waitFromNow();
  };

  // Starts over with the same computer, as Try again asks.
  readonly retry = () => {
    this.lookAfresh();
  };

  // Follows what the main process says, and gives what stops it.
  private begin() {
    const unsubscribe = window.hosts.onRemoteSetup((name, setup) => {
      if (name === this.name) this.change({ setup });
    });
    return () => {
      unsubscribe();
      this.stop();
      window.clearTimeout(this.overdueTimer);
    };
  }

  // Stops looking where it did, and looks where the computer is said to be now, once you've
  // stopped typing.
  private lookAfresh() {
    this.stop();
    this.change({ problem: undefined, setup: this.now.address.trim() ? { step: 'look', found: 'looking' } : undefined });
    this.waitFromNow();
    this.typedTimer = window.setTimeout(() => this.look(), RemoteSetupRun.TYPED_MS);
  }

  // Looks for the container at the address and port, or says what's wrong with them.
  private look() {
    const address = HostLine.hostOf(this.now.address);
    const port = HostLine.portOf(this.now.port);
    if (port === null) {
      this.change({ problem: { field: 'port', text: 'Give the port as a number from 1 to 65535.' }, setup: undefined });
      return;
    }
    if (!this.now.address.trim()) return;
    if (!address) {
      this.change({ problem: { field: 'address', text: `${this.now.address.trim()} isn't an address.` }, setup: undefined });
      return;
    }
    this.name = crypto.randomUUID();
    void window.hosts.startRemoteSetup(this.name, { address, port, code: this.code });
  }

  // Counts how long the container takes from now, once you've copied its command.
  private waitFromNow() {
    window.clearTimeout(this.overdueTimer);
    this.change({ overdue: false });
    if (this.copied) this.overdueTimer = window.setTimeout(() => this.change({ overdue: true }), RemoteSetupRun.OVERDUE_MS);
  }

  private stop() {
    window.clearTimeout(this.typedTimer);
    if (this.name) void window.hosts.stopSetup(this.name);
    this.name = '';
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(changes: Partial<RemoteComputer>) {
    this.now = { ...this.now, ...changes };
    for (const listener of this.listeners) listener();
  }
}
