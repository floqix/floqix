import { useEffect, useState, useSyncExternalStore } from 'react';
import type { CheckState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/connectionCheck';

// A step of a check, as Add a container says it: what it does, and what it adds once it
// has taken longer than a moment.
type CheckStep = { doing: string; still: string };

// A stand-in for Add a container's check that the app can reach a container
// (ConnectionCheck), for the demos: it says the same steps as the app's, and passes each
// after a moment, without running docker or ssh, and never fails. The container on this
// computer takes one step, finding it; a new one two, waiting for it, then signing in and
// checking it's the container its snippet set up.
//
// Each demo's Add a container has one, made by useDemoConnectionCheck, which draws it
// again as the check moves on, and stops the check when it goes.
export class DemoConnectionCheck {
  // How long each step takes, in ms.
  private static readonly STEP_MS = 1100;
  // How long Add container says Connected before the container is added, in ms, as the
  // app's does.
  private static readonly HOLD_MS = 650;

  private now: CheckState = { phase: 'idle' };
  private timer: number | undefined = undefined;
  private readonly listeners = new Set<() => void>();

  // The check of the Add a container that calls it, made once for it, which draws it
  // again as the check moves on, and stops when it goes.
  static useDemoConnectionCheck() {
    const [check] = useState(() => new DemoConnectionCheck());
    useSyncExternalStore(check.subscribe, check.state);
    useEffect(() => () => check.stop(), [check]);
    return check;
  }

  // Once the check has passed, waits while Add container says Connected, then calls add.
  static useAfterConnected(state: CheckState, add: () => void) {
    useEffect(() => {
      if (state.phase !== 'connected') return undefined;
      const timer = window.setTimeout(add, DemoConnectionCheck.HOLD_MS);
      return () => window.clearTimeout(timer);
    }, [state.phase]);
  }

  // Where the check is.
  readonly state = () => this.now;

  // Finds the app's container on this computer.
  findContainer() {
    this.run([{ doing: "Finding the app's container on this computer…", still: 'Still trying.' }]);
  }

  // Waits for a new container at address and port, then pairs with it.
  pair(address: string, port: number) {
    this.run([
      { doing: `Waiting for ${address} on port ${port}…`, still: "Run the snippet on it, if you haven't." },
      { doing: "Signing in, and checking it's the container the snippet set up…", still: 'Still trying.' },
    ]);
  }

  // Ends a check under way, and puts it back as before it started.
  stop() {
    window.clearTimeout(this.timer);
    this.change({ phase: 'idle' });
  }

  // Runs steps, one after another, from the first, ending any check under way.
  private run(steps: CheckStep[]) {
    window.clearTimeout(this.timer);
    this.next(steps.entries());
  }

  // Shows the next of steps under way, and passes it after a moment, or once there are
  // none left, says the check has passed.
  private next(steps: Iterator<[number, CheckStep]>) {
    const step = steps.next();
    if (step.done) {
      this.change({ phase: 'connected' });
      return;
    }
    const [number, { doing, still }] = step.value;
    this.change({ phase: 'checking', step: number, doing, still, slow: false });
    this.timer = window.setTimeout(() => this.next(steps), DemoConnectionCheck.STEP_MS);
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(state: CheckState) {
    this.now = state;
    for (const listener of this.listeners) listener();
  }
}
