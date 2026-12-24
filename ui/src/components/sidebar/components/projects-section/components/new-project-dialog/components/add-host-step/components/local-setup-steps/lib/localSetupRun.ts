import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { LocalSetupState } from '@/lib/bridge';

// Getting the app's container running on the local machine, for the Add a container that
// shows it (LocalSetupSteps). The main process does all of it by itself (see LocalSetup in
// localSetup.main.ts), and says where it has got to each time it moves on, which this keeps
// for the page. One LocalSetupRun is made for one Add a container, by useLocalSetupRun,
// which starts it as the steps come and stops it as they go.
export class LocalSetupRun {
  // Where it has got to, and what to tell when that changes.
  private now: LocalSetupState = { step: 'docker' };
  private readonly listeners = new Set<() => void>();
  // The name the setup under way was started with, which the main process says each of its
  // states with, so that those of one before it are passed over.
  private name = '';

  // The run for the steps that call it, made once for them, which draws them again each
  // time it moves on.
  static useLocalSetupRun() {
    const made = useRef<LocalSetupRun | null>(null);
    made.current ??= new LocalSetupRun();
    const run = made.current;
    useSyncExternalStore(run.subscribe, run.state);
    useEffect(() => run.begin(), [run]);
    return run;
  }

  // Where it has got to.
  readonly state = () => this.now;

  // Starts over, as Try again asks.
  readonly retry = () => {
    this.name = crypto.randomUUID();
    this.change({ step: 'docker' });
    void window.hosts.startLocalSetup(this.name);
  };

  // Starts it, and gives what stops it.
  private begin() {
    const unsubscribe = window.hosts.onLocalSetup((name, state) => {
      if (name === this.name) this.change(state);
    });
    this.retry();
    return () => {
      unsubscribe();
      void window.hosts.stopSetup(this.name);
    };
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private change(state: LocalSetupState) {
    this.now = state;
    for (const listener of this.listeners) listener();
  }
}
