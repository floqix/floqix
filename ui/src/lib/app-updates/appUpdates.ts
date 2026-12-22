import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { UpdateStatus } from '../bridge';

// What the app knows about its updates (status), or null until the main process first
// answers, and whether a look the component asked for is under way (checking).
type Known = { status: UpdateStatus | null; checking: boolean };

// What the app knows about its updates, which the main process finds out on GitHub (see
// appUpdates.main.ts), for the update banner (UpdateBanner) and Settings' Updates tab
// (UpdatesTab). One AppUpdates keeps it for one component, made for it by useAppUpdates.
export class AppUpdates {
  private known: Known = { status: null, checking: false };
  private readonly listeners = new Set<() => void>();

  // What the app knows about its updates, for the component that calls it, made once for
  // it, which draws the component again each time that changes: after each look the
  // main process makes, and as a look the component asked for (check) starts and ends.
  static useAppUpdates() {
    const made = useRef<AppUpdates | null>(null);
    made.current ??= new AppUpdates();
    const updates = made.current;
    useSyncExternalStore(updates.subscribe, updates.snapshot);
    useEffect(() => updates.watch(), [updates]);
    return updates;
  }

  // What the app knows about its updates, kept up to date after each look, or null until
  // the main process first answers.
  status() {
    return this.known.status;
  }

  // Whether a look this component asked for (check) is under way.
  isChecking() {
    return this.known.checking;
  }

  // Asks the main process to look now.
  async check() {
    this.change({ checking: true });
    try {
      this.change({ status: await window.updates.check() });
    } finally {
      this.change({ checking: false });
    }
  }

  // Asks the main process once, as it may have looked before the page came, then is told
  // after each look, until the function this gives is called.
  private watch() {
    let watching = true;
    void window.updates.status().then((now) => {
      if (watching) this.change({ status: now });
    });
    const stop = window.updates.onStatus((now) => this.change({ status: now }));
    return () => {
      watching = false;
      stop();
    };
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly snapshot = () => this.known;

  private change(what: Partial<Known>) {
    this.known = { ...this.known, ...what };
    for (const listener of this.listeners) listener();
  }
}
