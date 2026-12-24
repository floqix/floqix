import { useState, useSyncExternalStore } from 'react';
import type { DemoHost } from './interfaces/DemoHost';
import { SampleHosts } from './sampleHosts';

// How long a demo's host takes to connect, in ms.
const CONNECTS_AFTER_MS = 1200;

// The hosts of one demo, which change as you try it: Retry connects a host, Sign in signs
// Claude in there, and Remove takes it out. What would leave the page, such as opening a
// session, is only said (said()), as the demo has nowhere to go.
export class DemoHosts {
  private hosts = SampleHosts.ALL;
  private message = '';
  private version = 0;
  private readonly listeners = new Set<() => void>();

  static useDemoHosts() {
    const [demo] = useState(() => new DemoHosts());
    useSyncExternalStore(demo.subscribe, demo.current);
    return demo;
  }

  all() {
    return this.hosts;
  }

  said() {
    return this.message;
  }

  say(message: string) {
    this.message = message;
    this.changed();
  }

  // Does what the host needs before Claude can work there.
  fix(host: DemoHost) {
    if (host.status === 'signed-out') {
      this.setStatus(host.id, 'connected');
      this.say(`Claude is signed in on ${host.name}.`);
      return;
    }
    this.setStatus(host.id, 'connecting');
    setTimeout(() => this.setStatus(host.id, 'connected'), CONNECTS_AFTER_MS);
  }

  remove(host: DemoHost) {
    this.hosts = this.hosts.filter((each) => each.id !== host.id);
    this.say(`${host.name} is removed from Floqix. Nothing on it changed.`);
  }

  onlyLocal() {
    this.hosts = SampleHosts.ALL.slice(0, 1);
    this.say('');
  }

  startOver() {
    this.hosts = SampleHosts.ALL;
    this.say('');
  }

  private setStatus(id: number, status: DemoHost['status']) {
    this.hosts = this.hosts.map((host) => (host.id === id ? { ...host, status } : host));
    this.changed();
  }

  private changed() {
    this.version += 1;
    for (const listener of this.listeners) listener();
  }

  private readonly current = () => this.version;

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}
