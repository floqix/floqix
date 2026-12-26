import { useEffect, useState, useSyncExternalStore } from 'react';
import { DemoHost } from './demo-host/demoHost';
import type { DemoFailure, DemoKind } from './demoScenario';
import { DemoStatus } from './demoStatus';

// The containers and the SSH host on a demo's Hosts page, one of each kind, of which one has
// failed. Nothing is wrong on the others, which can be reconnected too.
export class DemoHosts {
  private static readonly KINDS: DemoKind[] = ['local', 'container', 'ssh'];

  // How many of them each status that needs you counts, after the count, in the line under the
  // page's heading (see HostListings.summary).
  private static readonly COUNTED = ['Offline', 'Signed out'];

  private readonly hosts: DemoHost[];
  private readonly failedKind: DemoKind;

  private constructor(failure: DemoFailure, kind: DemoKind) {
    this.failedKind = kind;
    this.hosts = DemoHosts.KINDS.map((each) => new DemoHost(each, each === kind ? failure : undefined));
  }

  // The hosts of the demo that calls it, where kind has failed with failure, made once for it,
  // which draws the demo again each time something changes on one of them.
  static useDemoHosts(failure: DemoFailure, kind: DemoKind) {
    const [hosts] = useState(() => new DemoHosts(failure, kind));
    useSyncExternalStore(hosts.subscribe, hosts.version);
    useEffect(() => () => hosts.all().forEach((host) => host.stopTimers()), [hosts]);
    return hosts;
  }

  all() {
    return this.hosts;
  }

  // The one that failed.
  failed() {
    const failed = this.of(this.failedKind);
    if (!failed) throw new Error(`There's no host of kind ${this.failedKind}.`);
    return failed;
  }

  of(kind: DemoKind | undefined) {
    return this.hosts.find((host) => host.kind === kind);
  }

  // The line under the page's heading, which counts the local machine too.
  summary() {
    const words = this.hosts.map((host) => DemoStatus.of(host).words);
    const counts = DemoHosts.COUNTED.map((status) => ({ status, count: words.filter((each) => each === status).length })).filter(({ count }) => count > 0);
    return [`${this.hosts.length + 1} hosts`, ...counts.map(({ status, count }) => `${count} ${status.toLowerCase()}`)].join(' · ');
  }

  private readonly subscribe = (listener: () => void) => {
    const stops = this.hosts.map((host) => host.subscribe(listener));
    return () => stops.forEach((stop) => stop());
  };

  private readonly version = () => this.hosts.reduce((sum, host) => sum + host.version(), 0);
}
