import { useEffect, useState, useSyncExternalStore } from 'react';
import { DemoHealth, type Condition } from './demoHealth';
import { DemoHosts } from './demoHosts';
import type { DemoHost } from './interfaces/DemoHost';

// The hosts of one demo as time goes on. build-box starts with a disk that's almost full, and
// takes any condition you pick. What puts a problem right takes a moment, as it would, and then
// nothing is wrong. Checking a host again finds what it found before, as nothing has changed.
export class DemoHostRun {
  // How long a check takes, and connecting, in ms.
  private static readonly CHECK_MS = 900;
  private static readonly CONNECT_MS = 2000;

  private current: { condition: Condition; checking: boolean; checked: string } = { condition: 'disk', checking: false, checked: '2m ago' };
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly listeners = new Set<() => void>();

  // One for the demo that calls it, which draws again as it changes.
  static useDemoHostRun() {
    const [run] = useState(() => new DemoHostRun());
    useSyncExternalStore(run.subscribe, run.latest);
    useEffect(() => run.stop, [run]);
    return run;
  }

  // What's going on on build-box.
  condition() {
    return this.current.condition;
  }

  // When the host that's open was last checked, in words, and whether it's being checked now.
  checked() {
    return this.current.checked;
  }

  isChecking() {
    return this.current.checking;
  }

  // Every host as it is now.
  hosts(): DemoHost[] {
    return DemoHosts.all().map((host) => this.asItIs(host));
  }

  healthOf(host: DemoHost) {
    return new DemoHealth(host, host.key === DemoHosts.TROUBLED ? this.current.condition : 'healthy');
  }

  readonly pick = (condition: Condition) => this.change({ condition, checking: false, checked: 'just now' });

  // Checks the host that's open, as opening it does too. While build-box is being put right, a
  // check is under way already.
  readonly checkAgain = () => {
    if (this.current.condition === 'connecting') return;
    this.change({ ...this.current, checking: true });
    this.timer = setTimeout(() => this.change({ ...this.current, checking: false, checked: 'just now' }), DemoHostRun.CHECK_MS);
  };

  // Puts build-box right, as Reconnect and Update do, once you've gone through their steps.
  readonly putRight = () => {
    this.change({ condition: 'connecting', checking: true, checked: 'just now' });
    this.timer = setTimeout(() => this.pick('healthy'), DemoHostRun.CONNECT_MS);
  };

  private asItIs(host: DemoHost) {
    const { condition } = this.current;
    if (host.key !== DemoHosts.TROUBLED || condition === 'healthy') return host;
    return condition === 'old' ? DemoHosts.outdated(host) : DemoHosts.stopped(host);
  }

  private change(next: typeof this.current) {
    clearTimeout(this.timer);
    this.current = next;
    for (const listener of this.listeners) listener();
  }

  private readonly stop = () => clearTimeout(this.timer);

  private readonly latest = () => this.current;

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
